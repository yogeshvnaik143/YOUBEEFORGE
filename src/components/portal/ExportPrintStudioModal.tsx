import React, { useEffect, useState } from 'react';
import {
  Check,
  Download,
  FileCode2,
  FileSpreadsheet,
  FileText,
  FileType2,
  Loader2,
  Printer,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type { PaperSizeId, PrintDpiSetting } from '../../types/studio';
import {
  getPrintDpiSpec,
  PAPER_SIZES,
  PRINT_DPI_OPTIONS,
  syncDocumentPageSizeRule,
  type DocumentVisualStyle,
  type PrintOrientation,
} from '../../utils/paperSizes';
import { loadPrintDpi, savePrintDpi } from '../../utils/storage';

export type ExportFormatId = 'pdf' | 'word' | 'excel' | 'json';

export interface ExportPrintConfig {
  mode: 'print' | 'export';
  format: ExportFormatId;
  paperSize: PaperSizeId;
  dpi: PrintDpiSetting;
  docStyle: DocumentVisualStyle;
  orientation: PrintOrientation;
  showColorSwatches: boolean;
  showHeaderBranding: boolean;
  showOfficialSeal: boolean;
  includeSeal: boolean;
  stampMarginMm: number;
}

export type ExportPrintSelection = ExportPrintConfig;

export interface ExportPrintStudioModalProps {
  open: boolean;
  context: 'client' | 'admin';
  initialMode?: 'print' | 'export';
  mode?: 'print' | 'export';
  title: string;
  subtitle?: string;
  initialPaperSize?: PaperSizeId;
  initialDpi?: PrintDpiSetting;
  initialOrientation?: PrintOrientation;
  initialDocStyle?: DocumentVisualStyle;
  initialShowColorSwatches?: boolean;
  initialShowHeaderBranding?: boolean;
  initialShowOfficialSeal?: boolean;
  initialStampMarginMm?: number;
  showStampMarginControl?: boolean;
  availableFormats?: ExportFormatId[];
  isBusy?: boolean;
  exportProgress?: { percent: number; label?: string } | null;
  onClose: () => void;
  onConfigChange?: (config: ExportPrintConfig) => void;
  onExecute?: (config: ExportPrintConfig) => Promise<void> | void;
  onConfirm?: (config: ExportPrintConfig) => Promise<void> | void;
}

const FORMAT_META: ReadonlyArray<{
  id: ExportFormatId;
  label: string;
  ext: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'pdf', label: 'PDF', ext: '.pdf', icon: FileText },
  { id: 'word', label: 'Word', ext: '.doc', icon: FileType2 },
  { id: 'excel', label: 'Excel', ext: '.xls', icon: FileSpreadsheet },
  { id: 'json', label: 'JSON', ext: '.json', icon: FileCode2 },
];

