import type {
  ConditionalBranchKey,
  DiscoveryComponentSpec,
  DiscoveryIntakeData,
  DiscoveryStepMeta,
  DiscoveryStepNumber,
} from '../types/discovery';
import type {
  ClientRequestDraft,
  HomeSectionBlockItem,
  WebsiteLanguageId,
  WebsitePageId,
} from '../types/portal';
import { sanitizeIndianPhoneDigits } from '../utils/portalStorage';
import {
  LANDING_SECTION_OPTIONS,
  SITEMAP_CORE_PAGES,
} from './discoveryPass3Options';
import {
  buildStructuredDiscoveryCloudPayload,
  createInitialConsentLogs,
  DELIVERY_URGENCY_OPTIONS,
  DISCOVERY_BUDGET_BAND_OPTIONS,
} from './discoveryPass4Options';

export const DISCOVERY_STEPS: DiscoveryStepMeta[] = [
  {
    step: 1,
    title: 'Project Overview & Primary Contact',
    shortLabel: 'Overview',
    summary: 'Identify the project scope, priority, contact person, and approval authority.',
    componentRange: [1, 3],
  },
  {
    step: 2,
    title: 'Organization & Business Profile',
    shortLabel: 'Organization',
    summary: 'Capture legal identity, operating footprint, and private billing requirements.',
    componentRange: [4, 6],
  },
  {
    step: 3,
    title: 'Business Goals, Audience & Market Reach',
    shortLabel: 'Strategy',
    summary: 'Define business differentiators, measurable goals, audiences, and languages.',
    componentRange: [7, 10],
  },
  {
    step: 4,
    title: 'Solution Scope & Functional Requirements',
    shortLabel: 'Scope',
    summary: 'Select solution category, dynamic functional modules, priorities, and custom scope.',
    componentRange: [11, 14],
  },
  {
    step: 5,
    title: 'Brand Identity, Content & Digital Assets',
    shortLabel: 'Assets',
    summary: 'Capture logos, copy readiness, media inventory, shared drives, and content rights.',
    componentRange: [15, 19],
  },
  {
    step: 6,
    title: 'Visual Identity & UI/UX Preferences',
    shortLabel: 'Design',
    summary: 'Configure design direction, display calibration, palettes, typography, surfaces, and accessibility.',
    componentRange: [20, 25],
  },
  {
    step: 7,
    title: 'Sitemap, User Journeys & Interaction Design',
    shortLabel: 'Architecture',
    summary: 'Plan pages, homepage structure, conversion actions, wireframes, and motion.',
    componentRange: [26, 30],
  },
  {
    step: 8,
    title: 'Backend, Database & Integrations',
    shortLabel: 'Engineering',
    summary: 'Define CMS, data storage, user roles, admin dashboards, gateways, and APIs.',
    componentRange: [31, 36],
  },
  {
    step: 9,
    title: 'Infrastructure, Security & Deployment',
    shortLabel: 'Infra',
    summary: 'Plan domain, DNS, hosting, environments, security, backups, and SEO.',
    componentRange: [37, 42],
  },
  {
    step: 10,
    title: 'Budget, Delivery, Agreement & Submission',
    shortLabel: 'Submit',
    summary: 'Align commercial range, launch timeline, support, review, and legal declarations.',
    componentRange: [43, 50],
  },
];

interface RawComponentDef {
  id: number;
  step: DiscoveryStepNumber;
  title: string;
  subtitle: string;
  mandatory: boolean;
  implementedInPass: 1 | 2 | 3 | 4;
  glossaryTerms?: DiscoveryComponentSpec['glossaryTerms'];
}

