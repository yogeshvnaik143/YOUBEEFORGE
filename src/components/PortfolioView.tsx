import React, { useMemo, useState } from 'react';
import { ArrowUpRight, FolderOpen, Globe, Plus, Trash2 } from 'lucide-react';
import type { ProjectRecord, ProjectStatus } from '../types/studio';
import {
  calculateBillingSummary,
  formatDateIN,
  formatINR,
  normalizeWebsiteUrl,
} from '../utils/billing';

interface PortfolioViewProps {
  projects: ProjectRecord[];
  onLoadIntoStudio: (project: ProjectRecord) => void;
  onDeleteProject: (projectId: string) => void;
  onCreateNew: () => void;
}

type PortfolioFilter = 'All' | ProjectStatus;

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  projects,
  onLoadIntoStudio,
  onDeleteProject,
  onCreateNew,
}) => {
  const [filter, setFilter] = useState<PortfolioFilter>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const counts = useMemo(() => {
    return {
      All: projects.length,
      Completed: projects.filter((p) => p.projectStatus === 'Completed').length,
      'In Progress': projects.filter((p) => p.projectStatus === 'In Progress').length,
      Maintenance: projects.filter((p) => p.projectStatus === 'Maintenance').length,
    };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (filter === 'All') return projects;
    return projects.filter((p) => p.projectStatus === filter);
  }, [projects, filter]);

  const statusTextClass = (status: ProjectStatus) => {
    if (status === 'Completed') return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    if (status === 'In Progress') return 'text-amber-800 bg-amber-50 border-amber-200';
    return 'text-slate-700 bg-slate-100 border-slate-200';
  };

  return (
    <section className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 no-print">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Portfolio Showcase
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Automated gallery synchronized from your saved YouBeeForge client records and active domains.
          </p>
        </div>

        {/* Scroll-safe Segmented Filter Bar (Zero mobile overflow at 360px) */}
        <div className="max-w-full overflow-x-auto pb-0.5 self-start md:self-auto">
          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
            role="tablist"
            aria-label="Filter portfolio projects"
          >
            {(
              [
                { key: 'All', label: 'All Projects' },
                { key: 'Completed', label: 'Completed' },
                { key: 'In Progress', label: 'In Progress' },
                { key: 'Maintenance', label: 'Maintenance' },
              ] as const
            ).map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.key)}
                  className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label} ({counts[tab.key]})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {projects.length === 0 ? (
        <div className="mt-10 bg-white border border-slate-200 rounded-xl p-10 sm:p-12 text-center max-w-xl mx-auto">
          <div className="w-11 h-11 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center mx-auto mb-4">
            <Globe className="w-5 h-5" />
          </div>
          <h2 className="text-base font-semibold text-slate-900">
            No websites saved in your portfolio yet
          </h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Save a client project from the Document &amp; Bill Studio to populate your studio portfolio gallery automatically.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onCreateNew}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Create New Project
            </button>
          </div>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="mt-10 bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm text-slate-600">
            No projects currently marked as <strong>{filter}</strong>.
          </p>
          <button
            type="button"
            onClick={() => setFilter('All')}
            className="mt-3 text-xs font-semibold text-slate-900 underline underline-offset-4 hover:text-amber-700"
          >
            Show all projects
          </button>
        </div>
      ) : (
        <div
          className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          data-testid="portfolio-grid"
        >
          {filteredProjects.map((project) => {
            const summary = calculateBillingSummary(
              project.lineItems,
              project.discount,
              project.amountPaid
            );
            const liveHref = normalizeWebsiteUrl(
              project.liveUrl || project.domainName
            );
            const displayTitle =
              project.websiteName || project.domainName || 'Untitled Website';
            const isConfirming = confirmDeleteId === project.id;

            return (
              <article
                key={project.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  {/* Title & Status Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-slate-900 leading-snug truncate">
                        {displayTitle}
                      </h2>
                      <p className="text-xs text-slate-600 mt-0.5 truncate">
                        {project.businessName || project.clientName || 'Client Project'}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-semibold border rounded whitespace-nowrap shrink-0 ${statusTextClass(
                        project.projectStatus
                      )}`}
                    >
                      {project.projectStatus}
                    </span>
                  </div>

                  {/* Live Domain Link */}
                  <div className="mt-4 pt-3.5 border-t border-slate-100">
                    {liveHref ? (
                      <a
                        href={liveHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-slate-900 hover:text-amber-700 transition-colors break-all"
                      >
                        <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{liveHref}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    ) : (
                      <span className="font-mono text-xs text-slate-400">
                        Domain pending configuration
                      </span>
                    )}
                  </div>

                  {/* Clean Metadata Grid */}
                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                    <div>
                      <dt className="text-[11px] text-slate-500">Domain Registrar</dt>
                      <dd className="font-medium text-slate-800 mt-0.5 truncate">
                        {project.registrar || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500">Hosting Provider</dt>
                      <dd className="font-medium text-slate-800 mt-0.5 truncate">
                        {project.hostingProvider || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500">Completion / Date</dt>
                      <dd className="font-mono text-slate-700 mt-0.5 tabular-nums">
                        {formatDateIN(project.invoiceDate)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500">Project Value</dt>
                      <dd className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                        {formatINR(summary.grandTotal)}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Card Actions with Two-Step Delete Protection */}
                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onLoadIntoStudio(project)}
                    aria-label={`Load ${displayTitle} into Studio`}
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    Load into Studio
                  </button>

                  {isConfirming ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          onDeleteProject(project.id);
                        }}
                        aria-label={`Confirm delete ${displayTitle}`}
                        className="min-h-[38px] px-2.5 py-1.5 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg transition-colors whitespace-nowrap"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[38px] px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(project.id)}
                      aria-label={`Delete ${displayTitle}`}
                      className="min-h-[38px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
