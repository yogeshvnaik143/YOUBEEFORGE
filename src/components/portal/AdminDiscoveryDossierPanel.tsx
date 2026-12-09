import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
  ExternalLink,
  Link2,
  ShieldCheck,
  SkipForward,
} from 'lucide-react';
import { DISCOVERY_COMPONENTS } from '../../data/discoveryCatalog';
import {
  FUNCTIONAL_MODULES_CATALOG,
  SOLUTION_CATEGORY_OPTIONS,
} from '../../data/discoveryPass2Options';
import {
  ADMIN_CAPABILITY_OPTIONS,
  AUTH_METHOD_OPTIONS,
  BACKUP_FREQUENCY_OPTIONS,
  HOSTING_ARRANGEMENT_OPTIONS,
  PLATFORM_PREFERENCE_OPTIONS,
  REGULATORY_COMPLIANCE_OPTIONS,
  SECURITY_FEATURE_OPTIONS,
  SEO_SETUP_OPTIONS,
  THIRD_PARTY_INTEGRATION_OPTIONS,
  UPTIME_SLA_OPTIONS,
  USER_ROLE_OPTIONS,
} from '../../data/discoveryPass3Options';
import {
  getBudgetBandLabel,
  getConsultationMethodLabel,
  getDeliveryApproachLabel,
  getDeliveryUrgencyLabel,
  getMaintenancePreferenceLabel,
  LEGAL_CONSENT_DEFINITIONS,
  SUPPORT_COVERAGE_OPTIONS,
} from '../../data/discoveryPass4Options';
import type { SubmittedClientRequest } from '../../types/portal';
import { normalizeSocialOrExternalHref } from '../../utils/adminTools';

interface AdminDiscoveryDossierPanelProps {
  request: SubmittedClientRequest;
}

export const AdminDiscoveryDossierPanel: React.FC<
  AdminDiscoveryDossierPanelProps
