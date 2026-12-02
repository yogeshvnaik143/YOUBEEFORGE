import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileEdit,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { PaymentStatus, ProjectRecord } from '../types/studio';
import {
  calculateBillingSummary,
  calculateDashboardKPIs,
  calculateMonthlyRevenue,
  formatDateIN,
  formatINR,
} from '../utils/billing';

interface RevenueDashboardViewProps {
  projects: ProjectRecord[];
  onEditProject: (project: ProjectRecord) => void;
  onMarkPaid: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onCreateNew: () => void;
}

export const RevenueDashboardView: React.FC<RevenueDashboardViewProps> = ({
  projects,
  onEditProject,
  onMarkPaid,
  onDeleteProject,
  onCreateNew,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const kpis = useMemo(() => calculateDashboardKPIs(projects), [projects]);
  const monthlySeries = useMemo(
    () => calculateMonthlyRevenue(projects),
    [projects]
  );

  const maxMonthlyAmount = useMemo(() => {
    const maxVal = monthlySeries.reduce(
      (max, pt) => Math.max(max, pt.billed, pt.collected),
      0
    );
    return maxVal > 0 ? maxVal : 1;
  }, [monthlySeries]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const sorted = [...projects].sort((a, b) =>
      (b.invoiceDate || '').localeCompare(a.invoiceDate || '')
    );
    if (!q) return sorted;
    return sorted.filter(
      (p) =>
        (p.clientName || '').toLowerCase().includes(q) ||
        (p.businessName || '').toLowerCase().includes(q) ||
        (p.domainName || '').toLowerCase().includes(q) ||
        (p.websiteName || '').toLowerCase().includes(q) ||
        (p.id || '').toLowerCase().includes(q)
    );
  }, [projects, searchQuery]);

  const paymentStatusStyle = (status: PaymentStatus) => {
    if (status === 'Paid in Full') return 'text-emerald-700 font-semibold';
    if (status === 'Partial / Advance Paid') return 'text-amber-800 font-semibold';
    return 'text-rose-700 font-semibold';
  };

  return (
    <section className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 space-y-6 no-print">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Revenue &amp; Client Ledger
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Live financial summary, monthly collections breakdown, and searchable billing database in INR.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          New Client Invoice
        </button>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            Total Gross Revenue
          </div>
          <div
            className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums"
            data-testid="kpi-gross-revenue"
          >
            {formatINR(kpis.totalGrossRevenue)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Sum of grand totals across {kpis.totalProjects}{' '}
            {kpis.totalProjects === 1 ? 'project' : 'projects'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            Total Collected / Paid
          </div>
          <div
            className="mt-2 font-mono text-2xl font-bold text-emerald-700 tabular-nums"
            data-testid="kpi-collected"
          >
            {formatINR(kpis.totalCollected)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {kpis.totalGrossRevenue > 0
              ? `${Math.round(
                  (kpis.totalCollected / kpis.totalGrossRevenue) * 100
                )}% realization rate`
              : 'No payments logged yet'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            Pending Balance Due
          </div>
          <div
            className="mt-2 font-mono text-2xl font-bold text-amber-700 tabular-nums"
            data-testid="kpi-pending"
          >
            {formatINR(kpis.totalPendingBalance)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Outstanding client receivables
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            Websites Built &amp; Active Domains
          </div>
          <div
            className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums"
            data-testid="kpi-projects-count"
          >
            {kpis.totalProjects}{' '}
            <span className="text-sm font-normal text-slate-500">
              / {kpis.activeDomainsCount} domains
            </span>
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {kpis.completedCount} Completed · {kpis.inProgressCount} In Progress
          </div>
        </div>
      </div>

      {/* Monthly Revenue Breakdown Bar Chart (Pure HTML/CSS) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Monthly Revenue Breakdown
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Collected cashflow vs. total invoiced amount by billing month.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-900" aria-hidden="true" />
              Collected (₹)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-300" aria-hidden="true" />
              Total Billed (₹)
            </span>
          </div>
        </div>

        {monthlySeries.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            Save a client invoice from the Document Studio to visualize monthly collections.
          </div>
        ) : (
          <div
            className="relative mt-6 h-60 flex items-end gap-4 sm:gap-8 overflow-x-auto pb-2 pt-6 px-2"
            data-testid="monthly-revenue-chart"
          >
            {/* Subtle horizontal guide lines */}
            <div
              className="pointer-events-none absolute inset-x-2 top-6 bottom-12 flex flex-col justify-between"
              aria-hidden="true"
            >
              <div className="border-t border-dashed border-slate-200/80" />
              <div className="border-t border-dashed border-slate-200/80" />
              <div className="border-t border-dashed border-slate-200/80" />
              <div className="border-t border-slate-200" />
            </div>

            {monthlySeries.map((point) => {
              const billedPct = Math.max(
                6,
                Math.round((point.billed / maxMonthlyAmount) * 100)
              );
              const collectedPct =
                point.collected > 0
                  ? Math.max(6, Math.round((point.collected / maxMonthlyAmount) * 100))
                  : 2;

              return (
                <div
                  key={point.monthKey}
                  className="relative z-10 flex-1 min-w-[108px] max-w-[172px] h-full flex flex-col justify-end"
                >
                  <div className="text-center font-mono text-[11px] font-semibold text-slate-900 tabular-nums mb-1.5">
                    {formatINR(point.collected)}
                  </div>
                  <div className="flex-1 flex items-end justify-center gap-2 pb-0.5">
                    <div
                      title={`${point.label} Collected: ${formatINR(point.collected)}`}
                      className="w-8 sm:w-10 bg-slate-900 rounded-t transition-all duration-200"
                      style={{ height: `${collectedPct}%` }}
                    />
                    <div
                      title={`${point.label} Billed: ${formatINR(point.billed)}`}
                      className="w-8 sm:w-10 bg-slate-300 rounded-t transition-all duration-200"
                      style={{ height: `${billedPct}%` }}
                    />
                  </div>
                  <div className="mt-2.5 text-center">
                    <div className="text-xs font-semibold text-slate-800">
                      {point.label}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                      Billed {formatINR(point.billed)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive Client & Billing Ledger Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Client &amp; Billing Ledger
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Search invoices, settle pending balances, or load any client back into the A4 studio.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search client, business, or domain..."
              aria-label="Search client or domain"
              className="w-full min-h-[40px] pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
            />
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-800">
              Your client ledger is currently empty.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Create and save your first client project in the Document Studio to start tracking invoices and collections.
            </p>
            <button
              type="button"
              onClick={onCreateNew}
              className="mt-4 min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Create New Client Invoice
            </button>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            No matching client or domain found for &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-3 px-4 font-semibold whitespace-nowrap">Invoice ID</th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap">Date</th>
                  <th className="py-3 px-4 font-semibold">Client &amp; Business</th>
                  <th className="py-3 px-4 font-semibold">Domain</th>
                  <th className="py-3 px-4 font-semibold text-right whitespace-nowrap">
                    Total (₹)
                  </th>
                  <th className="py-3 px-4 font-semibold text-right whitespace-nowrap">
                    Paid (₹)
                  </th>
                  <th className="py-3 px-4 font-semibold text-right whitespace-nowrap">
                    Balance Due (₹)
                  </th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 font-semibold text-right whitespace-nowrap">
                    Quick Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProjects.map((project) => {
                  const summary = calculateBillingSummary(
                    project.lineItems,
                    project.discount,
                    project.amountPaid
                  );
                  const isPaidFull =
                    project.paymentStatus === 'Paid in Full' &&
                    summary.balanceDue === 0;
                  const labelName =
                    project.businessName || project.clientName || project.id;
                  const isConfirming = confirmDeleteId === project.id;

                  return (
                    <tr
                      key={project.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                        {project.id}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap tabular-nums">
                        {formatDateIN(project.invoiceDate)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">
                          {project.businessName || '—'}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {project.clientName || '—'}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">
                        {project.domainName || '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatINR(summary.grandTotal)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-emerald-700 tabular-nums whitespace-nowrap">
                        {formatINR(summary.amountPaid)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-amber-800 tabular-nums whitespace-nowrap">
                        {formatINR(summary.balanceDue)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={paymentStatusStyle(project.paymentStatus)}>
                          {project.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEditProject(project)}
                            aria-label={`Edit and re-print ${labelName}`}
                            className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-100 transition-colors"
                          >
                            <FileEdit className="w-3 h-3" />
                            Edit / Re-Print
                          </button>

                          {!isPaidFull && (
                            <button
                              type="button"
                              onClick={() => onMarkPaid(project.id)}
                              aria-label={`Mark ${labelName} as paid`}
                              className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md hover:bg-emerald-100 transition-colors"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              Mark Paid
                            </button>
                          )}

                          {isConfirming ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDeleteId(null);
                                  onDeleteProject(project.id);
                                }}
                                aria-label={`Confirm delete ${labelName}`}
                                className="min-h-[34px] px-2.5 py-1 text-[11px] font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-md transition-colors"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-[34px] px-2 py-1 text-[11px] font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(project.id)}
                              aria-label={`Delete ${labelName}`}
                              className="min-w-[34px] min-h-[34px] flex items-center justify-center text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-md transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
