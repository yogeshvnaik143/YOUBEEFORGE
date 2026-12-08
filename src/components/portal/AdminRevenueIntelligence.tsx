import React, { useMemo, useRef, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Download,
  Loader2,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  PaperSizeId,
  PaymentStatus,
  PrintQualityMode,
  ProjectRecord,
  StudioProfile,
} from '../../types/studio';
import {
  buildRevenueJsonArchive,
  computeMonthlyFinancialSeries,
  computePaymentModeBreakdown,
  computeServiceCategoryBreakdown,
  computeTopClientsAndAging,
  filterProjectsByDateRange,
  resolvePeriodDateRange,
  type RevenuePeriodPreset,
} from '../../utils/analytics';
import {
  calculateDashboardKPIs,
  calculateProjectBillingSummary,
  formatDateIN,
  formatINR,
} from '../../utils/billing';
import { calculateProjectMultiCurrencyBilling, formatMoney } from '../../utils/currency';
import {
  downloadExcelSpreadsheet,
  downloadWordDocument,
  escapeHtml,
} from '../../utils/documentExport';
import {
  exportFinancialStatementToPdf,
  triggerVectorPrintToPdf,
} from '../../utils/pdfExport';
import { Document3DBorderOverlay } from '../A4DocumentPrimitives';
import { ConfirmModal } from '../ConfirmModal';
import { ExecutiveBarTrendChart, ExecutiveDonutChart } from './ExecutiveCharts';
import {
  ExportPrintStudioModal,
  type ExportPrintSelection,
} from './ExportPrintStudioModal';

interface AdminRevenueIntelligenceProps {
  profile: StudioProfile;
  projects: ProjectRecord[];
  paperSize: PaperSizeId;
  printQuality: PrintQualityMode;
  onChangePaperSize?: (size: PaperSizeId) => void;
  onEditProject: (project: ProjectRecord) => void;
  onPrintProject: (project: ProjectRecord) => void;
  onMarkPaid: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onCreateNew: () => void;
  onTriggerImport: () => void;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

const PERIOD_PRESETS: ReadonlyArray<{ id: RevenuePeriodPreset; label: string }> = [
  { id: 'this_month', label: 'This Month' },
  { id: 'last_quarter', label: 'Last Quarter' },
  { id: 'indian_fy', label: 'Financial Year (Apr–Mar)' },
  { id: 'all_time', label: 'All Time' },
  { id: 'custom', label: 'Custom Range' },
];

const PAYMENT_FILTERS: ReadonlyArray<'All' | PaymentStatus> = [
  'All',
  'Paid in Full',
  'Partial / Advance Paid',
  'Unpaid',
];

type BreakdownView = 'service' | 'payment_mode';

export const AdminRevenueIntelligence: React.FC<AdminRevenueIntelligenceProps> = ({
  profile,
  projects,
  paperSize,
  printQuality,
  onChangePaperSize,
  onEditProject,
  onPrintProject,
  onMarkPaid,
  onDeleteProject,
  onCreateNew,
  onTriggerImport,
  onNotify,
}) => {
  const [periodPreset, setPeriodPreset] = useState<RevenuePeriodPreset>('all_time');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [breakdownView, setBreakdownView] = useState<BreakdownView>('service');

  // Table search & status filter
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'All' | PaymentStatus>('All');
  const [pendingDelete, setPendingDelete] = useState<ProjectRecord | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportModalMode, setExportModalMode] = useState<'print' | 'export'>('export');

  const statementSheetRef = useRef<HTMLDivElement>(null);

  const resolvedPeriod = useMemo(
    () => resolvePeriodDateRange(periodPreset, customStart, customEnd),
    [periodPreset, customStart, customEnd]
  );

  const periodProjects = useMemo(
    () =>
      filterProjectsByDateRange(
        projects,
        resolvedPeriod.startIso,
        resolvedPeriod.endIso
      ),
    [projects, resolvedPeriod.startIso, resolvedPeriod.endIso]
  );

  const kpis = useMemo(() => calculateDashboardKPIs(periodProjects), [periodProjects]);
  const totalTaxCollected = useMemo(
    () =>
      periodProjects.reduce(
        (sum, p) => sum + calculateProjectBillingSummary(p).gstAmount,
        0
      ),
    [periodProjects]
  );

