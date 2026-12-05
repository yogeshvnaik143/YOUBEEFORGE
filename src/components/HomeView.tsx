import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Database,
  FileText,
  FolderOpen,
  Layers,
  Plus,
  Printer,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import type {
  ActiveTab,
  ExchangeRatesSnapshot,
  ProjectRecord,
  ServicePreset,
  StudioProfile,
} from '../types/studio';
import {
  calculateBillingSummary,
  calculateDashboardKPIs,
  formatDateIN,
  formatINR,
} from '../utils/billing';
import { formatInrPerUnit } from '../utils/currency';

interface HomeViewProps {
  profile: StudioProfile;
  projects: ProjectRecord[];
  servicePresets: ServicePreset[];
  fxRates: ExchangeRatesSnapshot;
  isRefreshingFx: boolean;
  onRefreshFx: () => void;
  onNavigate: (tab: ActiveTab) => void;
  onCreateNewProject: () => void;
  onLoadIntoStudio: (project: ProjectRecord) => void;
  onPrintProject: (project: ProjectRecord) => void;
  onAddPresetAndOpenStudio: (preset: ServicePreset) => void;
  onLoadDemoData: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  profile,
  projects,
  servicePresets,
  fxRates,
  isRefreshingFx,
  onRefreshFx,
  onNavigate,
  onCreateNewProject,
  onLoadIntoStudio,
  onPrintProject,
  onAddPresetAndOpenStudio,
  onLoadDemoData,
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const kpis = useMemo(() => calculateDashboardKPIs(projects), [projects]);

  const recentProjects = useMemo(
    () =>
      [...projects]
        .sort((a, b) => (b.updatedAt || b.invoiceDate).localeCompare(a.updatedAt || a.invoiceDate))
        .slice(0, 6),
    [projects]
  );

