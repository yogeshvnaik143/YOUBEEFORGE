import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Download,
  FileText,
  Inbox,
  Plus,
  Printer,
  Receipt,
  Scale,
} from 'lucide-react';
import type { SubmittedClientRequest } from '../../types/portal';
import type {
  PaperSizeId,
  ProjectRecord,
  StudioProfile,
} from '../../types/studio';
import { calculateDashboardKPIs, formatINR } from '../../utils/billing';
import {
  downloadExcelSpreadsheet,
  downloadJsonFile,
  downloadWordDocument,
  escapeHtml,
} from '../../utils/documentExport';
import { DOCUMENT_PAGES } from '../../utils/documents';
import { syncDocumentPageSizeRule } from '../../utils/paperSizes';
import {
  ExportPrintStudioModal,
  type ExportPrintSelection,
} from './ExportPrintStudioModal';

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
  paperSize: PaperSizeId;
  onChangePaperSize: (size: PaperSizeId) => void;
  onNavigate: (tab: AdminPrimaryTab) => void;
  onNewInvoice: () => void;
  onGenerateLegalDocument: () => void;
  onReviewLatestIntake: () => void;
  onExportExecutiveReport: () => void;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

export const AdminStudioHub: React.FC<AdminStudioHubProps> = ({
  profile,
  requests,
  projects,
  servicePresetCount,
  paperSize,
  onChangePaperSize,
  onNavigate,
  onNewInvoice,
  onGenerateLegalDocument,
  onReviewLatestIntake,
  onNotify,
}) => {
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportModalMode, setExportModalMode] = useState<'print' | 'export'>(
    'export'
  );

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

  const handleConfirmStudioExport = (selection: ExportPrintSelection) => {
    setExportModalOpen(false);
    onChangePaperSize(selection.paperSize);
    const dateStamp = new Date().toISOString().slice(0, 10);

    if (selection.format === 'pdf') {
      syncDocumentPageSizeRule(selection.paperSize, selection.orientation, {
        docStyle: selection.docStyle,
        hideSeal: !selection.includeSeal,
      });
      const prevTitle = document.title;
      document.title = `YouBeeForge-Executive-Summary-${dateStamp}`;
      window.setTimeout(() => {
        window.print();
        window.setTimeout(() => {
          document.title = prevTitle;
        }, 450);
      }, 100);
      return;
    }

    if (selection.format === 'json') {
      downloadJsonFile(`YouBeeForge-Executive-Report-${dateStamp}`, {
        exportedAt: new Date().toISOString(),
        organization: profile.companyName,
        signatory: profile.authorizedSignatory,
        kpis: {
          intakeCount: requests.length,
          unreadCount: intakeStats.unreadCount,
          engagementCount: projects.length,
          totalGrossRevenueInr: financeKpis.totalGrossRevenue,
          totalCollectedInr: financeKpis.totalCollected,
          pendingBalanceInr: financeKpis.totalPendingBalance,
        },
        clientRequests: requests,
        engagements: projects,
      });
      onNotify('Exported executive report (JSON).');
      return;
    }

    if (selection.format === 'excel') {
      downloadExcelSpreadsheet(
        `YouBeeForge-Executive-Summary-${dateStamp}`,
        'Executive Summary',
        [
          'Module',
          'Metric',
          'Value',
          'Notes',
        ],
        [
          ['Client Intake', 'Total Specifications', intakeStats.total, `${intakeStats.unreadCount} new / ${intakeStats.inProgressCount} in progress`],
          ['Billing & Receivables', 'Gross Billed (INR)', financeKpis.totalGrossRevenue, `${projects.length} total engagements`],
          ['Billing & Receivables', 'Net Collected (INR)', financeKpis.totalCollected, `Pending: ${formatINR(financeKpis.totalPendingBalance)}`],
          ['Portfolio', 'Active Deployments', activeDeployments, `${financeKpis.activeDomainsCount} tracked domains`],
          ['Documentation', 'Standard Templates', DOCUMENT_PAGES.length, `${servicePresetCount} service catalog rates`],
        ]
      );
      onNotify('Exported executive summary spreadsheet (.xls).');
      return;
    }

    if (selection.format === 'word') {
      const bodyHtml = `
        <h1>${escapeHtml(profile.companyName)} — Executive Summary</h1>
        <p class="meta">Signatory: ${escapeHtml(profile.authorizedSignatory)} &nbsp;·&nbsp; Generated: ${escapeHtml(dateStamp)}</p>
        <h2>Operational Snapshot</h2>
        <table>
          <tr><th>Metric</th><th>Value</th></tr>
          <tr><td>Total Client Specifications</td><td>${intakeStats.total} (${intakeStats.unreadCount} New · ${intakeStats.inProgressCount} In Progress · ${intakeStats.completedCount} Completed)</td></tr>
          <tr><td>Commercial Engagements</td><td>${projects.length}</td></tr>
          <tr><td>Gross Billed Volume</td><td>${escapeHtml(formatINR(financeKpis.totalGrossRevenue))}</td></tr>
          <tr><td>Net Collected</td><td>${escapeHtml(formatINR(financeKpis.totalCollected))}</td></tr>
          <tr><td>Outstanding Receivables</td><td>${escapeHtml(formatINR(financeKpis.totalPendingBalance))}</td></tr>
          <tr><td>Active Deployments &amp; Domains</td><td>${activeDeployments} live · ${financeKpis.activeDomainsCount} domains</td></tr>
        </table>
      `;
      downloadWordDocument(
        `YouBeeForge-Executive-Summary-${dateStamp}`,
        `${profile.companyName} Executive Summary`,
        bodyHtml,
        selection.paperSize,
        selection.orientation
      );
      onNotify('Exported executive summary Word document (.doc).');
    }
  };

  return (
    <div
      data-testid="admin-studio-hub"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6"
    >
      {/* Executive Header with Minimalist Icon-Only Utility Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-white/[0.08] pb-5">
        <div>
          <div className="text-xs font-mono text-amber-600 dark:text-amber-400">
            {profile.companyName} · {profile.authorizedSignatory}
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Executive Command Hub
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-zinc-400 font-mono tabular-nums">
            <span>{intakeStats.total} Specs</span>
            <span aria-hidden="true">·</span>
            <span>{projects.length} Engagements</span>
            <span aria-hidden="true">·</span>
            <span>{formatINR(financeKpis.totalGrossRevenue)}</span>
          </div>

          <div
            aria-label="Quick executive utilities"
            className="no-print flex items-center gap-1.5 pl-3 border-l border-slate-200 dark:border-white/[0.08]"
          >
            <button
              type="button"
              onClick={onNewInvoice}
              data-testid="studio-quick-new-invoice"
              title="New Commercial Invoice"
              aria-label="New Commercial Invoice"
              className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-amber-500 hover:bg-amber-400 text-black shadow-sm"
            >
              <Plus className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onGenerateLegalDocument}
              data-testid="studio-quick-legal-doc"
              title="Legal & Official Certificates"
              aria-label="Generate Legal Document"
              className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 text-amber-600 dark:text-amber-400"
            >
              <Scale className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onReviewLatestIntake}
              data-testid="studio-quick-latest-intake"
              title={`Review Latest Intake (${intakeStats.unreadCount} new)`}
              aria-label="Review Latest Intake"
              className="ybf-icon-btn relative h-9 w-9 inline-flex items-center justify-center rounded-xl bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 text-sky-600 dark:text-sky-400"
            >
              <Inbox className="w-4 h-4" />
              {intakeStats.unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-black font-mono text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {intakeStats.unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setExportModalMode('print');
                setExportModalOpen(true);
              }}
              data-testid="studio-quick-print-report"
              title="Print Executive Summary"
              aria-label="Print Executive Summary"
              className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 text-slate-700 dark:text-zinc-200"
            >
              <Printer className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setExportModalMode('export');
                setExportModalOpen(true);
              }}
              data-testid="studio-quick-export-report"
              title="Export Executive Report (PDF / Word / Excel / JSON)"
              aria-label="Export Executive Report"
              className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.08] hover:border-emerald-500/50 text-emerald-600 dark:text-emerald-400"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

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
                className="ybf-btn-tactile group text-left p-5 rounded-2xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/55 flex flex-col justify-between gap-5"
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
                  title="Inspect Latest Specification"
                  aria-label="Inspect Latest Specification"
                  className="ybf-icon-btn h-8 w-8 inline-flex items-center justify-center rounded-lg bg-amber-500/12 border border-amber-500/35 text-amber-600 dark:text-amber-400 shrink-0"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <ExportPrintStudioModal
        open={exportModalOpen}
        context="admin"
        mode={exportModalMode}
        title="Executive Report Export & Print"
        subtitle={`${profile.companyName} · ${requests.length} specifications · ${projects.length} engagements`}
        initialPaperSize={paperSize}
        onClose={() => setExportModalOpen(false)}
        onConfirm={handleConfirmStudioExport}
      />
    </div>
  );
};
