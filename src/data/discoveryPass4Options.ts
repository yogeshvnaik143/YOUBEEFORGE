import type {
  BudgetFlexibilityId,
  ConsultationMethodId,
  DeliveryApproachId,
  DeliveryUrgencyId,
  DiscoveryBudgetBandId,
  DiscoveryIntakeData,
  LegalConsentKey,
  LegalConsentLogEntry,
  MaintenancePreferenceId,
  PreliminaryPreviewTabId,
  StructuredDiscoveryCloudPayload,
  SupportCoverageId,
} from '../types/discovery';
import type { BudgetRangeId, DeliveryTimelineId } from '../types/portal';

export interface Step10Choice<T extends string> {
  id: T;
  label: string;
  description?: string;
}

// ============================================================================
// COMPONENT 43 — Commercial Budget Allocation (INR)
// ============================================================================
export const DISCOVERY_BUDGET_BAND_OPTIONS: Array<
  Step10Choice<DiscoveryBudgetBandId> & {
    legacyBudgetRange: BudgetRangeId;
    estimatedMidpointInr: number | null;
  }
> = [
  {
    id: 'below_10k',
    label: 'Below ₹10,000',
    description: 'Essential landing page or single-service digital presence',
    legacyBudgetRange: 'under_10k',
    estimatedMidpointInr: 8500,
  },
  {
    id: '10k_25k',
    label: '₹10,000–₹25,000',
    description: 'Multi-page business website with lead forms & WhatsApp routing',
    legacyBudgetRange: '10k_20k',
    estimatedMidpointInr: 18000,
  },
  {
    id: '25k_50k',
    label: '₹25,000–₹50,000',
    description: 'Custom-branded architecture, CMS, or booking capabilities',
    legacyBudgetRange: '20k_40k',
    estimatedMidpointInr: 36000,
  },
  {
    id: '50k_1l',
    label: '₹50,000–₹1,00,000',
    description: 'E-commerce storefront, payment gateways, or staff admin portal',
    legacyBudgetRange: '40k_plus',
    estimatedMidpointInr: 75000,
  },
  {
    id: '1l_2_5l',
    label: '₹1,00,000–₹2,50,000',
    description: 'Custom web application, multi-role workflows, and API sync',
    legacyBudgetRange: '40k_plus',
    estimatedMidpointInr: 165000,
  },
  {
    id: '2_5l_5l',
    label: '₹2,50,000–₹5,00,000',
    description: 'Multi-tenant platform, complex ERP/CRM integrations, high SLA',
    legacyBudgetRange: '40k_plus',
    estimatedMidpointInr: 350000,
  },
  {
    id: 'above_5l',
    label: 'Above ₹5,00,000',
    description: 'Enterprise-grade product engineering & phased roadmap',
    legacyBudgetRange: '40k_plus',
    estimatedMidpointInr: 550000,
  },
  {
    id: 'need_quotation',
    label: 'Need a quotation first',
    description: 'Request itemized commercial proposal based on technical scope',
    legacyBudgetRange: 'custom_budget',
    estimatedMidpointInr: null,
  },
  {
    id: 'prefer_discuss',
    label: 'Prefer to discuss',
    description: 'Align on commercial investment during discovery consultation',
    legacyBudgetRange: 'custom_budget',
    estimatedMidpointInr: null,
  },
];

export const BUDGET_FLEXIBILITY_OPTIONS: Array<
  Step10Choice<BudgetFlexibilityId>
> = [
  {
    id: 'strict_cap',
    label: 'Strict Budget Cap',
    description: 'Scope must stay strictly inside the selected INR band',
  },
  {
    id: 'slightly_flexible',
    label: 'Flexible (±15–20%)',
    description: 'Open to modest adjustment for high-impact features',
  },
  {
    id: 'value_driven',
    label: 'Value & ROI Driven',
    description: 'Prioritize engineering quality and long-term reliability',
  },
  {
    id: 'phased_allocation',
    label: 'Phased Budget Allocation',
    description: 'Split spend across Phase 1 MVP and Phase 2 expansions',
  },
];