const RAW_COMPONENTS: RawComponentDef[] = [
  // STEP 01 (01–03)
  {
    id: 1,
    step: 1,
    title: 'Project Information & Priority',
    subtitle: 'Define what is being built, current stage, existing site status, and urgency.',
    mandatory: true,
    implementedInPass: 1,
    glossaryTerms: ['MVP', 'CMS'],
  },
  {
    id: 2,
    step: 1,
    title: 'Primary Contact & Communication Preferences',
    subtitle: 'Capture the primary day-to-day contact and preferred communication channel.',
    mandatory: true,
    implementedInPass: 1,
  },
  {
    id: 3,
    step: 1,
    title: 'Decision-Making, Stakeholders & NDA',
    subtitle: 'Clarify final approval authority, feedback sign-off, and confidentiality needs.',
    mandatory: true,
    implementedInPass: 1,
    glossaryTerms: ['SOW'],
  },

  // STEP 02 (04–06)
  {
    id: 4,
    step: 2,
    title: 'Organization & Legal Entity Details',
    subtitle: 'Record your registered entity name, trading brand, entity type, and location.',
    mandatory: true,
    implementedInPass: 1,
  },
  {
    id: 5,
    step: 2,
    title: 'Business Operations & Model',
    subtitle: 'Specify your industry vertical, revenue model, and operational footprint.',
    mandatory: true,
    implementedInPass: 1,
  },
  {
    id: 6,
    step: 2,
    title: 'Billing, Tax & Procurement Details',
    subtitle: 'Private commercial invoicing context kept strictly separate from public site copy.',
    mandatory: true,
    implementedInPass: 1,
    glossaryTerms: ['SOW'],
  },

  // STEP 03 (07–10)
  {
    id: 7,
    step: 3,
    title: 'Business Overview & Competitive Landscape',
    subtitle: 'Summarize who you serve, core value propositions, proof points, and competitors.',
    mandatory: true,
    implementedInPass: 1,
  },
  {
    id: 8,
    step: 3,
    title: 'Project Goals & Success Metrics',
    subtitle: 'Select the primary business objective and measurable conversion indicators.',
    mandatory: true,
    implementedInPass: 1,
    glossaryTerms: ['Analytics'],
  },
  {
    id: 9,
    step: 3,
    title: 'Target Audience & Geographic Reach',
    subtitle: 'Define primary visitor segments, buyer types, and service geography.',
    mandatory: true,
    implementedInPass: 1,
  },
  {
    id: 10,
    step: 3,
    title: 'Languages & Content Localization',
    subtitle: 'Specify primary language, multilingual translation workflows, and regional rules.',
    mandatory: true,
    implementedInPass: 1,
    glossaryTerms: ['CMS', 'SEO'],
  },

  // STEP 04 (11–14) — Pass 2
  {
    id: 11,
    step: 4,
    title: 'Industry Vertical & Solution Category',
    subtitle: 'Select primary platform archetype and single-site vs. multi-brand/multi-tenant scope.',
    mandatory: true,
    implementedInPass: 2,
  },
  {
    id: 12,
    step: 4,
    title: 'Dynamic Functional Modules',
    subtitle: 'Select core functional capabilities tailored to your chosen solution category.',
    mandatory: true,
    implementedInPass: 2,
    glossaryTerms: ['CMS', 'Role-based access'],
  },
  {
    id: 13,
    step: 4,
    title: 'Feature Prioritization & Expected Behavior',
    subtitle: 'Assign launch priority, intended user role, and expected acceptance behavior per module.',
    mandatory: false,
    implementedInPass: 2,
    glossaryTerms: ['MVP'],
  },
  {
    id: 14,
    step: 4,
    title: 'Custom Scope, Exclusions & Scalability',
    subtitle: 'Capture bespoke capabilities, explicit exclusions, traffic/data volumes, and Phase 2 plans.',
    mandatory: false,
    implementedInPass: 2,
    glossaryTerms: ['SOW'],
  },

  // STEP 05 (15–19) — Pass 2
  {
    id: 15,
    step: 5,
    title: 'Brand Identity & Logo Assets',
    subtitle: 'Upload official light & dark logo variants or request brand identity design assistance.',
    mandatory: true,
    implementedInPass: 2,
  },
  {
    id: 16,
    step: 5,
    title: 'Content & Copy Readiness',
    subtitle: 'Confirm written copy status, content approver, and section-by-section readiness.',
    mandatory: true,
    implementedInPass: 2,
    glossaryTerms: ['CMS'],
  },
  {
    id: 17,
    step: 5,
    title: 'Media Assets & Photography',
    subtitle: 'Assess readiness of product photos, location shots, portraits, videos, and brochures.',
    mandatory: false,
    implementedInPass: 2,
    glossaryTerms: ['Cloud storage'],
  },
  {
    id: 18,
    step: 5,
    title: 'Digital Presence, Social Channels & Shared Drive Repository',
    subtitle: 'Link public social channels and categorized cloud drive folders for asset handover.',
    mandatory: false,
    implementedInPass: 2,
    glossaryTerms: ['Cloud storage'],
  },
  {
    id: 19,
    step: 5,
    title: 'Content Rights & Asset Assistance',
    subtitle: 'Indicate asset creation support needs and confirm licensing rights for supplied materials.',
    mandatory: true,
    implementedInPass: 2,
    glossaryTerms: ['SOW'],
  },

  // STEP 06 (20–25) — Pass 2
  {
    id: 20,
    step: 6,
    title: 'Design Direction & Reference Benchmarks',
    subtitle: 'Select overall aesthetic direction, reference sites you admire, and styles to avoid.',
    mandatory: true,
    implementedInPass: 2,
  },
  {
    id: 21,
    step: 6,
    title: 'Theme Mode & Display Tone Calibration',
    subtitle: 'Choose Dark, Light, Dual, or System Auto with calibrated OLED/IPS/Tone sub-variants.',
    mandatory: true,
    implementedInPass: 2,
  },
  {
    id: 22,
    step: 6,
    title: 'Smart Color Palette System',
    subtitle: 'Pick from top industry-matched palettes across 60 curated themes or enter custom hex codes.',
    mandatory: true,
    implementedInPass: 2,
  },
  {
    id: 23,
    step: 6,
    title: 'Typography & Font Pairing',
    subtitle: 'Compare visual font specimen pairings or enter custom heading and body fonts.',
    mandatory: true,
    implementedInPass: 2,
  },
  {
    id: 24,
    step: 6,
    title: 'Surface Aesthetics & Corner Geometry',
    subtitle: 'Select from 15 visual surface treatments, corner radii, and layout density with live preview.',
    mandatory: true,
    implementedInPass: 2,
  },
  {
    id: 25,
    step: 6,
    title: 'Responsive Devices & Accessibility Requirements',
    subtitle: 'Confirm multi-device priorities, WCAG contrast, keyboard navigation, and reading comfort.',
    mandatory: true,
    implementedInPass: 2,
  },

  // STEP 07 (26–30) — Pass 3
  {
    id: 26,
    step: 7,
    title: 'Sitemap & Page Architecture',
    subtitle: 'Confirm recommended pages, add custom pages, and define navigation structure.',
    mandatory: true,
    implementedInPass: 3,
  },
  {
    id: 27,
    step: 7,
    title: 'Landing Page Section Sequence',
    subtitle: 'Reorder and toggle the top-to-bottom section flow of your homepage.',
    mandatory: false,
    implementedInPass: 3,
  },
  {
    id: 28,
    step: 7,
    title: 'Primary & Secondary Conversion Actions (CTAs)',
    subtitle: 'Define primary/secondary actions, CTA placements, and post-submission routing.',
    mandatory: true,
    implementedInPass: 3,
  },
  {
    id: 29,
    step: 7,
    title: 'Interactive Structural Wireframe & User Flows',
    subtitle: 'Preview your live desktop/mobile layout skeleton and describe key customer journeys.',
    mandatory: true,
    implementedInPass: 3,
  },
  {
    id: 30,
    step: 7,
    title: 'Motion, Micro-Interactions & Reduced-Motion Options',
    subtitle: 'Set animation intensity, pick live interaction presets, and configure accessibility motion.',
    mandatory: true,
    implementedInPass: 3,
  },

  // STEP 08 (31–36) — Pass 3
  {
    id: 31,
    step: 8,
    title: 'Platform, Technology Stack & CMS',
    subtitle: 'Indicate platform preferences, technical constraints, CMS needs, and content management.',
    mandatory: true,
    implementedInPass: 3,
    glossaryTerms: ['CMS'],
  },
  {
    id: 32,
    step: 8,
    title: 'Database, Data Types & Cloud Storage',
    subtitle: 'Outline structured records, file storage volume, and any legacy data migration.',
    mandatory: false,
    implementedInPass: 3,
    glossaryTerms: ['Database', 'Cloud storage'],
  },
  {
    id: 33,
    step: 8,
    title: 'User Authentication, Roles & Permissions',
    subtitle: 'Specify whether user login is required, sign-in methods, and role access boundaries.',
    mandatory: true,
    implementedInPass: 3,
    glossaryTerms: ['Authentication', 'Authorization', 'Role-based access', 'MFA'],
  },
  {
    id: 34,
    step: 8,
    title: 'Admin Panel & Dashboard Capabilities',
    subtitle: 'Define staff operational controls, approval workflows, downloadable reports, and audit trails.',
    mandatory: true,
    implementedInPass: 3,
    glossaryTerms: ['Role-based access'],
  },
  {
    id: 35,
    step: 8,
    title: 'Third-Party Integrations & Gateways',
    subtitle: 'Select payment gateways, CRM/ERP, messaging, maps, shipping, and analytics providers.',
    mandatory: false,
    implementedInPass: 3,
    glossaryTerms: ['API'],
  },
  {
    id: 36,
    step: 8,
    title: 'External APIs, Webhooks & Real-Time Sync',
    subtitle: 'Specify external API connectivity, webhook events, and multi-device real-time sync.',
    mandatory: true,
    implementedInPass: 3,
    glossaryTerms: ['API', 'Webhook'],
  },

  // STEP 09 (37–42) — Pass 3
  {
    id: 37,
    step: 9,
    title: 'Domain Ownership & DNS Management',
    subtitle: 'Record domain ownership, registrar details, preferred new domain, and email DNS care.',
    mandatory: true,
    implementedInPass: 3,
    glossaryTerms: ['Domain', 'DNS'],
  },
  {
    id: 38,
    step: 9,
    title: 'Hosting Arrangement & Business Email',
    subtitle: 'Select cloud, managed, or existing hosting and verify business mailbox requirements.',
    mandatory: true,
    implementedInPass: 3,
    glossaryTerms: ['Hosting', 'DNS'],
  },
  {
    id: 39,
    step: 9,
    title: 'Environments, CI/CD & Account Ownership',
    subtitle: 'Confirm infrastructure ownership, staging/production environments, and release pipeline.',
    mandatory: true,
    implementedInPass: 3,
    glossaryTerms: ['Staging environment', 'CI/CD'],
  },
  {
    id: 40,
    step: 9,
    title: 'Security, Privacy & Regulatory Compliance',
    subtitle: 'Configure SSL, MFA, spam/rate guards, cookie consent, and DPDP/regulatory compliance.',
    mandatory: false,
    implementedInPass: 3,
    glossaryTerms: ['MFA', 'Authorization', 'Role-based access'],
  },
  {
    id: 41,
    step: 9,
    title: 'Backups, Disaster Recovery & Performance',
    subtitle: 'Set backup cadence, recovery expectations, peak traffic load, uptime SLA, and CDN.',
    mandatory: false,
    implementedInPass: 3,
    glossaryTerms: ['SLA'],
  },
  {
    id: 42,
    step: 9,
    title: 'SEO, Analytics & Uptime Monitoring',
    subtitle: 'Configure SEO fundamentals, Search Console, conversion tracking, and security updates.',
    mandatory: false,
    implementedInPass: 3,
    glossaryTerms: ['SEO', 'Analytics'],
  },

  // STEP 10 (43–50) — Pass 4
  {
    id: 43,
    step: 10,
    title: 'Commercial Budget Allocation (INR)',
    subtitle: 'Select your estimated project budget band, flexibility, inclusions, and procurement notes.',
    mandatory: true,
    implementedInPass: 4,
    glossaryTerms: ['SOW'],
  },
  {
    id: 44,
    step: 10,
    title: 'Timeline, Delivery Urgency & Approach',
    subtitle: 'Specify urgency, preferred kickoff and go-live dates, deadlines, and phased vs. MVP delivery.',
    mandatory: true,
    implementedInPass: 4,
    glossaryTerms: ['MVP'],
  },
  {
    id: 45,
    step: 10,
    title: 'Post-Launch Maintenance, Training & IP Handover',
    subtitle: 'Define ongoing maintenance cadence, support coverage, staff training, and handover expectations.',
    mandatory: true,
    implementedInPass: 4,
    glossaryTerms: ['SLA'],
  },
  {
    id: 46,
    step: 10,
    title: 'Consultation Preferences & Additional Comments',
    subtitle: 'Share your preferred consultation channel, schedule window, and any open questions.',
    mandatory: false,
    implementedInPass: 4,
  },
  {
    id: 47,
    step: 10,
    title: 'Executive Scope Summary & Final Review',
    subtitle: 'Edit your compiled executive summary, check assumptions/exclusions, and jump back to edit any answer.',
    mandatory: true,
    implementedInPass: 4,
    glossaryTerms: ['SOW'],
  },
  {
    id: 48,
    step: 10,
    title: 'Preliminary Document & Technical Blueprint Previews',
    subtitle: 'Inspect all 4 preliminary draft documents before legal sign-off and submission.',
    mandatory: true,
    implementedInPass: 4,
  },
  {
    id: 49,
    step: 10,
    title: 'Explicit Legal Consent, Agreements & EULA',
    subtitle: 'Review the YouBeeForge EULA & intake legal terms and record explicit timestamped consents.',
    mandatory: true,
    implementedInPass: 4,
    glossaryTerms: ['EULA', 'SOW'],
  },
  {
    id: 50,
    step: 10,
    title: 'Submit Project Request & Enquiry ID Generation',
    subtitle: 'Complete final verification, sync to YouBeeForge engineering, and download your 1200 DPI blueprint.',
    mandatory: true,
    implementedInPass: 4,
  },
];

