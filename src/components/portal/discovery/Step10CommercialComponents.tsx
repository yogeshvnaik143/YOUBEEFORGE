import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Edit3,
  FileCheck2,
  IndianRupee,
  Info,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  DISCOVERY_COMPONENTS,
  DISCOVERY_STEPS,
} from '../../../data/discoveryCatalog';
import {
  DESIGN_DIRECTION_OPTIONS,
  DISCOVERY_THEME_MODE_OPTIONS,
  FUNCTIONAL_MODULES_CATALOG,
  SOLUTION_CATEGORY_OPTIONS,
} from '../../../data/discoveryPass2Options';
import {
  ADMIN_CAPABILITY_OPTIONS,
  CTA_ACTION_OPTIONS,
  HOSTING_ARRANGEMENT_OPTIONS,
  PLATFORM_PREFERENCE_OPTIONS,
  SECURITY_FEATURE_OPTIONS,
  SITEMAP_CORE_PAGES,
  THIRD_PARTY_INTEGRATION_OPTIONS,
} from '../../../data/discoveryPass3Options';
import {
  BUDGET_FLEXIBILITY_OPTIONS,
  buildScopeGovernanceFlags,
  CONSULTATION_METHOD_OPTIONS,
  DELIVERY_APPROACH_OPTIONS,
  DELIVERY_URGENCY_OPTIONS,
  DISCOVERY_BUDGET_BAND_OPTIONS,
  getBudgetBandLabel,
  getConsultationMethodLabel,
  getDeliveryApproachLabel,
  getDeliveryUrgencyLabel,
  getMaintenancePreferenceLabel,
  MAINTENANCE_PREFERENCE_OPTIONS,
  SUPPORT_COVERAGE_OPTIONS,
} from '../../../data/discoveryPass4Options';
import type {
  DiscoveryIntakeData,
  DiscoveryStepNumber,
  SupportCoverageId,
} from '../../../types/discovery';
import type { ClientRequestDraft } from '../../../types/portal';
import { buildAutoExecutiveSummary } from '../../../utils/clientBrief';
import {
  FIELD_INPUT_CLASS,
  FIELD_TEXTAREA_CLASS,
  FieldLabel,
  InlineFieldError,
  MultiSelectChipGrid,
  SingleSelectCardGrid,
} from './DiscoveryFieldPrimitives';

interface Step10CommercialProps {
  componentId: number;
  data: DiscoveryIntakeData;
  draft: ClientRequestDraft;
  errors: Record<string, string>;
  onUpdate: (updater: (prev: DiscoveryIntakeData) => DiscoveryIntakeData) => void;
  onJumpToEditFromReview: (targetComponentId: number) => void;
}

