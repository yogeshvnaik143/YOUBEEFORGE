import React, { useMemo } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Cpu,
  FileText,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import { DISCOVERY_COMPONENTS } from '../../../data/discoveryCatalog';
import {
  FUNCTIONAL_MODULES_CATALOG,
  SOLUTION_CATEGORY_OPTIONS,
} from '../../../data/discoveryPass2Options';
import {
  ADMIN_CAPABILITY_OPTIONS,
  AUTH_METHOD_OPTIONS,
  BACKUP_FREQUENCY_OPTIONS,
  DATABASE_DATA_TYPE_OPTIONS,
  HOSTING_ARRANGEMENT_OPTIONS,
  PLATFORM_PREFERENCE_OPTIONS,
  REGULATORY_COMPLIANCE_OPTIONS,
  SECURITY_FEATURE_OPTIONS,
  SEO_SETUP_OPTIONS,
  SITEMAP_CORE_PAGES,
  THIRD_PARTY_INTEGRATION_OPTIONS,
  UPTIME_SLA_OPTIONS,
  USER_ROLE_OPTIONS,
} from '../../../data/discoveryPass3Options';
import {
  buildPreliminaryTimelineEstimate,
  buildScopeGovernanceFlags,
  getBudgetBandLabel,
  getDeliveryApproachLabel,
  getDeliveryUrgencyLabel,
  getMaintenancePreferenceLabel,
  PRELIMINARY_PREVIEW_TABS,
  SUPPORT_COVERAGE_OPTIONS,
} from '../../../data/discoveryPass4Options';
import { STUDIO_IDENTITY } from '../../../utils/documentHelpers';
import type {
  DiscoveryIntakeData,
  PreliminaryPreviewTabId,
} from '../../../types/discovery';
import type { ClientRequestDraft } from '../../../types/portal';
import {
  formatSubmissionDate,
  formatTargetLaunchDate,
  generateClientBrief,
} from '../../../utils/clientBrief';
import { Document3DBorderOverlay } from '../../A4DocumentPrimitives';
import { StudioLogo } from '../../StudioLogo';
import { ProjectSpecificationDocument } from '../BlueprintA4Document';

interface PreliminaryDocumentPreviewsProps {
  data: DiscoveryIntakeData;
  draft: ClientRequestDraft;
  previewRefId: string;
  previewDate: string;
  onSelectTab: (tab: PreliminaryPreviewTabId) => void;
}

const PreliminarySheetFrame: React.FC<{
  testId: string;
  docLabel: string;
  docTitle: string;
  refId: string;
  dateText: string;
  children: React.ReactNode;
}> = ({ testId, docLabel, docTitle, refId, dateText, children }) => (
  <section
    data-testid={testId}
    className="relative bg-white text-[#0F172A] rounded-2xl shadow-xl overflow-visible max-w-[820px] mx-auto"
    style={{ padding: '13.5mm' }}
  >
    <Document3DBorderOverlay insetMm={10} />
    <div className="relative z-10 space-y-4 text-[11px] leading-relaxed">
      {/* Preliminary Draft Banner */}
      <div
        data-testid="preliminary-draft-banner"
        className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-900"
      >
        <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          PRELIMINARY DRAFT — SUBJECT TO ENGINEERING REVIEW
        </span>
        <span className="font-mono text-[9.5px] text-amber-800">
          REF {refId} · {dateText}
        </span>
      </div>

      {/* Sheet Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <StudioLogo size="sm" companyName={STUDIO_IDENTITY.companyName} />
          <div>
            <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-amber-700 font-bold">
              {docLabel}
            </div>
            <h3 className="text-base font-extrabold tracking-tight text-slate-900">
              {docTitle}
            </h3>
          </div>
        </div>
        <div className="text-right text-[10px] text-slate-600 space-y-0.5">
          <div className="font-bold text-slate-900">
            {STUDIO_IDENTITY.companyName} · {STUDIO_IDENTITY.authorizedSignatory}
          </div>
          <div className="font-mono">{STUDIO_IDENTITY.email}</div>
          <div className="font-mono">
            {STUDIO_IDENTITY.phone} · UPI {STUDIO_IDENTITY.upiId}
          </div>
        </div>
      </div>

      {children}

      {/* Canonical Studio Footer */}
      <div className="pt-2.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[9.5px] text-slate-500">
        <span>
          Prepared by {STUDIO_IDENTITY.companyName} ({STUDIO_IDENTITY.email}) ·
          All INR figures & schedules remain indicative until formal SOW approval.
        </span>
        <span className="font-mono text-slate-700 font-semibold">
          UPI: {STUDIO_IDENTITY.upiId}
        </span>
      </div>
    </div>
  </section>
);