export const DISCOVERY_COMPONENTS: DiscoveryComponentSpec[] = RAW_COMPONENTS.map(
  (item) => {
    const stepComponents = RAW_COMPONENTS.filter((c) => c.step === item.step);
    const indexInStep = stepComponents.findIndex((c) => c.id === item.id) + 1;
    return {
      ...item,
      indexInStep,
      totalInStep: stepComponents.length,
    };
  }
);

export function getComponentSpec(componentId: number): DiscoveryComponentSpec {
  return (
    DISCOVERY_COMPONENTS.find((c) => c.id === componentId) ||
    DISCOVERY_COMPONENTS[0]
  );
}

export function getStepMeta(step: DiscoveryStepNumber): DiscoveryStepMeta {
  return DISCOVERY_STEPS.find((s) => s.step === step) || DISCOVERY_STEPS[0];
}

export function getComponentsForStep(
  step: DiscoveryStepNumber
): DiscoveryComponentSpec[] {
  return DISCOVERY_COMPONENTS.filter((c) => c.step === step);
}

export function createDefaultInactiveBranches(): Record<
  ConditionalBranchKey,
  { inactive: boolean }
> {
  return {
    c01_existingWebsite: { inactive: true },
    c01_fixedDeadline: { inactive: true },
    c03_authorizedSignatory: { inactive: true },
    c03_ndaDetails: { inactive: true },
    c04_brandTradingName: { inactive: true },
    c04_corporateEntityExtras: { inactive: false },
    c06_formalInvoiceBilling: { inactive: true },
    c10_multilingualSetup: { inactive: true },
    c11_solutionOther: { inactive: true },
    c15_logoUploads: { inactive: true },
    c15_logoDesignAssistance: { inactive: true },
    c21_darkCalibration: { inactive: false },
    c21_lightCalibration: { inactive: false },
    c22_customColors: { inactive: true },
    c28_primaryCtaOther: { inactive: true },
    c29_wireframeUpload: { inactive: true },
    c32_legacyMigration: { inactive: true },
    c33_authDetails: { inactive: true },
    c35_paymentGatewayDetails: { inactive: true },
    c36_externalApiDetails: { inactive: true },
    c37_ownedDomainDetails: { inactive: true },
    c37_newDomainDetails: { inactive: true },
    c38_existingHostingDetails: { inactive: true },
  };
}

