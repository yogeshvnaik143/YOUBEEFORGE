import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FolderOpen,
  MoreHorizontal,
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
import { ConfirmModal } from './ConfirmModal';
import { DropdownMenu } from './DropdownMenu';

interface RevenueDashboardViewProps {
  projects: ProjectRecord[];
  onEditProject: (project: ProjectRecord) => void;
  onMarkPaid: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onDeleteAllProjects: () => void;
  onCreateNew: () => void;
}

export const RevenueDashboardView: React.FC<RevenueDashboardViewProps> = ({
  projects,
  onEditProject,
  onMarkPaid,
  onDeleteProject,
  onDeleteAllProjects,
  onCreateNew,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingDeleteProject, setPendingDeleteProject] =
    useState<ProjectRecord | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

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
    if (status === 'Paid in Full') return 'text-emerald-700 font-medium';
    if (status === 'Partial / Advance Paid') return 'text-amber-700 font-medium';
    return 'text-rose-700 font-medium';
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-6 no-print">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Finance
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Revenue overview, monthly collections, and client billing ledger.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={onCreateNew}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            New Invoice
          </button>

          {projects.length > 0 && (
            <DropdownMenu
              trigger={<MoreHorizontal className="w-4 h-4" />}
              triggerAriaLabel="Ledger options"
              menuWidthClass="w-48"
              sections={[
                {
                  id: 'danger',
                  items: [
                    {
                      id: 'clear-all-ledger',
                      label: 'Clear All Records',
                      icon: <Trash2 className="w-3.5 h-3.5" />,
                      destructive: true,
                      onSelect: () => setConfirmClearAll(true),
                    },
                  ],
                },
              ]}
            />
          )}
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">
            Gross Revenue
          </div>
          <div
            className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums"
            data-testid="kpi-gross-revenue"
          >
            {formatINR(kpis.totalGrossRevenue)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {kpis.totalProjects}{' '}
            {kpis.totalProjects === 1 ? 'project' : 'projects'}
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Collected</div>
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
                )}% collected`
              : 'No payments recorded'}
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">
            Balance Due
          </div>
          <div
            className="mt-2 font-mono text-2xl font-bold text-amber-700 tabular-nums"
            data-testid="kpi-pending"
          >
            {formatINR(kpis.totalPendingBalance)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Outstanding receivables
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">
            Active Projects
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

      {/* Monthly Revenue Chart */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-900">
            Monthly Revenue
          </h2>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-xs bg-slate-900"
                aria-hidden="true"
              />
              Collected
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-xs bg-slate-300"
                aria-hidden="true"
              />
              Invoiced
            </span>
          </div>
        </div>

        {monthlySeries.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            No monthly billing data available.
          </div>
        ) : (
          <div
            className="relative mt-6 h-56 flex items-end gap-4 sm:gap-8 overflow-x-auto pb-2 pt-6 px-2"
            data-testid="monthly-revenue-chart"
          >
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
                  ? Math.max(
                      6,
                      Math.round((point.collected / maxMonthlyAmount) * 100)
                    )
                  : 2;

              return (
                <div
                  key={point.monthKey}
                  className="relative z-10 flex-1 min-w-[104px] max-w-[164px] h-full flex flex-col justify-end"
                >
                  <div className="text-center font-mono text-[11px] font-semibold text-slate-900 tabular-nums mb-1.5">
                    {formatINR(point.collected)}
                  </div>
                  <div className="flex-1 flex items-end justify-center gap-2 pb-0.5">
                    <div
                      title={`${point.label} Collected: ${formatINR(point.collected)}`}
                      className="w-8 sm:w-9 bg-slate-900 rounded-t transition-all duration-200"
                      style={{ height: `${collectedPct}%` }}
                    />
                    <div
                      title={`${point.label} Invoiced: ${formatINR(point.billed)}`}
                      className="w-8 sm:w-9 bg-slate-300 rounded-t transition-all duration-200"
                      style={{ height: `${billedPct}%` }}
                    />
                  </div>
                  <div className="mt-2.5 text-center">
                    <div className="text-xs font-medium text-slate-800">
                      {point.label}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                      {formatINR(point.billed)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Client Billing Ledger Table */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-2xs">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Client Ledger
          </h2>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search client, domain, or ID"
              aria-label="Search client ledger"
              className="w-full min-h-[38px] pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
            />
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-800">
              No billing records
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Saved client projects and invoices will appear here.
            </p>
            <button
              type="button"
              onClick={onCreateNew}
              className="mt-4 min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              New Invoice
            </button>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            No matching records for &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500">
                  <th className="py-3 px-4 font-medium whitespace-nowrap">ID</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Date</th>
                  <th className="py-3 px-4 font-medium">Client</th>
                  <th className="py-3 px-4 font-medium">Domain</th>
                  <th className="py-3 px-4 font-medium text-right whitespace-nowrap">
                    Total
                  </th>
                  <th className="py-3 px-4 font-medium text-right whitespace-nowrap">
                    Paid
                  </th>
                  <th className="py-3 px-4 font-medium text-right whitespace-nowrap">
                    Balance
                  </th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 font-medium text-right whitespace-nowrap">
                    Actions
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

                  return (
                    <tr
                      key={project.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono font-medium text-slate-900 whitespace-nowrap">
                        {project.id}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap tabular-nums">
                        {formatDateIN(project.invoiceDate)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">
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
                      <td className="py-3 px-4 text-right font-mono font-semibold text-amber-700 tabular-nums whitespace-nowrap">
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
                            aria-label={`Open ${labelName}`}
                            className="min-h-[32px] px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-md transition-colors"
                          >
                            Open
                          </button>

                          <DropdownMenu
                            trigger={<MoreHorizontal className="w-4 h-4" />}
                            triggerAriaLabel={`More actions for ${labelName}`}
                            triggerClassName="min-w-[32px] min-h-[32px] inline-flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                            menuWidthClass="w-44"
                            sections={[
                              {
                                id: 'actions',
                                items: [
                                  {
                                    id: 'open',
                                    label: 'Open in Workspace',
                                    icon: <FolderOpen className="w-3.5 h-3.5" />,
                                    onSelect: () => onEditProject(project),
                                  },
                                  ...(!isPaidFull
                                    ? [
                                        {
                                          id: 'mark-paid',
                                          label: 'Mark as Paid',
                                          icon: (
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                          ),
                                          onSelect: () => onMarkPaid(project.id),
                                        },
                                      ]
                                    : []),
                                ],
                              },
                              {
                                id: 'danger',
                                items: [
                                  {
                                    id: 'delete',
                                    label: 'Delete Record',
                                    icon: <Trash2 className="w-3.5 h-3.5" />,
                                    destructive: true,
                                    onSelect: () =>
                                      setPendingDeleteProject(project),
                                  },
                                ],
                              },
                            ]}
                          />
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

      <ConfirmModal
        open={Boolean(pendingDeleteProject)}
        title="Delete Record"
        description={`Remove "${
          pendingDeleteProject?.businessName ||
          pendingDeleteProject?.clientName ||
          pendingDeleteProject?.id ||
          ''
        }" from your financial ledger? This action cannot be undone.`}
        confirmLabel="Delete Record"
        onCancel={() => setPendingDeleteProject(null)}
        onConfirm={() => {
          if (pendingDeleteProject) {
            onDeleteProject(pendingDeleteProject.id);
          }
          setPendingDeleteProject(null);
        }}
      />

      <ConfirmModal
        open={confirmClearAll}
        title="Clear All Records"
        description={`Permanently delete all ${projects.length} client ${
          projects.length === 1 ? 'record' : 'records'
        } from your database? This action cannot be undone.`}
        confirmLabel="Clear All"
        onCancel={() => setConfirmClearAll(false)}
        onConfirm={() => {
          setConfirmClearAll(false);
          onDeleteAllProjects();
        }}
      />
    </section>
  );
};
