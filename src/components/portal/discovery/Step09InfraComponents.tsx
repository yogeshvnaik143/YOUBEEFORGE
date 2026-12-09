import React from 'react';
import { Check, ShieldAlert } from 'lucide-react';
import {
  ACCOUNT_OWNERSHIP_OPTIONS,
  BACKUP_FREQUENCY_OPTIONS,
  DEPLOYMENT_PIPELINE_OPTIONS,
  DOMAIN_OWNERSHIP_OPTIONS,
  ENVIRONMENT_TIER_OPTIONS,
  HOSTING_ARRANGEMENT_OPTIONS,
  MONITORING_UPDATE_OPTIONS,
  PERFORMANCE_CDN_OPTIONS,
  REGULATORY_COMPLIANCE_OPTIONS,
  SECURITY_FEATURE_OPTIONS,
  SEO_SETUP_OPTIONS,
  UPTIME_SLA_OPTIONS,
} from '../../../data/discoveryPass3Options';
import type {
  DiscoveryIntakeData,
  MonitoringUpdateId,
  PerformanceCdnId,
  RegulatoryComplianceId,
  SecurityFeatureId,
  SeoSetupId,
} from '../../../types/discovery';
import { GlossaryTooltip } from '../GlossaryTooltip';
import {
  ConditionalPanel,
  FIELD_INPUT_CLASS,
  FIELD_INPUT_ERROR_CLASS,
  FIELD_TEXTAREA_CLASS,
  FieldLabel,
  InlineFieldError,
  SingleSelectCardGrid,
} from './DiscoveryFieldPrimitives';

interface Step09ComponentProps {
  activeComponent: 37 | 38 | 39 | 40 | 41 | 42;
  data: DiscoveryIntakeData;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  onTouch: (field: string) => void;
  onUpdate: (updater: (prev: DiscoveryIntakeData) => DiscoveryIntakeData) => void;
}

const Step09PersistentSecurityBanner: React.FC = () => (
  <div
    data-testid="step09-security-banner"
    role="note"
    className="px-4 py-3 rounded-xl border border-amber-500/45 bg-amber-500/[0.08] flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200"
  >
    <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
    <p className="leading-relaxed font-medium">
      Never enter hosting, domain, email, or database passwords in this form.
      Credentials are transferred securely after approval.
    </p>
  </div>
);