export function createEmptyDiscoveryData(): DiscoveryIntakeData {
  return {
    activeComponent: 1,
    skippedComponents: {},
    visitedComponents: [1],
    inactiveBranches: createDefaultInactiveBranches(),
    lastAutosavedAt: '',
    c01: {
      projectName: '',
      projectType: '',
      projectTypeOther: '',
      projectStage: '',
      briefDescription: '',
      existingWebsiteStatus: '',
      existingUrl: '',
      currentPlatform: '',
      retainOrImprove: '',
      problemToSolve: '',
      priority: '',
      hasFixedDeadline: false,
      fixedDeadlineNote: '',
      fixedDeadlineDate: '',
    },
    c02: {
      fullName: '',
      designation: '',
      businessEmail: '',
      primaryPhoneCode: '+91',
      primaryPhoneNumber: '',
      alternatePhoneCode: '+91',
      alternatePhoneNumber: '',
      preferredChannel: 'whatsapp',
      contactHours: '',
      timezone: 'Asia/Kolkata (IST, UTC+5:30)',
    },
    c03: {
      isFinalDecisionMaker: '',
      signatoryName: '',
      signatoryDesignation: '',
      signatoryContact: '',
      deliverablesApprover: '',
      otherStakeholders: '',
      ndaRequired: false,
      ndaNotes: '',
    },
    c04: {
      organizationName: '',
      hasDifferentBrandName: false,
      brandTradingName: '',
      organizationType: '',
      organizationTypeOther: '',
      country: 'India',
      state: '',
      city: '',
      yearEstablished: '',
      teamSize: '',
      registeredAddress: '',
      companyProfileUrl: '',
    },
    c05: {
      primaryIndustry: '',
      secondarySpecialization: '',
      businessModel: '',
      businessModelOther: '',
      coreOfferingsAndRevenue: '',
      branchCount: '',
      serviceAreas: '',
      operatingHours: '',
    },
    c06: {
      requiresFormalInvoice: '',
      billingEntityName: '',
      billingEmail: '',
      billingAddress: '',
      gstin: '',
      poVendorRequirements: '',
    },
    c07: {
      organizationOverview: '',
      primaryOfferingsBenefits: '',
      keyDifferentiators: '',
      competitors: [],
    },
    c08: {
      primaryGoal: '',
      primaryGoalOther: '',
      expectedOutcomes: '',
      successMetrics: [],
      targetVolumeNotes: '',
    },
    c09: {
      primaryAudience: '',
      secondaryAudience: '',
      customerType: '',
      geographicReach: '',
      targetProfileNotes: '',
      digitalConfidenceNotes: '',
    },
    c10: {
      primaryLanguage: 'English',
      additionalLanguages: [],
      otherAdditionalLanguage: '',
      multilingualCmsNeeded: '',
      translationOwner: '',
      languageSwitcherMode: '',
      localizedRegionalNeeds: [],
      localizationNotes: '',
    },
    c11: {
      solutionCategory: '',
      solutionCategoryOther: '',
      siteScope: 'single_site',
      siteScopeNotes: '',
    },
    c12: {
      selectedModules: [],
    },
    c13: {
      prioritiesByModule: {},
    },
    c14: {
      customCapabilities: '',
      explicitExclusions: '',
      expectedVolume: '',
      futureRoadmap: '',
    },
    c15: {
      hasOfficialLogo: '',
      logoLightDataUrl: null,
      logoLightFileName: '',
      logoDarkDataUrl: null,
      logoDarkFileName: '',
      logoDesignAssistanceFlagged: false,
      logoDesignNotes: '',
      brandGuidelinesFileName: '',
      brandGuidelinesUrl: '',
      tagline: '',
      existingBrandColors: '',
      existingBrandFonts: '',
    },
    c16: {
      copyStatus: '',
      contentOwnerApprover: '',
      sectionReadiness: {
        about_us: false,
        products_services: false,
        pricing: false,
        team: false,
        testimonials_cases: false,
        faqs: false,
      },
      copyNotes: '',
    },
    c17: {
      readinessByAsset: {
        product_photos: 'ready',
        office_location_photos: 'ready',
        team_portraits: 'na',
        videos: 'na',
        illustrations_graphics: 'needs_production',
        brochures_certificates: 'na',
      },
      mediaNotes: '',
    },
    c18: {
      instagram: '',
      facebook: '',
      linkedin: '',
      youtube: '',
      xTwitter: '',
      whatsappBusiness: '',
      googleBusinessProfile: '',
      sharedDriveLinks: [],
    },
    c19: {
      needsAssetCreationAssistance: '',
      assistanceDetails: '',
      rightsConfirmed: false,
    },
    c20: {
      preferredDirection: '',
      references: [],
      whatToAvoid: '',
    },
    c21: {
      themeMode: '',
      darkSubMode: 'oled_dark',
      lightSubMode: 'oled_light',
    },
    c22: {
      darkPaletteId: 'royal_gold_black',
      lightPaletteId: 'trust_blue_white',
      useCustomColors: false,
      customPrimary: '#F59E0B',
      customSecondary: '#1E293B',
      customAccent: '#10B981',
      customDarkColors: {
        primary: '#F59E0B',
        accent: '#10B981',
        backgroundTint: '#000000',
      },
      customLightColors: {
        primary: '#1E293B',
        accent: '#D97706',
        backgroundTint: '#F8FAFC',
      },
      usedAgencyRecommendation: false,
    },
    c23: {
      typographyPreset: '',
      mappedFontStyleId: 'neo_grotesque',
      customHeadingFont: '',
      customBodyFont: '',
    },
    c24: {
      visualStyle: '',
      cornerGeometry: '',
      mappedCornerStyleId: 'standard_8',
      layoutDensity: 'balanced',
    },
    c25: {
      allDevicesSupported: true,
      priorityDevice: 'all_balanced',
      accessibilityFeatures: ['wcag_contrast', 'readable_typography'],
      accessibilityNotes: '',
    },
    c26: {
      selectedPages: ['home', 'about', 'services', 'contact', 'faq', 'privacy_policy', 'terms'],
      customPages: [],
      hasAutoInitialized: false,
      navigationDepth: 'single_level',
      needsCampaignLandingPages: false,
      sitemapApprover: '',
    },
    c27: {
      sections: LANDING_SECTION_OPTIONS.map((item) => ({
        id: item.id,
        enabled: item.id !== 'announcement',
      })),
      specialSectionNotes: '',
    },
    c28: {
      primaryCta: '',
      primaryCtaOther: '',
      secondaryCta: '',
      placements: ['header', 'hero'],
      postSubmissionBehavior: 'confirmation_message',
      postSubmissionNotes: '',
    },
    c29: {
      wireframeStatus: '',
      wireframeFileName: '',
      wireframeReferenceUrl: '',
      primaryCustomerJourney: '',
      roleSpecificJourneys: '',
    },
    c30: {
      animationIntensity: '',
      selectedAnimations: ['fade_slide_in'],
      motionReferenceUrl: '',
      respectReducedMotion: true,
    },
    c31: {
      platformPreference: 'recommend',
      techStackConstraints: '',
      cmsRequired: '',
      contentManager: '',
    },
    c32: {
      dataTypes: [],
      otherDataTypeNote: '',
      cloudStorageNeed: '',
      expectedVolumeGrowth: '',
      hasLegacyMigration: false,
      legacyMigrationNotes: '',
    },
    c33: {
      loginRequired: '',
      authMethods: [],
      userRoles: [],
      customRoleNames: '',
      rolePermissionsNotes: '',
      needsIndividualDashboards: false,
    },
    c34: {
      adminCapabilities: [],
      needsApprovalWorkflows: false,
      approvalWorkflowNotes: '',
      reportExportFormats: ['csv', 'pdf'],
      needsAuditLogs: false,
    },
    c35: {
      selectedIntegrations: [],
      providerByIntegration: {},
      paymentCurrencies: 'INR',
      paymentRecurringNeeded: false,
      paymentRefundWorkflowNeeded: false,
      integrationNotes: '',
    },
    c36: {
      externalApiRequired: '',
      externalApiProviderDocs: '',
      webhookEvents: '',
      realtimeSyncNeed: 'multi_device_sync',
      liveChatOrNotificationsNotes: '',
    },
    c37: {
      ownsDomain: '',
      existingDomainUrl: '',
      registrarName: '',
      dnsAccessOwner: '',
      preferredNewDomain: '',
      needsDnsTransferHelp: false,
      existingEmailProtectionNote: '',
    },
    c38: {
      hostingArrangement: '',
      existingHostingProvider: '',
      existingHostingAccessStatus: '',
      existingBusinessEmailProvider: '',
      newMailboxNeeds: '',
    },
    c39: {
      accountOwnership: '',
      environmentTier: 'staging_production',
      deploymentPipeline: 'recommend',
      repositoryNotes: '',
    },
    c40: {
      securityFeatures: ['ssl_https', 'spam_protection'],
      needsPrivacyCookieConsent: true,
      dataRetentionPolicyNotes: '',
      regulatoryCompliance: ['dpdp_india'],
      dataResidencyPreference: 'India / Asia-South',
    },
    c41: {
      backupFrequency: 'daily',
      backupRetentionNotes: '',
      disasterRecoveryNotes: '',
      expectedTrafficPeak: '',
      uptimeSlaTarget: 'business_99_5',
      performanceCdnFeatures: ['global_cdn', 'image_optimization', 'core_web_vitals'],
    },
    c42: {
      seoSetupFeatures: ['meta_tags', 'sitemap_robots', 'local_seo'],
      needsGoogleAnalyticsGsc: true,
      conversionEventsToTrack: '',
      monitoringUpdateFeatures: ['uptime_alerts', 'security_patching'],
    },
    c43: {
      estimatedBudgetBand: '',
      budgetFlexibility: '',
      includesDomainHostingMaintenance: false,
      inclusionsNotes: '',
      paymentProcurementNotes: '',
    },
    c44: {
      deliveryUrgency: '',
      preferredStartDate: '',
      preferredGoLiveDate: '',
      fixedBusinessDeadlines: '',
      deliveryApproach: 'recommend_plan',
    },
    c45: {
      maintenancePreference: '',
      supportCoverage: [],
      needsStaffTraining: false,
      trainingNotes: '',
      handoverAndIpExpectations: '',
    },
    c46: {
      preferredMethod: '',
      preferredDateTimeWindow: '',
      additionalComments: '',
    },
    c47: {
      executiveSummaryOverride: '',
      reviewAcknowledged: false,
    },
    c48: {
      lastViewedTab: 'project_spec',
      viewedTabs: ['project_spec'],
    },
    c49: {
      accuracyConfirmed: false,
      authorityConfirmed: false,
      termsEulaAccepted: false,
      dataProcessingConsent: false,
      marketingOptIn: false,
      consentLogs: createInitialConsentLogs(),
    },
    c50: {
      generatedEnquiryId: '',
      submittedAtIso: '',
      submissionConfirmed: false,
    },
  };
}