export const ExportPrintStudioModal: React.FC<ExportPrintStudioModalProps> = ({
  open,
  context,
  initialMode,
  mode: modeProp,
  title,
  subtitle,
  initialPaperSize = 'iso',
  initialDpi,
  initialOrientation = 'portrait',
  initialDocStyle = 'executive',
  initialShowColorSwatches = true,
  initialShowHeaderBranding = true,
  initialShowOfficialSeal = true,
  initialStampMarginMm = 0,
  showStampMarginControl = true,
  availableFormats = ['pdf', 'word', 'excel', 'json'],
  isBusy = false,
  exportProgress = null,
  onClose,
  onConfigChange,
  onExecute,
  onConfirm,
}) => {
  const resolvedInitialMode: 'print' | 'export' =
    initialMode ?? modeProp ?? 'export';
  const [mode, setMode] = useState<'print' | 'export'>(resolvedInitialMode);
  const [format, setFormat] = useState<ExportFormatId>(
    availableFormats[0] || 'pdf'
  );
  const [paperSize, setPaperSize] = useState<PaperSizeId>(initialPaperSize);
  const [dpi, setDpi] = useState<PrintDpiSetting>(
    () => initialDpi ?? loadPrintDpi()
  );
  const [docStyle, setDocStyle] = useState<DocumentVisualStyle>(initialDocStyle);
  const [orientation, setOrientation] =
    useState<PrintOrientation>(initialOrientation);
  const [showColorSwatches, setShowColorSwatches] = useState(
    initialShowColorSwatches
  );
  const [showHeaderBranding, setShowHeaderBranding] = useState(
    initialShowHeaderBranding
  );
  const [showOfficialSeal, setShowOfficialSeal] = useState(
    initialShowOfficialSeal
  );
  const [stampMarginMm, setStampMarginMm] = useState(initialStampMarginMm);
  const [executing, setExecuting] = useState(false);

  // Reset modal defaults whenever opened, preserving user's saved DPI preference
  useEffect(() => {
    if (!open) return;
    setMode(resolvedInitialMode);
    setPaperSize(initialPaperSize);
    setDpi(initialDpi ?? loadPrintDpi());
    setOrientation(initialOrientation);
    setDocStyle(initialDocStyle);
    setShowColorSwatches(initialShowColorSwatches);
    setShowHeaderBranding(initialShowHeaderBranding);
    setShowOfficialSeal(initialShowOfficialSeal);
    setStampMarginMm(initialStampMarginMm);
    if (!availableFormats.includes(format)) {
      setFormat(availableFormats[0] || 'pdf');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, resolvedInitialMode, initialPaperSize, initialDpi, initialStampMarginMm]);

  const handleSelectDpi = (nextDpi: PrintDpiSetting) => {
    setDpi(nextDpi);
    savePrintDpi(nextDpi);
  };

  // Apply live @page size, orientation, DPI, style, and seal rules immediately
  useEffect(() => {
    if (!open) return;
    syncDocumentPageSizeRule(paperSize, orientation, {
      docStyle,
      hideSeal: context === 'admin' ? !showOfficialSeal : false,
      marginMm: context === 'client' ? 10 : 0,
      dpi,
    });
    onConfigChange?.({
      mode,
      format,
      paperSize,
      dpi,
      docStyle,
      orientation,
      showColorSwatches,
      showHeaderBranding,
      showOfficialSeal,
      includeSeal: showOfficialSeal,
      stampMarginMm,
    });
  }, [
    open,
    mode,
    format,
    paperSize,
    dpi,
    docStyle,
    orientation,
    showColorSwatches,
    showHeaderBranding,
    showOfficialSeal,
    stampMarginMm,
    context,
    onConfigChange,
  ]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !executing && !isBusy) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, executing, isBusy, onClose]);

  if (!open) return null;

  const activeDpiSpec = getPrintDpiSpec(dpi);
  const styleOptions: Array<{
    id: DocumentVisualStyle;
    label: string;
    desc: string;
  }> =
    context === 'client'
      ? [
          {
            id: 'executive',
            label: 'Executive Classic',
            desc: 'Structured specification layout',
          },
          {
            id: 'minimal',
            label: 'Modern Minimal',
            desc: 'Airy architectural grid',
          },
          {
            id: 'compact',
            label: 'Compact Brief',
            desc: 'Dense single-glance format',
          },
        ]
      : [
          {
            id: 'executive',
            label: 'Executive Corporate',
            desc: 'Boardroom & audit grade',
          },
          {
            id: 'minimal',
            label: 'Minimalist Studio',
            desc: 'Clean typographic spacing',
          },
          {
            id: 'compact',
            label: 'Compact Technical',
            desc: 'High-density ledger fit',
          },
        ];

  const handleRun = async () => {
    savePrintDpi(dpi);
    const config: ExportPrintConfig = {
      mode,
      format: mode === 'print' ? 'pdf' : format,
      paperSize,
      dpi,
      docStyle,
      orientation,
      showColorSwatches,
      showHeaderBranding,
      showOfficialSeal,
      includeSeal: showOfficialSeal,
      stampMarginMm,
    };
    syncDocumentPageSizeRule(paperSize, orientation, {
      docStyle,
      hideSeal: context === 'admin' ? !showOfficialSeal : false,
      marginMm: context === 'client' ? 10 : 0,
      dpi,
    });
    setExecuting(true);
    try {
      const handler = onExecute ?? onConfirm;
      if (handler) {
        await handler(config);
      }
    } finally {
      setExecuting(false);
    }
  };

  const busy = executing || isBusy;
  const showDpiSelector = mode === 'print' || format === 'pdf';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-print-studio-title"
      data-testid="export-print-studio-modal"
      className="no-print fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div className="ybf-modal-enter w-full max-w-xl rounded-2xl bg-white/95 dark:bg-[#09090C]/95 backdrop-blur-2xl border border-slate-200/90 dark:border-white/[0.12] shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="export-print-studio-title"
              className="font-display text-base font-bold text-slate-900 dark:text-white truncate"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                {subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Mode Switcher: Print vs Export */}
            <div
              role="tablist"
              aria-label="Output mode"
              className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'print'}
                data-testid="studio-mode-print"
                onClick={() => setMode('print')}
                className={`h-7 px-2.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap ${
                  mode === 'print'
                    ? 'bg-white dark:bg-amber-500 text-slate-900 dark:text-black shadow-xs'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'export'}
                data-testid="studio-mode-export"
                onClick={() => setMode('export')}
                className={`h-7 px-2.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap ${
                  mode === 'export'
                    ? 'bg-white dark:bg-amber-500 text-slate-900 dark:text-black shadow-xs'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              aria-label="Close Export & Print Studio"
              title="Close"
              data-testid="export-studio-close-btn"
              className="ybf-icon-btn h-8 w-8 rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Export Format Selector (shown in Export mode) */}
          {mode === 'export' && (
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
                Export Format
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {FORMAT_META.filter((f) => availableFormats.includes(f.id)).map(
                  (item) => {
                    const Icon = item.icon;
                    const active = format === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`export-format-${item.id}`}
                        onClick={() => setFormat(item.id)}
                        className={`ybf-btn-tactile p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                          active
                            ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white shadow-xs'
                            : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 hover:border-amber-500/40'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            active
                              ? 'text-amber-500'
                              : 'text-slate-400 dark:text-zinc-500'
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold leading-tight">
                            {item.label}
                          </div>
                          <div className="font-mono text-[10px] text-slate-500 dark:text-zinc-500">
                            {item.ext}
                          </div>
                        </div>
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          )}

          {/* Output Resolution (DPI) Segmented Selector */}
          {showDpiSelector && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
                  Output Resolution (DPI)
                </span>
                <span className="font-mono text-[10px] text-amber-600 dark:text-amber-400 tabular-nums">
                  {dpi === 1200
                    ? 'True Vector Print-to-PDF Engine'
                    : `GPU-Safe ${dpi} DPI Engine`}
                </span>
              </div>
              <div
                role="radiogroup"
                aria-label="Output resolution in DPI"
                data-testid="dpi-resolution-selector"
                className="grid grid-cols-3 gap-2"
              >
                {PRINT_DPI_OPTIONS.map((opt) => {
                  const active = dpi === opt.dpi;
                  return (
                    <button
                      key={opt.dpi}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      data-testid={`dpi-option-${opt.dpi}`}
                      onClick={() => handleSelectDpi(opt.dpi)}
                      className={`ybf-btn-tactile px-3 py-2 rounded-xl border text-left transition-all ${
                        active
                          ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white'
                          : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 hover:border-amber-500/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-xs font-bold tabular-nums">
                          {opt.label}
                        </span>
                        {active && (
                          <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-zinc-500 mt-0.5 truncate">
                        {opt.tier}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Paper Size Selector: A4, A3, Legal, Letter */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
                Paper Size
              </span>
              <span className="font-mono text-[10px] text-slate-400 dark:text-zinc-500 tabular-nums">
                Locked physical @page geometry
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PAPER_SIZES.map((spec) => {
                const active = paperSize === spec.id;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    data-testid={`paper-size-${spec.shortLabel.toLowerCase()}`}
                    onClick={() => setPaperSize(spec.id)}
                    className={`ybf-btn-tactile px-3 py-2 rounded-xl border text-left transition-all ${
                      active
                        ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white'
                        : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 hover:border-amber-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold">{spec.label}</span>
                      {active && <Check className="w-3.5 h-3.5 text-amber-500" />}
                    </div>
                    <div className="font-mono text-[10px] text-slate-500 dark:text-zinc-500 mt-0.5 tabular-nums">
                      {spec.dimensionsLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Document Style */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
              Document Style
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {styleOptions.map((opt) => {
                const active = docStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`doc-style-${opt.id}`}
                    onClick={() => setDocStyle(opt.id)}
                    className={`ybf-btn-tactile p-2.5 rounded-xl border text-left transition-all ${
                      active
                        ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white'
                        : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 hover:border-amber-500/40'
                    }`}
                  >
                    <div className="text-xs font-semibold">{opt.label}</div>
                    <div className="text-[10px] text-slate-500 dark:text-zinc-500 mt-0.5">
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Orientation & Contextual Layout Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-200/70 dark:border-white/[0.06]">
            {/* Orientation */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
                Orientation
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(['portrait', 'landscape'] as const).map((dir) => {
                  const active = orientation === dir;
                  return (
                    <button
                      key={dir}
                      type="button"
                      data-testid={`orientation-${dir}`}
                      onClick={() => setOrientation(dir)}
                      className={`ybf-btn-tactile h-9 px-3 rounded-xl border text-xs font-semibold capitalize transition-all ${
                        active
                          ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white'
                          : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400'
                      }`}
                    >
                      {dir}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Client toggles OR Admin Seal & Stamp Margin */}
            {context === 'client' ? (
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
                  Visual Elements
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    data-testid="toggle-color-swatches"
                    onClick={() => setShowColorSwatches((v) => !v)}
                    className={`ybf-btn-tactile h-9 px-2.5 rounded-xl border text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
                      showColorSwatches
                        ? 'bg-emerald-500/12 border-emerald-500/50 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-zinc-500'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Swatches</span>
                  </button>
                  <button
                    type="button"
                    data-testid="toggle-header-branding"
                    onClick={() => setShowHeaderBranding((v) => !v)}
                    className={`ybf-btn-tactile h-9 px-2.5 rounded-xl border text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
                      showHeaderBranding
                        ? 'bg-emerald-500/12 border-emerald-500/50 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-zinc-500'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>Branding</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
                    {showStampMarginControl
                      ? 'Seal & Stamp Margin'
                      : 'Official Authorization Seal'}
                  </span>
                  {showStampMarginControl && (
                    <span className="font-mono text-[10px] text-amber-600 dark:text-amber-400 tabular-nums">
                      {stampMarginMm}mm top
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="toggle-official-seal"
                    onClick={() => setShowOfficialSeal((v) => !v)}
                    className={`ybf-btn-tactile h-9 px-2.5 rounded-xl border text-[11px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition-all ${
                      showOfficialSeal
                        ? 'bg-emerald-500/12 border-emerald-500/50 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-zinc-500'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>{showOfficialSeal ? 'Seal On' : 'Seal Off'}</span>
                  </button>
                  {showStampMarginControl && (
                    <input
                      type="range"
                      min={0}
                      max={95}
                      step={5}
                      aria-label="Stamp paper top margin in millimeters"
                      data-testid="stamp-margin-slider"
                      value={stampMarginMm}
                      onChange={(e) => setStampMarginMm(Number(e.target.value))}
                      className="flex-1 accent-amber-500 cursor-pointer"
                    />
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Smooth Export Progress Bar (shown during active rasterized or multi-page export) */}
          {(busy || exportProgress) && (
            <div
              data-testid="export-progress-indicator"
              className="space-y-1.5 pt-1"
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-zinc-300 tabular-nums">
                <span>
                  {exportProgress?.label ||
                    `Preparing ${activeDpiSpec.engineLabel} output…`}
                </span>
                {typeof exportProgress?.percent === 'number' && (
                  <span>{Math.min(100, Math.max(0, Math.round(exportProgress.percent)))}%</span>
                )}
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all duration-200 ease-out"
                  style={{
                    width: `${
                      typeof exportProgress?.percent === 'number'
                        ? Math.min(100, Math.max(8, exportProgress.percent))
                        : 65
                    }%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Action Bar with Crisp 1200 DPI Vector Indicator */}
        <div className="px-5 py-3.5 border-t border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0D0D11]/90 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0 font-mono text-[11px] text-slate-600 dark:text-zinc-300 tabular-nums">
            <span className="truncate">
              {PAPER_SIZES.find((p) => p.id === paperSize)?.label} ·{' '}
              {orientation === 'portrait' ? 'Portrait' : 'Landscape'}
              {mode === 'export' ? ` · ${format.toUpperCase()}` : ' · Print'}
            </span>
            {showDpiSelector && (
              <>
                <span aria-hidden="true" className="text-slate-400 dark:text-zinc-600">
                  ·
                </span>
                <span
                  data-testid="export-studio-dpi-badge"
                  className="font-semibold text-amber-600 dark:text-amber-400 whitespace-nowrap shrink-0"
                >
                  {activeDpiSpec.engineLabel}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              aria-label="Cancel"
              title="Cancel"
              className="ybf-icon-btn h-9 w-9 rounded-xl bg-white dark:bg-[#141418] border border-slate-200 dark:border-white/[0.1] text-slate-600 dark:text-zinc-300"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => void handleRun()}
              disabled={busy}
              data-testid="export-studio-confirm-btn"
              className="ybf-btn-tactile h-9 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold inline-flex items-center gap-2 shadow-lg shadow-amber-500/20 disabled:opacity-60 whitespace-nowrap"
            >
              {busy ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : mode === 'print' ? (
                <Printer className="w-4 h-4" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>
                {busy
                  ? 'Rendering…'
                  : mode === 'print'
                  ? 'Print Vector'
                  : format === 'pdf' && dpi === 1200
                  ? 'Save 1200 DPI PDF'
                  : `Export ${format.toUpperCase()}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
