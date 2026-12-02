import React, { useDeferredValue, useEffect, useRef, useState } from 'react';
import {
  Download,
  Eye,
  FileDown,
  Loader2,
  Printer,
  X,
} from 'lucide-react';
import type {
  DocumentPageNumber,
  DocumentPreset,
  ProjectRecord,
  StudioProfile,
} from '../types/studio';
import { buildPrintDocumentTitle } from '../utils/billing';
import {
  DOCUMENT_PAGES,
  DOCUMENT_PRESETS,
  getPresetPages,
  togglePageSelection,
} from '../utils/documents';
import { A4DocumentRenderer } from './A4Documents';

interface PrintPreviewModalProps {
  open: boolean;
  profile: StudioProfile;
  project: ProjectRecord;
  selectedPages: DocumentPageNumber[];
  stampMarginMm: number;
  onChangeSelectedPages: (pages: DocumentPageNumber[]) => void;
  onChangeStampMarginMm: (mm: number) => void;
  onPrint: () => void;
  onClose: () => void;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

const A4_WIDTH_PX = 794;

export const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({
  open,
  profile,
  project,
  selectedPages,
  stampMarginMm,
  onChangeSelectedPages,
  onChangeStampMarginMm,
  onPrint,
  onClose,
  onNotify,
}) => {
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [previewScale, setPreviewScale] = useState(0.8);
  const [pdfProgress, setPdfProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const [isExportingInvoicePdf, setIsExportingInvoicePdf] = useState(false);

  const deferredProject = useDeferredValue(project);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !pdfProgress && !isExportingInvoicePdf) {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, pdfProgress, isExportingInvoicePdf]);