export function computeInactiveBranches(
  data: DiscoveryIntakeData
): Record<ConditionalBranchKey, { inactive: boolean }> {
  const hasAdditionalLangs =
    data.c10.additionalLanguages.length > 0 ||
    data.c10.otherAdditionalLanguage.trim().length > 0;
  const themeMode = data.c21.themeMode;
  const usesDark =
    themeMode === '' ||
    themeMode === 'dark' ||
    themeMode === 'dual' ||
    themeMode === 'system_auto' ||
    themeMode === 'agency_recommendation';
  const usesLight =
    themeMode === '' ||
    themeMode === 'light' ||
    themeMode === 'dual' ||
    themeMode === 'system_auto' ||
    themeMode === 'agency_recommendation';

  return {
    c01_existingWebsite: {
      inactive:
        data.c01.existingWebsiteStatus === '' ||
        data.c01.existingWebsiteStatus === 'from_scratch',
    },
    c01_fixedDeadline: {
      inactive: !data.c01.hasFixedDeadline,
    },
    c03_authorizedSignatory: {
      inactive: data.c03.isFinalDecisionMaker !== 'no',
    },
    c03_ndaDetails: {
      inactive: !data.c03.ndaRequired,
    },
    c04_brandTradingName: {
      inactive: !data.c04.hasDifferentBrandName,
    },
    c04_corporateEntityExtras: {
      inactive: data.c04.organizationType === 'individual_startup',
    },
    c06_formalInvoiceBilling: {
      inactive: data.c06.requiresFormalInvoice !== 'yes',
    },
    c10_multilingualSetup: {
      inactive: !hasAdditionalLangs,
    },
    c11_solutionOther: {
      inactive: data.c11.solutionCategory !== 'other',
    },
    c15_logoUploads: {
      inactive: data.c15.hasOfficialLogo !== 'yes',
    },
    c15_logoDesignAssistance: {
      inactive: data.c15.hasOfficialLogo !== 'no',
    },
    c21_darkCalibration: {
      inactive: !usesDark,
    },
    c21_lightCalibration: {
      inactive: !usesLight,
    },
    c22_customColors: {
      inactive: !data.c22.useCustomColors,
    },
    c28_primaryCtaOther: {
      inactive: data.c28.primaryCta !== 'other',
    },
    c29_wireframeUpload: {
      inactive: data.c29.wireframeStatus !== 'ready',
    },
    c32_legacyMigration: {
      inactive: !data.c32.hasLegacyMigration,
    },
    c33_authDetails: {
      inactive: data.c33.loginRequired !== 'yes',
    },
    c35_paymentGatewayDetails: {
      inactive: !data.c35.selectedIntegrations.includes('payment_gateway'),
    },
    c36_externalApiDetails: {
      inactive: data.c36.externalApiRequired !== 'yes',
    },
    c37_ownedDomainDetails: {
      inactive: data.c37.ownsDomain !== 'yes',
    },
    c37_newDomainDetails: {
      inactive:
        data.c37.ownsDomain !== 'no' &&
        data.c37.ownsDomain !== 'need_assistance',
    },
    c38_existingHostingDetails: {
      inactive: data.c38.hostingArrangement !== 'existing_hosting',
    },
  };
}

/**
 * Normalizes potentially partial/older discovery state safely without ever erasing
 * user-entered conditional text.
 */