// ============================================================================
// COMPONENT 44 — Timeline, Delivery Urgency & Approach
// ============================================================================
export const DELIVERY_URGENCY_OPTIONS: Array<
  Step10Choice<DeliveryUrgencyId> & { legacyTimeline: DeliveryTimelineId }
> = [
  {
    id: 'standard',
    label: 'Standard',
    description: 'Structured discovery, design review, build & QA (2–4 weeks)',
    legacyTimeline: 'standard_2_3_weeks',
  },
  {
    id: 'priority',
    label: 'Priority',
    description: 'Accelerated engineering sprint with dedicated review cadence',
    legacyTimeline: 'express_7_10_days',
  },
  {
    id: 'time_critical',
    label: 'Time-critical',
    description: 'Hard business/event launch deadline requiring immediate kickoff',
    legacyTimeline: 'express_7_10_days',
  },
  {
    id: 'flexible',
    label: 'Flexible',
    description: 'No rigid launch date — optimize for thoroughness and polish',
    legacyTimeline: 'flexible',
  },
];

export const DELIVERY_APPROACH_OPTIONS: Array<
  Step10Choice<DeliveryApproachId>
> = [
  {
    id: 'single_launch',
    label: 'Single launch',
    description: 'Release all agreed pages and features together in one launch',
  },
  {
    id: 'phased_delivery',
    label: 'Phased delivery',
    description: 'Roll out core site first, followed by scheduled phase upgrades',
  },
  {
    id: 'mvp_first',
    label: 'MVP first',
    description: 'Ship high-priority conversion essentials fast, then iterate',
  },
  {
    id: 'recommend_plan',
    label: 'Recommend a delivery plan',
    description: 'Have YouBeeForge propose the optimal milestone roadmap',
  },
];

// ============================================================================
// COMPONENT 45 — Post-Launch Maintenance, Training & IP Handover
// ============================================================================
export const MAINTENANCE_PREFERENCE_OPTIONS: Array<
  Step10Choice<MaintenancePreferenceId>
> = [
  {
    id: 'no_maintenance',
    label: 'No ongoing maintenance',
    description: 'One-time delivery & handover with internal self-management',
  },
  {
    id: 'monthly',
    label: 'Monthly',
    description: 'Continuous monthly updates, backups, uptime & priority support',
  },
  {
    id: 'quarterly',
    label: 'Quarterly',
    description: 'Scheduled quarterly security patches, audits & content refreshes',
  },
  {
    id: 'annual',
    label: 'Annual maintenance',
    description: 'Full-year AMC covering renewals, security, backups & SLA care',
  },
  {
    id: 'on_demand',
    label: 'On-demand support',
    description: 'Pay-as-you-go hourly or task-based assistance when needed',
  },
];

export const SUPPORT_COVERAGE_OPTIONS: Array<Step10Choice<SupportCoverageId>> = [
  { id: 'content_updates', label: 'Content updates' },
  { id: 'technical_support', label: 'Technical support' },
  { id: 'security_backups', label: 'Security & backups' },
  { id: 'performance', label: 'Performance' },
  { id: 'feature_enhancements', label: 'Feature enhancements' },
  { id: 'hosting_management', label: 'Hosting management' },
];

// ============================================================================
// COMPONENT 46 — Consultation Preferences
// ============================================================================
export const CONSULTATION_METHOD_OPTIONS: Array<
  Step10Choice<ConsultationMethodId>
> = [
  {
    id: 'phone',
    label: 'Phone',
    description: 'Direct voice call to review scope and quotation',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    description: 'Fast async & voice consultation over WhatsApp',
  },
  {
    id: 'google_meet',
    label: 'Google Meet',
    description: 'Screen-shared video walkthrough of wireframe & timeline',
  },
  {
    id: 'in_person',
    label: 'In-person',
    description: 'Face-to-face discovery meeting (Gokarna / Uttara Kannada)',
  },
];

