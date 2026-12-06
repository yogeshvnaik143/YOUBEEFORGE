import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  Download,
  ExternalLink,
  Globe,
  Inbox,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Printer,
  Receipt,
  Search,
  Server,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { createBlankProject } from '../../data/defaults';
import type {
  PaperSizeId,
  ProjectRecord,
  ProjectStatus,
  StudioProfile,
} from '../../types/studio';
import {
  computeDeploymentTimeline,
  computeIndustryDistribution,
  computeLifecycleDistribution,
  computePortfolioMetrics,
  deriveLifecycleLabel,
  getDomainRenewalCountdown,
} from '../../utils/analytics';
import {
  calculateProjectBillingSummary,
  formatDateIN,
  formatINR,
  generateProjectId,
  normalizeWebsiteUrl,
} from '../../utils/billing';
import {
  downloadExcelSpreadsheet,
  downloadJsonFile,
  downloadWordDocument,
  escapeHtml,
} from '../../utils/documentExport';
import { syncDocumentPageSizeRule } from '../../utils/paperSizes';
import { compressImageFileToDataUrl } from '../../utils/storage';
import { ConfirmModal } from '../ConfirmModal';
import { ExecutiveBarTrendChart, ExecutiveDonutChart } from './ExecutiveCharts';
import {
  ExportPrintStudioModal,
  type ExportPrintSelection,
} from './ExportPrintStudioModal';