function summarizeComponentAnswer(
  compId: number,
  data: DiscoveryIntakeData
): string {
  const isSkipped = Boolean(data.skippedComponents[compId]?.skipped);
  if (isSkipped) return 'Skipped by client';

  switch (compId) {
    case 1:
      return (
        [
          data.c01.projectName.trim(),
          data.c01.projectType && data.c01.projectType.replace(/_/g, ' '),
          data.c01.priority && `Priority: ${data.c01.priority}`,
        ]
          .filter(Boolean)
          .join(' · ') || 'Pending'
      );
    case 2:
      return (
        [
          data.c02.fullName.trim(),
          data.c02.businessEmail.trim(),
          data.c02.primaryPhoneNumber.trim()
            ? `${data.c02.primaryPhoneCode} ${data.c02.primaryPhoneNumber.trim()}`
            : '',
        ]
          .filter(Boolean)
          .join(' · ') || 'Pending'
      );
    case 3:
      return (
        [
          data.c03.isFinalDecisionMaker
            ? `Decision-maker: ${data.c03.isFinalDecisionMaker}`
            : '',
          data.c03.deliverablesApprover.trim()
            ? `Approver: ${data.c03.deliverablesApprover.trim()}`
            : '',
          data.c03.ndaRequired ? 'NDA requested' : '',
        ]
          .filter(Boolean)
          .join(' · ') || 'Pending'
      );
    case 4:
      return (
        [
          data.c04.organizationName.trim(),
          data.c04.city.trim(),
          data.c04.state.trim(),
        ]
          .filter(Boolean)
          .join(', ') || 'Pending'
      );
    case 5:
      return (
        [
          data.c05.primaryIndustry.replace(/_/g, ' '),
          data.c05.businessModel.replace(/_/g, ' '),
        ]
          .filter(Boolean)
          .join(' · ') || 'Pending'
      );
    case 6:
      return data.c06.requiresFormalInvoice === 'yes'
        ? `Formal invoice required (${data.c06.billingEntityName || 'Entity specified'})`
        : data.c06.requiresFormalInvoice === 'no'
        ? 'No formal GST/tax invoice required'
        : 'Pending';
    case 7:
      return data.c07.organizationOverview.trim()
        ? `${data.c07.organizationOverview.trim().slice(0, 95)}${
            data.c07.organizationOverview.trim().length > 95 ? '…' : ''
          }`
        : 'Pending';
    case 8:
      return (
        [
          data.c08.primaryGoal && `Goal: ${data.c08.primaryGoal.replace(/_/g, ' ')}`,
          data.c08.successMetrics.length > 0
            ? `${data.c08.successMetrics.length} metrics tracked`
            : '',
        ]
          .filter(Boolean)
          .join(' · ') || 'Pending'
      );
    case 9:
      return (
        [
          data.c09.primaryAudience.trim().slice(0, 50),
          data.c09.customerType && data.c09.customerType.toUpperCase(),
          data.c09.geographicReach,
        ]
          .filter(Boolean)
          .join(' · ') || 'Pending'
      );
    case 10: {
      const langs = [
        data.c10.primaryLanguage,
        ...data.c10.additionalLanguages,
      ].filter(Boolean);
      return langs.length > 0 ? langs.join(', ') : 'Pending';
    }
    case 11: {
      const label =
        SOLUTION_CATEGORY_OPTIONS.find(
          (o) => o.id === data.c11.solutionCategory
        )?.label || data.c11.solutionCategory;
      return (
        [label, data.c11.siteScope && data.c11.siteScope.replace(/_/g, ' ')]
          .filter(Boolean)
          .join(' · ') || 'Pending'
      );
    }
    case 12: {
      const names = data.c12.selectedModules
        .map((id) => FUNCTIONAL_MODULES_CATALOG.find((m) => m.id === id)?.label || id)
        .slice(0, 4);
      if (names.length === 0) return 'None selected';
      const extra =
        data.c12.selectedModules.length > 4
          ? ` +${data.c12.selectedModules.length - 4} more`
          : '';
      return `${names.join(', ')}${extra}`;
    }
    case 13: {
      const count = Object.keys(data.c13.prioritiesByModule).length;
      return count > 0
        ? `${count} module priority rules configured`
        : 'Default launch priorities';
    }
    case 14:
      return (
        [
          data.c14.customCapabilities.trim() ? 'Custom scope noted' : '',
          data.c14.explicitExclusions.trim() ? 'Exclusions defined' : '',
          data.c14.futureRoadmap.trim() ? 'Phase 2 roadmap noted' : '',
        ]
          .filter(Boolean)
          .join(' · ') || 'No custom exclusions entered'
      );
    case 15:
      return data.c15.hasOfficialLogo === 'yes'
        ? `Official logo ready (${
            data.c15.logoLightFileName || data.c15.logoDarkFileName || 'Uploaded'
          })`
        : data.c15.hasOfficialLogo === 'no'
        ? 'Logo design assistance requested'
        : 'Pending';
    case 16:
      return (
        [
          data.c16.copyStatus && `Copy: ${data.c16.copyStatus.replace(/_/g, ' ')}`,
          data.c16.contentOwnerApprover.trim()
            ? `Owner: ${data.c16.contentOwnerApprover.trim()}`
            : '',
        ]
          .filter(Boolean)
          .join(' · ') || 'Pending'
      );
    case 17:
      return data.c17.mediaNotes.trim()
        ? data.c17.mediaNotes.trim().slice(0, 80)
        : 'Media readiness matrix recorded';
    case 18: {
      const socials = [
        data.c18.instagram,
        data.c18.linkedin,
        data.c18.facebook,
        data.c18.youtube,
        data.c18.googleBusinessProfile,
      ].filter((v) => v.trim()).length;
      const drives = data.c18.sharedDriveLinks.filter((d) =>
        d.url.trim()
      ).length;
      return `${socials} social channel(s) · ${drives} shared drive folder(s)`;
    }
    case 19:
      return `Asset assistance: ${data.c19.needsAssetCreationAssistance || 'Pending'} · Rights ${
        data.c19.rightsConfirmed ? 'confirmed' : 'unconfirmed'
      }`;
    case 20: {
      const dirLabel =
        DESIGN_DIRECTION_OPTIONS.find(
          (d) => d.id === data.c20.preferredDirection
        )?.label || data.c20.preferredDirection;
      return (
        [
          dirLabel,
          data.c20.references.length > 0
            ? `${data.c20.references.length} reference site(s)`
            : '',
        ]
          .filter(Boolean)
          .join(' · ') || 'Pending'
      );
    }
    case 21: {
      const tLabel =
        DISCOVERY_THEME_MODE_OPTIONS.find((t) => t.id === data.c21.themeMode)?.label ||
        data.c21.themeMode;
      return tLabel || 'Pending';
    }
    case 22:
      return data.c22.useCustomColors
        ? `Custom hex (${data.c22.customPrimary}, ${data.c22.customAccent})`
        : `Dark: ${data.c22.darkPaletteId} · Light: ${data.c22.lightPaletteId}`;
    case 23:
      return data.c23.typographyPreset
        ? data.c23.typographyPreset.replace(/_/g, ' ')
        : 'Pending';
    case 24:
      return (
        [
          data.c24.visualStyle && data.c24.visualStyle.replace(/_/g, ' '),
          data.c24.cornerGeometry && data.c24.cornerGeometry.replace(/_/g, ' '),
          data.c24.layoutDensity,
        ]
          .filter(Boolean)
          .join(' · ') || 'Pending'
      );
    case 25:
      return `Priority: ${data.c25.priorityDevice.replace(/_/g, ' ')} · ${
        data.c25.accessibilityFeatures.length
      } accessibility checks`;
    case 26: {
      const totalPages =
        data.c26.selectedPages.length + data.c26.customPages.length;
      const sample = data.c26.selectedPages
        .slice(0, 4)
        .map((id) => SITEMAP_CORE_PAGES.find((p) => p.id === id)?.label || id);
      return `${totalPages} page(s): ${sample.join(', ')}${
        totalPages > 4 ? '…' : ''
      }`;
    }
    case 27: {
      const enabledCount = data.c27.sections.filter((s) => s.enabled).length;
      return `${enabledCount} homepage sections ordered`;
    }
    case 28: {
      const ctaLabel =
        data.c28.primaryCta === 'other'
          ? data.c28.primaryCtaOther
          : CTA_ACTION_OPTIONS.find((c) => c.id === data.c28.primaryCta)
              ?.label || data.c28.primaryCta;
      return ctaLabel
        ? `Primary CTA: ${ctaLabel}`
        : 'Pending';
    }
    case 29:
      return (
        [
          data.c29.wireframeStatus &&
            `Wireframe: ${data.c29.wireframeStatus.replace(/_/g, ' ')}`,
          data.c29.primaryCustomerJourney.trim()
            ? data.c29.primaryCustomerJourney.trim().slice(0, 60)
            : '',
        ]
          .filter(Boolean)
          .join(' · ') || 'Pending'
      );
    case 30:
      return data.c30.animationIntensity
        ? `Intensity: ${data.c30.animationIntensity.replace(/_/g, ' ')} (${
            data.c30.selectedAnimations.length
          } presets)`
        : 'Pending';
    case 31: {
      const plat =
        PLATFORM_PREFERENCE_OPTIONS.find(
          (p) => p.id === data.c31.platformPreference
        )?.label || data.c31.platformPreference;
      return `${plat} · CMS: ${data.c31.cmsRequired || 'Pending'}`;
    }
    case 32:
      return `${data.c32.dataTypes.length} data model(s) · Storage: ${
        data.c32.cloudStorageNeed || 'Standard'
      }`;
    case 33:
      return data.c33.loginRequired === 'yes'
        ? `Login required (${data.c33.authMethods.length} methods, ${data.c33.userRoles.length} roles)`
        : data.c33.loginRequired === 'no'
        ? 'No public user login required'
        : 'Pending';
    case 34: {
      const caps = data.c34.adminCapabilities
        .slice(0, 3)
        .map(
          (id) =>
            ADMIN_CAPABILITY_OPTIONS.find((a) => a.id === id)?.label || id
        );
      return caps.length > 0
        ? `${caps.join(', ')}${
            data.c34.adminCapabilities.length > 3
              ? ` +${data.c34.adminCapabilities.length - 3}`
              : ''
          }`
        : 'Pending';
    }
    case 35: {
      const ints = data.c35.selectedIntegrations
        .slice(0, 3)
        .map((id) => THIRD_PARTY_INTEGRATION_OPTIONS.find((i) => i.id === id)?.label || id);
      return ints.length > 0
        ? `${ints.join(', ')}${
            data.c35.selectedIntegrations.length > 3
              ? ` +${data.c35.selectedIntegrations.length - 3}`
              : ''
          }`
        : 'No third-party gateways selected';
    }
    case 36:
      return `External APIs: ${data.c36.externalApiRequired || 'Pending'} · Sync: ${
        data.c36.realtimeSyncNeed.replace(/_/g, ' ')
      }`;
    case 37:
      return data.c37.ownsDomain === 'yes'
        ? `Owned domain: ${data.c37.existingDomainUrl || 'Specified'}`
        : data.c37.ownsDomain
        ? `New domain (${data.c37.preferredNewDomain || 'Assistance requested'})`
        : 'Pending';
    case 38:
      return (
        HOSTING_ARRANGEMENT_OPTIONS.find(
          (h) => h.id === data.c38.hostingArrangement
        )?.label || 'Pending'
      );
    case 39:
      return `Ownership: ${data.c39.accountOwnership || 'Pending'} · Env: ${
        data.c39.environmentTier.replace(/_/g, ' ')
      }`;
    case 40: {
      const sec = data.c40.securityFeatures
        .slice(0, 3)
        .map(
          (id) => SECURITY_FEATURE_OPTIONS.find((s) => s.id === id)?.label || id
        );
      return sec.length > 0 ? sec.join(', ') : 'Baseline HTTPS';
    }
    case 41:
      return `Backup: ${data.c41.backupFrequency} · SLA: ${data.c41.uptimeSlaTarget.replace(
        /_/g,
        ' '
      )}`;
    case 42:
      return `${data.c42.seoSetupFeatures.length} SEO checks · Analytics/GSC: ${
        data.c42.needsGoogleAnalyticsGsc ? 'Yes' : 'No'
      }`;
    case 43:
      return getBudgetBandLabel(data.c43.estimatedBudgetBand);
    case 44:
      return `${getDeliveryUrgencyLabel(
        data.c44.deliveryUrgency
      )} · ${getDeliveryApproachLabel(data.c44.deliveryApproach)}`;
    case 45:
      return `${getMaintenancePreferenceLabel(
        data.c45.maintenancePreference
      )}${
        data.c45.needsStaffTraining ? ' · Staff training requested' : ''
      }`;
    case 46:
      return data.c46.preferredMethod
        ? `${getConsultationMethodLabel(data.c46.preferredMethod)}${
            data.c46.preferredDateTimeWindow
              ? ` (${data.c46.preferredDateTimeWindow})`
              : ''
          }`
        : 'No consultation preference added';
    default:
      return 'Recorded';
  }
}

