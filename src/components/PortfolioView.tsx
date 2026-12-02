import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  FolderOpen,
  Globe,
  MoreHorizontal,
  Plus,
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
import { DropdownMenu } from './DropdownMenu';

interface PortfolioViewProps {
  projects: ProjectRecord[];
  onLoadIntoStudio: (project: ProjectRecord) => void;
  onDeleteProject: (projectId: string) => void;
  onDeleteAllProjects: () => void;
  onCreateNew: () => void;
}

type PortfolioFilter = 'All' | ProjectStatus;

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  projects,
  onLoadIntoStudio,
  onDeleteProject,
  onDeleteAllProjects,
  onCreateNew,
}) => {
  const [filter, setFilter] = useState<PortfolioFilter>('All');
  const [pendingDeleteProject, setPendingDeleteProject] =
    useState<ProjectRecord | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const counts = useMemo(() => {
    return {
      All: projects.length,
      Completed: projects.filter((p) => p.projectStatus === 'Completed').length,
      'In Progress': projects.filter((p) => p.projectStatus === 'In Progress')
        .length,
      Maintenance: projects.filter((p) => p.projectStatus === 'Maintenance')
        .length,
    };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (filter === 'All') return projects;
    return projects.filter((p) => p.projectStatus === filter);
  }, [projects, filter]);

  const statusTextClass = (status: ProjectStatus) => {
    if (status === 'Completed')
      return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    if (status === 'In Progress')
      return 'text-amber-800 bg-amber-50 border-amber-200';
    return 'text-slate-700 bg-slate-100 border-slate-200';
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-7 no-print">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Portfolio
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Client websites and active domain records.
          </p>
        </div>

        <div className="flex items-center gap-2 max-w-full self-start md:self-auto">
          <div className="max-w-full overflow-x-auto pb-0.5">
            <div
              className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
              role="tablist"
              aria-label="Filter portfolio projects"
            >
              {(
                [
                  { key: 'All', label: 'All' },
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
                    className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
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

          {projects.length > 0 && (
            <DropdownMenu
              trigger={<MoreHorizontal className="w-4 h-4" />}
              triggerAriaLabel="Portfolio options"
              menuWidthClass="w-48"
              sections={[
                {
                  id: 'create',
                  items: [
                    {
                      id: 'new-project',
                      label: 'New Project',
                      icon: <Plus className="w-3.5 h-3.5" />,
                      onSelect: onCreateNew,
                    },
                  ],
                },
                {
                  id: 'danger',
                  items: [
                    {
                      id: 'clear-all',
                      label: 'Clear All Projects',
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

      {/* Empty State */}
      {projects.length === 0 ? (
        <div className="mt-10 bg-white border border-slate-200 rounded-xl p-10 text-center max-w-lg mx-auto">
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center mx-auto mb-3.5">
            <Globe className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-semibold text-slate-900">
            No projects recorded
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Save a project in Workspace to list it here.
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-5 min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New Project
          </button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="mt-10 bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm text-slate-600">
            No projects with status <strong>{filter}</strong>.
          </p>
          <button
            type="button"
            onClick={() => setFilter('All')}
            className="mt-3 text-xs font-semibold text-slate-900 underline underline-offset-4"
          >
            Show all projects
          </button>
        </div>
      ) : (
        <div
          className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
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
              project.websiteName || project.domainName || 'Untitled Project';

            return (
              <article
                key={project.id}
                className="bg-white border border-slate-200/90 rounded-xl p-5 flex flex-col justify-between hover:border-slate-300 transition-colors shadow-2xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-slate-900 leading-snug truncate">
                        {displayTitle}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {project.businessName || project.clientName || project.id}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-medium border rounded whitespace-nowrap shrink-0 ${statusTextClass(
                        project.projectStatus
                      )}`}
                    >
                      {project.projectStatus}
                    </span>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100">
                    {liveHref ? (
                      <a
                        href={liveHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-700 hover:text-slate-950 transition-colors break-all"
                      >
                        <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{liveHref}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      </a>
                    ) : (
                      <span className="font-mono text-xs text-slate-400">
                        Domain not set
                      </span>
                    )}
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                    <div>
                      <dt className="text-[11px] text-slate-500">Registrar</dt>
                      <dd className="font-medium text-slate-800 mt-0.5 truncate">
                        {project.registrar || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500">Hosting</dt>
                      <dd className="font-medium text-slate-800 mt-0.5 truncate">
                        {project.hostingProvider || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500">Issue Date</dt>
                      <dd className="font-mono text-slate-700 mt-0.5 tabular-nums">
                        {formatDateIN(project.invoiceDate)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500">Value</dt>
                      <dd className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                        {formatINR(summary.grandTotal)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onLoadIntoStudio(project)}
                    aria-label={`Open ${displayTitle} in Workspace`}
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    Open
                  </button>

                  <DropdownMenu
                    trigger={<MoreHorizontal className="w-4 h-4" />}
                    triggerAriaLabel={`Actions for ${displayTitle}`}
                    triggerClassName="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                    menuWidthClass="w-44"
                    sections={[
                      {
                        id: 'primary',
                        items: [
                          {
                            id: 'open',
                            label: 'Open in Workspace',
                            icon: <FolderOpen className="w-3.5 h-3.5" />,
                            onSelect: () => onLoadIntoStudio(project),
                          },
                        ],
                      },
                      {
                        id: 'danger',
                        items: [
                          {
                            id: 'delete',
                            label: 'Delete Project',
                            icon: <Trash2 className="w-3.5 h-3.5" />,
                            destructive: true,
                            onSelect: () => setPendingDeleteProject(project),
                          },
                        ],
                      },
                    ]}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(pendingDeleteProject)}
        title="Delete Project"
        description={`Remove "${
          pendingDeleteProject?.websiteName ||
          pendingDeleteProject?.businessName ||
          pendingDeleteProject?.id ||
          ''
        }" from your saved records? This action cannot be undone.`}
        confirmLabel="Delete Project"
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
        title="Clear All Projects"
        description={`Permanently delete all ${projects.length} saved ${
          projects.length === 1 ? 'project' : 'projects'
        } from your portfolio and ledger? This action cannot be undone.`}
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