export function normalizeDiscoveryData(
  raw: unknown,
  fallbackDraft?: Partial<ClientRequestDraft>
): DiscoveryIntakeData {
  const base = createEmptyDiscoveryData();
  const obj =
    raw && typeof raw === 'object'
      ? (raw as Partial<DiscoveryIntakeData>)
      : {};

  const merged: DiscoveryIntakeData = {
    ...base,
    ...obj,
    activeComponent:
      typeof obj.activeComponent === 'number' &&
      obj.activeComponent >= 1 &&
      obj.activeComponent <= 50
        ? Math.floor(obj.activeComponent)
        : 1,
    skippedComponents:
      obj.skippedComponents && typeof obj.skippedComponents === 'object'
        ? obj.skippedComponents
        : {},
    visitedComponents: Array.isArray(obj.visitedComponents)
      ? Array.from(
          new Set(
            obj.visitedComponents.filter(
              (n): n is number => typeof n === 'number' && n >= 1 && n <= 50
            )
          )
        )
      : [1],
    c01: { ...base.c01, ...(obj.c01 || {}) },
    c02: { ...base.c02, ...(obj.c02 || {}) },
    c03: { ...base.c03, ...(obj.c03 || {}) },
    c04: { ...base.c04, ...(obj.c04 || {}) },
    c05: { ...base.c05, ...(obj.c05 || {}) },
    c06: { ...base.c06, ...(obj.c06 || {}) },
    c07: {
      ...base.c07,
      ...(obj.c07 || {}),
      competitors: Array.isArray(obj.c07?.competitors)
        ? obj.c07.competitors
        : [],
    },
    c08: {
      ...base.c08,
      ...(obj.c08 || {}),
      successMetrics: Array.isArray(obj.c08?.successMetrics)
        ? obj.c08.successMetrics
        : [],
    },
    c09: { ...base.c09, ...(obj.c09 || {}) },
    c10: {
      ...base.c10,
      ...(obj.c10 || {}),
      additionalLanguages: Array.isArray(obj.c10?.additionalLanguages)
        ? obj.c10.additionalLanguages
        : [],
      localizedRegionalNeeds: Array.isArray(obj.c10?.localizedRegionalNeeds)
        ? obj.c10.localizedRegionalNeeds
        : [],
    },
    c11: { ...base.c11, ...(obj.c11 || {}) },
    c12: {
      ...base.c12,
      ...(obj.c12 || {}),
      selectedModules: Array.isArray(obj.c12?.selectedModules)
        ? obj.c12.selectedModules
        : [],
    },
    c13: {
      ...base.c13,
      ...(obj.c13 || {}),
      prioritiesByModule:
        obj.c13?.prioritiesByModule &&
        typeof obj.c13.prioritiesByModule === 'object'
          ? obj.c13.prioritiesByModule
          : {},
    },
    c14: { ...base.c14, ...(obj.c14 || {}) },
    c15: { ...base.c15, ...(obj.c15 || {}) },
    c16: {
      ...base.c16,
      ...(obj.c16 || {}),
      sectionReadiness: {
        ...base.c16.sectionReadiness,
        ...(obj.c16?.sectionReadiness || {}),
      },
    },
    c17: {
      ...base.c17,
      ...(obj.c17 || {}),
      readinessByAsset: {
        ...base.c17.readinessByAsset,
        ...(obj.c17?.readinessByAsset || {}),
      },
    },
    c18: {
      ...base.c18,
      ...(obj.c18 || {}),
      sharedDriveLinks: Array.isArray(obj.c18?.sharedDriveLinks)
        ? obj.c18.sharedDriveLinks
        : [],
    },
    c19: { ...base.c19, ...(obj.c19 || {}) },
    c20: {
      ...base.c20,
      ...(obj.c20 || {}),
      references: Array.isArray(obj.c20?.references) ? obj.c20.references : [],
    },
    c21: { ...base.c21, ...(obj.c21 || {}) },
    c22: {
      ...base.c22,
      ...(obj.c22 || {}),
      customDarkColors: {
        ...base.c22.customDarkColors,
        ...(obj.c22?.customDarkColors || {}),
      },
      customLightColors: {
        ...base.c22.customLightColors,
        ...(obj.c22?.customLightColors || {}),
      },
    },
    c23: { ...base.c23, ...(obj.c23 || {}) },
    c24: { ...base.c24, ...(obj.c24 || {}) },
    c25: {
      ...base.c25,
      ...(obj.c25 || {}),
      accessibilityFeatures: Array.isArray(obj.c25?.accessibilityFeatures)
        ? obj.c25.accessibilityFeatures
        : base.c25.accessibilityFeatures,
    },
    c26: {
      ...base.c26,
      ...(obj.c26 || {}),
      selectedPages: Array.isArray(obj.c26?.selectedPages)
        ? obj.c26.selectedPages
        : base.c26.selectedPages,
      customPages: Array.isArray(obj.c26?.customPages)
        ? obj.c26.customPages
        : [],
    },
    c27: {
      ...base.c27,
      ...(obj.c27 || {}),
      sections:
        Array.isArray(obj.c27?.sections) && obj.c27.sections.length > 0
          ? obj.c27.sections
          : base.c27.sections,
    },
    c28: {
      ...base.c28,
      ...(obj.c28 || {}),
      placements: Array.isArray(obj.c28?.placements)
        ? obj.c28.placements
        : base.c28.placements,
    },
    c29: { ...base.c29, ...(obj.c29 || {}) },
    c30: {
      ...base.c30,
      ...(obj.c30 || {}),
      selectedAnimations: Array.isArray(obj.c30?.selectedAnimations)
        ? obj.c30.selectedAnimations
        : base.c30.selectedAnimations,
    },
    c31: { ...base.c31, ...(obj.c31 || {}) },
    c32: {
      ...base.c32,
      ...(obj.c32 || {}),
      dataTypes: Array.isArray(obj.c32?.dataTypes) ? obj.c32.dataTypes : [],
    },
    c33: {
      ...base.c33,
      ...(obj.c33 || {}),
      authMethods: Array.isArray(obj.c33?.authMethods)
        ? obj.c33.authMethods
        : [],
      userRoles: Array.isArray(obj.c33?.userRoles) ? obj.c33.userRoles : [],
    },
    c34: {
      ...base.c34,
      ...(obj.c34 || {}),
      adminCapabilities: Array.isArray(obj.c34?.adminCapabilities)
        ? obj.c34.adminCapabilities
        : [],
      reportExportFormats: Array.isArray(obj.c34?.reportExportFormats)
        ? obj.c34.reportExportFormats
        : base.c34.reportExportFormats,
    },
    c35: {
      ...base.c35,
      ...(obj.c35 || {}),
      selectedIntegrations: Array.isArray(obj.c35?.selectedIntegrations)
        ? obj.c35.selectedIntegrations
        : [],
      providerByIntegration:
        obj.c35?.providerByIntegration &&
        typeof obj.c35.providerByIntegration === 'object'
          ? obj.c35.providerByIntegration
          : {},
    },
    c36: { ...base.c36, ...(obj.c36 || {}) },
    c37: { ...base.c37, ...(obj.c37 || {}) },
    c38: { ...base.c38, ...(obj.c38 || {}) },
    c39: { ...base.c39, ...(obj.c39 || {}) },
    c40: {
      ...base.c40,
      ...(obj.c40 || {}),
      securityFeatures: Array.isArray(obj.c40?.securityFeatures)
        ? obj.c40.securityFeatures
        : base.c40.securityFeatures,
      regulatoryCompliance: Array.isArray(obj.c40?.regulatoryCompliance)
        ? obj.c40.regulatoryCompliance
        : base.c40.regulatoryCompliance,
    },
    c41: {
      ...base.c41,
      ...(obj.c41 || {}),
      performanceCdnFeatures: Array.isArray(obj.c41?.performanceCdnFeatures)
        ? obj.c41.performanceCdnFeatures
        : base.c41.performanceCdnFeatures,
    },
    c42: {
      ...base.c42,
      ...(obj.c42 || {}),
      seoSetupFeatures: Array.isArray(obj.c42?.seoSetupFeatures)
        ? obj.c42.seoSetupFeatures
        : base.c42.seoSetupFeatures,
      monitoringUpdateFeatures: Array.isArray(obj.c42?.monitoringUpdateFeatures)
        ? obj.c42.monitoringUpdateFeatures
        : base.c42.monitoringUpdateFeatures,
    },
    c43: { ...base.c43, ...(obj.c43 || {}) },
    c44: { ...base.c44, ...(obj.c44 || {}) },
    c45: {
      ...base.c45,
      ...(obj.c45 || {}),
      supportCoverage: Array.isArray(obj.c45?.supportCoverage)
        ? obj.c45.supportCoverage
        : [],
    },
    c46: { ...base.c46, ...(obj.c46 || {}) },
    c47: { ...base.c47, ...(obj.c47 || {}) },
    c48: {
      ...base.c48,
      ...(obj.c48 || {}),
      viewedTabs: Array.isArray(obj.c48?.viewedTabs) && obj.c48.viewedTabs.length > 0
        ? obj.c48.viewedTabs
        : base.c48.viewedTabs,
    },
    c49: {
      ...base.c49,
      ...(obj.c49 || {}),
      marketingOptIn: Boolean(obj.c49?.marketingOptIn),
      consentLogs: {
        ...createInitialConsentLogs(),
        ...(obj.c49?.consentLogs && typeof obj.c49.consentLogs === 'object'
          ? obj.c49.consentLogs
          : {}),
      },
    },
    c50: { ...base.c50, ...(obj.c50 || {}) },
  };

  // Hydrate from legacy ClientRequestDraft fields if a revision was loaded from an older record
  if (fallbackDraft && !raw) {
    if (fallbackDraft.businessName && !merged.c04.organizationName) {
      merged.c04.organizationName = fallbackDraft.businessName;
    }
    if (fallbackDraft.businessName && !merged.c01.projectName) {
      merged.c01.projectName = `${fallbackDraft.businessName} Website`;
    }
    if (fallbackDraft.fullName && !merged.c02.fullName) {
      merged.c02.fullName = fallbackDraft.fullName;
    }
    if (fallbackDraft.email && !merged.c02.businessEmail) {
      merged.c02.businessEmail = fallbackDraft.email;
    }
    if (fallbackDraft.mobileWhatsapp && !merged.c02.primaryPhoneNumber) {
      merged.c02.primaryPhoneNumber = sanitizeIndianPhoneDigits(
        fallbackDraft.mobileWhatsapp
      );
    }
    if (fallbackDraft.alternatePhone && !merged.c02.alternatePhoneNumber) {
      merged.c02.alternatePhoneNumber = sanitizeIndianPhoneDigits(
        fallbackDraft.alternatePhone
      );
    }
    if (fallbackDraft.websiteCategory && !merged.c05.primaryIndustry) {
      merged.c05.primaryIndustry = fallbackDraft.websiteCategory;
    }
    if (fallbackDraft.businessStory && !merged.c07.organizationOverview) {
      merged.c07.organizationOverview = fallbackDraft.businessStory;
    }
    if (fallbackDraft.workingDaysTimings && !merged.c05.operatingHours) {
      merged.c05.operatingHours = fallbackDraft.workingDaysTimings;
    }
    if (fallbackDraft.logoDataUrl && !merged.c15.logoLightDataUrl) {
      merged.c15.hasOfficialLogo = 'yes';
      merged.c15.logoLightDataUrl = fallbackDraft.logoDataUrl;
      merged.c15.logoLightFileName = fallbackDraft.logoFileName || 'logo.png';
    }
    if (fallbackDraft.styleConfig) {
      merged.c21.darkSubMode = fallbackDraft.styleConfig.darkSubMode;
      merged.c21.lightSubMode = fallbackDraft.styleConfig.lightSubMode;
      merged.c22.darkPaletteId = fallbackDraft.styleConfig.darkPaletteId;
      merged.c22.lightPaletteId = fallbackDraft.styleConfig.lightPaletteId;
      merged.c23.mappedFontStyleId = fallbackDraft.styleConfig.fontStyle;
      merged.c24.visualStyle =
        fallbackDraft.styleConfig.visualStyles[0] || merged.c24.visualStyle;
      merged.c24.mappedCornerStyleId = fallbackDraft.styleConfig.cornerStyle;
    }
  }

  merged.inactiveBranches = computeInactiveBranches(merged);
  return merged;
}