  useEffect(() => {
    if (!open) return;
    const el = previewContainerRef.current;
    if (!el) return;

    const updateScale = () => {
      const availableWidth = el.clientWidth - 32;
      if (availableWidth <= 0) return;
      const next = Math.min(1, Math.max(0.36, availableWidth / A4_WIDTH_PX));
      setPreviewScale(next);
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, [open]);

  if (!open) return null;

  const isPresetActive = (preset: DocumentPreset) =>
    preset.pages.length === selectedPages.length &&
    preset.pages.every((p, idx) => selectedPages[idx] === p);

  const jumpToPage = (pageNum: DocumentPageNumber) => {
    const target = previewContainerRef.current?.querySelector(
      `[data-page-number="${pageNum}"]`
    );
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDownloadSelectedPdf = async () => {
    if (
      !previewContainerRef.current ||
      selectedPages.length === 0 ||
      pdfProgress ||
      isExportingInvoicePdf
    ) {
      return;
    }

    setPdfProgress({ current: 1, total: selectedPages.length });
    try {
      const { exportA4SheetsToPdf } = await import('../utils/pdfExport');
      const filename = buildPrintDocumentTitle(project, profile.companyName);
      const count = await exportA4SheetsToPdf({
        container: previewContainerRef.current,
        filename,
        onProgress: (current, total) => setPdfProgress({ current, total }),
      });
      onNotify(
        `Downloaded ${filename}.pdf (${count} A4 ${count === 1 ? 'page' : 'pages'}).`
      );
    } catch (err) {
      onNotify(
        err instanceof Error
          ? err.message
          : 'Unable to generate PDF document.',
        'error'
      );
    } finally {
      setPdfProgress(null);
    }
  };

  const handleDownloadInvoiceOnlyPdf = async () => {
    if (pdfProgress || isExportingInvoicePdf) return;

    setIsExportingInvoicePdf(true);
    try {
      const { exportCurrentInvoiceToPdf } = await import('../utils/pdfExport');
      const result = await exportCurrentInvoiceToPdf({
        project,
        profile,
        stampMarginMm,
        container: previewContainerRef.current,
      });
      onNotify(`Downloaded invoice PDF (${result.filename}).`);
    } catch (err) {
      onNotify(
        err instanceof Error
          ? err.message
          : 'Unable to generate invoice PDF.',
        'error'
      );
    } finally {
      setIsExportingInvoicePdf(false);
    }
  };

  const pageCount = selectedPages.length;
  const scaledHeightPx =
    pageCount > 0
      ? Math.ceil((1123 * pageCount + (pageCount - 1) * 24) * previewScale)
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/55 sm:p-4 print:static print:inset-auto print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-preview-modal-title"
      data-testid="print-preview-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget && !pdfProgress && !isExportingInvoicePdf) {
          onClose();
        }
      }}
    >
      <div className="flex-1 w-full max-w-[1440px] mx-auto bg-white sm:rounded-2xl sm:border sm:border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-full print:max-w-none print:rounded-none print:border-none print:shadow-none print:overflow-visible">
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-white shrink-0 no-print">
          <div className="min-w-0">
            <h2
              id="print-preview-modal-title"
              className="text-sm sm:text-base font-semibold text-slate-900 truncate"
            >
              Document Preview &amp; Export
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {selectedPages.length} of 20 A4 pages selected · {project.id}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleDownloadSelectedPdf()}
              disabled={
                selectedPages.length === 0 ||
                Boolean(pdfProgress) ||
                isExportingInvoicePdf
              }
              data-testid="download-pdf-btn"
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
            >
              {pdfProgress ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>
                    Exporting ({pdfProgress.current}/{pdfProgress.total})
                  </span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Save PDF</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => void handleDownloadInvoiceOnlyPdf()}
              disabled={Boolean(pdfProgress) || isExportingInvoicePdf}
              data-testid="download-invoice-pdf-btn"
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
            >
              {isExportingInvoicePdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Exporting</span>
                </>
              ) : (
                <>
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Invoice Only</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onPrint}
              disabled={
                selectedPages.length === 0 ||
                Boolean(pdfProgress) ||
                isExportingInvoicePdf
              }
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close document preview"
              className="min-w-[38px] min-h-[38px] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body: Left Selector + Right A4 Canvas */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden print:block print:overflow-visible">
          {/* Document Selector & Stamp Margin Sidebar */}
          <aside className="lg:w-80 xl:w-[340px] border-b lg:border-b-0 lg:border-r border-slate-200 bg-white flex flex-col max-h-[38vh] lg:max-h-none overflow-y-auto shrink-0 no-print">
            <div className="p-4 space-y-4">
              {/* Document Packs */}
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Document Sets
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {DOCUMENT_PRESETS.map((preset) => {
                    const active = isPresetActive(preset);
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          onChangeSelectedPages(getPresetPages(preset.id))
                        }
                        className={`min-h-[42px] text-left px-2.5 py-2 rounded-lg border transition-colors ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div className="text-xs font-medium leading-tight truncate">
                          {preset.label}
                        </div>
                        <div
                          className={`text-[10px] mt-0.5 font-mono truncate ${
                            active ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          {preset.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Stamp Paper Top Clearance */}
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="stamp-margin-slider"
                    className="text-xs font-medium text-slate-700"
                  >
                    Stamp Paper Top Margin
                  </label>
                  <span
                    className="font-mono text-xs font-semibold text-slate-900 tabular-nums"
                    data-testid="stamp-margin-value"
                  >
                    {stampMarginMm} mm
                  </span>
                </div>
                <input
                  id="stamp-margin-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={stampMarginMm}
                  onChange={(e) => onChangeStampMarginMm(Number(e.target.value))}
                  className="w-full accent-slate-900 cursor-pointer"
                />
              </div>

              {/* 20-Page Checklist */}
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Pages ({selectedPages.length}/20)
                  </span>
                  {selectedPages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onChangeSelectedPages([])}
                      className="text-[11px] font-medium text-slate-500 hover:text-slate-900 transition-colors"
                    >
                      Deselect All
                    </button>
                  )}
                </div>

                <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
                  {DOCUMENT_PAGES.map((doc) => {
                    const checked = selectedPages.includes(doc.pageNumber);
                    return (
                      <div
                        key={doc.pageNumber}
                        className={`flex items-center justify-between gap-2 px-2.5 py-2 text-xs transition-colors ${
                          checked
                            ? 'bg-white text-slate-900 font-medium'
                            : 'bg-slate-50/50 text-slate-600 hover:bg-white'
                        }`}
                      >
                        <label
                          htmlFor={`doc-page-checkbox-${doc.pageNumber}`}
                          className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer"
                        >
                          <input
                            id={`doc-page-checkbox-${doc.pageNumber}`}
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              onChangeSelectedPages(
                                togglePageSelection(
                                  selectedPages,
                                  doc.pageNumber
                                )
                              )
                            }
                            className="w-4 h-4 rounded accent-slate-900 cursor-pointer shrink-0"
                          />
                          <span className="font-mono text-[10.5px] text-slate-400 w-6 shrink-0 tabular-nums">
                            {String(doc.pageNumber).padStart(2, '0')}
                          </span>
                          <span className="truncate">{doc.title}</span>
                        </label>

                        {checked && (
                          <button
                            type="button"
                            onClick={() => jumpToPage(doc.pageNumber)}
                            aria-label={`View page ${doc.pageNumber}`}
                            title={`Jump to page ${doc.pageNumber}`}
                            className="p-1 text-slate-400 hover:text-slate-900 rounded transition-colors shrink-0"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>

          {/* A4 Preview Canvas */}
          <div
            ref={previewContainerRef}
            className="flex-1 min-w-0 bg-slate-100 p-4 sm:p-6 overflow-y-auto overflow-x-auto print-only-root"
          >
            {selectedPages.length === 0 ? (
              <div className="max-w-md mx-auto my-16 py-12 px-6 text-center bg-white rounded-xl border border-slate-200 no-print">
                <p className="text-sm font-semibold text-slate-900">
                  No pages selected
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Select one or more documents from the list to preview and export.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onChangeSelectedPages(getPresetPages('starter'))
                  }
                  className="mt-4 min-h-[38px] px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Select Starter Pack
                </button>
              </div>
            ) : (
              <div
                className="mx-auto a4-scale-wrapper"
                style={{
                  width: `${Math.round(A4_WIDTH_PX * previewScale)}px`,
                  height: `${scaledHeightPx}px`,
                }}
              >
                <div
                  style={{
                    transform: `scale(${previewScale})`,
                    transformOrigin: 'top left',
                    width: `${A4_WIDTH_PX}px`,
                  }}
                >
                  <A4DocumentRenderer
                    selectedPages={selectedPages}
                    profile={profile}
                    project={deferredProject}
                    stampMarginMm={stampMarginMm}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