// ============================================================================
// COMPONENT 48 — Preliminary Document & Blueprint Tabs
// ============================================================================
export const PRELIMINARY_PREVIEW_TABS: Array<{
  id: PreliminaryPreviewTabId;
  shortLabel: string;
  title: string;
  subtitle: string;
}> = [
  {
    id: 'project_spec',
    shortLabel: '01 · Project Spec',
    title: 'Project Specification Document',
    subtitle: 'Executive summary, identity, visual tokens, sitemap & commercial terms',
  },
  {
    id: 'technical_blueprint',
    shortLabel: '02 · Tech Blueprint',
    title: 'Preliminary Technical Project Blueprint',
    subtitle: 'Platform stack, data model, auth/RBAC, integrations, DNS, hosting & security',
  },
  {
    id: 'scope_deliverables',
    shortLabel: '03 · Deliverables',
    title: 'Scope & Deliverables Summary',
    subtitle: 'Included modules, exclusions, assumptions, dependencies & handover checklist',
  },
  {
    id: 'timeline_estimate',
    shortLabel: '04 · Timeline Est.',
    title: 'Initial Project Timeline Estimate',
    subtitle: 'Indicative milestone schedule calibrated to scope complexity & urgency',
  },
];

// ============================================================================
// COMPONENT 49 — 5 Explicit Legal Consent Definitions
// ============================================================================
export interface LegalConsentDefinition {
  key: LegalConsentKey;
  number: string;
  title: string;
  mandatory: boolean;
  wording: string;
  referenceDoc: string;
}

export const LEGAL_CONSENT_DEFINITIONS: readonly LegalConsentDefinition[] = [
  {
    key: 'accuracyConfirmed',
    number: '01',
    title: 'Accuracy of Submitted Information',
    mandatory: true,
    referenceDoc: 'Intake Declaration',
    wording:
      'I confirm that the business details, functional requirements, domain/asset disclosures, and project parameters submitted in this intake are accurate to the best of my knowledge, and I understand that final commercial pricing and timelines depend on verified engineering scope.',
  },
  {
    key: 'authorityConfirmed',
    number: '02',
    title: 'Authority to Submit on Behalf of Organization',
    mandatory: true,
    referenceDoc: 'MSA / SOW Authorization',
    wording:
      'I confirm that I am duly authorized to submit this project specification, share brand references/assets, and initiate formal quotation and Statement of Work (SOW) evaluation on behalf of the named organization or proprietor.',
  },
  {
    key: 'termsEulaAccepted',
    number: '03',
    title: 'Agreement to Service Terms, EULA & Privacy Notice',
    mandatory: true,
    referenceDoc: 'EULA, MSA, SOW & NDA Notice',
    wording:
      'I have read and agree to the YouBeeForge End-User License Agreement (EULA), Intake Service Terms, non-binding quotation policy, intellectual property licensing terms, and applicable Master Services Agreement (MSA) / Statement of Work (SOW) / NDA governance upon commercial approval.',
  },
  {
    key: 'dataProcessingConsent',
    number: '04',
    title: 'Consent to Data Processing for Evaluation & Communication',
    mandatory: true,
    referenceDoc: 'Privacy & DPA (DPDP India)',
    wording:
      'I consent to YouBeeForge securely storing and processing the submitted contact details and technical brief in accordance with its Privacy & Data Processing terms solely for project scoping, commercial quotation, technical delivery, and direct consultation communication.',
  },
  {
    key: 'marketingOptIn',
    number: '05',
    title: 'Optional Marketing Updates & Promotional Communication',
    mandatory: false,
    referenceDoc: 'Optional Marketing Preference',
    wording:
      'I would like to occasionally receive product engineering insights, maintenance advisories, and promotional offers from YouBeeForge. (Optional — unchecked by default; you may opt out anytime.)',
  },
] as const;

export function createInitialConsentLogs(): Record<
  LegalConsentKey,
  LegalConsentLogEntry
> {
  const map = {} as Record<LegalConsentKey, LegalConsentLogEntry>;
  LEGAL_CONSENT_DEFINITIONS.forEach((def) => {
    map[def.key] = {
      key: def.key,
      mandatory: def.mandatory,
      accepted: false,
      wording: def.wording,
      acceptedAt: null,
    };
  });
  return map;
}

export function getBudgetBandLabel(id: DiscoveryBudgetBandId | ''): string {
  return (
    DISCOVERY_BUDGET_BAND_OPTIONS.find((opt) => opt.id === id)?.label ||
    'Not selected'
  );
}

