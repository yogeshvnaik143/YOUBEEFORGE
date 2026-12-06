import React, { useMemo } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Download,
  FileText,
  Inbox,
  Plus,
  Receipt,
  Scale,
} from 'lucide-react';
import type { SubmittedClientRequest } from '../../types/portal';
import type { ProjectRecord, StudioProfile } from '../../types/studio';
import { calculateDashboardKPIs, formatINR } from '../../utils/billing';
import { DOCUMENT_PAGES } from '../../utils/documents';

export type AdminPrimaryTab =
  | 'studio'
  | 'dashboard'
  | 'billing'
  | 'documentation'
  | 'portfolio'
  | 'revenue';

interface AdminStudioHubProps {
  profile: StudioProfile;
  requests: SubmittedClientRequest[];
  projects: ProjectRecord[];
  servicePresetCount: number;
  onNavigate: (tab: AdminPrimaryTab) => void;
  onNewInvoice: () => void;
  onGenerateLegalDocument: () => void;
  onReviewLatestIntake: () => void;
  onExportExecutiveReport: () => void;
}

export const AdminStudioHub: React.FC<AdminStudioHubProps> = ({
  profile,
  requests,
  projects,
  servicePresetCount,
  onNavigate,
  onNewInvoice,
  onGenerateLegalDocument,
  onReviewLatestIntake,
  onExportExecutiveReport,
}) => {
  const financeKpis = useMemo(() => calculateDashboardKPIs(projects), [projects]);

  const intakeStats = useMemo(() => {
    const unreadCount = requests.filter((r) => r.status === 'New').length;
    const inProgressCount = requests.filter(
      (r) => r.status === 'In Progress'
    ).length;
    const completedCount = requests.filter((r) => r.status === 'Completed').length;
    return {
      total: requests.length,
      unreadCount,
      inProgressCount,
      completedCount,
    };
  }, [requests]);

  const activeDeployments = financeKpis.completedCount + financeKpis.maintenanceCount;

  const ecosystemModules: Array<{
    id: AdminPrimaryTab;
    title: string;
    domain: string;
    metricValue: string;
    metricSub: string;
    icon: React.FC<{ className?: string }>;
    accentClass: string;
  }> = [
    {
      id: 'dashboard',
      title: 'Client Intake Dashboard',
      domain: 'Specification Pipeline',
      metricValue: `${intakeStats.unreadCount} New`,
      metricSub: `${intakeStats.total} total · ${intakeStats.inProgressCount} in progress`,
      icon: Inbox,
      accentClass: 'text-amber-500',
    },
    {
      id: 'billing',
      title: 'Billing & Service Catalog',
      domain: 'Commercial Instruments',
      metricValue: formatINR(financeKpis.totalPendingBalance),
      metricSub: `Pending receivables · ${servicePresetCount} rate presets`,
      icon: Receipt,
      accentClass: 'text-emerald-500',
    },
    {
      id: 'documentation',
      title: 'Enterprise Documentation Suite',
      domain: 'Contracts & Official Dossiers',
      metricValue: `${DOCUMENT_PAGES.length} Templates`,
      metricSub: `${projects.length} client ${
        projects.length === 1 ? 'dossier' : 'dossiers'
      } ready`,
      icon: FileText,
      accentClass: 'text-sky-500',
    },
    {
      id: 'portfolio',
      title: 'Portfolio Analytics',
      domain: 'Production Registry',
      metricValue: `${activeDeployments} Active`,
      metricSub: `${financeKpis.activeDomainsCount} tracked domains`,
      icon: Briefcase,
      accentClass: 'text-indigo-500',
    },
    {
      id: 'revenue',
      title: 'Revenue Intelligence',
      domain: 'Financial Accounting',
      metricValue: formatINR(financeKpis.totalCollected),
      metricSub: `Collected of ${formatINR(financeKpis.totalGrossRevenue)} billed`,
      icon: BarChart3,
      accentClass: 'text-emerald-500',
    },
  ];

  const latestIntake = requests[0] ?? null;

  return (
    <div
      data-testid="admin-studio-hub"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 no-print"
    >
      {/* Executive Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-white/[0.08] pb-5">
        <div>
          <div className="text-xs font-mono text-amber-600 dark:text-amber-400">
            {profile.companyName} · {profile.authorizedSignatory}
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Executive Command Hub
          </h1>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-zinc-400 font-mono tabular-nums">
          <span>{intakeStats.total} Specifications</span>
          <span aria-hidden="true">·</span>
          <span>{projects.length} Engagements</span>
          <span aria-hidden="true">·</span>
          <span>{formatINR(financeKpis.totalGrossRevenue)} Volume</span>
        </div>
      </div>

      {/* Quick-Launch Executive Action Bar */}
      <section aria-label="Quick launch actions" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={onNewInvoice}
          data-testid="studio-quick-new-invoice"
          className="min-h-[48px] px-4 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs inline-flex items-center justify-between gap-2 transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <Plus className="w-4 h-4" />
            <span>New Invoice</span>
          </span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={onGenerateLegalDocument}
          data-testid="studio-quick-legal-doc"
          className="min-h-[48px] px-4 py-3 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 text-slate-900 dark:text-white font-semibold text-xs inline-flex items-center justify-between gap-2 transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <Scale className="w-4 h-4 text-amber-500" />
            <span>Generate Legal Document</span>
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500" />
        </button>

        <button
          type="button"
          onClick={onReviewLatestIntake}
          data-testid="studio-quick-latest-intake"
          className="min-h-[48px] px-4 py-3 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 text-slate-900 dark:text-white font-semibold text-xs inline-flex items-center justify-between gap-2 transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <Inbox className="w-4 h-4 text-sky-500" />
            <span>Review Latest Intake</span>
          </span>
          <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
            {intakeStats.unreadCount} new
          </span>
        </button>

        <button
          type="button"
          onClick={onExportExecutiveReport}
          data-testid="studio-quick-export-report"
          className="min-h-[48px] px-4 py-3 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 text-slate-900 dark:text-white font-semibold text-xs inline-flex items-center justify-between gap-2 transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <Download className="w-4 h-4 text-emerald-500" />
            <span>Export Executive Report</span>
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500" />
        </button>
      </section>

      {/* Architectural Ecosystem Overview & Shortcut Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Platform Architecture
          </h2>
          <span className="text-xs text-slate-500 dark:text-zinc-400">
            5 Core Operational Modules
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ecosystemModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(mod.id)}
                data-testid={`studio-module-card-${mod.id}`}
                className="group text-left p-5 rounded-2xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/55 transition-colors flex flex-col justify-between gap-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                      {mod.domain}
                    </div>
                    <h3 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                      {mod.title}
                    </h3>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] flex items-center justify-center shrink-0">
                    <Icon className={`w-4 h-4 ${mod.accentClass}`} />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06] flex items-end justify-between gap-3">
                  <div>
                    <div className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                      {mod.metricValue}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                      {mod.metricSub}
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 dark:text-zinc-500 group-hover:text-amber-500 shrink-0 transition-colors" />
                </div>
              </button>
            );
          })}

          {/* Latest Specification Snapshot Card */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] flex flex-col justify-between gap-5">
            <div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                Latest Intake Activity
              </div>
              {latestIntake ? (
                <>
                  <h3 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white truncate">
                    {latestIntake.payload.businessName ||
                      latestIntake.payload.fullName}
                  </h3>
                  <div className="mt-1 text-xs font-mono text-slate-500 dark:text-zinc-400 truncate">
                    {latestIntake.requestId} · {latestIntake.status}
                  </div>
                </>
              ) : (
                <h3 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                  No Intake Submissions
                </h3>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500 dark:text-zinc-400 truncate">
                {latestIntake
                  ? latestIntake.brief.quickGlance.projectType ||
                    'Custom Architecture'
                  : 'Client portal submissions synchronize automatically.'}
              </span>
              {latestIntake && (
                <button
                  type="button"
                  onClick={onReviewLatestIntake}
                  className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline whitespace-nowrap shrink-0"
                >
                  Inspect
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