const LANGUAGE_NAME_TO_ID: Record<string, WebsiteLanguageId> = {
  english: 'english',
  kannada: 'kannada',
  hindi: 'hindi',
  marathi: 'marathi',
  konkani: 'konkani',
};

/**
 * Keeps top-level ClientRequestDraft fields synchronized with the 10-step
 * DiscoveryIntakeData so cloud sync (/api/requests), Modify Existing Request
 * credential matching, LiveMiniWebsitePreview, Blueprint PDF, and Admin Dossier work seamlessly.
 */
export function syncDiscoveryIntoDraft(
  draft: ClientRequestDraft,
  nextDiscovery: DiscoveryIntakeData
): ClientRequestDraft {
  const stamped: DiscoveryIntakeData = {
    ...nextDiscovery,
    inactiveBranches: computeInactiveBranches(nextDiscovery),
  };

  const brandOrOrg =
    !stamped.inactiveBranches.c04_brandTradingName.inactive &&
    stamped.c04.brandTradingName.trim()
      ? stamped.c04.brandTradingName.trim()
      : stamped.c04.organizationName.trim() ||
        stamped.c01.projectName.trim() ||
        draft.businessName;

  const locationCombined = [
    stamped.c04.registeredAddress.trim(),
    stamped.c04.city.trim(),
    stamped.c04.state.trim(),
    stamped.c04.country.trim(),
  ]
    .filter(Boolean)
    .join(', ');

  const mappedReach =
    stamped.c09.geographicReach === 'international'
      ? 'international'
      : stamped.c09.geographicReach === 'national'
      ? 'all_india'
      : stamped.c09.geographicReach === 'regional'
      ? 'district_state'
      : 'local_town';

  const mappedPreferredContact =
    stamped.c02.preferredChannel === 'phone'
      ? 'call'
      : stamped.c02.preferredChannel === 'email'
      ? 'email'
      : 'whatsapp';

  const allLangNames = [
    stamped.c10.primaryLanguage,
    ...stamped.c10.additionalLanguages,
  ].filter(Boolean);
  const mappedLangIds: WebsiteLanguageId[] = [];
  const otherLangNames: string[] = [];
  allLangNames.forEach((name) => {
    const id = LANGUAGE_NAME_TO_ID[name.trim().toLowerCase()];
    if (id && !mappedLangIds.includes(id)) {
      mappedLangIds.push(id);
    } else if (name.trim()) {
      otherLangNames.push(name.trim());
    }
  });
  if (stamped.c10.otherAdditionalLanguage.trim()) {
    otherLangNames.push(stamped.c10.otherAdditionalLanguage.trim());
  }
  if (otherLangNames.length > 0 && !mappedLangIds.includes('other')) {
    mappedLangIds.push('other');
  }

  // Map Step 06 visual system cleanly into draft.styleConfig so LiveMiniWebsitePreview & PDF stay live
  const mappedThemePref =
    stamped.c21.themeMode === 'dark'
      ? 'dark'
      : stamped.c21.themeMode === 'light'
      ? 'light'
      : stamped.c21.themeMode === 'dual' ||
        stamped.c21.themeMode === 'system_auto' ||
        stamped.c21.themeMode === 'agency_recommendation'
      ? 'both'
      : draft.styleConfig.themePreference;

  const syncedStyleConfig = {
    ...draft.styleConfig,
    themePreference: mappedThemePref,
    darkSubMode: stamped.c21.darkSubMode || draft.styleConfig.darkSubMode,
    lightSubMode: stamped.c21.lightSubMode || draft.styleConfig.lightSubMode,
    darkPaletteId: stamped.c22.darkPaletteId || draft.styleConfig.darkPaletteId,
    lightPaletteId:
      stamped.c22.lightPaletteId || draft.styleConfig.lightPaletteId,
    paletteId:
      mappedThemePref === 'light'
        ? stamped.c22.lightPaletteId || draft.styleConfig.paletteId
        : stamped.c22.darkPaletteId || draft.styleConfig.paletteId,
    useCustomColors: stamped.c22.useCustomColors,
    useCustomDarkColors: stamped.c22.useCustomColors,
    useCustomLightColors: stamped.c22.useCustomColors,
    customColors: {
      primary: stamped.c22.customPrimary || draft.styleConfig.customColors.primary,
      accent: stamped.c22.customAccent || draft.styleConfig.customColors.accent,
      backgroundTint:
        stamped.c22.customDarkColors.backgroundTint ||
        draft.styleConfig.customColors.backgroundTint,
    },
    customDarkColors: {
      primary: stamped.c22.customPrimary || stamped.c22.customDarkColors.primary,
      accent: stamped.c22.customAccent || stamped.c22.customDarkColors.accent,
      backgroundTint: stamped.c22.customDarkColors.backgroundTint,
    },
    customLightColors: {
      primary:
        stamped.c22.customPrimary || stamped.c22.customLightColors.primary,
      accent: stamped.c22.customAccent || stamped.c22.customLightColors.accent,
      backgroundTint: stamped.c22.customLightColors.backgroundTint,
    },
    fontStyle: stamped.c23.mappedFontStyleId || draft.styleConfig.fontStyle,
    visualStyles: stamped.c24.visualStyle
      ? [stamped.c24.visualStyle]
      : draft.styleConfig.visualStyles,
    cornerStyle:
      stamped.c24.mappedCornerStyleId || draft.styleConfig.cornerStyle,
  };

  const activeLogoData =
    !stamped.inactiveBranches.c15_logoUploads.inactive
      ? stamped.c15.logoLightDataUrl ||
        stamped.c15.logoDarkDataUrl ||
        draft.logoDataUrl
      : null;

  const activeLogoName =
    !stamped.inactiveBranches.c15_logoUploads.inactive
      ? stamped.c15.logoLightFileName ||
        stamped.c15.logoDarkFileName ||
        draft.logoFileName
      : '';

  // Sync Step 07 Sitemap, Landing Sequence & Motion into draft.layoutConfig for LiveRoughWireframePreview & PDF
  const mappedLegacyPages = Array.from(
    new Set(
      stamped.c26.selectedPages
        .map(
          (pageId) =>
            SITEMAP_CORE_PAGES.find((p) => p.id === pageId)?.legacyPageId
        )
        .filter((id): id is WebsitePageId => Boolean(id))
    )
  );

  const mappedSections: HomeSectionBlockItem[] = [];
  const seenBlockIds = new Set<string>();
  stamped.c27.sections.forEach((sec) => {
    const meta = LANDING_SECTION_OPTIONS.find((opt) => opt.id === sec.id);
    if (meta?.mappedBlockId && !seenBlockIds.has(meta.mappedBlockId)) {
      seenBlockIds.add(meta.mappedBlockId);
      mappedSections.push({ id: meta.mappedBlockId, enabled: sec.enabled });
    }
  });
  mappedSections.push({
    id: 'floating_whatsapp_call',
    enabled: stamped.c28.placements.includes('floating_button'),
  });

  const syncedLayoutConfig = {
    ...draft.layoutConfig,
    selectedPages:
      mappedLegacyPages.length > 0
        ? mappedLegacyPages
        : draft.layoutConfig.selectedPages,
    sections:
      mappedSections.length > 0
        ? mappedSections
        : draft.layoutConfig.sections,
    animations:
      stamped.c30.animationIntensity === 'no_animations'
        ? (['ultra_fast_no_heavy'] as ClientRequestDraft['layoutConfig']['animations'])
        : stamped.c30.selectedAnimations.length > 0
        ? stamped.c30.selectedAnimations
        : draft.layoutConfig.animations,
  };

  const resolvedHasDomain: 'yes' | 'no' =
    stamped.c37.ownsDomain === 'yes'
      ? 'yes'
      : stamped.c37.ownsDomain === 'no' ||
        stamped.c37.ownsDomain === 'need_assistance'
      ? 'no'
      : draft.hasDomain;

  const resolvedDomainName =
    stamped.c37.ownsDomain === 'yes'
      ? stamped.c37.existingDomainUrl.trim() || draft.domainName
      : stamped.c37.preferredNewDomain.trim() || draft.domainName;

  const budgetBandMeta = DISCOVERY_BUDGET_BAND_OPTIONS.find(
    (b) => b.id === stamped.c43.estimatedBudgetBand
  );
  const urgencyMeta = DELIVERY_URGENCY_OPTIONS.find(
    (u) => u.id === stamped.c44.deliveryUrgency
  );

  const resolvedTargetLaunchDate =
    stamped.c44.preferredGoLiveDate.trim() ||
    (!stamped.inactiveBranches.c01_fixedDeadline.inactive &&
    stamped.c01.fixedDeadlineDate
      ? stamped.c01.fixedDeadlineDate
      : draft.targetLaunchDate);

  const resolvedExecutiveSummary =
    stamped.c47.executiveSummaryOverride.trim() || draft.executiveScopeSummary;

  const structuredDiscovery = buildStructuredDiscoveryCloudPayload(stamped);

  return {
    ...draft,
    fullName: stamped.c02.fullName.trim() || draft.fullName,
    email: stamped.c02.businessEmail.trim() || draft.email,
    mobileWhatsapp:
      stamped.c02.primaryPhoneCode === '+91'
        ? sanitizeIndianPhoneDigits(stamped.c02.primaryPhoneNumber) ||
          draft.mobileWhatsapp
        : `${stamped.c02.primaryPhoneCode} ${stamped.c02.primaryPhoneNumber.trim()}`.trim() ||
          draft.mobileWhatsapp,
    alternatePhone:
      stamped.c02.alternatePhoneNumber.trim()
        ? stamped.c02.alternatePhoneCode === '+91'
          ? sanitizeIndianPhoneDigits(stamped.c02.alternatePhoneNumber)
          : `${stamped.c02.alternatePhoneCode} ${stamped.c02.alternatePhoneNumber.trim()}`
        : draft.alternatePhone,
    preferredContact: mappedPreferredContact,
    businessName: brandOrOrg,
    businessTagline: stamped.c15.tagline.trim() || draft.businessTagline,
    cityVillageAddress: locationCombined || draft.cityVillageAddress,
    workingDaysTimings:
      stamped.c05.operatingHours.trim() || draft.workingDaysTimings,
    hasDomain: resolvedHasDomain,
    domainName: resolvedDomainName,
    hasLogo:
      stamped.c15.hasOfficialLogo === 'yes'
        ? 'yes'
        : stamped.c15.hasOfficialLogo === 'no'
        ? 'no'
        : draft.hasLogo,
    logoDataUrl: activeLogoData,
    logoFileName: activeLogoName,
    socialLinks: {
      whatsappBusiness:
        stamped.c18.whatsappBusiness.trim() ||
        draft.socialLinks.whatsappBusiness,
      instagram: stamped.c18.instagram.trim() || draft.socialLinks.instagram,
      facebook: stamped.c18.facebook.trim() || draft.socialLinks.facebook,
      youtube: stamped.c18.youtube.trim() || draft.socialLinks.youtube,
      linkedin: stamped.c18.linkedin.trim() || draft.socialLinks.linkedin,
      twitterX: stamped.c18.xTwitter.trim() || draft.socialLinks.twitterX,
      googleBusinessProfile:
        stamped.c18.googleBusinessProfile.trim() ||
        draft.socialLinks.googleBusinessProfile,
      existingWebsiteOrCatalog:
        stamped.c01.existingUrl.trim() ||
        draft.socialLinks.existingWebsiteOrCatalog,
    },
    googleMapsLink:
      stamped.c18.googleBusinessProfile.trim() || draft.googleMapsLink,
    driveAssetLinks:
      stamped.c18.sharedDriveLinks.length > 0
        ? stamped.c18.sharedDriveLinks
            .filter((d) => d.url.trim())
            .map((d) => ({
              id: d.id,
              category: d.category,
              url: d.url.trim(),
              note: d.note.trim(),
            }))
        : draft.driveAssetLinks,
    referenceEntries:
      stamped.c20.references.length > 0
        ? stamped.c20.references
            .filter((r) => r.url.trim())
            .map((r) => ({
              id: r.id,
              url: r.url.trim(),
              adoptNotes: r.whatYouLike.trim(),
            }))
        : draft.referenceEntries,
    websiteCategory: stamped.c05.primaryIndustry || draft.websiteCategory,
    businessStory:
      stamped.c07.organizationOverview.trim() ||
      stamped.c01.briefDescription.trim() ||
      draft.businessStory,
    targetCustomers: mappedReach,
    websiteLanguages:
      mappedLangIds.length > 0 ? mappedLangIds : draft.websiteLanguages,
    websiteLanguageOther:
      otherLangNames.join(', ') || draft.websiteLanguageOther,
    budgetRange: budgetBandMeta?.legacyBudgetRange || draft.budgetRange,
    expectedTimeline: urgencyMeta?.legacyTimeline || draft.expectedTimeline,
    targetLaunchDate: resolvedTargetLaunchDate,
    executiveScopeSummary: resolvedExecutiveSummary,
    designVisionNotes:
      stamped.c46.additionalComments.trim() || draft.designVisionNotes,
    styleConfig: syncedStyleConfig,
    layoutConfig: syncedLayoutConfig,
    discovery: stamped,
    structuredDiscovery,
  };
}