export function getDeliveryUrgencyLabel(id: DeliveryUrgencyId | ''): string {
  return (
    DELIVERY_URGENCY_OPTIONS.find((opt) => opt.id === id)?.label ||
    'Not selected'
  );
}

export function getDeliveryApproachLabel(id: DeliveryApproachId | ''): string {
  return (
    DELIVERY_APPROACH_OPTIONS.find((opt) => opt.id === id)?.label ||
    'Agency recommendation'
  );
}

export function getMaintenancePreferenceLabel(
  id: MaintenancePreferenceId | ''
): string {
  return (
    MAINTENANCE_PREFERENCE_OPTIONS.find((opt) => opt.id === id)?.label ||
    'Not selected'
  );
}

export function getConsultationMethodLabel(
  id: ConsultationMethodId | ''
): string {
  return (
    CONSULTATION_METHOD_OPTIONS.find((opt) => opt.id === id)?.label ||
    'Not specified'
  );
}

export interface ProjectTimelinePhase {
  phase: string;
  title: string;
  durationLabel: string;
  deliverables: string[];
}

export interface ProjectTimelineEstimate {
  totalWeeksRange: string;
  complexityLabel: 'Starter' | 'Standard' | 'Enterprise';
  urgencyNote: string;
  phases: ProjectTimelinePhase[];
}

/**
 * Generates an indicative milestone timeline calibrated to pages, modules,
 * backend auth/integrations, and delivery urgency.
 */
export function buildPreliminaryTimelineEstimate(
  data: DiscoveryIntakeData
): ProjectTimelineEstimate {
  const pageCount =
    data.c26.selectedPages.length + data.c26.customPages.length;
  const moduleCount = data.c12.selectedModules.length;
  const hasAuth = data.c33.loginRequired === 'yes';
  const hasApi =
    data.c36.externalApiRequired === 'yes' ||
    data.c35.selectedIntegrations.length > 0;

  let complexityLabel: 'Starter' | 'Standard' | 'Enterprise' = 'Starter';
  let baseWeeksMin = 2;
  let baseWeeksMax = 3;

  if (pageCount > 10 || moduleCount > 6 || (hasAuth && hasApi)) {
    complexityLabel = 'Enterprise';
    baseWeeksMin = 5;
    baseWeeksMax = 8;
  } else if (pageCount > 6 || moduleCount > 3 || hasAuth || hasApi) {
    complexityLabel = 'Standard';
    baseWeeksMin = 3;
    baseWeeksMax = 5;
  }

  if (data.c44.deliveryUrgency === 'priority') {
    baseWeeksMin = Math.max(1, baseWeeksMin - 1);
    baseWeeksMax = Math.max(2, baseWeeksMax - 1);
  } else if (data.c44.deliveryUrgency === 'time_critical') {
    baseWeeksMin = Math.max(1, baseWeeksMin - 1);
    baseWeeksMax = Math.max(2, baseWeeksMax - 2);
  }

  const urgencyNote =
    data.c44.deliveryUrgency === 'time_critical'
      ? 'Accelerated sprint track — subject to rapid 24h client sign-off and content availability.'
      : data.c44.deliveryUrgency === 'priority'
      ? 'Priority delivery track with condensed review checkpoints.'
      : data.c44.deliveryUrgency === 'flexible'
      ? 'Flexible schedule optimized for iterative polish and content readiness.'
      : 'Standard balanced engineering cadence with dedicated QA verification.';

  const phases: ProjectTimelinePhase[] = [
    {
      phase: 'Phase 01',
      title: 'Discovery Verification, SOW & Architecture Lock',
      durationLabel: complexityLabel === 'Starter' ? '2–3 Days' : '3–5 Days',
      deliverables: [
        'Engineering review of 10-step intake dossier & formal Commercial Proposal',
        'Confirmed sitemap, functional priorities & milestone SOW sign-off',
        'Secure post-approval credential handoff (DNS / hosting / gateways)',
      ],
    },
    {
      phase: 'Phase 02',
      title: 'UX Wireframes, Visual Design System & Brand Tokens',
      durationLabel: complexityLabel === 'Starter' ? '3–4 Days' : '5–7 Days',
      deliverables: [
        'Interactive structural wireframes (Desktop & Mobile)',
        'Calibrated color palettes, typography scale & surface components',
        'Brand mark integration & responsive layout approval',
      ],
    },
    {
      phase: 'Phase 03',
      title: 'Frontend, Backend, Database & Integrations Build',
      durationLabel:
        complexityLabel === 'Enterprise'
          ? '2–4 Weeks'
          : complexityLabel === 'Standard'
          ? '1.5–2.5 Weeks'
          : '5–8 Days',
      deliverables: [
        `Responsive UI across ${Math.max(1, pageCount)} pages & selected motion presets`,
        hasAuth
          ? 'Role-based authentication, user permissions & Admin dashboard'
          : 'Structured content architecture & conversion routing (WhatsApp / Forms)',
        hasApi
          ? 'Third-party gateway / external API wiring & sandbox testing'
          : 'Performance optimization, local SEO metadata & accessibility verification',
      ],
    },
    {
      phase: 'Phase 04',
      title: 'QA Audit, Staging Sign-Off, Production Launch & Handover',
      durationLabel: '3–5 Days',
      deliverables: [
        'Cross-device testing (mobile, tablet, desktop), SSL/HTTPS & Core Web Vitals check',
        'DNS cutover with existing business email (MX/SPF/DKIM) protection',
        data.c45.needsStaffTraining
          ? 'Staff walkthrough training, technical documentation & IP handover'
          : 'Production deployment verification & post-launch stabilization',
      ],
    },
  ];

  return {
    totalWeeksRange: `${baseWeeksMin}–${baseWeeksMax} Weeks (Preliminary Estimate)`,
    complexityLabel,
    urgencyNote,
    phases,
  };
}