interface AdminPortfolioDashboardProps {
  profile: StudioProfile;
  projects: ProjectRecord[];
  paperSize: PaperSizeId;
  onChangePaperSize?: (size: PaperSizeId) => void;
  onSaveProjectMetadata: (project: ProjectRecord, isNew?: boolean) => void;
  onOpenInDashboard: (project: ProjectRecord) => void;
  onGenerateBilling: (project: ProjectRecord) => void;
  onIssueCertificate: (project: ProjectRecord) => void;
  onPrintDossier: (project: ProjectRecord) => void;
  onDeleteProject: (projectId: string) => void;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

type DonutMode = 'industry' | 'lifecycle';
type TimelineGranularity = 'monthly' | 'quarterly';
type ViewLayout = 'cards' | 'table';

const STATUS_OPTIONS: ReadonlyArray<'All' | ProjectStatus> = [
  'All',
  'Completed',
  'In Progress',
  'Maintenance',
];

interface DeploymentModalDraft {
  isNew: boolean;
  baseProject: ProjectRecord;
  websiteName: string;
  businessName: string;
  clientName: string;
  projectCategory: string;
  projectStatus: ProjectStatus;
  liveUrl: string;
  domainName: string;
  registrar: string;
  hostingProvider: string;
  launchDate: string;
  expiryDate: string;
  deliveryDays: string;
  stackTagsText: string;
  thumbnailDataUrl: string | null;
}

const INPUT_CLASS =
  'w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-amber-500 transition-colors';

const LABEL_CLASS =
  'block text-[11px] font-medium text-slate-600 dark:text-zinc-400 mb-1';

export const AdminPortfolioDashboard: React.FC<AdminPortfolioDashboardProps> = ({
  profile,
  projects,
  paperSize,
  onChangePaperSize,
  onSaveProjectMetadata,
  onOpenInDashboard,
  onGenerateBilling,
  onIssueCertificate,
  onPrintDossier,
  onDeleteProject,
  onNotify,
}) => {
  const [donutMode, setDonutMode] = useState<DonutMode>('industry');
  const [granularity, setGranularity] = useState<TimelineGranularity>('monthly');
  const [viewLayout, setViewLayout] = useState<ViewLayout>('cards');

  // Filter controls
  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [registrarFilter, setRegistrarFilter] = useState('All');
  const [hostingFilter, setHostingFilter] = useState('All');

  // Modals
  const [editDraft, setEditDraft] = useState<DeploymentModalDraft | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ProjectRecord | null>(null);
  const thumbFileRef = useRef<HTMLInputElement>(null);
  const [exportModalOpen, setExportModalOpen] = useState<boolean>(false);
  const [exportModalMode, setExportModalMode] = useState<'print' | 'export'>('export');

  // Analytics derivations
  const metrics = useMemo(() => computePortfolioMetrics(projects), [projects]);
  const industrySlices = useMemo(
    () => computeIndustryDistribution(projects),
    [projects]
  );
  const lifecycleSlices = useMemo(
    () => computeLifecycleDistribution(projects),
    [projects]
  );
  const timelineData = useMemo(
    () => computeDeploymentTimeline(projects, granularity),
    [projects, granularity]
  );

  // Dynamic filter dropdown options
  const industries = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.projectCategory?.trim()) set.add(p.projectCategory.trim());
    });
    return Array.from(set).sort();
  }, [projects]);

  const registrars = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.registrar?.trim()) set.add(p.registrar.trim());
    });
    return Array.from(set).sort();
  }, [projects]);

  const hostingPlatforms = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.hostingProvider?.trim()) set.add(p.hostingProvider.trim());
    });
    return Array.from(set).sort();
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (industryFilter !== 'All' && (p.projectCategory || '').trim() !== industryFilter) {
        return false;
      }
      if (statusFilter !== 'All' && p.projectStatus !== statusFilter) {
        return false;
      }
      if (registrarFilter !== 'All' && (p.registrar || '').trim() !== registrarFilter) {
        return false;
      }
      if (hostingFilter !== 'All' && (p.hostingProvider || '').trim() !== hostingFilter) {
        return false;
      }
      if (!q) return true;
      const tags = (p.stackTags || []).join(' ').toLowerCase();
      return (
        p.id.toLowerCase().includes(q) ||
        p.websiteName.toLowerCase().includes(q) ||
        p.businessName.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q) ||
        p.domainName.toLowerCase().includes(q) ||
        p.liveUrl.toLowerCase().includes(q) ||
        p.projectCategory.toLowerCase().includes(q) ||
        p.registrar.toLowerCase().includes(q) ||
        p.hostingProvider.toLowerCase().includes(q) ||
        tags.includes(q)
      );
    });
  }, [projects, searchQuery, industryFilter, statusFilter, registrarFilter, hostingFilter]);

  const activeDonutSlices = donutMode === 'industry' ? industrySlices : lifecycleSlices;

  const openEditModal = (project: ProjectRecord) => {
    setEditDraft({
      isNew: false,
      baseProject: project,
      websiteName: project.websiteName || '',
      businessName: project.businessName || '',
      clientName: project.clientName || '',
      projectCategory: project.projectCategory || 'Corporate Website',
      projectStatus: project.projectStatus,
      liveUrl: project.liveUrl || '',
      domainName: project.domainName || '',
      registrar: project.registrar || '',
      hostingProvider: project.hostingProvider || '',
      launchDate: project.launchDate || project.registrationDate || project.invoiceDate,
      expiryDate: project.expiryDate || '',
      deliveryDays:
        typeof project.deliveryDays === 'number' && project.deliveryDays > 0
          ? String(project.deliveryDays)
          : '',
      stackTagsText: (project.stackTags || []).join(', '),
      thumbnailDataUrl: project.thumbnailDataUrl || null,
    });
  };

  const openCreateModal = () => {
    const blank = createBlankProject(generateProjectId(projects));
    const today = new Date().toISOString().slice(0, 10);
    setEditDraft({
      isNew: true,
      baseProject: {
        ...blank,
        projectStatus: 'Completed',
      },
      websiteName: '',
      businessName: '',
      clientName: '',
      projectCategory: 'Corporate Website',
      projectStatus: 'Completed',
      liveUrl: '',
      domainName: '',
      registrar: 'Cloudflare Registrar',
      hostingProvider: 'Vercel',
      launchDate: today,
      expiryDate: blank.expiryDate,
      deliveryDays: '14',
      stackTagsText: 'React, TypeScript, Tailwind CSS',
      thumbnailDataUrl: null,
    });
  };

  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editDraft) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 640, 400);
      setEditDraft({ ...editDraft, thumbnailDataUrl: dataUrl });
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Unable to process thumbnail image.',
        'error'
      );
    }
  };

  const handleSubmitDeployment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editDraft) return;

    const cleanBiz = editDraft.businessName.trim();
    const cleanSite = editDraft.websiteName.trim() || cleanBiz;
    if (!cleanSite) {
      onNotify('Enter a website or organization title before saving.', 'error');
      return;
    }

    const rawUrl = editDraft.liveUrl.trim();
    const safeUrl = rawUrl ? normalizeWebsiteUrl(rawUrl) : '';
    if (rawUrl && !safeUrl) {
      onNotify('Enter a valid production URL (https://example.com).', 'error');
      return;
    }

    const tags = editDraft.stackTagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 10);

    const parsedDelivery = Math.max(0, Math.round(Number(editDraft.deliveryDays) || 0));

    const updated: ProjectRecord = {
      ...editDraft.baseProject,
      websiteName: cleanSite,
      businessName: cleanBiz || cleanSite,
      clientName: editDraft.clientName.trim() || cleanBiz || cleanSite,
      projectCategory: editDraft.projectCategory.trim() || 'Corporate Website',
      projectStatus: editDraft.projectStatus,
      liveUrl: safeUrl,
      domainName: editDraft.domainName.trim(),
      registrar: editDraft.registrar.trim() || 'Cloudflare Registrar',
      hostingProvider: editDraft.hostingProvider.trim() || 'Vercel',
      launchDate: editDraft.launchDate.trim() || editDraft.baseProject.invoiceDate,
      expiryDate: editDraft.expiryDate.trim() || editDraft.baseProject.expiryDate,
      deliveryDays: parsedDelivery > 0 ? parsedDelivery : undefined,
      stackTags: tags,
      thumbnailDataUrl: editDraft.thumbnailDataUrl,
      updatedAt: new Date().toISOString(),
    };

    onSaveProjectMetadata(updated, editDraft.isNew);
    setEditDraft(null);
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    industryFilter !== 'All' ||
    statusFilter !== 'All' ||
    registrarFilter !== 'All' ||
    hostingFilter !== 'All';

  const clearAllFilters = () => {
    setSearchQuery('');
    setIndustryFilter('All');
    setStatusFilter('All');
    setRegistrarFilter('All');
    setHostingFilter('All');
  };

  const handleConfirmPortfolioExport = (selection: ExportPrintSelection) => {
    setExportModalOpen(false);
    onChangePaperSize?.(selection.paperSize);
    const dateStamp = new Date().toISOString().slice(0, 10);

    if (selection.format === 'pdf') {
      syncDocumentPageSizeRule(selection.paperSize, selection.orientation, {
        docStyle: selection.docStyle,
        hideSeal: !selection.includeSeal,
      });
      const prevTitle = document.title;
      document.title = `YouBeeForge-Portfolio-Registry-${dateStamp}`;
      window.setTimeout(() => {
        window.print();
        window.setTimeout(() => {
          document.title = prevTitle;
        }, 450);
      }, 100);
      return;
    }

    if (selection.format === 'json') {
      downloadJsonFile(`YouBeeForge-Portfolio-Registry-${dateStamp}`, {
        exportedAt: new Date().toISOString(),
        organization: profile.companyName,
        metrics,
        assets: filteredProjects,
      });
      onNotify(`Exported ${filteredProjects.length} portfolio assets (JSON).`);
      return;
    }

    if (selection.format === 'excel') {
      downloadExcelSpreadsheet(
        `YouBeeForge-Portfolio-Registry-${dateStamp}`,
        'Portfolio Assets',
        [
          'Project ID',
          'Website / Asset',
          'Organization',
          'Industry',
          'Lifecycle',
          'Live URL',
          'Domain',
          'Registrar',
          'Hosting',
          'Launch Date',
          'Domain Expiry',
        ],
        filteredProjects.map((p) => [
          p.id,
          p.websiteName || p.businessName,
          p.businessName || p.clientName,
          p.projectCategory,
          deriveLifecycleLabel(p),
          p.liveUrl,
          p.domainName,
          p.registrar,
          p.hostingProvider,
          p.launchDate || p.invoiceDate,
          p.expiryDate,
        ])
      );
      onNotify(`Exported ${filteredProjects.length} assets to Excel (.xls).`);
      return;
    }

    if (selection.format === 'word') {
      const rowsHtml = filteredProjects
        .map(
          (p) =>
            `<tr><td>${escapeHtml(p.id)}</td><td><strong>${escapeHtml(p.websiteName || p.businessName)}</strong></td><td>${escapeHtml(p.projectCategory)}</td><td>${escapeHtml(p.domainName || '—')}</td><td>${escapeHtml(p.hostingProvider || '—')}</td><td>${escapeHtml(deriveLifecycleLabel(p))}</td></tr>`
        )
        .join('');
      const bodyHtml = `
        <h1>${escapeHtml(profile.companyName)} — Production Portfolio Registry</h1>
        <p class="meta">Generated: ${escapeHtml(dateStamp)} &nbsp;·&nbsp; Live Deployments: ${metrics.totalLiveDeployments} &nbsp;·&nbsp; Managed Domains: ${metrics.activeManagedDomains}</p>
        <table>
          <tr><th>ID</th><th>Asset</th><th>Industry</th><th>Domain</th><th>Hosting</th><th>Status</th></tr>
          ${rowsHtml}
        </table>
      `;
      downloadWordDocument(
        `YouBeeForge-Portfolio-Registry-${dateStamp}`,
        'Portfolio Registry',
        bodyHtml,
        selection.paperSize,
        selection.orientation
      );
      onNotify('Exported portfolio registry Word report (.doc).');
    }
  };

  return (
    <div
      data-testid="portfolio-intelligence-dashboard"
      className="max-w-[1600px] mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-6"
    >
      {/* Page Header */}
      <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-white/[0.08] pb-5">
        <div>
          <p className="text-[11px] font-mono text-amber-600 dark:text-amber-400">
            Delivery Operations · Production Asset Registry
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-0.5">
            Portfolio &amp; Delivery Intelligence
          </h1>
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setExportModalMode('print');
              setExportModalOpen(true);
            }}
            data-testid="portfolio-print-registry-btn"
            title="Print Portfolio Registry"
            aria-label="Print Portfolio Registry"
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
            data-testid="portfolio-export-btn"
            title="Export Portfolio (PDF / Word / Excel / JSON)"
            aria-label="Export Portfolio"
            className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.08] hover:border-emerald-500/50 text-emerald-600 dark:text-emerald-400"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            data-testid="portfolio-add-deployment-btn"
            title="Add Deployment"
            aria-label="Add Deployment"
            className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-amber-500 hover:bg-amber-400 text-black shadow-sm"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4-Metric Portfolio KPI Strip */}
      <section aria-label="Portfolio key metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08]">
          <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Total Live Deployments
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {metrics.totalLiveDeployments}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-zinc-500 tabular-nums">
            {projects.length} total tracked engagements
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08]">
          <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Active Managed Domains
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {metrics.activeManagedDomains}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-zinc-500">
            DNS &amp; SSL registry monitored
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Upcoming Renewals (&lt;30d)
            </span>
            {metrics.upcomingRenewalsCount > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-amber-600 dark:text-amber-400">
                <AlertTriangle className="w-3.5 h-3.5" />
                Action
              </span>
            )}
          </div>
          <div
            className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
              metrics.upcomingRenewalsCount > 0
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {metrics.upcomingRenewalsCount}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-zinc-500 tabular-nums">
            {metrics.expiredDomainsCount > 0
              ? `${metrics.expiredDomainsCount} expired · renewal alert`
              : 'All domains within healthy window'}
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08]">
          <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Average Delivery Cycle
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {metrics.avgDeliveryCycleDays > 0 ? `${metrics.avgDeliveryCycleDays}d` : '—'}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-zinc-500">
            Kickoff to production launch
          </div>
        </div>
      </section>

      {/* Visual Analytics Header: Donut + Bar/Trend Timeline */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Donut Card */}
        <div className="xl:col-span-5 p-5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Portfolio Composition
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                {donutMode === 'industry'
                  ? 'Distribution across client industry verticals'
                  : 'Distribution across project lifecycle stages'}
              </p>
            </div>
            <div
              role="tablist"
              aria-label="Portfolio composition view"
              className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={donutMode === 'industry'}
                data-testid="portfolio-donut-industry"
                onClick={() => setDonutMode('industry')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                  donutMode === 'industry'
                    ? 'bg-white dark:bg-amber-500 text-slate-900 dark:text-black shadow-xs'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Industry
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={donutMode === 'lifecycle'}
                data-testid="portfolio-donut-lifecycle"
                onClick={() => setDonutMode('lifecycle')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                  donutMode === 'lifecycle'
                    ? 'bg-white dark:bg-amber-500 text-slate-900 dark:text-black shadow-xs'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Lifecycle
              </button>
            </div>
          </div>

          <ExecutiveDonutChart
            slices={activeDonutSlices}
            centerValue={String(projects.length)}
            centerLabel={donutMode === 'industry' ? 'Projects' : 'Active'}
            formatValue={(v) => `${v}`}
            emptyLabel="Add a deployment or save an engagement to populate portfolio distribution."
          />
        </div>

        {/* Bar / Trend Timeline Card */}
        <div className="xl:col-span-7 p-5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Deployments &amp; Managed Domains Timeline
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                Production launches and active domain registrations over time
              </p>
            </div>
            <div
              role="tablist"
              aria-label="Timeline granularity"
              className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={granularity === 'monthly'}
                data-testid="portfolio-timeline-monthly"
                onClick={() => setGranularity('monthly')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                  granularity === 'monthly'
                    ? 'bg-white dark:bg-amber-500 text-slate-900 dark:text-black shadow-xs'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={granularity === 'quarterly'}
                data-testid="portfolio-timeline-quarterly"
                onClick={() => setGranularity('quarterly')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                  granularity === 'quarterly'
                    ? 'bg-white dark:bg-amber-500 text-slate-900 dark:text-black shadow-xs'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Quarterly
              </button>
            </div>
          </div>

          <ExecutiveBarTrendChart
            points={timelineData.map((pt) => ({
              key: pt.key,
              label: pt.label,
              primary: pt.deployments,
              secondary: pt.activeDomains,
            }))}
            primaryLabel="Deployments"
            secondaryLabel="Active Domains"
            primaryColor="#F59E0B"
            secondaryColor="#10B981"
            formatValue={(v) => String(v)}
            emptyLabel="Add production launch dates to visualize monthly and quarterly deployment velocity."
          />
        </div>
      </section>

      {/* Filter Bar & Layout Switcher */}
      <section className="p-3.5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search site, domain, stack, client…"
              aria-label="Search portfolio deployments"
              data-testid="portfolio-search-input"
              className={`${INPUT_CLASS} pl-8`}
            />
          </div>

          <select
            aria-label="Filter by industry"
            value={industryFilter}
            onChange={(e) => setIndustryFilter(e.target.value)}
            className="h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-800 dark:text-zinc-200"
          >
            <option value="All">All Industries</option>
            {industries.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by lifecycle status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | ProjectStatus)}
            className="h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-800 dark:text-zinc-200"
          >
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All Statuses' : st}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by domain registrar"
            value={registrarFilter}
            onChange={(e) => setRegistrarFilter(e.target.value)}
            className="h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-800 dark:text-zinc-200"
          >
            <option value="All">All Registrars</option>
            {registrars.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by hosting platform"
            value={hostingFilter}
            onChange={(e) => setHostingFilter(e.target.value)}
            className="h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-800 dark:text-zinc-200"
          >
            <option value="All">All Hosting</option>
            {hostingPlatforms.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="h-9 px-2.5 text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline whitespace-nowrap"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* View Toggle: Card Grid vs Compact Asset Table */}
        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
          <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
            {filteredProjects.length} of {projects.length} assets
          </span>
          <div
            role="tablist"
            aria-label="Portfolio layout view"
            className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewLayout === 'cards'}
              data-testid="portfolio-view-cards"
              onClick={() => setViewLayout('cards')}
              className={`h-8 px-2.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                viewLayout === 'cards'
                  ? 'bg-white dark:bg-amber-500 text-slate-900 dark:text-black shadow-xs'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewLayout === 'table'}
              data-testid="portfolio-view-table"
              onClick={() => setViewLayout('table')}
              className={`h-8 px-2.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                viewLayout === 'table'
                  ? 'bg-white dark:bg-amber-500 text-slate-900 dark:text-black shadow-xs'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
          </div>
        </div>
      </section>

      {/* Asset Collection: Empty State | Card Grid | Compact Table */}
      {filteredProjects.length === 0 ? (
        <div className="p-12 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] text-center space-y-3">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {projects.length === 0
              ? 'No client deployments registered yet'
              : 'No deployments match your active filters'}
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-md mx-auto">
            {projects.length === 0
              ? 'Add a live client deployment here or convert an incoming client specification from the Dashboard.'
              : 'Adjust your search keyword, industry, registrar, or hosting filters to view matching assets.'}
          </p>
          <div className="pt-2 flex items-center justify-center gap-2">
            {projects.length === 0 ? (
              <button
                type="button"
                onClick={openCreateModal}
                className="h-9 px-4 inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Register First Deployment</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={clearAllFilters}
                className="h-9 px-4 rounded-lg bg-slate-100 dark:bg-[#141418] text-xs font-semibold text-slate-700 dark:text-zinc-200"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      ) : viewLayout === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProjects.map((project) => {
            const liveHref = normalizeWebsiteUrl(project.liveUrl || project.domainName);
            const renewal = getDomainRenewalCountdown(project.expiryDate);
            const lifecycle = deriveLifecycleLabel(project);
            const summary = calculateProjectBillingSummary(project);
            const stackText =
              project.stackTags && project.stackTags.length > 0
                ? project.stackTags.join(' · ')
                : project.hostingProvider || 'Cloud Managed';

            const renewalColor =
              renewal.urgency === 'expired'
                ? 'text-rose-600 dark:text-rose-400 font-semibold'
                : renewal.urgency === 'critical'
                ? 'text-amber-600 dark:text-amber-400 font-semibold'
                : renewal.urgency === 'upcoming'
                ? 'text-sky-600 dark:text-sky-400'
                : 'text-emerald-600 dark:text-emerald-400';

            return (
              <article
                key={project.id}
                data-testid={`portfolio-card-${project.id}`}
                className="rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] overflow-hidden flex flex-col justify-between hover:border-amber-500/40 transition-colors"
              >
                {/* Thumbnail Preview Header */}
                <div className="relative h-32 bg-slate-100 dark:bg-[#111114] border-b border-slate-200 dark:border-white/[0.06] overflow-hidden">
                  {project.thumbnailDataUrl ? (
                    <img
                      src={project.thumbnailDataUrl}
                      alt={`${project.websiteName || project.businessName} preview`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col justify-between p-4 bg-gradient-to-br from-slate-100 via-slate-50 to-amber-500/10 dark:from-[#121216] dark:via-[#0B0B0E] dark:to-amber-500/10">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-zinc-500">
                        <span>{project.id}</span>
                        <span>{lifecycle}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-700 dark:text-zinc-300">
                        <Globe className="w-4 h-4 text-amber-500 shrink-0" />
                        <span className="font-mono text-xs truncate">
                          {project.domainName || project.liveUrl || 'Staging Deployment'}
                        </span>
                      </div>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => openEditModal(project)}
                    title="Edit deployment metadata"
                    aria-label={`Edit ${project.websiteName || project.id}`}
                    className="ybf-icon-btn absolute top-2.5 right-2.5 h-7 w-7 inline-flex items-center justify-center rounded-md bg-white/90 dark:bg-black/80 border border-slate-200 dark:border-white/15 text-slate-700 dark:text-zinc-200 hover:border-amber-500"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Card Content */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                          <span>{project.projectCategory || 'Web Project'}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{lifecycle}</span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white truncate mt-0.5">
                          {project.websiteName || project.businessName || project.id}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-zinc-400 truncate">
                          {project.businessName || project.clientName || 'Client Organization'}
                        </p>
                      </div>

                      {liveHref && (
                        <a
                          href={liveHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Launch ${project.websiteName || project.domainName}`}
                          className="h-8 w-8 inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-300 hover:text-amber-500 hover:border-amber-500/50 transition-colors shrink-0"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    {/* Structured Key/Value Metadata */}
                    <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs">
                      <div className="min-w-0">
                        <div className="text-[10px] text-slate-500 dark:text-zinc-500">
                          Domain &amp; Registrar
                        </div>
                        <div className="font-mono text-slate-800 dark:text-zinc-200 truncate">
                          {project.domainName || '—'}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-500 truncate">
                          {project.registrar || 'Unassigned'}
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="text-[10px] text-slate-500 dark:text-zinc-500">
                          Renewal Countdown
                        </div>
                        <div className={`font-mono text-xs tabular-nums ${renewalColor}`}>
                          {renewal.label}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 dark:text-zinc-500 tabular-nums">
                          {project.expiryDate ? formatDateIN(project.expiryDate) : '—'}
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="text-[10px] text-slate-500 dark:text-zinc-500">
                          Hosting &amp; Stack
                        </div>
                        <div className="text-slate-800 dark:text-zinc-200 truncate flex items-center gap-1">
                          <Server className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{project.hostingProvider || '—'}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-500 truncate">
                          {stackText}
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="text-[10px] text-slate-500 dark:text-zinc-500">
                          Delivery &amp; Value
                        </div>
                        <div className="font-mono text-slate-800 dark:text-zinc-200 tabular-nums">
                          {formatDateIN(project.launchDate || project.invoiceDate)}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
                          {formatINR(summary.grandTotal)}
                          {project.deliveryDays ? ` · ${project.deliveryDays}d cycle` : ''}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 1-Click Cross-Module Icon-Only Actions */}
                  <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenInDashboard(project)}
                      title="Open in Client Dashboard"
                      aria-label={`Open ${project.websiteName || project.id} in Dashboard`}
                      className="ybf-icon-btn h-8 w-8 inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-200 hover:border-amber-500/50"
                    >
                      <Inbox className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onGenerateBilling(project)}
                      title="Generate Commercial Billing"
                      aria-label={`Generate Billing for ${project.websiteName || project.id}`}
                      className="ybf-icon-btn h-8 w-8 inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-200 hover:border-amber-500/50"
                    >
                      <Receipt className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onIssueCertificate(project)}
                      title="Issue Official Handover Certificate"
                      aria-label={`Issue Certificate for ${project.websiteName || project.id}`}
                      className="ybf-icon-btn h-8 w-8 inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08] text-amber-500 hover:border-amber-500/50"
                    >
                      <Award className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onPrintDossier(project)}
                      data-testid={`portfolio-print-${project.id}`}
                      title="Print Project Dossier"
                      aria-label={`Print Dossier for ${project.websiteName || project.id}`}
                      className="ybf-icon-btn h-8 w-8 inline-flex items-center justify-center rounded-lg bg-amber-500 hover:bg-amber-400 text-black"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setPendingDelete(project)}
                      title="Delete Asset"
                      aria-label={`Delete ${project.websiteName || project.id}`}
                      className="ybf-icon-btn ml-auto h-8 w-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* Compact Asset Table View */
        <div className="rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#111114] text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                  <th className="py-3 px-4 whitespace-nowrap">Client &amp; Asset</th>
                  <th className="py-3 px-3 whitespace-nowrap">Industry / Lifecycle</th>
                  <th className="py-3 px-3 whitespace-nowrap">Domain &amp; Registrar</th>
                  <th className="py-3 px-3 whitespace-nowrap">Expiry</th>
                  <th className="py-3 px-3 whitespace-nowrap">Hosting &amp; Stack</th>
                  <th className="py-3 px-3 whitespace-nowrap">Delivered</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                {filteredProjects.map((project) => {
                  const liveHref = normalizeWebsiteUrl(project.liveUrl || project.domainName);
                  const renewal = getDomainRenewalCountdown(project.expiryDate);
                  const lifecycle = deriveLifecycleLabel(project);
                  const renewalTone =
                    renewal.urgency === 'expired'
                      ? 'text-rose-600 dark:text-rose-400 font-semibold'
                      : renewal.urgency === 'critical'
                      ? 'text-amber-600 dark:text-amber-400 font-semibold'
                      : 'text-emerald-600 dark:text-emerald-400';

                  return (
                    <tr
                      key={project.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <span>{project.websiteName || project.businessName || project.id}</span>
                          {liveHref && (
                            <a
                              href={liveHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open ${project.websiteName}`}
                              className="text-slate-400 hover:text-amber-500"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-500">
                          {project.businessName || project.clientName} · <span className="font-mono">{project.id}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="text-slate-800 dark:text-zinc-200">
                          {project.projectCategory || 'Web Project'}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-500">
                          {lifecycle}
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="font-mono text-slate-800 dark:text-zinc-200">
                          {project.domainName || '—'}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-500">
                          {project.registrar || '—'}
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-mono tabular-nums">
                        <div className={renewalTone}>{renewal.label}</div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-500">
                          {project.expiryDate ? formatDateIN(project.expiryDate) : '—'}
                        </div>
                      </td>
                      <td className="py-3 px-3 max-w-[200px]">
                        <div className="text-slate-800 dark:text-zinc-200 truncate">
                          {project.hostingProvider || '—'}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-500 truncate">
                          {(project.stackTags || []).join(' · ') || 'Standard Stack'}
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-mono text-slate-700 dark:text-zinc-300 tabular-nums">
                        {formatDateIN(project.launchDate || project.invoiceDate)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(project)}
                            title="Edit deployment metadata"
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenInDashboard(project)}
                            title="Open in Dashboard"
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                          >
                            <Inbox className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onGenerateBilling(project)}
                            title="Generate Billing"
                            className="p-1.5 rounded-md text-slate-500 hover:text-amber-500 hover:bg-amber-500/10"
                          >
                            <Receipt className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onIssueCertificate(project)}
                            title="Issue Certificate"
                            className="p-1.5 rounded-md text-slate-500 hover:text-amber-500 hover:bg-amber-500/10"
                          >
                            <Award className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onPrintDossier(project)}
                            title="Print Project Dossier"
                            className="p-1.5 rounded-md text-slate-500 hover:text-emerald-500 hover:bg-emerald-500/10"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(project)}
                            title="Delete asset"
                            className="p-1.5 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Live Deployment Metadata Modal */}
      {editDraft && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editDraft.isNew ? 'Register Live Deployment' : 'Update Deployment Metadata'}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <form
            onSubmit={handleSubmitDeployment}
            className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0B0B0E] border border-slate-200 dark:border-white/[0.12] p-5 sm:p-6 space-y-4 my-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {editDraft.isNew ? 'Register Production Deployment' : 'Update Deployment Metadata'}
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Changes sync automatically to the cloud engagement registry
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditDraft(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>Website / Asset Title *</label>
                <input
                  type="text"
                  required
                  data-testid="deploy-website-input"
                  value={editDraft.websiteName}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, websiteName: e.target.value })
                  }
                  placeholder="e.g. Coastal Resorts Portal"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Client Organization *</label>
                <input
                  type="text"
                  required
                  data-testid="deploy-business-input"
                  value={editDraft.businessName}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, businessName: e.target.value })
                  }
                  placeholder="e.g. Coastal Resorts Pvt. Ltd."
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Primary Contact</label>
                <input
                  type="text"
                  value={editDraft.clientName}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, clientName: e.target.value })
                  }
                  placeholder="Authorized contact person"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={LABEL_CLASS}>Industry Vertical</label>
                  <input
                    type="text"
                    value={editDraft.projectCategory}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, projectCategory: e.target.value })
                    }
                    placeholder="Hospitality"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Lifecycle Status</label>
                  <select
                    value={editDraft.projectStatus}
                    onChange={(e) =>
                      setEditDraft({
                        ...editDraft,
                        projectStatus: e.target.value as ProjectStatus,
                      })
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="Completed">Completed / Live</option>
                    <option value="In Progress">In Development</option>
                    <option value="Maintenance">Under AMC</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Live Production URL</label>
                <input
                  type="text"
                  data-testid="deploy-liveurl-input"
                  value={editDraft.liveUrl}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, liveUrl: e.target.value })
                  }
                  placeholder="https://example.com"
                  className={`${INPUT_CLASS} font-mono`}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Primary Domain</label>
                <input
                  type="text"
                  data-testid="deploy-domain-input"
                  value={editDraft.domainName}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, domainName: e.target.value })
                  }
                  placeholder="example.com"
                  className={`${INPUT_CLASS} font-mono`}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Domain Registrar</label>
                <input
                  type="text"
                  value={editDraft.registrar}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, registrar: e.target.value })
                  }
                  placeholder="Cloudflare / GoDaddy / Namecheap"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Hosting Platform</label>
                <input
                  type="text"
                  value={editDraft.hostingProvider}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, hostingProvider: e.target.value })
                  }
                  placeholder="Vercel / AWS / Cloudflare Pages"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={LABEL_CLASS}>Launch Date</label>
                  <input
                    type="date"
                    value={editDraft.launchDate}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, launchDate: e.target.value })
                    }
                    className={`${INPUT_CLASS} font-mono`}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Domain Expiry</label>
                  <input
                    type="date"
                    value={editDraft.expiryDate}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, expiryDate: e.target.value })
                    }
                    className={`${INPUT_CLASS} font-mono`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={LABEL_CLASS}>Delivery Cycle (Days)</label>
                  <input
                    type="number"
                    min={1}
                    max={365}
                    value={editDraft.deliveryDays}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, deliveryDays: e.target.value })
                    }
                    placeholder="14"
                    className={`${INPUT_CLASS} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Thumbnail Preview</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={thumbFileRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => void handleThumbUpload(e)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => thumbFileRef.current?.click()}
                      className="flex-1 h-9 px-2.5 inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.1] text-xs font-medium text-slate-700 dark:text-zinc-200 hover:border-amber-500/50"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{editDraft.thumbnailDataUrl ? 'Replace' : 'Upload'}</span>
                    </button>
                    {editDraft.thumbnailDataUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditDraft({ ...editDraft, thumbnailDataUrl: null })
                        }
                        title="Remove thumbnail"
                        className="h-9 w-9 inline-flex items-center justify-center rounded-lg bg-rose-500/10 text-rose-500"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className={LABEL_CLASS}>Stack Tags (comma-separated)</label>
                <input
                  type="text"
                  data-testid="deploy-stack-input"
                  value={editDraft.stackTagsText}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, stackTagsText: e.target.value })
                  }
                  placeholder="React, TypeScript, Tailwind CSS, Neon Postgres"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => setEditDraft(null)}
                className="h-9 px-4 rounded-lg bg-slate-100 dark:bg-[#141418] text-xs font-semibold text-slate-700 dark:text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                data-testid="deploy-save-btn"
                className="h-9 px-4 inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{editDraft.isNew ? 'Register & Sync' : 'Save & Sync'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ExportPrintStudioModal
        open={exportModalOpen}
        context="admin"
        mode={exportModalMode}
        title="Portfolio & Asset Registry Export"
        subtitle={`${filteredProjects.length} production deployments`}
        initialPaperSize={paperSize}
        onClose={() => setExportModalOpen(false)}
        onConfirm={handleConfirmPortfolioExport}
      />

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete Portfolio Asset?"
        description={`Permanently remove "${
          pendingDelete?.websiteName || pendingDelete?.businessName || pendingDelete?.id || ''
        }" from the portfolio and billing ledger?`}
        confirmLabel="Delete Asset"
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
  );
};