> = ({ request }) => {
  const disc = request.payload.discovery;
  const structured = request.payload.structuredDiscovery;

  if (!disc && !structured) {
    return null;
  }

  const c03 = disc?.c03 || structured?.identity.stakeholdersNda;
  const c11 = disc?.c11 || structured?.scope.solutionCategory;
  const c12 = disc?.c12 || structured?.scope.functionalModules;
  const c18 = disc?.c18 || structured?.assets.digitalPresence;
  const c20 = disc?.c20 || structured?.design.direction;
  const c29 = disc?.c29 || structured?.architecture.wireframeFlows;
  const c30 = disc?.c30 || structured?.architecture.motionInteractions;
  const c31 = disc?.c31 || structured?.architecture.platformCms;
  const c33 = disc?.c33 || structured?.architecture.authRoles;
  const c34 = disc?.c34 || structured?.architecture.adminDashboard;
  const c35 = disc?.c35 || structured?.architecture.integrations;
  const c36 = disc?.c36 || structured?.architecture.apisWebhooks;
  const c37 = disc?.c37 || structured?.infrastructure.domainDns;
  const c38 = disc?.c38 || structured?.infrastructure.hostingEmail;
  const c39 = disc?.c39 || structured?.infrastructure.environmentsOwnership;
  const c40 = disc?.c40 || structured?.infrastructure.securityCompliance;
  const c41 = disc?.c41 || structured?.infrastructure.backupsPerformance;
  const c42 = disc?.c42 || structured?.infrastructure.seoMonitoring;
  const c43 = disc?.c43 || structured?.commercial.budgetAllocation;
  const c44 = disc?.c44 || structured?.commercial.timelineDelivery;
  const c45 = disc?.c45 || structured?.commercial.maintenanceHandover;
  const c46 = disc?.c46 || structured?.contacts.consultation;
  const skippedMap = disc?.skippedComponents || structured?.skippedComponents || {};

  const skippedComponents = DISCOVERY_COMPONENTS.filter(
    (comp) => skippedMap[comp.id]?.skipped
  );

  const consentLogs =
    structured?.consentLogs && structured.consentLogs.length > 0
      ? structured.consentLogs
      : disc
      ? LEGAL_CONSENT_DEFINITIONS.map((def) => {
          const entry = disc.c49.consentLogs[def.key];
          const accepted = Boolean(disc.c49[def.key]);
          return {
            key: def.key,
            mandatory: def.mandatory,
            accepted,
            wording: entry?.wording || def.wording,
            acceptedAt: accepted ? entry?.acceptedAt || null : null,
          };
        })
      : [];

  const solutionLabel = c11
    ? c11.solutionCategory === 'other'
      ? c11.solutionCategoryOther || 'Custom Solution'
      : SOLUTION_CATEGORY_OPTIONS.find((s) => s.id === c11.solutionCategory)
          ?.label || c11.solutionCategory
    : request.brief.quickGlance.projectType;

  const platformLabel = c31
    ? PLATFORM_PREFERENCE_OPTIONS.find((p) => p.id === c31.platformPreference)
        ?.label || c31.platformPreference
    : 'Recommended';

  const hostingLabel = c38
    ? HOSTING_ARRANGEMENT_OPTIONS.find((h) => h.id === c38.hostingArrangement)
        ?.label || c38.hostingArrangement
    : 'Recommended';

  const securityFlags = [
    ...(c03?.ndaRequired ? ['NDA Required'] : []),
    ...(c40?.securityFeatures || []).map(
      (id) => SECURITY_FEATURE_OPTIONS.find((s) => s.id === id)?.label || id
    ),
    ...(c40?.regulatoryCompliance || []).map(
      (id) =>
        REGULATORY_COMPLIANCE_OPTIONS.find((r) => r.id === id)?.label || id
    ),
  ];

  const integrationFlags = [
    ...(c35?.selectedIntegrations || []).map(
      (id) => THIRD_PARTY_INTEGRATION_OPTIONS.find((i) => i.id === id)?.label || id
    ),
    ...(c36?.externalApiRequired === 'yes' ? ['External API Required'] : []),
    ...(c36?.webhookEvents?.trim() ? ['Webhooks Configured'] : []),
  ];

  // Collect all external links safely validated with normalizeSocialOrExternalHref
  const externalLinks: Array<{ label: string; rawUrl: string; href: string | null }> = [];
  (c18?.sharedDriveLinks || []).forEach((item) => {
    if (item.url.trim()) {
      externalLinks.push({
        label: `Drive (${item.category})${item.note.trim() ? ` · ${item.note.trim()}` : ''}`,
        rawUrl: item.url.trim(),
        href: normalizeSocialOrExternalHref(item.url, 'generic'),
      });
    }
  });
  (c20?.references || []).forEach((ref) => {
    if (ref.url.trim()) {
      externalLinks.push({
        label: `Reference${ref.whatYouLike.trim() ? ` · ${ref.whatYouLike.trim()}` : ''}`,
        rawUrl: ref.url.trim(),
        href: normalizeSocialOrExternalHref(ref.url, 'generic'),
      });
    }
  });
  if (c29?.wireframeReferenceUrl?.trim()) {
    externalLinks.push({
      label: 'Wireframe Reference',
      rawUrl: c29.wireframeReferenceUrl.trim(),
      href: normalizeSocialOrExternalHref(c29.wireframeReferenceUrl, 'generic'),
    });
  }
  if (c30?.motionReferenceUrl?.trim()) {
    externalLinks.push({
      label: 'Motion Reference',
      rawUrl: c30.motionReferenceUrl.trim(),
      href: normalizeSocialOrExternalHref(c30.motionReferenceUrl, 'generic'),
    });
  }
  if (c36?.externalApiProviderDocs?.trim()) {
    externalLinks.push({
      label: 'External API Docs',
      rawUrl: c36.externalApiProviderDocs.trim(),
      href: normalizeSocialOrExternalHref(c36.externalApiProviderDocs, 'generic'),
    });
  }

  return (
    <section
      data-testid="admin-10step-discovery-dossier"
      aria-labelledby="admin-10step-heading"
      className="oled-card rounded-2xl p-5 space-y-4 border-amber-500/25"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
          <h3
            id="admin-10step-heading"
            className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white uppercase"
          >
            10-Step Discovery Dossier
          </h3>
        </div>
        <span className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35">
          {structured?.schemaVersion || 'ybf-discovery-v4'}
        </span>
      </div>

      {/* Commercial, Timeline, Maintenance & Consultation Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
        <div className="oled-surface-2 rounded-xl p-3">
          <span className="block text-[10px] font-mono uppercase text-slate-500 dark:text-zinc-500">
            Solution & Scope
          </span>
          <span className="font-semibold text-slate-900 dark:text-white block mt-0.5">
            {solutionLabel}
          </span>
          {c12 && c12.selectedModules.length > 0 && (
            <span className="text-[11px] text-slate-500 dark:text-zinc-400">
              {c12.selectedModules.length} functional module(s)
            </span>
          )}
        </div>

        <div className="oled-surface-2 rounded-xl p-3">
          <span className="block text-[10px] font-mono uppercase text-slate-500 dark:text-zinc-500">
            Budget Band (INR)
          </span>
          <span className="font-semibold text-emerald-700 dark:text-emerald-400 block mt-0.5">
            {c43 ? getBudgetBandLabel(c43.estimatedBudgetBand) : request.brief.quickGlance.budgetLabel}
          </span>
          {c43?.budgetFlexibility && (
            <span className="text-[11px] text-slate-500 dark:text-zinc-400">
              {c43.budgetFlexibility.replace(/_/g, ' ')}
            </span>
          )}
        </div>

        <div className="oled-surface-2 rounded-xl p-3">
          <span className="block text-[10px] font-mono uppercase text-slate-500 dark:text-zinc-500">
            Urgency & Maintenance
          </span>
          <span className="font-semibold text-slate-900 dark:text-white block mt-0.5">
            {c44 ? getDeliveryUrgencyLabel(c44.deliveryUrgency) : 'Standard'} ·{' '}
            {c44 ? getDeliveryApproachLabel(c44.deliveryApproach) : ''}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-zinc-400">
            {c45 ? getMaintenancePreferenceLabel(c45.maintenancePreference) : 'Standard'}
          </span>
        </div>

        <div className="oled-surface-2 rounded-xl p-3">
          <span className="block text-[10px] font-mono uppercase text-slate-500 dark:text-zinc-500">
            Consultation Pref
          </span>
          <span className="font-semibold text-slate-900 dark:text-white block mt-0.5">
            {c46?.preferredMethod
              ? getConsultationMethodLabel(c46.preferredMethod)
              : 'Primary Channel'}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-zinc-400 truncate block">
            {c46?.preferredDateTimeWindow?.trim() || 'Any business hours'}
          </span>
        </div>
      </div>

      {/* Engineering & Infrastructure Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="oled-surface-2 rounded-xl p-3.5 space-y-1.5">
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Platform, Auth & Admin Controls
          </div>
          <div className="text-slate-700 dark:text-zinc-300">
            <strong>Stack:</strong> {platformLabel} · <strong>CMS:</strong>{' '}
            {c31?.cmsRequired || 'TBD'}
          </div>
          <div className="text-slate-700 dark:text-zinc-300">
            <strong>Auth:</strong>{' '}
            {c33?.loginRequired === 'yes'
              ? `${(c33.authMethods || [])
                  .map(
                    (id) =>
                      AUTH_METHOD_OPTIONS.find((a) => a.id === id)?.label || id
                  )
                  .join(', ')} · Roles: ${(c33.userRoles || [])
                  .map(
                    (id) =>
                      USER_ROLE_OPTIONS.find((r) => r.id === id)?.label || id
                  )
                  .join(', ')}`
              : 'No end-user login'}
          </div>
          {c34 && c34.adminCapabilities.length > 0 && (
            <div className="text-slate-600 dark:text-zinc-400">
              <strong>Admin:</strong>{' '}
              {c34.adminCapabilities
                .map(
                  (id) =>
                    ADMIN_CAPABILITY_OPTIONS.find((a) => a.id === id)?.label ||
                    id
                )
                .join(', ')}
            </div>
          )}
          {c12 && c12.selectedModules.length > 0 && (
            <div className="text-slate-600 dark:text-zinc-400">
              <strong>Modules:</strong>{' '}
              {c12.selectedModules
                .map(
                  (id) =>
                    FUNCTIONAL_MODULES_CATALOG.find((m) => m.id === id)?.label || id
                )
                .join(', ')}
            </div>
          )}
        </div>

        <div className="oled-surface-2 rounded-xl p-3.5 space-y-1.5">
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Hosting, Backups, SEO & Support
          </div>
          <div className="text-slate-700 dark:text-zinc-300">
            <strong>Hosting:</strong> {hostingLabel} ({c39?.environmentTier?.replace(/_/g, ' ') || 'standard'})
          </div>
          <div className="text-slate-700 dark:text-zinc-300">
            <strong>Backups / SLA:</strong>{' '}
            {BACKUP_FREQUENCY_OPTIONS.find((b) => b.id === c41?.backupFrequency)
              ?.label || c41?.backupFrequency || 'Daily'}{' '}
            ·{' '}
            {UPTIME_SLA_OPTIONS.find((u) => u.id === c41?.uptimeSlaTarget)
              ?.label || c41?.uptimeSlaTarget || '99.5%'}
          </div>
          <div className="text-slate-600 dark:text-zinc-400">
            <strong>SEO:</strong>{' '}
            {(c42?.seoSetupFeatures || [])
              .map(
                (id) => SEO_SETUP_OPTIONS.find((s) => s.id === id)?.label || id
              )
              .join(', ') || 'Baseline'}
            {c42?.needsGoogleAnalyticsGsc ? ' + GA/GSC' : ''}
          </div>
          {c45 && c45.supportCoverage.length > 0 && (
            <div className="text-slate-600 dark:text-zinc-400">
              <strong>Support:</strong>{' '}
              {c45.supportCoverage
                .map(
                  (id) =>
                    SUPPORT_COVERAGE_OPTIONS.find((s) => s.id === id)?.label ||
                    id
                )
                .join(', ')}
            </div>
          )}
          {c37?.existingEmailProtectionNote?.trim() && (
            <div className="mt-1 px-2.5 py-1 rounded-lg bg-amber-500/12 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-[11px] flex items-start gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                <strong>Preserve Email DNS:</strong>{' '}
                {c37.existingEmailProtectionNote.trim()}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Security & Third-Party Integration Flags */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div
          data-testid="admin-dossier-security-flags"
          className="oled-surface-2 rounded-xl p-3 space-y-2"
        >
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Security & Compliance Flags ({securityFlags.length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {securityFlags.length > 0 ? (
              securityFlags.map((flag, i) => (
                <span
                  key={`sec-${i}`}
                  className="px-2 py-0.5 rounded-md text-[10.5px] font-medium bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                >
                  {flag}
                </span>
              ))
            ) : (
              <span className="text-[11px] text-slate-500 dark:text-zinc-500">
                Standard HTTPS & DPDP baseline
              </span>
            )}
          </div>
        </div>

        <div
          data-testid="admin-dossier-integration-flags"
          className="oled-surface-2 rounded-xl p-3 space-y-2"
        >
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5" />
            Third-Party & API Flags ({integrationFlags.length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {integrationFlags.length > 0 ? (
              integrationFlags.map((flag, i) => (
                <span
                  key={`int-${i}`}
                  className="px-2 py-0.5 rounded-md text-[10.5px] font-medium bg-sky-500/10 border border-sky-500/30 text-sky-700 dark:text-sky-300"
                >
                  {flag}
                </span>
              ))
            ) : (
              <span className="text-[11px] text-slate-500 dark:text-zinc-500">
                No external gateways or APIs flagged
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Skipped Optional Components */}
      <div
        data-testid="admin-dossier-skipped-components"
        className="oled-surface-2 rounded-xl p-3.5 space-y-2 text-xs"
      >
        <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
          <SkipForward className="w-3.5 h-3.5 text-amber-500" />
          Skipped Optional Components ({skippedComponents.length})
        </div>
        {skippedComponents.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {skippedComponents.map((comp) => (
              <span
                key={comp.id}
                className="px-2 py-0.5 rounded-md text-[10.5px] font-mono bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-300"
              >
                #{String(comp.id).padStart(2, '0')} {comp.title}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">
            Zero optional components skipped.
          </p>
        )}
      </div>

      {/* Recorded Legal Consent Audit Log */}
      {consentLogs.length > 0 && (
        <div
          data-testid="admin-dossier-consent-log"
          className="oled-surface-2 rounded-xl p-3.5 space-y-2 text-xs"
        >
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Recorded Legal Consents & ISO Timestamps
          </div>
          <div className="space-y-1.5">
            {consentLogs.map((entry) => {
              const defMeta = LEGAL_CONSENT_DEFINITIONS.find(
                (d) => d.key === entry.key
              );
              return (
                <div
                  key={entry.key}
                  className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-black border border-slate-200 dark:border-white/[0.08]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        entry.accepted ? 'bg-emerald-500' : 'bg-slate-400'
                      }`}
                    />
                    <span className="font-medium text-slate-800 dark:text-zinc-200 text-[11.5px]">
                      {defMeta ? `${defMeta.number}. ${defMeta.title}` : entry.key}
                    </span>
                    {!entry.mandatory && (
                      <span className="text-[10px] font-mono text-slate-400">
                        (Optional)
                      </span>
                    )}
                  </div>
                  <span
                    className={`font-mono text-[10.5px] inline-flex items-center gap-1 ${
                      entry.accepted
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-400 dark:text-zinc-500'
                    }`}
                  >
                    {entry.accepted ? (
                      <>
                        <Clock className="w-3 h-3 shrink-0" />
                        {entry.acceptedAt || request.submittedAt}
                      </>
                    ) : (
                      'Not Opted In'
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Clickable Discovery Drive / Reference / API Links */}
      {externalLinks.length > 0 && (
        <div
          data-testid="admin-dossier-discovery-links"
          className="oled-surface-2 rounded-xl p-3.5 space-y-2 text-xs"
        >
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            Verified Shared Drive & Reference URLs ({externalLinks.length})
          </div>
          <div className="space-y-1.5">
            {externalLinks.map((item, idx) => (
              <div
                key={`link-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-black border border-slate-200 dark:border-white/[0.08]"
              >
                <span className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">
                  {item.label}
                </span>
                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-sky-600 dark:text-sky-400 hover:underline break-all"
                  >
                    <span>{item.rawUrl}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                ) : (
                  <span className="font-mono text-[11px] text-slate-500 break-all">
                    {item.rawUrl}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
