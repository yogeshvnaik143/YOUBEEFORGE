import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type { PaymentStatus, ProjectRecord } from '../types/studio';
import {
  calculateBillingSummary,
  calculateDashboardKPIs,
  calculateMonthlyRevenue,
  formatDateIN,
  formatINR,
} from '../utils/billing';
import { calculateMultiCurrencyBilling, formatMoney } from '../utils/currency';
import { ConfirmModal } from './ConfirmModal';

interface RevenueDashboardViewProps {
  projects: ProjectRecord[];
  onEditProject: (project: ProjectRecord) => void;
  onPrintProject: (project: ProjectRecord) => void;
  onMarkPaid: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onCreateNew: () => void;
  onExportBackup: () => void;
  onTriggerImport: () => void;
  onLoadDemoData: () => void;
}

const PAYMENT_FILTERS: ReadonlyArray<'All' | PaymentStatus> = [
  'All',
  'Paid in Full',
  'Partial / Advance Paid',
  'Unpaid',
];

export const RevenueDashboardView: React.FC<RevenueDashboardViewProps> = ({
  projects,
  onEditProject,
  onPrintProject,
  onMarkPaid,
  onDeleteProject,
  onCreateNew,
  onExportBackup,
  onTriggerImport,
  onLoadDemoData,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'All' | PaymentStatus>('All');
  const [pendingDelete, setPendingDelete] = useState<ProjectRecord | null>(null);

  const kpis = useMemo(() => calculateDashboardKPIs(projects), [projects]);
  const monthlyData = useMemo(() => calculateMonthlyRevenue(projects), [projects]);

  const maxMonthlyBilled = useMemo(
    () => Math.max(1, ...monthlyData.map((m) => m.billed)),
    [monthlyData]
  );

  const collectionRate =
    kpis.totalGrossRevenue > 0
      ? Math.round((kpis.totalCollected / kpis.totalGrossRevenue) * 100)
      : 0;

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (paymentFilter !== 'All' && p.paymentStatus !== paymentFilter) return false;
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q) ||
        p.businessName.toLowerCase().includes(q) ||
        p.websiteName.toLowerCase().includes(q) ||
        p.domainName.toLowerCase().includes(q) ||
        p.currencyCode.toLowerCase().includes(q)
      );
    });
  }, [projects, searchQuery, paymentFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 no-print">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 dark:border-[#1F1F1F] pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Revenue Analytics &amp; Client Ledger
          </h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
            Internal INR accounting summary and client database with direct 1-click A4 printing on every row.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCreateNew}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-black bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New Invoice</span>
          </button>

          <button
            type="button"
            onClick={onExportBackup}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/60 rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={onTriggerImport}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/60 rounded-lg transition-colors whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
          </button>

          <button
            type="button"
            onClick={onLoadDemoData}
            data-testid="ledger-load-demo-btn"
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/60 rounded-lg transition-colors whitespace-nowrap"
          >
            <Database className="w-3.5 h-3.5 text-amber-500" />
            <span>Load Demo Data</span>
          </button>
        </div>
      </div>

      {/* INR KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Gross Billed (Base INR)
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatINR(kpis.totalGrossRevenue)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-zinc-500">
            {kpis.totalProjects} client {kpis.totalProjects === 1 ? 'record' : 'records'}
          </div>
        </div>

        <div className="bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Total Collected (INR)
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatINR(kpis.totalCollected)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-zinc-500 font-mono tabular-nums">
            {collectionRate}% realization rate
          </div>
        </div>

        <div className="bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl p-5">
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

        <div className="bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Active Domains Tracked
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {kpis.activeDomainsCount}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-zinc-500">
            {kpis.completedCount} live · {kpis.maintenanceCount} on AMC
          </div>
        </div>
      </div>

      {/* Monthly Revenue Chart */}
      {monthlyData.length > 0 && (
        <section className="bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Monthly Revenue Trend (INR)
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Billed total vs. collected receipts by invoice month
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-slate-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/80" />
                Billed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                Collected
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 items-end pt-2">
            {monthlyData.slice(-6).map((point) => {
              const billedPct = Math.max(8, Math.round((point.billed / maxMonthlyBilled) * 100));
              const collectedPct = Math.max(
                point.collected > 0 ? 6 : 0,
                Math.round((point.collected / maxMonthlyBilled) * 100)
              );
              return (
                <div key={point.monthKey} className="space-y-2">
                  <div className="h-28 flex items-end justify-center gap-2 px-2 bg-slate-50 dark:bg-[#121212] border border-slate-100 dark:border-[#1F1F1F] rounded-xl pt-3 pb-2">
                    <div
                      className="w-5 bg-amber-500/80 rounded-t"
                      style={{ height: `${billedPct}%` }}
                      title={`Billed: ${formatINR(point.billed)}`}
                    />
                    <div
                      className="w-5 bg-emerald-500 rounded-t"
                      style={{ height: `${collectedPct}%` }}
                      title={`Collected: ${formatINR(point.collected)}`}
                    />
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      {point.label}
                    </div>
                    <div className="font-mono text-[10px] text-slate-500 dark:text-zinc-400 tabular-nums">
                      {formatINR(point.billed)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Client Database Ledger Table */}
      <section className="bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-[#1F1F1F] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ledger by ID, client, website, domain, or currency..."
              aria-label="Search client ledger"
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-[#121212] text-slate-900 dark:text-zinc-100 border border-slate-200 dark:border-[#1F1F1F] rounded-lg focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] rounded-lg">
            {PAYMENT_FILTERS.map((status) => {
              const active = paymentFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setPaymentFilter(status)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-[#1F1F1F] text-slate-900 dark:text-amber-400 shadow-sm dark:shadow-none'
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
              <tr className="border-b border-slate-200 dark:border-[#1F1F1F] bg-slate-50 dark:bg-[#121212] text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                <th className="py-3 px-4 whitespace-nowrap">Invoice / Client</th>
                <th className="py-3 px-4 whitespace-nowrap">Website &amp; Domain</th>
                <th className="py-3 px-4 whitespace-nowrap">Date &amp; Mode</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Total (INR)</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Balance Due</th>
                <th className="py-3 px-4 whitespace-nowrap">Status</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#1F1F1F]">
              {filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 px-6 text-center text-slate-500 dark:text-zinc-400">
                    {projects.length === 0
                      ? 'No client billing records saved yet. Create a new invoice or click Load Demo Data.'
                      : 'No records match your current search or filter.'}
                  </td>
                </tr>
              ) : (
                filteredProjects.map((project) => {
                  const summary = calculateBillingSummary(
                    project.lineItems,
                    project.discount,
                    project.amountPaid
                  );
                  const mc = calculateMultiCurrencyBilling(
                    project.lineItems,
                    project.discount,
                    project.amountPaid,
                    project.currencyCode,
                    project.exchangeRateToInr,
                    project.exchangeMarkupPercent
                  );
                  const isPaid = project.paymentStatus === 'Paid in Full';

                  return (
                    <tr
                      key={project.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-[#121212] transition-colors"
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
                            className="min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-black bg-amber-500 hover:bg-amber-400 rounded-md transition-colors"
                          >
                            <Printer className="w-3 h-3" />
                            <span>Print</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onEditProject(project)}
                            className="min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/60 rounded-md transition-colors"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Edit</span>
                          </button>

                          {!isPaid && (
                            <button
                              type="button"
                              onClick={() => onMarkPaid(project.id)}
                              className="min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 hover:bg-emerald-100 dark:hover:bg-emerald-950/50 rounded-md transition-colors"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Mark Paid</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setPendingDelete(project)}
                            aria-label={`Delete record ${project.id}`}
                            className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-md transition-colors"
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

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete Client Record"
        description={`Permanently delete invoice record "${
          pendingDelete?.businessName || pendingDelete?.clientName || pendingDelete?.id || ''
        }" from the ledger?`}
        confirmLabel="Delete Record"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            onDeleteProject(pendingDelete.id);
          }
          setPendingDelete(null);
        }}
      />
    </div>
  );
};