  const highlightPackages = useMemo(() => {
    const picked = [
      servicePresets.find((p) => /website design/i.test(p.name)) || servicePresets[0],
      servicePresets.find((p) => /domain|hosting/i.test(p.name)) || servicePresets[1],
      servicePresets.find((p) => /maintenance|amc/i.test(p.name)) || servicePresets[3],
      servicePresets.find((p) => /update|bug/i.test(p.name)) || servicePresets[5],
    ].filter((item): item is ServicePreset => Boolean(item));

    const seen = new Set<string>();
    const unique: ServicePreset[] = [];
    for (const item of picked) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        unique.push(item);
      }
    }
    return unique.length > 0 ? unique : servicePresets.slice(0, 4);
  }, [servicePresets]);

  const formattedClock = useMemo(
    () =>
      new Intl.DateTimeFormat('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      }).format(now),
    [now]
  );

  const formattedDate = useMemo(
    () =>
      new Intl.DateTimeFormat('en-IN', {
        weekday: 'long',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(now),
    [now]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 no-print">
      {/* Executive Hero Command Banner */}
      <section className="bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="text-xs font-medium text-amber-600 dark:text-amber-400">
              {profile.companyName} · {profile.jurisdiction} · {profile.authorizedSignatory}
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
              Web Engineering, Multi-Currency Billing &amp; Client Operations
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
              Draft 20-page A4 contracts and certificates, quote international clients with live FX markup, manage reusable service rates, and track revenue from one studio console.
            </p>
          </div>

          <div className="flex flex-col sm:items-end shrink-0 border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-200 dark:border-[#1F1F1F]">
            <div
              className="font-mono text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tabular-nums tracking-tight"
              data-testid="home-live-clock"
            >
              {formattedClock}
            </div>
            <div className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
              {formattedDate}
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-500 mt-2">
              UPI: {profile.upiId} · SBI A/C ••••{profile.bankAccountNumber.slice(-4)}
            </div>
          </div>
        </div>

        {/* Quick Action Strip */}
        <div className="mt-6 pt-6 border-t border-slate-200 dark:border-[#1F1F1F] flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onCreateNewProject}
            data-testid="home-new-project-btn"
            className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-black bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New Client Project</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-800 dark:text-zinc-100 bg-slate-100 dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/60 rounded-lg transition-colors whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-amber-500" />
            <span>Open Billing Studio</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ledger')}
            className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-800 dark:text-zinc-100 bg-slate-100 dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/60 rounded-lg transition-colors whitespace-nowrap"
          >
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            <span>View Revenue</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-800 dark:text-zinc-100 bg-slate-100 dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/60 rounded-lg transition-colors whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5 text-amber-500" />
            <span>Manage Presets</span>
          </button>
        </div>
      </section>

      {/* Live Snapshot KPI Row */}
      <section aria-label="Studio financial and exchange rate snapshot" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl p-5 flex flex-col justify-between">
          <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Total Revenue (INR)
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatINR(kpis.totalGrossRevenue)}
          </div>
          <div className="mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
            Collected: {formatINR(kpis.totalCollected)}
          </div>
        </div>

        <div className="bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl p-5 flex flex-col justify-between">
          <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Pending Dues (INR)
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
            {formatINR(kpis.totalPendingBalance)}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-zinc-500">
            Across {kpis.totalProjects} saved {kpis.totalProjects === 1 ? 'record' : 'records'}
          </div>
        </div>

        <div className="bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl p-5 flex flex-col justify-between">
          <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Active Websites
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {kpis.activeDomainsCount}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-zinc-500">
            {kpis.completedCount} live · {kpis.inProgressCount} building · {kpis.maintenanceCount} AMC
          </div>
        </div>

        <div className="bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Live FX Rates to INR
            </span>
            <button
              type="button"
              onClick={onRefreshFx}
              disabled={isRefreshingFx}
              aria-label="Refresh exchange rates"
              className="p-1 text-slate-500 dark:text-zinc-400 hover:text-amber-500 rounded transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingFx ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <div className="mt-2 space-y-1 font-mono text-xs tabular-nums">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-zinc-400">1 USD</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {formatInrPerUnit('USD', fxRates.rates.USD)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-zinc-400">1 EUR</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {formatInrPerUnit('EUR', fxRates.rates.EUR)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-zinc-400">1 GBP</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {formatInrPerUnit('GBP', fxRates.rates.GBP)}
              </span>
            </div>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-zinc-500">
            {fxRates.source === 'live'
              ? 'Live market rate'
              : fxRates.source === 'cached'
              ? 'Cached market rate'
              : 'Offline reference rate'}
          </div>
        </div>
      </section>

      {/* Main Content Split: Recent Clients Quick-Access + Service Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Clients Quick-Access List */}
        <section className="lg:col-span-7 bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-[#1F1F1F] flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Recent Clients Quick-Access
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                Load any client into the studio or print their A4 document pack directly.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('ledger')}
              className="text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>All Records</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentProjects.length === 0 ? (
            <div className="px-6 py-12 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                No client projects saved yet
              </p>
              <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-sm mx-auto">
                Create your first client project or load sample projects to explore multi-currency invoices, portfolio cards, and the 20-page A4 suite.
              </p>
              <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={onCreateNewProject}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-black bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Client Project
                </button>
                <button
                  type="button"
                  onClick={onLoadDemoData}
                  data-testid="home-load-demo-btn"
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-800 dark:text-zinc-200 bg-slate-100 dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/60 rounded-lg transition-colors"
                >
                  <Database className="w-3.5 h-3.5 text-amber-500" />
                  Load Demo Data
                </button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-[#1F1F1F]">
              {recentProjects.map((project) => {
                const summary = calculateBillingSummary(
                  project.lineItems,
                  project.discount,
                  project.amountPaid
                );
                return (
                  <div
                    key={project.id}
                    className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-[#121212] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                        <span className="truncate">
                          {project.websiteName || project.businessName || project.clientName || project.id}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-mono text-slate-600 dark:text-zinc-300">{project.id}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{project.businessName || project.clientName || 'Client'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDateIN(project.invoiceDate)}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-mono font-semibold tabular-nums ${
                            summary.balanceDue > 0
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          {formatINR(summary.grandTotal)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onPrintProject(project)}
                        data-testid={`home-print-${project.id}`}
                        className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-black bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors whitespace-nowrap"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Docs</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onLoadIntoStudio(project)}
                        className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-zinc-200 bg-white dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/60 rounded-lg transition-colors whitespace-nowrap"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                        <span>Load in Studio</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Service Highlights Grid */}
        <section className="lg:col-span-5 bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-[#1F1F1F] flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Service Highlights
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                Core studio packages ready to insert into any client bill.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Catalog ({servicePresets.length})</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-[#1F1F1F]">
            {highlightPackages.map((item) => (
              <div
                key={item.id}
                className="p-4 flex items-start justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-[#121212] transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-500 dark:text-zinc-500">
                    {item.category} · {item.billingCycle}
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                    {item.name}
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                </div>
                <div className="text-right shrink-0 flex flex-col items-end gap-2">
                  <div className="font-mono text-sm font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                    {formatINR(item.defaultPriceInr)}
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddPresetAndOpenStudio(item)}
                    className="min-h-[32px] px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/60 rounded-md transition-colors whitespace-nowrap"
                  >
                    + Add to Bill
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