export const Step09InfraComponents: React.FC<Step09ComponentProps> = ({
  activeComponent,
  data,
  errors,
  touched,
  onTouch,
  onUpdate,
}) => {
  const showError = (key: string) => (touched[key] ? errors[key] : undefined);

  // Component 37 — [Mandatory] Domain Ownership & DNS Management
  if (activeComponent === 37) {
    const c = data.c37;
    return (
      <div className="space-y-6" data-testid="component-panel-37">
        <Step09PersistentSecurityBanner />

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
              Do You Already Own a Domain Name?
            </span>
            <span className="text-amber-500 font-bold text-xs">*</span>
            <GlossaryTooltip term="Domain" />
          </div>
          <SingleSelectCardGrid
            options={DOMAIN_OWNERSHIP_OPTIONS}
            value={c.ownsDomain}
            columns={3}
            onChange={(val) => {
              onTouch('ownsDomain');
              onUpdate((prev) => ({
                ...prev,
                c37: { ...prev.c37, ownsDomain: val },
              }));
            }}
          />
          <InlineFieldError message={showError('ownsDomain')} />
        </div>

        {/* Conditional: Already owns domain */}
        <ConditionalPanel active={c.ownsDomain === 'yes'}>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <FieldLabel
                  label="Existing Domain Name"
                  required
                  htmlFor="c37-existing-domain"
                />
                <input
                  id="c37-existing-domain"
                  type="text"
                  value={c.existingDomainUrl}
                  onBlur={() => onTouch('existingDomainUrl')}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      c37: { ...prev.c37, existingDomainUrl: e.target.value },
                    }))
                  }
                  placeholder="e.g., atmabalagokarna.in"
                  data-testid="c37-existing-domain"
                  className={
                    showError('existingDomainUrl')
                      ? FIELD_INPUT_ERROR_CLASS
                      : FIELD_INPUT_CLASS
                  }
                />
                <InlineFieldError message={showError('existingDomainUrl')} />
              </div>

              <div>
                <FieldLabel
                  label="Domain Registrar"
                  optional
                  htmlFor="c37-registrar"
                  hint="e.g., GoDaddy, Namecheap, Cloudflare, Hostinger, BigRock"
                />
                <input
                  id="c37-registrar"
                  type="text"
                  value={c.registrarName}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      c37: { ...prev.c37, registrarName: e.target.value },
                    }))
                  }
                  placeholder="e.g., Cloudflare / GoDaddy"
                  data-testid="c37-registrar"
                  className={FIELD_INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <FieldLabel
                label="DNS Access Owner (Person / Agency Name Only)"
                optional
                htmlFor="c37-dns-owner"
              />
              <input
                id="c37-dns-owner"
                type="text"
                value={c.dnsAccessOwner}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    c37: { ...prev.c37, dnsAccessOwner: e.target.value },
                  }))
                }
                placeholder="e.g., Founder holds registrar account"
                data-testid="c37-dns-owner"
                className={FIELD_INPUT_CLASS}
              />
            </div>
          </div>
        </ConditionalPanel>

        {/* Conditional: No / Need Assistance */}
        <ConditionalPanel
          active={c.ownsDomain === 'no' || c.ownsDomain === 'need_assistance'}
        >
          <div>
            <FieldLabel
              label="Preferred New Domain Name(s)"
              optional
              htmlFor="c37-preferred-domain"
              hint="List 1–2 preferred addresses (we will check availability during kickoff)."
            />
            <input
              id="c37-preferred-domain"
              type="text"
              value={c.preferredNewDomain}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  c37: { ...prev.c37, preferredNewDomain: e.target.value },
                }))
              }
              placeholder="e.g., atmabalagokarna.in or atmabalagokarna.com"
              data-testid="c37-preferred-domain"
              className={FIELD_INPUT_CLASS}
            />
          </div>
        </ConditionalPanel>

        {/* DNS Transfer / Renewal Help + Existing Email Protection Note */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() =>
              onUpdate((prev) => ({
                ...prev,
                c37: {
                  ...prev.c37,
                  needsDnsTransferHelp: !prev.c37.needsDnsTransferHelp,
                },
              }))
            }
            aria-pressed={c.needsDnsTransferHelp}
            data-testid="c37-dns-transfer-toggle"
            className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-start justify-between gap-3 ${
              c.needsDnsTransferHelp
                ? 'bg-amber-500/12 border-amber-500'
                : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09]'
            }`}
          >
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Need DNS Configuration, Transfer, or Renewal Assistance
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                Have YouBeeForge guide nameserver updates and SSL verification cleanly.
              </p>
            </div>
            <span
              className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                c.needsDnsTransferHelp
                  ? 'bg-amber-500 border-amber-500 text-black'
                  : 'border-slate-300 dark:border-zinc-700'
              }`}
            >
              {c.needsDnsTransferHelp && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </span>
          </button>

          <div>
            <FieldLabel
              label="Existing Email Protection Note (MX / SPF / DKIM)"
              optional
              htmlFor="c37-email-protection"
              hint="Tell us if active business emails (e.g., Google Workspace, Zoho Mail, cPanel) already run on this domain so zero mail is disrupted."
            />
            <input
              id="c37-email-protection"
              type="text"
              value={c.existingEmailProtectionNote}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  c37: { ...prev.c37, existingEmailProtectionNote: e.target.value },
                }))
              }
              placeholder="e.g., Zoho Mail is active on info@company.in — preserve all MX records"
              data-testid="c37-email-protection"
              className={FIELD_INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    );
  }

  // Component 38 — [Mandatory] Hosting Arrangement & Business Email
  if (activeComponent === 38) {
    const c = data.c38;
    return (
      <div className="space-y-6" data-testid="component-panel-38">
        <Step09PersistentSecurityBanner />

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
              Preferred Hosting Arrangement
            </span>
            <span className="text-amber-500 font-bold text-xs">*</span>
            <GlossaryTooltip term="Hosting" />
          </div>
          <SingleSelectCardGrid
            options={HOSTING_ARRANGEMENT_OPTIONS}
            value={c.hostingArrangement}
            columns={2}
            onChange={(val) => {
              onTouch('hostingArrangement');
              onUpdate((prev) => ({
                ...prev,
                c38: { ...prev.c38, hostingArrangement: val },
              }));
            }}
          />
          <InlineFieldError message={showError('hostingArrangement')} />
        </div>

        <ConditionalPanel active={c.hostingArrangement === 'existing_hosting'}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <FieldLabel
                label="Existing Hosting Provider"
                optional
                htmlFor="c38-existing-provider"
              />
              <input
                id="c38-existing-provider"
                type="text"
                value={c.existingHostingProvider}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    c38: { ...prev.c38, existingHostingProvider: e.target.value },
                  }))
                }
                placeholder="e.g., Hostinger, AWS, DigitalOcean, GCP"
                data-testid="c38-existing-provider"
                className={FIELD_INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel
                label="Hosting Account Access Status"
                optional
                htmlFor="c38-access-status"
              />
              <input
                id="c38-access-status"
                type="text"
                value={c.existingHostingAccessStatus}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    c38: {
                      ...prev.c38,
                      existingHostingAccessStatus: e.target.value,
                    },
                  }))
                }
                placeholder="e.g., Owner has access; can invite developer post-approval"
                data-testid="c38-access-status"
                className={FIELD_INPUT_CLASS}
              />
            </div>
          </div>
        </ConditionalPanel>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel
              label="Existing Business Email Provider"
              optional
              htmlFor="c38-email-provider"
              hint="e.g., Google Workspace, Zoho Mail, Microsoft 365, or None"
            />
            <input
              id="c38-email-provider"
              type="text"
              value={c.existingBusinessEmailProvider}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  c38: {
                    ...prev.c38,
                    existingBusinessEmailProvider: e.target.value,
                  },
                }))
              }
              placeholder="e.g., Google Workspace / Gmail"
              data-testid="c38-email-provider"
              className={FIELD_INPUT_CLASS}
            />
          </div>
          <div>
            <FieldLabel
              label="New Business Mailbox Needs"
              optional
              htmlFor="c38-new-mailboxes"
              hint="List any branded addresses needed (e.g., bookings@, info@)."
            />
            <input
              id="c38-new-mailboxes"
              type="text"
              value={c.newMailboxNeeds}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  c38: { ...prev.c38, newMailboxNeeds: e.target.value },
                }))
              }
              placeholder="e.g., Need 2 mailboxes: bookings@ and support@"
              data-testid="c38-new-mailboxes"
              className={FIELD_INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    );
  }

  // Component 39 — [Mandatory] Environments, CI/CD & Account Ownership
  if (activeComponent === 39) {
    const c = data.c39;
    return (
      <div className="space-y-6" data-testid="component-panel-39">
        <Step09PersistentSecurityBanner />

        <div>
          <FieldLabel
            label="Who Will Own Hosting & Domain Accounts?"
            required
            hint="Clarifies billing ownership and long-term renewal accountability."
          />
          <SingleSelectCardGrid
            options={ACCOUNT_OWNERSHIP_OPTIONS}
            value={c.accountOwnership}
            columns={2}
            onChange={(val) => {
              onTouch('accountOwnership');
              onUpdate((prev) => ({
                ...prev,
                c39: { ...prev.c39, accountOwnership: val },
              }));
            }}
          />
          <InlineFieldError message={showError('accountOwnership')} />
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
              Development / Staging / Production Environments
            </span>
            <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500">
              Optional
            </span>
            <GlossaryTooltip term="Staging environment" />
          </div>
          <SingleSelectCardGrid
            options={ENVIRONMENT_TIER_OPTIONS}
            value={c.environmentTier}
            columns={3}
            onChange={(val) =>
              onUpdate((prev) => ({
                ...prev,
                c39: { ...prev.c39, environmentTier: val },
              }))
            }
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
              Deployment &amp; CI/CD Automation Preference
            </span>
            <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500">
              Optional
            </span>
            <GlossaryTooltip term="CI/CD" />
          </div>
          <SingleSelectCardGrid
            options={DEPLOYMENT_PIPELINE_OPTIONS}
            value={c.deploymentPipeline}
            columns={3}
            onChange={(val) =>
              onUpdate((prev) => ({
                ...prev,
                c39: { ...prev.c39, deploymentPipeline: val },
              }))
            }
          />
        </div>

        <div>
          <FieldLabel
            label="Source Code Repository / Handover Notes"
            optional
            htmlFor="c39-repo-notes"
          />
          <input
            id="c39-repo-notes"
            type="text"
            value={c.repositoryNotes}
            onChange={(e) =>
              onUpdate((prev) => ({
                ...prev,
                c39: { ...prev.c39, repositoryNotes: e.target.value },
              }))
            }
            placeholder="e.g., Maintain private GitHub repository under client organization"
            data-testid="c39-repo-notes"
            className={FIELD_INPUT_CLASS}
          />
        </div>
      </div>
    );
  }

  // Component 40 — [Optional] Security, Privacy & Regulatory Compliance
  if (activeComponent === 40) {
    const c = data.c40;

    const toggleSecurity = (id: SecurityFeatureId) => {
      onUpdate((prev) => {
        const exists = prev.c40.securityFeatures.includes(id);
        return {
          ...prev,
          c40: {
            ...prev.c40,
            securityFeatures: exists
              ? prev.c40.securityFeatures.filter((item) => item !== id)
              : [...prev.c40.securityFeatures, id],
          },
        };
      });
    };

    const toggleCompliance = (id: RegulatoryComplianceId) => {
      onUpdate((prev) => {
        const exists = prev.c40.regulatoryCompliance.includes(id);
        return {
          ...prev,
          c40: {
            ...prev.c40,
            regulatoryCompliance: exists
              ? prev.c40.regulatoryCompliance.filter((item) => item !== id)
              : [...prev.c40.regulatoryCompliance, id],
          },
        };
      });
    };

    return (
      <div className="space-y-6" data-testid="component-panel-40">
        <Step09PersistentSecurityBanner />

        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
              Security Safeguards
            </span>
            <GlossaryTooltip term="MFA" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SECURITY_FEATURE_OPTIONS.map((opt) => {
              const selected = c.securityFeatures.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleSecurity(opt.id)}
                  aria-pressed={selected}
                  data-testid={`c40-sec-${opt.id}`}
                  className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2.5 ${
                    selected
                      ? 'bg-amber-500/12 border-amber-500 ring-1 ring-amber-500/30'
                      : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09] hover:border-amber-500/50'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {opt.label}
                    </div>
                    {opt.description && (
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                        {opt.description}
                      </p>
                    )}
                  </div>
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                      selected
                        ? 'bg-amber-500 border-amber-500 text-black'
                        : 'border-slate-300 dark:border-zinc-700'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            onUpdate((prev) => ({
              ...prev,
              c40: {
                ...prev.c40,
                needsPrivacyCookieConsent: !prev.c40.needsPrivacyCookieConsent,
              },
            }))
          }
          aria-pressed={c.needsPrivacyCookieConsent}
          data-testid="c40-cookie-consent-toggle"
          className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-start justify-between gap-3 ${
            c.needsPrivacyCookieConsent
              ? 'bg-amber-500/12 border-amber-500'
              : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09]'
          }`}
        >
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              Privacy Notice &amp; Cookie Consent Controls
            </div>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
              Include clear consent checkboxes on enquiry forms and optional cookie notice.
            </p>
          </div>
          <span
            className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
              c.needsPrivacyCookieConsent
                ? 'bg-amber-500 border-amber-500 text-black'
                : 'border-slate-300 dark:border-zinc-700'
            }`}
          >
            {c.needsPrivacyCookieConsent && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </span>
        </button>

        <div className="space-y-2.5">
          <FieldLabel
            label="Regulatory &amp; Compliance Scope"
            optional
            hint="Select any privacy or industry standards applicable to your organization."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {REGULATORY_COMPLIANCE_OPTIONS.map((opt) => {
              const selected = c.regulatoryCompliance.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleCompliance(opt.id)}
                  aria-pressed={selected}
                  data-testid={`c40-reg-${opt.id}`}
                  className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2 ${
                    selected
                      ? 'bg-amber-500/12 border-amber-500'
                      : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09]'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {opt.label}
                    </div>
                    {opt.description && (
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug">
                        {opt.description}
                      </p>
                    )}
                  </div>
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                      selected
                        ? 'bg-amber-500 border-amber-500 text-black'
                        : 'border-slate-300 dark:border-zinc-700'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel
              label="Data Retention &amp; Deletion Expectations"
              optional
              htmlFor="c40-retention"
            />
            <input
              id="c40-retention"
              type="text"
              value={c.dataRetentionPolicyNotes}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  c40: { ...prev.c40, dataRetentionPolicyNotes: e.target.value },
                }))
              }
              placeholder="e.g., Retain invoices 7 years; allow customer deletion on request"
              data-testid="c40-retention"
              className={FIELD_INPUT_CLASS}
            />
          </div>
          <div>
            <FieldLabel
              label="Data Residency Region"
              optional
              htmlFor="c40-residency"
            />
            <input
              id="c40-residency"
              type="text"
              value={c.dataResidencyPreference}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  c40: { ...prev.c40, dataResidencyPreference: e.target.value },
                }))
              }
              placeholder="e.g., India (Mumbai / Delhi cloud region)"
              data-testid="c40-residency"
              className={FIELD_INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    );
  }

  // Component 41 — [Optional] Backups, Disaster Recovery & Performance
  if (activeComponent === 41) {
    const c = data.c41;

    const toggleCdn = (id: PerformanceCdnId) => {
      onUpdate((prev) => {
        const exists = prev.c41.performanceCdnFeatures.includes(id);
        return {
          ...prev,
          c41: {
            ...prev.c41,
            performanceCdnFeatures: exists
              ? prev.c41.performanceCdnFeatures.filter((item) => item !== id)
              : [...prev.c41.performanceCdnFeatures, id],
          },
        };
      });
    };

    return (
      <div className="space-y-6" data-testid="component-panel-41">
        <Step09PersistentSecurityBanner />

        <div>
          <FieldLabel
            label="Automated Backup Frequency"
            optional
            hint="How frequently should databases and assets be backed up?"
          />
          <SingleSelectCardGrid
            options={BACKUP_FREQUENCY_OPTIONS}
            value={c.backupFrequency}
            columns={2}
            onChange={(val) =>
              onUpdate((prev) => ({
                ...prev,
                c41: { ...prev.c41, backupFrequency: val },
              }))
            }
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel
              label="Backup Retention &amp; Disaster Recovery Expectations"
              optional
              htmlFor="c41-dr-notes"
            />
            <textarea
              id="c41-dr-notes"
              rows={2}
              value={c.disasterRecoveryNotes}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  c41: { ...prev.c41, disasterRecoveryNotes: e.target.value },
                }))
              }
              placeholder="e.g., Keep 30-day rolling backups; restore within 4 hours if outage occurs"
              data-testid="c41-dr-notes"
              className={FIELD_TEXTAREA_CLASS}
            />
          </div>
          <div>
            <FieldLabel
              label="Expected Traffic &amp; Peak Seasonal Usage"
              optional
              htmlFor="c41-peak-traffic"
            />
            <textarea
              id="c41-peak-traffic"
              rows={2}
              value={c.expectedTrafficPeak}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  c41: { ...prev.c41, expectedTrafficPeak: e.target.value },
                }))
              }
              placeholder="e.g., 500–2,000 monthly visitors, peaking 4x during holiday/festival weekends"
              data-testid="c41-peak-traffic"
              className={FIELD_TEXTAREA_CLASS}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
              Uptime &amp; Reliability Target
            </span>
            <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500">
              Optional
            </span>
            <GlossaryTooltip term="SLA" />
          </div>
          <SingleSelectCardGrid
            options={UPTIME_SLA_OPTIONS}
            value={c.uptimeSlaTarget}
            columns={3}
            onChange={(val) =>
              onUpdate((prev) => ({
                ...prev,
                c41: { ...prev.c41, uptimeSlaTarget: val },
              }))
            }
          />
        </div>

        <div className="space-y-2">
          <FieldLabel
            label="CDN, Caching &amp; Speed Optimizations"
            optional
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PERFORMANCE_CDN_OPTIONS.map((opt) => {
              const selected = c.performanceCdnFeatures.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleCdn(opt.id)}
                  aria-pressed={selected}
                  data-testid={`c41-cdn-${opt.id}`}
                  className={`px-3.5 py-2.5 rounded-xl border text-left text-xs font-semibold transition-all flex items-center justify-between gap-2 ${
                    selected
                      ? 'bg-amber-500/12 border-amber-500 text-amber-800 dark:text-amber-200'
                      : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09] text-slate-700 dark:text-zinc-300'
                  }`}
                >
                  <span>{opt.label}</span>
                  {selected && <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Component 42 — [Optional] SEO, Analytics & Uptime Monitoring
  const c = data.c42;

  const toggleSeo = (id: SeoSetupId) => {
    onUpdate((prev) => {
      const exists = prev.c42.seoSetupFeatures.includes(id);
      return {
        ...prev,
        c42: {
          ...prev.c42,
          seoSetupFeatures: exists
            ? prev.c42.seoSetupFeatures.filter((item) => item !== id)
            : [...prev.c42.seoSetupFeatures, id],
        },
      };
    });
  };

  const toggleMonitoring = (id: MonitoringUpdateId) => {
    onUpdate((prev) => {
      const exists = prev.c42.monitoringUpdateFeatures.includes(id);
      return {
        ...prev,
        c42: {
          ...prev.c42,
          monitoringUpdateFeatures: exists
            ? prev.c42.monitoringUpdateFeatures.filter((item) => item !== id)
            : [...prev.c42.monitoringUpdateFeatures, id],
        },
      };
    });
  };

  return (
    <div className="space-y-6" data-testid="component-panel-42">
      <Step09PersistentSecurityBanner />

      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
            Search Engine Optimization (SEO) Setup
          </span>
          <GlossaryTooltip term="SEO" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SEO_SETUP_OPTIONS.map((opt) => {
            const selected = c.seoSetupFeatures.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => toggleSeo(opt.id)}
                aria-pressed={selected}
                data-testid={`c42-seo-${opt.id}`}
                className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2.5 ${
                  selected
                    ? 'bg-amber-500/12 border-amber-500 ring-1 ring-amber-500/30'
                    : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09] hover:border-amber-500/50'
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {opt.label}
                  </div>
                  {opt.description && (
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                      {opt.description}
                    </p>
                  )}
                </div>
                <span
                  className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                    selected
                      ? 'bg-amber-500 border-amber-500 text-black'
                      : 'border-slate-300 dark:border-zinc-700'
                  }`}
                >
                  {selected && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Analytics & Search Console */}
      <div className="space-y-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
            Analytics &amp; Conversion Event Tracking
          </span>
          <GlossaryTooltip term="Analytics" />
        </div>

        <button
          type="button"
          onClick={() =>
            onUpdate((prev) => ({
              ...prev,
              c42: {
                ...prev.c42,
                needsGoogleAnalyticsGsc: !prev.c42.needsGoogleAnalyticsGsc,
              },
            }))
          }
          aria-pressed={c.needsGoogleAnalyticsGsc}
          data-testid="c42-ga-gsc-toggle"
          className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-start justify-between gap-3 ${
            c.needsGoogleAnalyticsGsc
              ? 'bg-amber-500/12 border-amber-500'
              : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09]'
          }`}
        >
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              Google Analytics (GA4) &amp; Search Console Setup
            </div>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
              Connect traffic insights, keyword indexing, and mobile performance telemetry.
            </p>
          </div>
          <span
            className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
              c.needsGoogleAnalyticsGsc
                ? 'bg-amber-500 border-amber-500 text-black'
                : 'border-slate-300 dark:border-zinc-700'
            }`}
          >
            {c.needsGoogleAnalyticsGsc && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </span>
        </button>

        <div>
          <FieldLabel
            label="Key Conversion Events to Track"
            optional
            htmlFor="c42-events"
          />
          <input
            id="c42-events"
            type="text"
            value={c.conversionEventsToTrack}
            onChange={(e) =>
              onUpdate((prev) => ({
                ...prev,
                c42: { ...prev.c42, conversionEventsToTrack: e.target.value },
              }))
            }
            placeholder="e.g., WhatsApp CTA clicks, Enquiry Form submits, Phone call taps, Quote downloads"
            data-testid="c42-events"
            className={FIELD_INPUT_CLASS}
          />
        </div>
      </div>

      {/* Monitoring & Ongoing Security Updates */}
      <div className="space-y-2.5">
        <FieldLabel
          label="Error / Uptime Monitoring &amp; Ongoing Security Updates"
          optional
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {MONITORING_UPDATE_OPTIONS.map((opt) => {
            const selected = c.monitoringUpdateFeatures.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => toggleMonitoring(opt.id)}
                aria-pressed={selected}
                data-testid={`c42-mon-${opt.id}`}
                className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2 ${
                  selected
                    ? 'bg-amber-500/12 border-amber-500'
                    : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09]'
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {opt.label}
                  </div>
                  {opt.description && (
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug">
                      {opt.description}
                    </p>
                  )}
                </div>
                <span
                  className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                    selected
                      ? 'bg-amber-500 border-amber-500 text-black'
                      : 'border-slate-300 dark:border-zinc-700'
                  }`}
                >
                  {selected && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