export interface ScopeGovernanceFlags {
  assumptions: string[];
  exclusions: string[];
  dependencies: string[];
}

/**
 * Extracts key engineering assumptions, explicit exclusions, and client dependencies
 * for Component 47 (Final Review) and Component 48 (Scope & Deliverables Preview).
 */
export function buildScopeGovernanceFlags(
  data: DiscoveryIntakeData
): ScopeGovernanceFlags {
  const assumptions: string[] = [
    'Commercial quotation, exact delivery calendar, and binding Statement of Work (SOW) are finalized after YouBeeForge engineering review.',
    'All hosting, registrar, payment gateway, and database credentials are transferred exclusively through encrypted post-approval channels (never via this intake form).',
  ];

  if (data.c16.copyStatus === 'all_ready') {
    assumptions.push(
      'Client supplies final approved copy for all pages prior to UI assembly.'
    );
  } else if (
    data.c16.copyStatus === 'need_copywriting' ||
    data.c16.copyStatus === 'need_strategy_writing'
  ) {
    assumptions.push(
      'Professional copywriting / messaging refinement is scoped as an engineering deliverable.'
    );
  }

  if (data.c43.includesDomainHostingMaintenance) {
    assumptions.push(
      'Client budget envelope is expected to factor in domain, cloud hosting, and initial maintenance coverage.'
    );
  }

  const exclusions: string[] = [];
  if (data.c14.explicitExclusions.trim()) {
    exclusions.push(data.c14.explicitExclusions.trim());
  }
  if (data.c33.loginRequired === 'no') {
    exclusions.push(
      'Public-facing architecture — end-user authentication portals and private role logins are excluded from Phase 1.'
    );
  }
  if (data.c36.externalApiRequired === 'no') {
    exclusions.push(
      'Custom external REST/GraphQL API bridges are excluded from Phase 1 scope.'
    );
  }
  if (data.c45.maintenancePreference === 'no_maintenance') {
    exclusions.push(
      'Ongoing post-launch AMC / recurring maintenance is excluded (one-time delivery & handover).'
    );
  }
  if (exclusions.length === 0) {
    exclusions.push(
      'Third-party subscription fees (domain registrar renewals, cloud usage tiers, paid APIs, SMS/WhatsApp BSP credits) are billed directly by respective providers unless contracted separately.'
    );
  }

  const dependencies: string[] = [];
  if (data.c03.ndaRequired) {
    dependencies.push(
      'Mutual NDA execution requested prior to sharing confidential architecture or proprietary data.'
    );
  }
  if (data.c15.hasOfficialLogo === 'no') {
    dependencies.push(
      'Brand mark / vector logo creation required before finalizing visual theme lock.'
    );
  }
  if (data.c19.needsAssetCreationAssistance === 'yes') {
    dependencies.push(
      'Photography, graphics, or creative asset production assistance flagged.'
    );
  }
  if (data.c35.selectedIntegrations.includes('payment_gateway')) {
    dependencies.push(
      'Payment gateway merchant KYC verification (e.g., Razorpay/PhonePe/Stripe) required from client entity.'
    );
  }
  if (data.c37.existingEmailProtectionNote.trim()) {
    dependencies.push(
      `Existing business email DNS records (MX/SPF/DKIM) must be preserved during cutover: ${data.c37.existingEmailProtectionNote.trim()}`
    );
  }
  if (data.c32.hasLegacyMigration && data.c32.legacyMigrationNotes.trim()) {
    dependencies.push(
      `Legacy data migration export required: ${data.c32.legacyMigrationNotes.trim()}`
    );
  }
  if (dependencies.length === 0) {
    dependencies.push(
      'Timely stakeholder review sign-offs and access to approved brand assets/copy.'
    );
  }

  return { assumptions, exclusions, dependencies };
}