export const PreliminaryDocumentPreviews: React.FC<
  PreliminaryDocumentPreviewsProps
> = ({ data, draft, previewRefId, previewDate, onSelectTab }) => {
  const activeTab = data.c48.lastViewedTab || 'project_spec';
  const viewedTabs = data.c48.viewedTabs || ['project_spec'];

  const brief = useMemo(() => generateClientBrief(draft), [draft]);
  const timeline = useMemo(
    () => buildPreliminaryTimelineEstimate(data),
    [data]
  );
  const governance = useMemo(() => buildScopeGovernanceFlags(data), [data]);
  const formattedDate = formatSubmissionDate(previewDate);

  const solutionLabel =
    data.c11.solutionCategory === 'other'
      ? data.c11.solutionCategoryOther || 'Custom Web Application'
      : SOLUTION_CATEGORY_OPTIONS.find((s) => s.id === data.c11.solutionCategory)
          ?.label || brief.quickGlance.projectType;

  const selectedModuleLabels = data.c12.selectedModules.map(
    (id) => FUNCTIONAL_MODULES_CATALOG.find((m) => m.id === id)?.label || id
  );

  const selectedPageLabels = [
    ...data.c26.selectedPages.map(
      (id) => SITEMAP_CORE_PAGES.find((p) => p.id === id)?.label || id
    ),
    ...data.c26.customPages.filter(Boolean),
  ];

  const skippedItems = DISCOVERY_COMPONENTS.filter(
    (c) => data.skippedComponents[c.id]?.skipped
  );

  const platformLabel =
    PLATFORM_PREFERENCE_OPTIONS.find(
      (p) => p.id === data.c31.platformPreference
    )?.label || 'YouBeeForge Recommended Stack';

  const hostingLabel =
    HOSTING_ARRANGEMENT_OPTIONS.find(
      (h) => h.id === data.c38.hostingArrangement
    )?.label || 'Recommended Cloud Hosting';

  const backupLabel =
    BACKUP_FREQUENCY_OPTIONS.find((b) => b.id === data.c41.backupFrequency)
      ?.label || data.c41.backupFrequency;

  const slaLabel =
    UPTIME_SLA_OPTIONS.find((u) => u.id === data.c41.uptimeSlaTarget)?.label ||
    data.c41.uptimeSlaTarget;

  const tabIcons: Record<PreliminaryPreviewTabId, React.ReactNode> = {
    project_spec: <FileText className="w-3.5 h-3.5 shrink-0" />,
    technical_blueprint: <Cpu className="w-3.5 h-3.5 shrink-0" />,
    scope_deliverables: <Layers className="w-3.5 h-3.5 shrink-0" />,
    timeline_estimate: <CalendarClock className="w-3.5 h-3.5 shrink-0" />,
  };

  return (
    <div className="space-y-5">
      {/* Interactive 4-Tab Bar */}
      <div
        role="tablist"
        aria-label="Preliminary document preview tabs"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2"
      >
        {PRELIMINARY_PREVIEW_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const isViewed = viewedTabs.includes(tab.id);
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-testid={`c48-tab-${tab.id}`}
              onClick={() => onSelectTab(tab.id)}
              className={`text-left px-3 py-2.5 rounded-xl border transition-all ${
                isActive
                  ? 'border-amber-500 bg-amber-500/12 text-slate-900 dark:text-white shadow-[0_0_0_1px_rgba(245,158,11,0.35)]'
                  : 'border-slate-200 dark:border-white/[0.1] bg-slate-50/70 dark:bg-[#0B0B0E] text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                  <span className={isActive ? 'text-amber-500' : 'text-slate-400'}>
                    {tabIcons[tab.id]}
                  </span>
                  {tab.shortLabel}
                </span>
                {isViewed && (
                  <CheckCircle2
                    className="w-3.5 h-3.5 text-emerald-500 shrink-0"
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="text-[10.5px] text-slate-500 dark:text-zinc-400 mt-0.5 line-clamp-1">
                {tab.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Project Specification Document */}
      {activeTab === 'project_spec' && (
        <div className="space-y-3" data-testid="c48-panel-project_spec">
          <div className="max-w-[820px] mx-auto px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-800 dark:text-amber-300">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              PRELIMINARY DRAFT — SUBJECT TO ENGINEERING REVIEW
            </span>
            <span className="text-[11px]">
              1200 DPI Vector Master auto-downloads upon final submission.
            </span>
          </div>
          <ProjectSpecificationDocument
            requestId={previewRefId}
            submittedAt={previewDate}
            status="Awaiting Review"
            draft={draft}
            brief={brief}
          />
        </div>
      )}

      {/* TAB 2: Preliminary Technical Project Blueprint */}
      {activeTab === 'technical_blueprint' && (
        <PreliminarySheetFrame
          testId="c48-panel-technical_blueprint"
          docLabel="Preliminary Technical Architecture · Sheet 02"
          docTitle="Preliminary Technical Project Blueprint"
          refId={previewRefId}
          dateText={formattedDate}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-200 p-3 space-y-1.5">
              <div className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-slate-500">
                01 · Platform, Stack & CMS
              </div>
              <div className="font-semibold text-slate-900">{platformLabel}</div>
              <div className="text-slate-600">
                CMS Required:{' '}
                <strong className="text-slate-900">
                  {data.c31.cmsRequired || 'To be confirmed'}
                </strong>{' '}
                · Managed by:{' '}
                <strong className="text-slate-900">
                  {data.c31.contentManager || 'Client / YouBeeForge'}
                </strong>
              </div>
              {data.c31.techStackConstraints.trim() && (
                <div className="text-slate-600">
                  Constraints: {data.c31.techStackConstraints.trim()}
                </div>
              )}
            </div>

            <div className="rounded-lg border border-slate-200 p-3 space-y-1.5">
              <div className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-slate-500">
                02 · Database & Cloud Storage
              </div>
              <div className="text-slate-700">
                Data Entities:{' '}
                <strong className="text-slate-900">
                  {data.c32.dataTypes.length > 0
                    ? data.c32.dataTypes
                        .map(
                          (id) =>
                            DATABASE_DATA_TYPE_OPTIONS.find((d) => d.id === id)?.label ||
                            id
                        )
                        .join(', ')
                    : 'Standard lead & content records'}
                </strong>
              </div>
              <div className="text-slate-600">
                Media Storage:{' '}
                <strong className="text-slate-900">
                  {data.c32.cloudStorageNeed || 'Standard tier'}
                </strong>
                {data.c32.hasLegacyMigration ? ' · Legacy data migration flagged' : ''}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-3 space-y-1.5">
              <div className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-slate-500">
                03 · Authentication, RBAC & Admin Panel
              </div>
              <div className="text-slate-700">
                End-User Login:{' '}
                <strong className="text-slate-900">
                  {data.c33.loginRequired === 'yes'
                    ? 'Required'
                    : data.c33.loginRequired === 'no'
                    ? 'Not Required (Public Site)'
                    : 'To be confirmed'}
                </strong>
              </div>
              {data.c33.loginRequired === 'yes' && (
                <div className="text-slate-600">
                  Methods:{' '}
                  {data.c33.authMethods
                    .map(
                      (id) =>
                        AUTH_METHOD_OPTIONS.find((a) => a.id === id)?.label || id
                    )
                    .join(', ') || 'Email/Password'}{' '}
                  · Roles:{' '}
                  {data.c33.userRoles
                    .map(
                      (id) =>
                        USER_ROLE_OPTIONS.find((r) => r.id === id)?.label || id
                    )
                    .join(', ') || 'Admin'}
                </div>
              )}
              <div className="text-slate-600">
                Admin Controls:{' '}
                {data.c34.adminCapabilities.length > 0
                  ? data.c34.adminCapabilities
                      .map(
                        (id) =>
                          ADMIN_CAPABILITY_OPTIONS.find((a) => a.id === id)
                            ?.label || id
                      )
                      .join(', ')
                  : 'Standard staff administration'}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-3 space-y-1.5">
              <div className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-slate-500">
                04 · Third-Party Gateways & APIs
              </div>
              <div className="text-slate-700">
                Integrations:{' '}
                <strong className="text-slate-900">
                  {data.c35.selectedIntegrations.length > 0
                    ? data.c35.selectedIntegrations
                        .map(
                          (id) =>
                            THIRD_PARTY_INTEGRATION_OPTIONS.find((i) => i.id === id)
                              ?.label || id
                        )
                        .join(', ')
                    : 'Direct WhatsApp & Email inquiry routing'}
                </strong>
              </div>
              <div className="text-slate-600">
                External APIs:{' '}
                <strong className="text-slate-900">
                  {data.c36.externalApiRequired || 'No'}
                </strong>{' '}
                · Sync: {data.c36.realtimeSyncNeed.replace(/_/g, ' ')}
              </div>
              <div className="text-[10px] text-emerald-700 font-medium">
                Security Notice: No API keys or passwords collected in intake.
              </div>
            </div>
          </div>

          {/* Infrastructure, Security & SEO Strip */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2">
            <div className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-slate-600">
              05 · Infrastructure, DNS, Security & Observability
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[10.5px]">
              <div>
                <span className="text-slate-500">Domain:</span>{' '}
                <strong className="text-slate-900">
                  {data.c37.ownsDomain === 'yes'
                    ? `${data.c37.existingDomainUrl || 'Existing domain'} (${
                        data.c37.registrarName || 'Registrar TBD'
                      })`
                    : `New registration (${
                        data.c37.preferredNewDomain || 'Assistance requested'
                      })`}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Hosting & Env:</span>{' '}
                <strong className="text-slate-900">
                  {hostingLabel} · {data.c39.environmentTier.replace(/_/g, ' ')}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Security & Compliance:</span>{' '}
                <strong className="text-slate-900">
                  {[
                    ...data.c40.securityFeatures.map(
                      (id) =>
                        SECURITY_FEATURE_OPTIONS.find((s) => s.id === id)
                          ?.label || id
                    ),
                    ...data.c40.regulatoryCompliance.map(
                      (id) =>
                        REGULATORY_COMPLIANCE_OPTIONS.find((r) => r.id === id)
                          ?.label || id
                    ),
                  ].join(', ') || 'SSL/HTTPS + DPDP baseline'}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Backups & SLA:</span>{' '}
                <strong className="text-slate-900">
                  {backupLabel} · {slaLabel}
                </strong>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-500">SEO & Monitoring:</span>{' '}
                <strong className="text-slate-900">
                  {data.c42.seoSetupFeatures
                    .map(
                      (id) =>
                        SEO_SETUP_OPTIONS.find((s) => s.id === id)?.label || id
                    )
                    .join(', ') || 'Technical SEO fundamentals'}
                  {data.c42.needsGoogleAnalyticsGsc
                    ? ' · Google Analytics & Search Console'
                    : ''}
                </strong>
              </div>
              {data.c37.existingEmailProtectionNote.trim() && (
                <div className="sm:col-span-2 text-amber-800 bg-amber-50 border border-amber-200 rounded px-2.5 py-1">
                  <strong>Email DNS Preservation Flag:</strong>{' '}
                  {data.c37.existingEmailProtectionNote.trim()}
                </div>
              )}
            </div>
          </div>
        </PreliminarySheetFrame>
      )}

      {/* TAB 3: Scope & Deliverables Summary */}
      {activeTab === 'scope_deliverables' && (
        <PreliminarySheetFrame
          testId="c48-panel-scope_deliverables"
          docLabel="Scope Baseline · Sheet 03"
          docTitle="Scope & Deliverables Summary"
          refId={previewRefId}
          dateText={formattedDate}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="text-[9.5px] font-mono uppercase text-slate-500">
                Solution Category
              </div>
              <div className="text-xs font-bold text-slate-900 mt-0.5">
                {solutionLabel}
              </div>
              <div className="text-[10px] text-slate-500">
                Scope: {data.c11.siteScope.replace(/_/g, ' ')}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="text-[9.5px] font-mono uppercase text-slate-500">
                Commercial Budget Band
              </div>
              <div className="text-xs font-bold text-slate-900 mt-0.5">
                {getBudgetBandLabel(data.c43.estimatedBudgetBand)}
              </div>
              <div className="text-[10px] text-slate-500">
                {data.c43.includesDomainHostingMaintenance
                  ? 'Includes domain/hosting consideration'
                  : 'Software engineering estimate'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="text-[9.5px] font-mono uppercase text-slate-500">
                Post-Launch Maintenance
              </div>
              <div className="text-xs font-bold text-slate-900 mt-0.5">
                {getMaintenancePreferenceLabel(data.c45.maintenancePreference)}
              </div>
              <div className="text-[10px] text-slate-500">
                {data.c45.needsStaffTraining
                  ? 'Staff training included'
                  : 'Standard handover docs'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-200 p-3 space-y-1.5">
              <div className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-slate-500">
                Included Sitemap Pages ({selectedPageLabels.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedPageLabels.map((page, idx) => (
                  <span
                    key={`pg-${idx}`}
                    className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-medium text-slate-800"
                  >
                    {page}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-3 space-y-1.5">
              <div className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-slate-500">
                Functional Modules ({selectedModuleLabels.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedModuleLabels.length > 0 ? (
                  selectedModuleLabels.map((mod, idx) => (
                    <span
                      key={`mod-${idx}`}
                      className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10px] font-medium text-amber-900"
                    >
                      {mod}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-500">
                    Core responsive web modules
                  </span>
                )}
              </div>
            </div>
          </div>

          {data.c45.supportCoverage.length > 0 && (
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Requested Post-Launch Support Coverage
              </div>
              <div className="text-slate-800 font-medium">
                {data.c45.supportCoverage
                  .map(
                    (id) =>
                      SUPPORT_COVERAGE_OPTIONS.find((s) => s.id === id)?.label ||
                      id
                  )
                  .join(' · ')}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[10.5px]">
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="font-bold text-slate-900 mb-1">Assumptions</div>
              <ul className="list-disc pl-4 space-y-1 text-slate-600">
                {governance.assumptions.map((a, i) => (
                  <li key={`ga-${i}`}>{a}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="font-bold text-slate-900 mb-1">Exclusions</div>
              <ul className="list-disc pl-4 space-y-1 text-slate-600">
                {governance.exclusions.map((e, i) => (
                  <li key={`ge-${i}`}>{e}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="font-bold text-slate-900 mb-1">Dependencies</div>
              <ul className="list-disc pl-4 space-y-1 text-slate-600">
                {governance.dependencies.map((d, i) => (
                  <li key={`gd-${i}`}>{d}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Skipped Optional Components ({skippedItems.length})
            </div>
            <div className="text-[10.5px] text-slate-700">
              {skippedItems.length > 0
                ? skippedItems
                    .map((c) => `#${String(c.id).padStart(2, '0')} ${c.title}`)
                    .join(' · ')
                : 'All optional discovery components were reviewed with zero bypassed screens.'}
            </div>
          </div>
        </PreliminarySheetFrame>
      )}

      {/* TAB 4: Initial Project Timeline Estimate */}
      {activeTab === 'timeline_estimate' && (
        <PreliminarySheetFrame
          testId="c48-panel-timeline_estimate"
          docLabel="Indicative Delivery Roadmap · Sheet 04"
          docTitle="Initial Project Timeline Estimate"
          refId={previewRefId}
          dateText={formattedDate}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3">
              <div className="text-[9.5px] font-mono uppercase text-amber-800">
                Indicative Duration
              </div>
              <div className="text-xs font-extrabold text-slate-900 mt-0.5">
                {timeline.totalWeeksRange}
              </div>
              <div className="text-[10px] text-slate-600">
                Complexity Tier: {timeline.complexityLabel}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="text-[9.5px] font-mono uppercase text-slate-500">
                Urgency & Approach
              </div>
              <div className="text-xs font-bold text-slate-900 mt-0.5">
                {getDeliveryUrgencyLabel(data.c44.deliveryUrgency)} ·{' '}
                {getDeliveryApproachLabel(data.c44.deliveryApproach)}
              </div>
              <div className="text-[10px] text-slate-600">
                {data.c44.preferredStartDate
                  ? `Kickoff: ${formatTargetLaunchDate(data.c44.preferredStartDate)}`
                  : 'Kickoff: Upon SOW approval'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="text-[9.5px] font-mono uppercase text-slate-500">
                Target Go-Live & Budget
              </div>
              <div className="text-xs font-bold text-slate-900 mt-0.5">
                {data.c44.preferredGoLiveDate
                  ? formatTargetLaunchDate(data.c44.preferredGoLiveDate)
                  : 'Confirmed in SOW'}
              </div>
              <div className="text-[10px] text-slate-600">
                Budget: {getBudgetBandLabel(data.c43.estimatedBudgetBand)}
              </div>
            </div>
          </div>

          <p className="text-[10.5px] text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
            {timeline.urgencyNote}
          </p>

          <div className="space-y-2.5">
            {timeline.phases.map((phase) => (
              <div
                key={phase.phase}
                className="rounded-lg border border-slate-200 p-3 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[9.5px] font-bold uppercase px-2 py-0.5 rounded bg-slate-900 text-amber-400">
                      {phase.phase}
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      {phase.title}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                    {phase.durationLabel}
                  </span>
                </div>
                <ul className="list-disc pl-5 text-[10.5px] text-slate-600 space-y-0.5">
                  {phase.deliverables.map((del, idx) => (
                    <li key={`${phase.phase}-${idx}`}>{del}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </PreliminarySheetFrame>
      )}
    </div>
  );
};