  const monthlySeries = useMemo(
    () => computeMonthlyFinancialSeries(periodProjects),
    [periodProjects]
  );
  const serviceBreakdown = useMemo(
    () => computeServiceCategoryBreakdown(periodProjects),
    [periodProjects]
  );
  const paymentModeBreakdown = useMemo(
    () => computePaymentModeBreakdown(periodProjects),
    [periodProjects]
  );
  const { topClients, agingBuckets } = useMemo(
    () => computeTopClientsAndAging(periodProjects),
    [periodProjects]
  );

  const collectionRate =
    kpis.totalGrossRevenue > 0
      ? Math.round((kpis.totalCollected / kpis.totalGrossRevenue) * 100)
      : 0;

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return periodProjects.filter((p) => {
      if (paymentFilter !== 'All' && p.paymentStatus !== paymentFilter) return false;
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q) ||
        p.businessName.toLowerCase().includes(q) ||
        p.websiteName.toLowerCase().includes(q) ||
        p.domainName.toLowerCase().includes(q) ||
        p.currencyCode.toLowerCase().includes(q) ||
        p.paymentMode.toLowerCase().includes(q)
      );
    });
  }, [periodProjects, searchQuery, paymentFilter]);

  const activeDonutSlices =
    breakdownView === 'service' ? serviceBreakdown : paymentModeBreakdown;

  const maxClientBilled = Math.max(
    1,
    ...topClients.map((c) => c.totalBilledInr)
  );
  const totalAgingReceivables = agingBuckets.reduce(
    (sum, b) => sum + b.amountInr,
    0
  );

  // ============================================================================
  // UNIFIED EXPORT & PRINT STUDIO HANDLER (PDF / WORD / EXCEL / JSON)
  // ============================================================================

  const handleConfirmRevenueExport = async (selection: ExportPrintSelection) => {
    setExportModalOpen(false);
    onChangePaperSize?.(selection.paperSize);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const cleanPeriod = resolvedPeriod.label
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    if (
      selection.mode === 'print' ||
      (selection.format === 'pdf' && selection.dpi === 1200)
    ) {
      await triggerVectorPrintToPdf({
        documentTitle: `Executive-Revenue-Report-${cleanPeriod || 'All'}-${profile.companyName.replace(/\s+/g, '-')}`,
        paperSize: selection.paperSize,
        orientation: selection.orientation,
        docStyle: selection.docStyle,
        hideSeal: !selection.includeSeal,
        dpi: selection.dpi,
      });
      if (selection.mode === 'export') {
        onNotify('Opened 1200 DPI Vector Save-as-PDF financial statement.');
      }
      return;
    }

    if (selection.format === 'pdf') {
      if (exportingPdf) return;
      if (!statementSheetRef.current) {
        onNotify('Financial statement sheet is not ready yet.', 'error');
        return;
      }
      setExportingPdf(true);
      try {
        const filename = `Executive-Financial-Statement-${cleanPeriod || 'Report'}-${dateStamp}.pdf`;
        await exportFinancialStatementToPdf({
          element: statementSheetRef.current,
          filename,
          paperSize: selection.paperSize,
          orientation: selection.orientation,
          quality: printQuality,
          dpi: selection.dpi,
        });
        onNotify(`Exported ${filename} (${selection.dpi} DPI).`);
      } catch (err) {
        onNotify(
          err instanceof Error ? err.message : 'PDF report export failed.',
          'error'
        );
      } finally {
        setExportingPdf(false);
      }
      return;
    }

    if (selection.format === 'excel') {
      downloadExcelSpreadsheet(
        `YouBeeForge-Revenue-Ledger-${dateStamp}`,
        'Revenue Ledger',
        [
          'Invoice ID',
          'Organization',
          'Client Name',
          'Invoice Date',
          'Payment Mode',
          'Currency',
          'Gross Total (INR)',
          'GST (INR)',
          'Collected (INR)',
          'Balance Due (INR)',
          'Status',
        ],
        periodProjects.map((p) => {
          const s = calculateProjectBillingSummary(p);
          return [
            p.id,
            p.businessName || p.clientName,
            p.clientName,
            p.invoiceDate,
            p.paymentMode,
            p.currencyCode,
            s.grandTotal,
            s.gstAmount,
            s.amountPaid,
            s.balanceDue,
            p.paymentStatus,
          ];
        })
      );
      onNotify(`Exported Excel financial ledger (${periodProjects.length} records).`);
      return;
    }

    if (selection.format === 'json') {
      const json = buildRevenueJsonArchive(
        periodProjects,
        profile,
        resolvedPeriod.label
      );
      const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `YouBeeForge-Financial-Archive-${dateStamp}.json`;
      a.click();
      URL.revokeObjectURL(url);
      onNotify(`Exported JSON financial archive (${periodProjects.length} records).`);
      return;
    }

    if (selection.format === 'word') {
      const rowsHtml = periodProjects
        .map((p) => {
          const s = calculateProjectBillingSummary(p);
          return `<tr><td>${escapeHtml(p.id)}</td><td>${escapeHtml(p.businessName || p.clientName)}</td><td>${escapeHtml(formatDateIN(p.invoiceDate))}</td><td>${escapeHtml(formatINR(s.grandTotal))}</td><td>${escapeHtml(formatINR(s.amountPaid))}</td><td>${escapeHtml(formatINR(s.balanceDue))}</td><td>${escapeHtml(p.paymentStatus)}</td></tr>`;
        })
        .join('');
      const bodyHtml = `
        <h1>${escapeHtml(profile.companyName)} — Executive Revenue Statement</h1>
        <p class="meta">Reporting Window: ${escapeHtml(resolvedPeriod.label)} &nbsp;·&nbsp; Generated: ${escapeHtml(dateStamp)} &nbsp;·&nbsp; Realization: ${collectionRate}%</p>
        <h2>Financial Summary (INR)</h2>
        <table>
          <tr><th>Gross Billed</th><td>${escapeHtml(formatINR(kpis.totalGrossRevenue))}</td></tr>
          <tr><th>Net Collected</th><td>${escapeHtml(formatINR(kpis.totalCollected))}</td></tr>
          <tr><th>Pending Receivables</th><td>${escapeHtml(formatINR(kpis.totalPendingBalance))}</td></tr>
          <tr><th>GST Recorded</th><td>${escapeHtml(formatINR(totalTaxCollected))}</td></tr>
        </table>
        <h2>Ledger Schedule (${periodProjects.length} invoices)</h2>
        <table>
          <tr><th>ID</th><th>Client</th><th>Date</th><th>Total</th><th>Paid</th><th>Due</th><th>Status</th></tr>
          ${rowsHtml}
        </table>
      `;
      downloadWordDocument(
        `Executive-Financial-Statement-${cleanPeriod || 'Report'}-${dateStamp}`,
        'Executive Revenue Statement',
        bodyHtml,
        selection.paperSize,
        selection.orientation
      );
      onNotify('Exported executive financial statement Word document (.doc).');
    }
  };

  const generatedDateLabel = formatDateIN(new Date().toISOString().slice(0, 10));

  return (
    <div data-testid="revenue-intelligence-center">
      {/* ====================================================================
          INTERACTIVE EXECUTIVE DASHBOARD (NO-PRINT)
      ==================================================================== */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-6 no-print">
        {/* Header & Export Command Suite */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 border-b border-slate-200 dark:border-white/[0.08] pb-5">
          <div>
            <p className="text-[11px] font-mono text-amber-600 dark:text-amber-400">
              Financial Intelligence · Base INR Accounting Ledger
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-0.5">
              Revenue &amp; Financial Intelligence Center
            </h1>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setExportModalMode('print');
                setExportModalOpen(true);
              }}
              data-testid="revenue-print-statement-btn"
              title="Print Financial Statement"
              aria-label="Print Financial Statement"
              className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-amber-500 hover:bg-amber-400 text-black shadow-sm"
            >
              <Printer className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setExportModalMode('export');
                setExportModalOpen(true);
              }}
              disabled={exportingPdf}
              data-testid="revenue-export-btn"
              title="Export Financial Report (PDF / Word / Excel / JSON)"
              aria-label="Export Financial Report"
              className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] hover:border-emerald-500/60 text-emerald-600 dark:text-emerald-400 disabled:opacity-50"
            >
              {exportingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
              ) : (
                <Download className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onTriggerImport}
              data-testid="revenue-import-btn"
              title="Import Studio Backup JSON"
              aria-label="Import Studio Backup JSON"
              className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] hover:border-amber-500/60 text-slate-700 dark:text-zinc-300"
            >
              <Upload className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onCreateNew}
              data-testid="revenue-new-invoice-btn"
              title="New Invoice"
              aria-label="Create New Invoice"
              className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-slate-900 dark:bg-white/[0.1] hover:bg-slate-800 dark:hover:bg-white/[0.16] text-white"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Period & Date Range Filter Bar */}
        <section className="p-3.5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-zinc-400 mr-1">
              <Calendar className="w-3.5 h-3.5 text-amber-500" />
              <span>Reporting Period:</span>
            </span>
            <div
              role="tablist"
              aria-label="Financial reporting period"
              className="flex flex-wrap items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08]"
            >
              {PERIOD_PRESETS.map((preset) => {
                const active = periodPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`revenue-period-${preset.id}`}
                    onClick={() => setPeriodPreset(preset.id)}
                    className={`h-8 px-2.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-amber-500 text-slate-900 dark:text-black shadow-xs'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {periodPreset === 'custom' ? (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                aria-label="Custom start date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="h-8 px-2.5 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] font-mono text-xs text-slate-900 dark:text-zinc-100"
              />
              <span className="text-xs text-slate-500">to</span>
              <input
                type="date"
                aria-label="Custom end date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="h-8 px-2.5 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] font-mono text-xs text-slate-900 dark:text-zinc-100"
              />
            </div>
          ) : (
            <div className="font-mono text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
              Active Window: <strong className="text-slate-800 dark:text-zinc-200">{resolvedPeriod.label}</strong>
              {' · '}
              {periodProjects.length} {periodProjects.length === 1 ? 'invoice' : 'invoices'}
            </div>
          )}
        </section>

        {/* 4-Card INR Executive KPI Strip */}
        <section aria-label="Revenue key metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] rounded-xl p-5">
            <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Gross Billed (Base INR)
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {formatINR(kpis.totalGrossRevenue)}
            </div>
            <div className="mt-1.5 text-xs text-slate-500 dark:text-zinc-500 tabular-nums">
              {kpis.totalProjects} {kpis.totalProjects === 1 ? 'record' : 'records'} · Tax {formatINR(totalTaxCollected)}
            </div>
          </div>

          <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] rounded-xl p-5">
            <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Net Collected (INR)
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {formatINR(kpis.totalCollected)}
            </div>
            <div className="mt-1.5 text-xs text-slate-500 dark:text-zinc-500 font-mono tabular-nums">
              {collectionRate}% realization rate
            </div>
          </div>

          <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] rounded-xl p-5">
            <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Pending Receivables (INR)
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
              {formatINR(kpis.totalPendingBalance)}
            </div>
            <div className="mt-1.5 text-xs text-slate-500 dark:text-zinc-500">
              Outstanding client balances
            </div>
          </div>

          <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] rounded-xl p-5">
            <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Active Domains Tracked
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {kpis.activeDomainsCount}
            </div>
            <div className="mt-1.5 text-xs text-slate-500 dark:text-zinc-500 tabular-nums">
              {kpis.completedCount} live · {kpis.maintenanceCount} on AMC
            </div>
          </div>
        </section>

        {/* Primary Visual Analytics Row: Revenue Bar/Line + Breakdown Donut */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Monthly Billed vs Collected vs Receivables */}
          <div className="xl:col-span-7 p-5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Monthly Gross Billed, Net Collected &amp; Receivables (INR)
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                Comparison of invoiced revenue, cash receipts, and open balances by month
              </p>
            </div>

            <ExecutiveBarTrendChart
              points={monthlySeries.slice(-8).map((pt) => ({
                key: pt.monthKey,
                label: pt.label,
                primary: pt.billed,
                secondary: pt.collected,
                tertiary: pt.receivables,
              }))}
              primaryLabel="Gross Billed"
              secondaryLabel="Net Collected"
              tertiaryLabel="Receivables"
              primaryColor="#F59E0B"
              secondaryColor="#10B981"
              tertiaryColor="#F43F5E"
              formatValue={(v) => formatINR(v)}
              emptyLabel="No invoiced revenue recorded inside the selected date range."
            />
          </div>

          {/* Revenue Breakdown Donut (Service Category vs Payment Mode) */}
          <div className="xl:col-span-5 p-5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Revenue Composition
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  {breakdownView === 'service'
                    ? 'Share by engineering and recurring service category'
                    : 'Share by client settlement channel'}
                </p>
              </div>
              <div
                role="tablist"
                aria-label="Revenue breakdown mode"
                className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={breakdownView === 'service'}
                  data-testid="revenue-donut-service"
                  onClick={() => setBreakdownView('service')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                    breakdownView === 'service'
                      ? 'bg-white dark:bg-amber-500 text-slate-900 dark:text-black shadow-xs'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Service
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={breakdownView === 'payment_mode'}
                  data-testid="revenue-donut-mode"
                  onClick={() => setBreakdownView('payment_mode')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                    breakdownView === 'payment_mode'
                      ? 'bg-white dark:bg-amber-500 text-slate-900 dark:text-black shadow-xs'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Payment Mode
                </button>
              </div>
            </div>

            <ExecutiveDonutChart
              slices={activeDonutSlices}
              centerValue={formatINR(kpis.totalGrossRevenue)}
              centerLabel={breakdownView === 'service' ? 'Gross INR' : 'Channel Share'}
              formatValue={(v) => formatINR(v)}
              emptyLabel="Create or select invoices within this reporting window to view revenue distribution."
            />
          </div>
        </section>

        {/* Secondary Visual Row: Top Contributing Accounts & Receivables Aging */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Top Clients */}
          <div className="lg:col-span-7 p-5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Top Contributing Client Accounts
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Ranked by gross billed INR volume in selected period
                </p>
              </div>
              <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-500 tabular-nums">
                Top {topClients.length}
              </span>
            </div>

            {topClients.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-zinc-400 py-6 text-center">
                No client account revenue in this reporting window.
              </p>
            ) : (
              <div className="space-y-3">
                {topClients.map((client) => {
                  const widthPct = Math.max(
                    6,
                    Math.round((client.totalBilledInr / maxClientBilled) * 100)
                  );
                  const collectedPct =
                    client.totalBilledInr > 0
                      ? Math.round((client.totalCollectedInr / client.totalBilledInr) * 100)
                      : 0;
                  return (
                    <div key={client.key} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0 truncate">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {client.businessName}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-zinc-500">
                            {' '}· {client.invoiceCount}{' '}
                            {client.invoiceCount === 1 ? 'invoice' : 'invoices'}
                          </span>
                        </div>
                        <div className="font-mono text-xs tabular-nums shrink-0 flex items-center gap-2">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {formatINR(client.totalBilledInr)}
                          </span>
                          {client.pendingInr > 0 ? (
                            <span className="text-[11px] text-amber-600 dark:text-amber-400">
                              Due {formatINR(client.pendingInr)}
                            </span>
                          ) : (
                            <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
                              Settled
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-amber-500/85 relative overflow-hidden"
                          style={{ width: `${widthPct}%` }}
                        >
                          <div
                            className="h-full bg-emerald-500"
                            style={{ width: `${collectedPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Outstanding Receivables Aging */}
          <div className="lg:col-span-5 p-5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Receivables Aging Schedule
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Open balances grouped by days past invoice due date
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                {formatINR(totalAgingReceivables)}
              </span>
            </div>

            <div className="space-y-3">
              {agingBuckets.map((bucket) => {
                const barPct =
                  totalAgingReceivables > 0
                    ? Math.round((bucket.amountInr / totalAgingReceivables) * 100)
                    : 0;
                return (
                  <div key={bucket.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-700 dark:text-zinc-300">
                        {bucket.label}
                      </span>
                      <span className="font-mono tabular-nums text-slate-900 dark:text-white font-semibold">
                        {formatINR(bucket.amountInr)}{' '}
                        <span className="text-[11px] font-normal text-slate-500 dark:text-zinc-500">
                          ({bucket.invoiceCount})
                        </span>
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-200"
                        style={{
                          width: `${bucket.amountInr > 0 ? Math.max(4, barPct) : 0}%`,
                          backgroundColor: bucket.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Client Database Ledger Table */}
        <section className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ledger by ID, client, website, domain, or currency…"
                aria-label="Search client ledger"
                className="w-full h-9 pl-9 pr-3 text-xs bg-slate-50 dark:bg-[#0D0D10] text-slate-900 dark:text-zinc-100 border border-slate-200 dark:border-white/[0.1] rounded-lg focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 p-0.5 bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08] rounded-lg">
              {PAYMENT_FILTERS.map((status) => {
                const active = paymentFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setPaymentFilter(status)}
                    className={`h-8 px-2.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-amber-500 text-slate-900 dark:text-black shadow-xs'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {status === 'Partial / Advance Paid' ? 'Partial' : status}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#111114] text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                  <th className="py-3 px-4 whitespace-nowrap">Invoice / Client</th>
                  <th className="py-3 px-4 whitespace-nowrap">Website &amp; Domain</th>
                  <th className="py-3 px-4 whitespace-nowrap">Date &amp; Mode</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Total (INR)</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Tax</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Balance Due</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                {filteredProjects.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-12 px-6 text-center text-slate-500 dark:text-zinc-400"
                    >
                      {projects.length === 0
                        ? 'No client billing records saved yet. Create a new invoice or import a studio backup JSON.'
                        : 'No invoices match your active reporting window or filter.'}
                    </td>
                  </tr>
                ) : (
                  filteredProjects.map((project) => {
                    const summary = calculateProjectBillingSummary(project);
                    const mc = calculateProjectMultiCurrencyBilling(project);
                    const isPaid = project.paymentStatus === 'Paid in Full';

                    return (
                      <tr
                        key={project.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="font-mono text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
                            {project.id}
                          </div>
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {project.businessName || project.clientName || 'Untitled Client'}
                          </div>
                          {project.clientName && project.businessName && (
                            <div className="text-[11px] text-slate-500 dark:text-zinc-500">
                              {project.clientName}
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-800 dark:text-zinc-200">
                            {project.websiteName || '—'}
                          </div>
                          <div className="font-mono text-[11px] text-slate-500 dark:text-zinc-500">
                            {project.domainName || '—'}
                          </div>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-mono text-slate-800 dark:text-zinc-200 tabular-nums">
                            {formatDateIN(project.invoiceDate)}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-zinc-500">
                            {project.paymentMode} · {project.currencyCode}
                          </div>
                        </td>

                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                            {formatINR(summary.grandTotal)}
                          </div>
                          {project.currencyCode !== 'INR' && (
                            <div className="font-mono text-[10px] text-slate-500 dark:text-zinc-400 tabular-nums">
                              {formatMoney(mc.convertedGrandTotal, project.currencyCode)}
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-4 text-right whitespace-nowrap font-mono text-slate-600 dark:text-zinc-400 tabular-nums">
                          {summary.gstAmount > 0 ? formatINR(summary.gstAmount) : '—'}
                        </td>

                        <td className="py-3 px-4 text-right whitespace-nowrap font-mono font-semibold tabular-nums">
                          <span
                            className={
                              summary.balanceDue > 0
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                            }
                          >
                            {formatINR(summary.balanceDue)}
                          </span>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`font-medium ${
                              isPaid
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : project.paymentStatus === 'Partial / Advance Paid'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {project.paymentStatus}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => onPrintProject(project)}
                              data-testid={`ledger-print-${project.id}`}
                              title="Print Project Dossier"
                              aria-label={`Print ${project.id}`}
                              className="ybf-icon-btn h-8 w-8 inline-flex items-center justify-center text-black bg-amber-500 hover:bg-amber-400 rounded-lg"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => onEditProject(project)}
                              title="Edit in Billing Composer"
                              aria-label={`Edit ${project.id}`}
                              className="ybf-icon-btn h-8 w-8 inline-flex items-center justify-center text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/60 rounded-lg"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>

                            {!isPaid && (
                              <button
                                type="button"
                                onClick={() => onMarkPaid(project.id)}
                                title="Mark Paid in Full"
                                aria-label={`Mark ${project.id} Paid`}
                                className="ybf-icon-btn h-8 w-8 inline-flex items-center justify-center text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 hover:bg-emerald-100 dark:hover:bg-emerald-950/50 rounded-lg"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => setPendingDelete(project)}
                              title="Delete Record"
                              aria-label={`Delete record ${project.id}`}
                              className="ybf-icon-btn h-8 w-8 inline-flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <ExportPrintStudioModal
          open={exportModalOpen}
          context="admin"
          mode={exportModalMode}
          title="Revenue & Financial Export"
          subtitle={`${resolvedPeriod.label} · ${periodProjects.length} invoices`}
          initialPaperSize={paperSize}
          onClose={() => setExportModalOpen(false)}
          onConfirm={(sel) => void handleConfirmRevenueExport(sel)}
        />

        <ConfirmModal
          open={Boolean(pendingDelete)}
          title="Delete Client Record?"
          description={`Permanently delete invoice record "${
            pendingDelete?.businessName || pendingDelete?.clientName || pendingDelete?.id || ''
          }" from the ledger?`}
          confirmLabel="Delete Record"
          destructive
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => {
            if (pendingDelete) {
              onDeleteProject(pendingDelete.id);
            }
            setPendingDelete(null);
          }}
        />
      </div>

      {/* ====================================================================
          CRISP WHITE PRINT & PDF EXECUTIVE FINANCIAL STATEMENT
          (Rendered off-screen for PDF capture & visible on @media print)
      ==================================================================== */}
      <div className="fixed -left-[12000px] top-0 print:static print:left-auto print:block w-[794px] print:w-full bg-white text-slate-900">
        <div
          ref={statementSheetRef}
          data-testid="executive-financial-statement"
          className="relative bg-white text-[#0F172A] space-y-5 font-sans"
          style={{ padding: '14mm' }}
        >
          <Document3DBorderOverlay insetMm={10} />

          {/* Formal Executive Royal Navy & Gold Statement Header */}
          <div className="relative z-10 space-y-2">
            <div
              className="rounded-lg px-5 py-4 text-white flex items-start justify-between gap-4"
              style={{
                background:
                  'linear-gradient(135deg, #0F172A 0%, #1E3A8A 70%, #1D4ED8 100%)',
              }}
            >
              <div>
                <div className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#FCD34D] font-bold">
                  {profile.companyName} · Commercial Financial Reporting
                </div>
                <h2 className="text-xl font-extrabold tracking-tight text-white mt-1">
                  Executive Revenue &amp; Receivables Report
                </h2>
                <p className="text-[11px] text-blue-100 mt-1">
                  Reporting Period: <strong className="text-white">{resolvedPeriod.label}</strong>
                  {' · '}
                  Generated: <strong className="font-mono text-white">{generatedDateLabel}</strong>
                </p>
              </div>
              <div className="text-right text-[10.5px] text-blue-100 space-y-0.5 shrink-0">
                <div className="font-bold text-white">{profile.authorizedSignatory}</div>
                <div>{profile.jurisdiction}</div>
                <div className="font-mono">{profile.email}</div>
                <div className="font-mono">{profile.phone}</div>
              </div>
            </div>
            <div className="h-[1.5px] w-full bg-[#D97706]" />
          </div>

          {/* KPI Summary Strip */}
          <div className="grid grid-cols-4 gap-3">
            <div className="border border-slate-200 rounded-lg p-3 bg-slate-50">
              <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                Gross Billed (INR)
              </div>
              <div className="font-mono text-lg font-bold text-slate-900 mt-1 tabular-nums">
                {formatINR(kpis.totalGrossRevenue)}
              </div>
            </div>
            <div className="border border-slate-200 rounded-lg p-3 bg-slate-50">
              <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                Net Collected
              </div>
              <div className="font-mono text-lg font-bold text-emerald-700 mt-1 tabular-nums">
                {formatINR(kpis.totalCollected)}
              </div>
            </div>
            <div className="border border-slate-200 rounded-lg p-3 bg-slate-50">
              <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                Pending Receivables
              </div>
              <div className="font-mono text-lg font-bold text-amber-700 mt-1 tabular-nums">
                {formatINR(kpis.totalPendingBalance)}
              </div>
            </div>
            <div className="border border-slate-200 rounded-lg p-3 bg-slate-50">
              <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                Tax / Realization
              </div>
              <div className="font-mono text-lg font-bold text-slate-900 mt-1 tabular-nums">
                {collectionRate}%
              </div>
              <div className="font-mono text-[10px] text-slate-500 tabular-nums">
                GST {formatINR(totalTaxCollected)}
              </div>
            </div>
          </div>

          {/* Service Category & Payment Mode Breakdown Tables */}
          <div className="grid grid-cols-2 gap-4">
            <div className="border border-slate-200 rounded-lg p-3.5">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                Revenue by Service Category
              </h3>
              <table className="w-full text-[11px]">
                <tbody className="divide-y divide-slate-100">
                  {serviceBreakdown.length === 0 ? (
                    <tr>
                      <td className="py-1.5 text-slate-500">No entries in period</td>
                    </tr>
                  ) : (
                    serviceBreakdown.map((item) => (
                      <tr key={item.id}>
                        <td className="py-1.5 text-slate-700">{item.label}</td>
                        <td className="py-1.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                          {formatINR(item.value)}
                        </td>
                        <td className="py-1.5 text-right font-mono text-slate-500 w-10 tabular-nums">
                          {item.percentage}%
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="border border-slate-200 rounded-lg p-3.5">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                Settlement Channels
              </h3>
              <table className="w-full text-[11px]">
                <tbody className="divide-y divide-slate-100">
                  {paymentModeBreakdown.length === 0 ? (
                    <tr>
                      <td className="py-1.5 text-slate-500">No entries in period</td>
                    </tr>
                  ) : (
                    paymentModeBreakdown.map((item) => (
                      <tr key={item.id}>
                        <td className="py-1.5 text-slate-700">{item.label}</td>
                        <td className="py-1.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                          {formatINR(item.value)}
                        </td>
                        <td className="py-1.5 text-right font-mono text-slate-500 w-10 tabular-nums">
                          {item.percentage}%
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Itemized Commercial Ledger Table */}
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              Itemized Commercial Ledger ({periodProjects.length} Records)
            </h3>
            <table className="w-full border-collapse text-[11px] border border-[#CBD5E1]">
              <thead>
                <tr className="bg-[#EFF6FF] text-[#1E3A8A] border-b-2 border-[#1E3A8A]">
                  <th className="py-2 px-2.5 text-left font-bold">Invoice ID</th>
                  <th className="py-2 px-2.5 text-left font-bold">Date</th>
                  <th className="py-2 px-2.5 text-left font-bold">Client / Organization</th>
                  <th className="py-2 px-2.5 text-left font-bold">Mode</th>
                  <th className="py-2 px-2.5 text-right font-bold">Total (INR)</th>
                  <th className="py-2 px-2.5 text-right font-bold">Paid (INR)</th>
                  <th className="py-2 px-2.5 text-right font-bold">Pending (INR)</th>
                  <th className="py-2 px-2.5 text-left font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {periodProjects.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-5 text-center text-slate-500">
                      No billing records recorded inside {resolvedPeriod.label}.
                    </td>
                  </tr>
                ) : (
                  periodProjects.map((project, idx) => {
                    const s = calculateProjectBillingSummary(project);
                    return (
                      <tr key={project.id} className={idx % 2 === 1 ? 'bg-[#F8FAFC]' : 'bg-white'}>
                        <td className="py-1.5 px-2.5 font-mono font-semibold text-[#1E3A8A]">
                          {project.id}
                        </td>
                        <td className="py-1.5 px-2.5 font-mono text-slate-700 tabular-nums">
                          {formatDateIN(project.invoiceDate)}
                        </td>
                        <td className="py-1.5 px-2.5 text-[#0F172A] font-medium">
                          {project.businessName || project.clientName}
                        </td>
                        <td className="py-1.5 px-2.5 text-slate-700">
                          {project.paymentMode}
                        </td>
                        <td className="py-1.5 px-2.5 text-right font-mono font-semibold text-[#0F172A] tabular-nums">
                          {formatINR(s.grandTotal)}
                        </td>
                        <td className="py-1.5 px-2.5 text-right font-mono text-[#047857] tabular-nums">
                          {formatINR(s.amountPaid)}
                        </td>
                        <td className="py-1.5 px-2.5 text-right font-mono text-[#B45309] tabular-nums">
                          {formatINR(s.balanceDue)}
                        </td>
                        <td className="py-1.5 px-2.5 text-slate-700">
                          {project.paymentStatus}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Settlement & Authorization Footer */}
          <div className="pt-4 border-t border-slate-300 flex items-end justify-between text-[10px] text-slate-600">
            <div className="space-y-0.5">
              <div className="font-semibold text-slate-900">
                Settlement Account: {profile.bankName} · A/C {profile.bankAccountNumber} · IFSC {profile.bankIfsc}
              </div>
              <div>UPI ID: {profile.upiId} · Base Accounting Currency: Indian Rupee (INR)</div>
            </div>
            <div className="text-right">
              <div className="font-semibold text-slate-900">{profile.authorizedSignatory}</div>
              <div>Authorized Signatory · {profile.companyName}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