export const Step10CommercialComponents: React.FC<Step10CommercialProps> = ({
  componentId,
  data,
  draft,
  errors,
  onUpdate,
  onJumpToEditFromReview,
}) => {
  const [expandedSteps, setExpandedSteps] = useState<
    Record<DiscoveryStepNumber, boolean>
  >({
    1: true,
    2: false,
    3: false,
    4: true,
    5: false,
    6: false,
    7: false,
    8: false,
    9: false,
    10: true,
  });

  const autoSummary = useMemo(() => buildAutoExecutiveSummary(draft), [draft]);
  const governance = useMemo(() => buildScopeGovernanceFlags(data), [data]);

  const toggleStepAccordion = (step: DiscoveryStepNumber) => {
    setExpandedSteps((prev) => ({ ...prev, [step]: !prev[step] }));
  };

  const setAllStepsExpanded = (expanded: boolean) => {
    const next = {} as Record<DiscoveryStepNumber, boolean>;
    for (let s = 1; s <= 10; s += 1) {
      next[s as DiscoveryStepNumber] = expanded;
    }
    setExpandedSteps(next);
  };

  // ==========================================================================
  // COMPONENT 43 — Commercial Budget Allocation (INR)
  // ==========================================================================
  if (componentId === 43) {
    const c = data.c43;
    return (
      <div className="space-y-6">
        <div>
          <FieldLabel
            label="Estimated project budget (INR)"
            required
            glossaryTerm="SOW"
            helperText="Select a realistic commercial range so our engineering proposal aligns architecture, integrations, and delivery depth cleanly."
          />
          <SingleSelectCardGrid
            options={DISCOVERY_BUDGET_BAND_OPTIONS}
            value={c.estimatedBudgetBand}
            onChange={(val) =>
              onUpdate((prev) => ({
                ...prev,
                c43: { ...prev.c43, estimatedBudgetBand: val },
              }))
            }
            columns={3}
            testIdPrefix="c43-budget"
          />
          <InlineFieldError message={errors.estimatedBudgetBand} />
        </div>

        <div>
          <FieldLabel
            label="Budget flexibility"
            optionalTag
            helperText="Helps us indicate where phased delivery or optional upgrades make sense."
          />
          <SingleSelectCardGrid
            options={BUDGET_FLEXIBILITY_OPTIONS}
            value={c.budgetFlexibility}
            onChange={(val) =>
              onUpdate((prev) => ({
                ...prev,
                c43: { ...prev.c43, budgetFlexibility: val },
              }))
            }
            columns={2}
            testIdPrefix="c43-flexibility"
          />
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#0B0B0E] p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <IndianRupee
                className="w-4 h-4 text-amber-500 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <div className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-white">
                  Should this budget estimate cover domain, hosting & initial maintenance?
                </div>
                <p className="text-[11.5px] text-slate-500 dark:text-zinc-400 mt-0.5">
                  Toggle on if third-party domain/cloud setup should be bundled into the initial commercial quotation.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={c.includesDomainHostingMaintenance}
              data-testid="c43-inclusions-toggle"
              onClick={() =>
                onUpdate((prev) => ({
                  ...prev,
                  c43: {
                    ...prev.c43,
                    includesDomainHostingMaintenance:
                      !prev.c43.includesDomainHostingMaintenance,
                  },
                }))
              }
              className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors ${
                c.includesDomainHostingMaintenance
                  ? 'bg-amber-500 border-amber-500'
                  : 'bg-slate-200 dark:bg-zinc-800 border-slate-300 dark:border-white/15'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  c.includesDomainHostingMaintenance
                    ? 'translate-x-5'
                    : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {c.includesDomainHostingMaintenance && (
            <div className="pt-1">
              <FieldLabel
                htmlFor="c43-inclusions-notes"
                label="Inclusions expectations"
                optionalTag
              />
              <input
                id="c43-inclusions-notes"
                type="text"
                value={c.inclusionsNotes}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    c43: { ...prev.c43, inclusionsNotes: e.target.value },
                  }))
                }
                placeholder="e.g., 1-year .in domain + cloud hosting + 6 months maintenance"
                className={FIELD_INPUT_CLASS}
              />
            </div>
          )}
        </div>

        <div>
          <FieldLabel
            htmlFor="c43-procurement"
            label="Payment milestones or procurement process notes"
            optionalTag
            helperText="Mention any PO workflow, milestone billing preference, or internal approval steps."
          />
          <textarea
            id="c43-procurement"
            rows={3}
            value={c.paymentProcurementNotes}
            onChange={(e) =>
              onUpdate((prev) => ({
                ...prev,
                c43: {
                  ...prev.c43,
                  paymentProcurementNotes: e.target.value,
                },
              }))
            }
            placeholder="e.g., Standard 40% mobilization advance + 30% staging sign-off + 30% launch handover; requires GST quotation."
            className={FIELD_TEXTAREA_CLASS}
          />
        </div>
      </div>
    );
  }

  // ==========================================================================
  // COMPONENT 44 — Timeline, Delivery Urgency & Approach
  // ==========================================================================
  if (componentId === 44) {
    const c = data.c44;
    return (
      <div className="space-y-6">
        <div>
          <FieldLabel
            label="Delivery urgency"
            required
            helperText="Determines engineering sprint allocation and review turnaround cadence."
          />
          <SingleSelectCardGrid
            options={DELIVERY_URGENCY_OPTIONS}
            value={c.deliveryUrgency}
            onChange={(val) =>
              onUpdate((prev) => ({
                ...prev,
                c44: { ...prev.c44, deliveryUrgency: val },
              }))
            }
            columns={2}
            testIdPrefix="c44-urgency"
          />
          <InlineFieldError message={errors.deliveryUrgency} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel
              htmlFor="c44-start-date"
              label="Preferred kickoff / start date"
              optionalTag
            />
            <div className="relative">
              <Calendar
                className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="c44-start-date"
                type="date"
                data-testid="c44-start-date"
                value={c.preferredStartDate}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    c44: { ...prev.c44, preferredStartDate: e.target.value },
                  }))
                }
                className={`${FIELD_INPUT_CLASS} pl-10 font-mono text-xs`}
              />
            </div>
          </div>

          <div>
            <FieldLabel
              htmlFor="c44-golive-date"
              label="Preferred go-live date"
              optionalTag
            />
            <div className="relative">
              <Clock
                className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="c44-golive-date"
                type="date"
                data-testid="c44-golive-date"
                value={c.preferredGoLiveDate}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    c44: { ...prev.c44, preferredGoLiveDate: e.target.value },
                  }))
                }
                className={`${FIELD_INPUT_CLASS} pl-10 font-mono text-xs`}
              />
            </div>
          </div>
        </div>

        <div>
          <FieldLabel
            htmlFor="c44-fixed-deadlines"
            label="Fixed business, seasonal, or event deadlines"
            optionalTag
            helperText="List trade shows, product launches, academic admissions, or tourism seasons driving your schedule."
          />
          <input
            id="c44-fixed-deadlines"
            type="text"
            value={c.fixedBusinessDeadlines}
            onChange={(e) =>
              onUpdate((prev) => ({
                ...prev,
                c44: { ...prev.c44, fixedBusinessDeadlines: e.target.value },
              }))
            }
            placeholder="e.g., Must go live prior to Diwali campaign or October tourist season opening"
            className={FIELD_INPUT_CLASS}
          />
        </div>

        <div>
          <FieldLabel
            label="Preferred delivery approach"
            optionalTag
            glossaryTerm="MVP"
            helperText="Choose whether to ship everything at once or launch an essential Phase 1 first."
          />
          <SingleSelectCardGrid
            options={DELIVERY_APPROACH_OPTIONS}
            value={c.deliveryApproach}
            onChange={(val) =>
              onUpdate((prev) => ({
                ...prev,
                c44: { ...prev.c44, deliveryApproach: val },
              }))
            }
            columns={2}
            testIdPrefix="c44-approach"
          />
        </div>
      </div>
    );
  }

  // ==========================================================================
  // COMPONENT 45 — Post-Launch Maintenance, Training & IP Handover
  // ==========================================================================
  if (componentId === 45) {
    const c = data.c45;
    const toggleCoverage = (id: SupportCoverageId) => {
      onUpdate((prev) => {
        const exists = prev.c45.supportCoverage.includes(id);
        return {
          ...prev,
          c45: {
            ...prev.c45,
            supportCoverage: exists
              ? prev.c45.supportCoverage.filter((item) => item !== id)
              : [...prev.c45.supportCoverage, id],
          },
        };
      });
    };

    return (
      <div className="space-y-6">
        <div>
          <FieldLabel
            label="Post-launch maintenance preference"
            required
            glossaryTerm="SLA"
            helperText="Choose how you would like updates, backups, uptime checks, and support handled after launch."
          />
          <SingleSelectCardGrid
            options={MAINTENANCE_PREFERENCE_OPTIONS}
            value={c.maintenancePreference}
            onChange={(val) =>
              onUpdate((prev) => ({
                ...prev,
                c45: { ...prev.c45, maintenancePreference: val },
              }))
            }
            columns={2}
            testIdPrefix="c45-maintenance"
          />
          <InlineFieldError message={errors.maintenancePreference} />
        </div>

        <div>
          <FieldLabel
            label="Desired support coverage areas"
            optionalTag
            helperText="Select any ongoing responsibilities you want covered under maintenance or on-demand care."
          />
          <MultiSelectChipGrid
            options={SUPPORT_COVERAGE_OPTIONS}
            values={c.supportCoverage}
            onToggle={toggleCoverage}
            testIdPrefix="c45-coverage"
          />
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#0B0B0E] p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Wrench
                className="w-4 h-4 text-amber-500 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <div className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-white">
                  Include staff training & walkthrough session at handover?
                </div>
                <p className="text-[11.5px] text-slate-500 dark:text-zinc-400 mt-0.5">
                  Covers admin panel operation, content editing, and daily operational best practices.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={c.needsStaffTraining}
              data-testid="c45-training-toggle"
              onClick={() =>
                onUpdate((prev) => ({
                  ...prev,
                  c45: {
                    ...prev.c45,
                    needsStaffTraining: !prev.c45.needsStaffTraining,
                  },
                }))
              }
              className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors ${
                c.needsStaffTraining
                  ? 'bg-amber-500 border-amber-500'
                  : 'bg-slate-200 dark:bg-zinc-800 border-slate-300 dark:border-white/15'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  c.needsStaffTraining ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {c.needsStaffTraining && (
            <div className="pt-1">
              <FieldLabel
                htmlFor="c45-training-notes"
                label="Training attendees or format preference"
                optionalTag
              />
              <input
                id="c45-training-notes"
                type="text"
                value={c.trainingNotes}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    c45: { ...prev.c45, trainingNotes: e.target.value },
                  }))
                }
                placeholder="e.g., 2 operations staff via recorded Google Meet walkthrough + quick PDF guide"
                className={FIELD_INPUT_CLASS}
              />
            </div>
          )}
        </div>

        <div>
          <FieldLabel
            htmlFor="c45-handover"
            label="Technical documentation, repository & source-code IP handover expectations"
            optionalTag
            helperText="Specify Git repository ownership, environment runbooks, or IP transfer requirements upon final settlement."
          />
          <textarea
            id="c45-handover"
            rows={3}
            value={c.handoverAndIpExpectations}
            onChange={(e) =>
              onUpdate((prev) => ({
                ...prev,
                c45: {
                  ...prev.c45,
                  handoverAndIpExpectations: e.target.value,
                },
              }))
            }
            placeholder="e.g., Full Git repository transfer, deployment runbook, admin user manual, and domain/hosting control handover."
            className={FIELD_TEXTAREA_CLASS}
          />
        </div>
      </div>
    );
  }

  // ==========================================================================
  // COMPONENT 46 — Consultation Preferences & Additional Comments (Optional)
  // ==========================================================================
  if (componentId === 46) {
    const c = data.c46;
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#0B0B0E] p-3.5 flex items-start gap-2.5 text-xs text-slate-600 dark:text-zinc-400">
          <MessageSquare
            className="w-4 h-4 text-amber-500 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>
            Optional screen — tell us how and when you prefer to review our
            engineering estimate, or click <strong className="text-slate-900 dark:text-white">Skip this section</strong> to jump straight to your Final Review.
          </span>
        </div>

        <div>
          <FieldLabel
            label="Preferred consultation method"
            optionalTag
          />
          <SingleSelectCardGrid
            options={CONSULTATION_METHOD_OPTIONS}
            value={c.preferredMethod}
            onChange={(val) =>
              onUpdate((prev) => ({
                ...prev,
                c46: { ...prev.c46, preferredMethod: val },
              }))
            }
            columns={2}
            testIdPrefix="c46-method"
          />
        </div>

        <div>
          <FieldLabel
            htmlFor="c46-window"
            label="Preferred consultation date & time window"
            optionalTag
            helperText="Include timezone if outside IST (India Standard Time)."
          />
          <input
            id="c46-window"
            type="text"
            data-testid="c46-window"
            value={c.preferredDateTimeWindow}
            onChange={(e) =>
              onUpdate((prev) => ({
                ...prev,
                c46: {
                  ...prev.c46,
                  preferredDateTimeWindow: e.target.value,
                },
              }))
            }
            placeholder="e.g., Weekdays 11:00 AM – 6:00 PM IST or Saturday morning"
            className={FIELD_INPUT_CLASS}
          />
        </div>

        <div>
          <FieldLabel
            htmlFor="c46-comments"
            label="Additional comments, context, or open questions"
            optionalTag
            helperText="Share anything important that was not captured in earlier steps."
          />
          <textarea
            id="c46-comments"
            rows={4}
            data-testid="c46-comments"
            value={c.additionalComments}
            onChange={(e) =>
              onUpdate((prev) => ({
                ...prev,
                c46: { ...prev.c46, additionalComments: e.target.value },
              }))
            }
            placeholder="e.g., Questions about payment gateway KYC, multilingual SEO, or bundling a second micro-site later..."
            className={FIELD_TEXTAREA_CLASS}
          />
        </div>
      </div>
    );
  }

  // ==========================================================================
  // COMPONENT 47 — Executive Scope Summary & Final Review
  // ==========================================================================
  const effectiveSummary = data.c47.executiveSummaryOverride.trim()
    ? data.c47.executiveSummaryOverride
    : autoSummary;

  const skippedCount = Object.values(data.skippedComponents).filter(
    (entry) => entry?.skipped
  ).length;

  return (
    <div className="space-y-6">
      {/* Editable Executive Project Summary */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/[0.1] bg-slate-50/70 dark:bg-[#0A0A0D] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileCheck2
              className="w-4 h-4 text-amber-500 shrink-0"
              aria-hidden="true"
            />
            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              Executive Project Summary (Editable)
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdate((prev) => ({
                ...prev,
                c47: { ...prev.c47, executiveSummaryOverride: '' },
              }))
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-white/15 text-[11px] font-medium text-slate-700 dark:text-zinc-300 hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            Reset Auto-Summary
          </button>
        </div>

        <textarea
          id="c47-executive-summary"
          data-testid="c47-executive-summary"
          rows={4}
          value={effectiveSummary}
          onChange={(e) =>
            onUpdate((prev) => ({
              ...prev,
              c47: {
                ...prev.c47,
                executiveSummaryOverride: e.target.value,
              },
            }))
          }
          className={FIELD_TEXTAREA_CLASS}
        />
        <p className="text-[11px] text-slate-500 dark:text-zinc-400">
          This narrative appears at the top of your Preliminary Project Specification Document and 1200 DPI Blueprint PDF.
        </p>
      </div>

      {/* Assumptions, Exclusions & Dependencies */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#09090B] p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Assumptions ({governance.assumptions.length})
          </div>
          <ul className="space-y-1.5 text-[11.5px] text-slate-600 dark:text-zinc-400 leading-snug list-disc pl-4">
            {governance.assumptions.map((item, idx) => (
              <li key={`assump-${idx}`}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#09090B] p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Exclusions ({governance.exclusions.length})
          </div>
          <ul className="space-y-1.5 text-[11.5px] text-slate-600 dark:text-zinc-400 leading-snug list-disc pl-4">
            {governance.exclusions.map((item, idx) => (
              <li key={`excl-${idx}`}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#09090B] p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Dependencies ({governance.dependencies.length})
          </div>
          <ul className="space-y-1.5 text-[11.5px] text-slate-600 dark:text-zinc-400 leading-snug list-disc pl-4">
            {governance.dependencies.map((item, idx) => (
              <li key={`dep-${idx}`}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Grouped 10-Step Review Accordion */}
      <div className="space-y-3" data-testid="c47-review-accordion">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              Complete 10-Step Review Accordion
            </h3>
            <p className="text-[11.5px] text-slate-500 dark:text-zinc-400">
              Click <strong>Edit</strong> on any item to jump directly to that screen — a{' '}
              <span className="text-amber-600 dark:text-amber-400 font-medium">
                Return to Review
              </span>{' '}
              bar brings you straight back here.
              {skippedCount > 0 && (
                <span className="ml-1.5 font-mono text-[11px] text-slate-600 dark:text-zinc-300">
                  ({skippedCount} optional skipped)
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAllStepsExpanded(true)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/10 text-[11px] font-medium text-slate-700 dark:text-zinc-300 hover:border-amber-500"
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={() => setAllStepsExpanded(false)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/10 text-[11px] font-medium text-slate-700 dark:text-zinc-300 hover:border-amber-500"
            >
              Collapse All
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {DISCOVERY_STEPS.map((stepMeta) => {
            const comps = DISCOVERY_COMPONENTS.filter(
              (c) => c.step === stepMeta.step && c.id <= 46
            );
            const isOpen = expandedSteps[stepMeta.step];
            const stepSkippedCount = comps.filter(
              (c) => data.skippedComponents[c.id]?.skipped
            ).length;

            return (
              <div
                key={stepMeta.step}
                className="rounded-xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#09090B] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleStepAccordion(stepMeta.step)}
                  aria-expanded={isOpen}
                  data-testid={`c47-step-toggle-${stepMeta.step}`}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-amber-500 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 shrink-0">
                      STEP {String(stepMeta.step).padStart(2, '0')}
                    </span>
                    <span className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-white truncate">
                      {stepMeta.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {stepSkippedCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-500 dark:text-zinc-400">
                        {stepSkippedCount} Skipped
                      </span>
                    )}
                    <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500">
                      {comps.length} items
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-slate-200 dark:border-white/[0.07] divide-y divide-slate-100 dark:divide-white/[0.05]">
                    {comps.map((comp) => {
                      const isSkipped = Boolean(
                        data.skippedComponents[comp.id]?.skipped
                      );
                      const summaryText = summarizeComponentAnswer(
                        comp.id,
                        data
                      );
                      return (
                        <div
                          key={comp.id}
                          className="px-4 py-2.5 flex items-start sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-[10px] text-slate-400 dark:text-zinc-500">
                                #{String(comp.id).padStart(2, '0')}
                              </span>
                              <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                                {comp.title}
                              </span>
                              {isSkipped ? (
                                <span
                                  data-testid={`c47-skipped-badge-${comp.id}`}
                                  className="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide bg-slate-100 dark:bg-zinc-900 text-slate-500 dark:text-zinc-400 border border-slate-200 dark:border-white/10"
                                >
                                  Skipped
                                </span>
                              ) : (
                                <CheckCircle2
                                  className="w-3.5 h-3.5 text-emerald-500 shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                            <p className="text-[11.5px] text-slate-500 dark:text-zinc-400 mt-0.5 break-words">
                              {summaryText}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onJumpToEditFromReview(comp.id)}
                            data-testid={`c47-edit-btn-${comp.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/[0.12] bg-slate-50 dark:bg-black text-[11px] font-semibold text-slate-700 dark:text-zinc-200 hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 transition-colors shrink-0"
                          >
                            <Edit3 className="w-3 h-3" aria-hidden="true" />
                            Edit
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