/**
 * Builds the canonical structured 10-step / 50-component cloud payload persisted
 * inside PostgreSQL JSONB (`payload.structuredDiscovery` / `draft.structuredDiscovery`).
 */
export function buildStructuredDiscoveryCloudPayload(
  data: DiscoveryIntakeData
): StructuredDiscoveryCloudPayload {
  const consentLogs: LegalConsentLogEntry[] = LEGAL_CONSENT_DEFINITIONS.map(
    (def) => {
      const existing = data.c49.consentLogs[def.key];
      const accepted = Boolean(data.c49[def.key]);
      return {
        key: def.key,
        mandatory: def.mandatory,
        accepted,
        wording: existing?.wording || def.wording,
        acceptedAt: accepted ? existing?.acceptedAt || null : null,
      };
    }
  );

  return {
    schemaVersion: 'ybf-discovery-v4',
    identity: {
      project: data.c01,
      stakeholdersNda: data.c03,
    },
    contacts: {
      primaryContact: data.c02,
      consultation: data.c46,
    },
    organization: {
      entity: data.c04,
      operations: data.c05,
      billingTax: data.c06,
    },
    strategy: {
      overview: data.c07,
      goals: data.c08,
      audience: data.c09,
      localization: data.c10,
    },
    scope: {
      solutionCategory: data.c11,
      functionalModules: data.c12,
      featurePriorities: data.c13,
      customScope: data.c14,
    },
    assets: {
      brandLogo: data.c15,
      copyReadiness: data.c16,
      mediaAssets: data.c17,
      digitalPresence: data.c18,
      rightsAssistance: data.c19,
    },
    design: {
      direction: data.c20,
      themeCalibration: data.c21,
      colorPalette: data.c22,
      typography: data.c23,
      surfaceGeometry: data.c24,
      responsiveAccessibility: data.c25,
    },
    architecture: {
      sitemap: data.c26,
      landingSequence: data.c27,
      conversionCtas: data.c28,
      wireframeFlows: data.c29,
      motionInteractions: data.c30,
      platformCms: data.c31,
      databaseStorage: data.c32,
      authRoles: data.c33,
      adminDashboard: data.c34,
      integrations: data.c35,
      apisWebhooks: data.c36,
    },
    infrastructure: {
      domainDns: data.c37,
      hostingEmail: data.c38,
      environmentsOwnership: data.c39,
      securityCompliance: data.c40,
      backupsPerformance: data.c41,
      seoMonitoring: data.c42,
    },
    commercial: {
      budgetAllocation: data.c43,
      timelineDelivery: data.c44,
      maintenanceHandover: data.c45,
    },
    approvals: {
      finalReview: data.c47,
      documentPreviews: data.c48,
      submission: data.c50,
    },
    skippedComponents: data.skippedComponents,
    consentLogs,
  };
}
