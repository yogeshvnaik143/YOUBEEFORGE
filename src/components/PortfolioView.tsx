import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  ExternalLink,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
} from 'lucide-react';
import type { ProjectRecord, ProjectStatus } from '../types/studio';
import {
  calculateBillingSummary,
  formatDateIN,
  formatINR,
  normalizeWebsiteUrl,
} from '../utils/billing';
import { ConfirmModal } from './ConfirmModal';

interface PortfolioViewProps {
  projects: ProjectRecord[];
  onLoadIntoStudio: (project: ProjectRecord) => void;
  onPrintProject: (project: ProjectRecord) => void;
  onMarkPaid: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onCreateNew: () => void;
  onLoadDemoData: () => void;
}

const STATUS_FILTERS: ReadonlyArray<'All' | ProjectStatus> = [
  'All',
  'Completed',
  'In Progress',
  'Maintenance',
];

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  projects,
  onLoadIntoStudio,
  onPrintProject,
  onMarkPaid,
  onDeleteProject,
  onCreateNew,
  onLoadDemoData,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [pendingDelete, setPendingDelete] = useState<ProjectRecord | null>(null);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      if (statusFilter !== 'All' && project.projectStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        project.websiteName.toLowerCase().includes(q) ||
        project.businessName.toLowerCase().includes(q) ||
        project.clientName.toLowerCase().includes(q) ||
        project.domainName.toLowerCase().includes(q) ||
        project.projectCategory.toLowerCase().includes(q) ||
        project.id.toLowerCase().includes(q)
      );
    });
  }, [projects, searchQuery, statusFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 no-print">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-[#1F1F1F] pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Portfolio Showcase
          </h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
            All saved client websites with live production URLs and direct 1-click Print, Edit, Mark Paid, and Delete controls.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-black bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by website, client, domain, or category..."
            aria-label="Search portfolio websites"
            className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-[#0A0A0A] text-slate-900 dark:text-zinc-100 border border-slate-200 dark:border-[#1F1F1F] rounded-lg focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-lg">
          {STATUS_FILTERS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-[#1A1A1A] text-slate-900 dark:text-amber-400 shadow-sm dark:shadow-none'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </div>

      {/* Showcase Grid */}
      {filteredProjects.length === 0 ? (
        <div className="bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl px-6 py-16 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {projects.length === 0
              ? 'No client websites in portfolio yet'
              : 'No websites match your current filter'}
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-sm mx-auto">
            {projects.length === 0
              ? 'Save a client project from the Document Studio or load demo projects to populate the portfolio showcase.'
              : 'Try clearing the search query or switching the status tab.'}
          </p>
          {projects.length === 0 && (
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={onCreateNew}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-black bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                New Client Project
              </button>
              <button
                type="button"
                onClick={onLoadDemoData}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/60 rounded-lg transition-colors"
              >
                <Database className="w-3.5 h-3.5 text-amber-500" />
                Load Demo Data
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProjects.map((project) => {
            const summary = calculateBillingSummary(
              project.lineItems,
              project.discount,
              project.amountPaid
            );
            const liveHref = normalizeWebsiteUrl(project.liveUrl || project.domainName);
            const isPaid = project.paymentStatus === 'Paid in Full';

            return (
              <article
                key={project.id}
                className="bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-amber-500/40 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-500">
                        {project.id} · {project.projectCategory || 'Web Project'} · {project.projectStatus}
                      </div>
                      <h2 className="mt-1 text-base font-bold text-slate-900 dark:text-white truncate">
                        {project.websiteName || project.businessName || project.id}
                      </h2>
                      <p className="text-xs text-slate-600 dark:text-zinc-400 truncate mt-0.5">
                        {project.businessName || project.clientName || 'Client Organization'}
                      </p>
                    </div>
                    {liveHref && (
                      <a
                        href={liveHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit live website ${project.websiteName || project.domainName}`}
                        className="p-2 text-slate-500 dark:text-zinc-400 hover:text-amber-500 bg-slate-50 dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] rounded-lg shrink-0 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-[#1F1F1F] grid grid-cols-2 gap-2.5 text-xs">
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-zinc-500">Domain</div>
                      <div className="font-mono text-slate-800 dark:text-zinc-200 truncate">
                        {project.domainName || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-zinc-500">Infrastructure</div>
                      <div className="text-slate-800 dark:text-zinc-200 truncate">
                        {project.hostingProvider || '—'} · {project.registrar || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-zinc-500">Renewal Date</div>
                      <div className="font-mono text-slate-800 dark:text-zinc-200 tabular-nums">
                        {formatDateIN(project.expiryDate)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-zinc-500">
                        Billing ({project.currencyCode})
                      </div>
                      <div className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                        {formatINR(summary.grandTotal)}{' '}
                        <span
                          className={`text-[10px] font-sans font-medium ${
                            isPaid
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          · {isPaid ? 'Paid' : `Due ${formatINR(summary.balanceDue)}`}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Direct 1-Click Card Actions: Print, Edit, Mark Paid, Delete */}
                <div className="pt-3.5 border-t border-slate-100 dark:border-[#1F1F1F] flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onPrintProject(project)}
                    data-testid={`portfolio-print-${project.id}`}
                    className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-black bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onLoadIntoStudio(project)}
                    className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/60 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit</span>
                  </button>

                  {!isPaid && (
                    <button
                      type="button"
                      onClick={() => onMarkPaid(project.id)}
                      className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 hover:bg-emerald-100 dark:hover:bg-emerald-950/50 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Mark Paid</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setPendingDelete(project)}
                    aria-label={`Delete ${project.websiteName || project.id}`}
                    className="ml-auto min-h-[34px] min-w-[34px] inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete Portfolio Project"
        description={`Permanently delete "${
          pendingDelete?.websiteName || pendingDelete?.businessName || pendingDelete?.id || ''
        }" from your studio database?`}
        confirmLabel="Delete Project"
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
