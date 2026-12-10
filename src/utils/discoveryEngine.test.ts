import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DISCOVERY_COMPONENTS,
  DISCOVERY_STEPS,
  computeInactiveBranches,
  createEmptyDiscoveryData,
  getComponentsForStep,
  syncDiscoveryIntoDraft,
} from '../data/discoveryCatalog';
import {
  buildStructuredDiscoveryCloudPayload,
  LEGAL_CONSENT_DEFINITIONS,
} from '../data/discoveryPass4Options';
import { GLOSSARY_TERM_KEYS, PLAIN_LANGUAGE_GLOSSARY } from '../data/glossary';
import { createEmptyClientDraft } from '../data/portalOptions';
import type { SubmittedClientRequest } from '../types/portal';
import { generateDeveloperBuildPrompt } from './adminTools';
import { generateClientBrief } from './clientBrief';
import { generateClientSpecificationPdfDoc } from './clientPdfGenerator';
import {
  ACTIVE_DISCOVERY_PASS,
  computeDiscoveryStepCompletion,
  validateDiscoveryComponent,
  validatePhoneWithCountryCode,
} from './discoveryValidation';
import {
  buildProjectFromIntakeRequest,
  buildStructuredLineItemsFromRequest,
} from './requestToBilling';
import {
  ENTERPRISE_DRAFT_STORAGE_KEY,
  EXPRESS_DRAFT_STORAGE_KEY,
  clearTrackDraft,
  hasSavedTrackDraft,
  loadTrackDraft,
  resolveIntakeMode,
  saveTrackDraft,
} from './portalStorage';

test('defines exactly 10 steps and 50 numbered components with step-scoped sub-counters', () => {
  assert.equal(DISCOVERY_STEPS.length, 10);
  assert.equal(DISCOVERY_COMPONENTS.length, 50);

  // Step counts across all 10 steps sum strictly to 50
  assert.equal(getComponentsForStep(1).length, 3);
  assert.equal(getComponentsForStep(2).length, 3);
  assert.equal(getComponentsForStep(3).length, 4);
  assert.equal(getComponentsForStep(4).length, 4);
  assert.equal(getComponentsForStep(5).length, 5);
  assert.equal(getComponentsForStep(6).length, 6);
  assert.equal(getComponentsForStep(7).length, 5);
  assert.equal(getComponentsForStep(8).length, 6);
  assert.equal(getComponentsForStep(9).length, 6);
  assert.equal(getComponentsForStep(10).length, 8);

  // Every component id matches 1..50 in order and has valid step sub-counters
  DISCOVERY_COMPONENTS.forEach((comp, idx) => {
    assert.equal(comp.id, idx + 1);
    assert.ok(comp.indexInStep >= 1 && comp.indexInStep <= comp.totalInStep);
  });

  // Components 01–10 are all implemented in Pass 1 and marked Mandatory
  for (let id = 1; id <= 10; id += 1) {
    const comp = DISCOVERY_COMPONENTS[id - 1];
    assert.equal(comp.implementedInPass, 1);
    assert.equal(comp.mandatory, true);
  }

  // Components 11–25 are all implemented in Pass 2 with exact mandatory/optional gating
  const pass2OptionalIds = new Set([13, 14, 17, 18]);
  for (let id = 11; id <= 25; id += 1) {
    const comp = DISCOVERY_COMPONENTS[id - 1];
    assert.equal(comp.implementedInPass, 2);
    assert.equal(comp.mandatory, !pass2OptionalIds.has(id));
  }

  // Components 26–42 are all implemented in Pass 3 with exact mandatory/optional gating
  const pass3OptionalIds = new Set([27, 32, 35, 40, 41, 42]);
  for (let id = 26; id <= 42; id += 1) {
    const comp = DISCOVERY_COMPONENTS[id - 1];
    assert.equal(comp.implementedInPass, 3);
    assert.equal(comp.mandatory, !pass3OptionalIds.has(id));
  }

  // Components 43–50 are all implemented in Pass 4 with exact mandatory/optional gating
  assert.equal(ACTIVE_DISCOVERY_PASS, 4);
  const pass4OptionalIds = new Set([46]);
  for (let id = 43; id <= 50; id += 1) {
    const comp = DISCOVERY_COMPONENTS[id - 1];
    assert.equal(comp.implementedInPass, 4);
    assert.equal(comp.mandatory, !pass4OptionalIds.has(id));
  }
});

test('includes all 20 plain-language PDF glossary terms', () => {
  assert.equal(GLOSSARY_TERM_KEYS.length, 20);
  const requiredTerms = [
    'CMS',
    'DNS',
    'Hosting',
    'Domain',
    'API',
    'Webhook',
    'Authentication',
    'Authorization',
    'Role-based access',
    'Database',
    'Cloud storage',
    'Staging environment',
    'CI/CD',
    'MFA',
    'SEO',
    'Analytics',
    'SLA',
    'MVP',
    'SOW',
    'EULA',
  ] as const;

  requiredTerms.forEach((term) => {
    assert.ok(PLAIN_LANGUAGE_GLOSSARY[term].definition.length > 20);
  });
});

test('preserves conditional entered text while flagging toggled-off branches inactive: true', () => {
  const data = createEmptyDiscoveryData();
  data.c01.existingWebsiteStatus = 'live';
  data.c01.existingUrl = 'https://atmabalagokarna.in';
  data.c01.currentPlatform = 'WordPress';
  data.c01.hasFixedDeadline = true;
  data.c01.fixedDeadlineNote = 'Diwali travel launch';

  let branches = computeInactiveBranches(data);
  assert.equal(branches.c01_existingWebsite.inactive, false);
  assert.equal(branches.c01_fixedDeadline.inactive, false);

  // Toggle off — text MUST remain intact and branch becomes inactive: true
  data.c01.existingWebsiteStatus = 'from_scratch';
  data.c01.hasFixedDeadline = false;

  branches = computeInactiveBranches(data);
  assert.equal(branches.c01_existingWebsite.inactive, true);
  assert.equal(branches.c01_fixedDeadline.inactive, true);
  assert.equal(data.c01.existingUrl, 'https://atmabalagokarna.in');
  assert.equal(data.c01.currentPlatform, 'WordPress');
  assert.equal(data.c01.fixedDeadlineNote, 'Diwali travel launch');

  // Individual/startup hides corporate extras without deleting values
  data.c04.registeredAddress = 'Main Road, Gokarna';
  data.c04.organizationType = 'individual_startup';
  assert.equal(
    computeInactiveBranches(data).c04_corporateEntityExtras.inactive,
    true
  );
  assert.equal(data.c04.registeredAddress, 'Main Road, Gokarna');
});

test('validates +91 10-digit default and international phone numbers properly', () => {
  assert.equal(validatePhoneWithCountryCode('+91', '9876543210', true), null);
  assert.match(
    validatePhoneWithCountryCode('+91', '98765', true) || '',
    /10 digits/
  );
  assert.equal(validatePhoneWithCountryCode('+1', '4155552671', true), null);
  assert.match(
    validatePhoneWithCountryCode('+44', '12345', true) || '',
    /7 and 15/
  );
  assert.equal(validatePhoneWithCountryCode('+91', '', false), null);
});

test('validates Components 01–10 inline, computes step completion, and syncs legacy ClientRequestDraft', () => {
  const data = createEmptyDiscoveryData();

  assert.equal(validateDiscoveryComponent(1, data).valid, false);
  assert.equal(validateDiscoveryComponent(2, data).valid, false);
  assert.equal(validateDiscoveryComponent(6, data).valid, false);

  // Component 01
  data.c01.projectName = 'Atmabala Gokarna Portal';
  data.c01.projectType = 'new_website';
  data.c01.projectStage = 'requirements';
  data.c01.briefDescription =
    'A fast corporate-local website showcasing Gokarna cabs, room stays, insurance, and digital point services.';
  data.c01.existingWebsiteStatus = 'from_scratch';
  data.c01.problemToSolve =
    'Visitors need transparent service packages and instant WhatsApp enquiries.';
  data.c01.priority = 'high';
  assert.equal(validateDiscoveryComponent(1, data).valid, true);

  // Component 02
  data.c02.fullName = 'Yogesh Naik';
  data.c02.designation = 'Founder';
  data.c02.businessEmail = 'yogesh@atmabala.in';
  data.c02.primaryPhoneCode = '+91';
  data.c02.primaryPhoneNumber = '9876543210';
  data.c02.preferredChannel = 'whatsapp';
  assert.equal(validateDiscoveryComponent(2, data).valid, true);

  // Component 03 (conditional signatory when No)
  data.c03.isFinalDecisionMaker = 'no';
  data.c03.deliverablesApprover = 'Yogesh Naik';
  assert.equal(validateDiscoveryComponent(3, data).valid, false);
  data.c03.signatoryName = 'Ramesh Naik';
  data.c03.signatoryDesignation = 'Managing Partner';
  data.c03.signatoryContact = 'partner@atmabala.in';
  assert.equal(validateDiscoveryComponent(3, data).valid, true);

  const completionAfterStep1 = computeDiscoveryStepCompletion(data);
  assert.equal(completionAfterStep1[1], true);
  assert.equal(completionAfterStep1[2], false);

  // Step 02 (Components 04, 05, 06)
  data.c04.organizationName = 'Atmabala Gokarna';
  data.c04.organizationType = 'sole_proprietorship';
  data.c04.country = 'India';
  data.c04.state = 'Karnataka';
  data.c04.city = 'Gokarna';
  assert.equal(validateDiscoveryComponent(4, data).valid, true);

  data.c05.primaryIndustry = 'travel_hotel';
  data.c05.businessModel = 'b2c';
  data.c05.coreOfferingsAndRevenue =
    'Local cab packages, room stays, motor/health insurance renewals, and e-governance services.';
  assert.equal(validateDiscoveryComponent(5, data).valid, true);

  data.c06.requiresFormalInvoice = 'yes';
  assert.equal(validateDiscoveryComponent(6, data).valid, false);
  data.c06.billingEntityName = 'Atmabala Gokarna Enterprises';
  data.c06.billingEmail = 'accounts@atmabala.in';
  data.c06.billingAddress = 'Car Street, Gokarna, Karnataka 581326';
  assert.equal(validateDiscoveryComponent(6, data).valid, true);

  // Step 03 (Components 07, 08, 09, 10)
  data.c07.organizationOverview =
    'Atmabala Gokarna is a trusted local multi-service hub serving visitors and residents in Gokarna.';
  data.c07.primaryOfferingsBenefits =
    'Reliable cab transfers, verified stays near Gokarna Beach, insurance desk, and Welcome Digital Point.';
  data.c07.keyDifferentiators =
    'Single trusted local team with transparent pricing and direct WhatsApp coordination.';
  assert.equal(validateDiscoveryComponent(7, data).valid, true);

  data.c08.primaryGoal = 'generate_enquiries';
  data.c08.expectedOutcomes =
    'Increase structured WhatsApp & form bookings for cabs and stays.';
  assert.equal(validateDiscoveryComponent(8, data).valid, true);

  data.c09.primaryAudience = 'Travellers, pilgrims, and families visiting Gokarna';
  data.c09.customerType = 'individuals';
  data.c09.geographicReach = 'regional';
  assert.equal(validateDiscoveryComponent(9, data).valid, true);

  data.c10.primaryLanguage = 'English';
  assert.equal(validateDiscoveryComponent(10, data).valid, true);

  // Adding an additional language activates conditional multilingual validation
  data.c10.additionalLanguages = ['Kannada'];
  assert.equal(validateDiscoveryComponent(10, data).valid, false);
  data.c10.multilingualCmsNeeded = 'recommend';
  data.c10.translationOwner = 'shared';
  data.c10.languageSwitcherMode = 'manual';
  assert.equal(validateDiscoveryComponent(10, data).valid, true);

  const completion = computeDiscoveryStepCompletion(data);
  assert.equal(completion[1], true);
  assert.equal(completion[2], true);
  assert.equal(completion[3], true);

  // Sync into legacy ClientRequestDraft preserves cloud-sync compatibility
  const synced = syncDiscoveryIntoDraft(createEmptyClientDraft(), data);
  assert.equal(synced.fullName, 'Yogesh Naik');
  assert.equal(synced.email, 'yogesh@atmabala.in');
  assert.equal(synced.mobileWhatsapp, '9876543210');
  assert.equal(synced.businessName, 'Atmabala Gokarna');
  assert.equal(synced.websiteCategory, 'travel_hotel');
  assert.ok(synced.websiteLanguages.includes('english'));
  assert.ok(synced.websiteLanguages.includes('kannada'));
});

test('validates Pass 2 Components 11–25, preserves conditional branches, and syncs visual/brand fields into ClientRequestDraft', () => {
  const data = createEmptyDiscoveryData();

  // Step 04 (Components 11–14)
  assert.equal(validateDiscoveryComponent(11, data).valid, false);
  data.c11.solutionCategory = 'ecommerce_store';
  data.c11.siteScope = 'single_site';
  assert.equal(validateDiscoveryComponent(11, data).valid, true);

  // Conditional "Other" solution preserves value when toggled off
  data.c11.solutionCategory = 'other';
  data.c11.solutionCategoryOther = 'Custom Travel Aggregator';
  assert.equal(validateDiscoveryComponent(11, data).valid, true);
  data.c11.solutionCategory = 'ecommerce_store';
  assert.equal(computeInactiveBranches(data).c11_solutionOther.inactive, true);
  assert.equal(data.c11.solutionCategoryOther, 'Custom Travel Aggregator');

  // Component 12 requires at least 1 selected module
  assert.equal(validateDiscoveryComponent(12, data).valid, false);
  data.c12.selectedModules = ['ecom_catalog', 'ecom_cart_checkout'];
  assert.equal(validateDiscoveryComponent(12, data).valid, true);

  // Optional Components 13 & 14 always pass validation
  assert.equal(validateDiscoveryComponent(13, data).valid, true);
  assert.equal(validateDiscoveryComponent(14, data).valid, true);

  // Step 05 (Components 15–19)
  assert.equal(validateDiscoveryComponent(15, data).valid, false);
  data.c15.hasOfficialLogo = 'yes';
  data.c15.logoLightDataUrl = 'data:image/png;base64,AAA';
  data.c15.logoLightFileName = 'brand-light.png';
  assert.equal(validateDiscoveryComponent(15, data).valid, true);
  assert.equal(computeInactiveBranches(data).c15_logoUploads.inactive, false);
  assert.equal(computeInactiveBranches(data).c15_logoDesignAssistance.inactive, true);

  // Toggling logo to 'no' flags upload branch inactive while preserving uploaded data URL
  data.c15.hasOfficialLogo = 'no';
  assert.equal(computeInactiveBranches(data).c15_logoUploads.inactive, true);
  assert.equal(computeInactiveBranches(data).c15_logoDesignAssistance.inactive, false);
  assert.equal(data.c15.logoLightDataUrl, 'data:image/png;base64,AAA');

  // Restore logo = yes so draft sync picks up logoDataUrl
  data.c15.hasOfficialLogo = 'yes';

  assert.equal(validateDiscoveryComponent(16, data).valid, false);
  data.c16.copyStatus = 'partially_ready';
  data.c16.contentOwnerApprover = 'Yogesh Naik';
  assert.equal(validateDiscoveryComponent(16, data).valid, true);

  // Optional 17 & 18
  assert.equal(validateDiscoveryComponent(17, data).valid, true);
  assert.equal(validateDiscoveryComponent(18, data).valid, true);
  data.c18.instagram = 'https://instagram.com/atmabalagokarna';
  data.c18.sharedDriveLinks = [
    {
      id: 'drv-1',
      url: 'https://drive.google.com/drive/folders/sample-folder',
      category: 'brand_logo',
      note: 'Final SVG logos',
    },
  ];

  // Component 19 requires assistance selection AND mandatory rights checkbox
  assert.equal(validateDiscoveryComponent(19, data).valid, false);
  data.c19.needsAssetCreationAssistance = 'no';
  assert.equal(validateDiscoveryComponent(19, data).valid, false);
  data.c19.rightsConfirmed = true;
  assert.equal(validateDiscoveryComponent(19, data).valid, true);

  // Step 06 (Components 20–25)
  assert.equal(validateDiscoveryComponent(20, data).valid, false);
  data.c20.preferredDirection = 'agency_recommendation';
  data.c20.references = [
    {
      id: 'ref-1',
      url: 'https://stripe.com',
      whatYouLike: 'Crisp spacing and clear hierarchy',
    },
  ];
  assert.equal(validateDiscoveryComponent(20, data).valid, true);

  // Component 21 theme calibration requires themeMode selection
  assert.equal(validateDiscoveryComponent(21, data).valid, false);
  data.c21.themeMode = 'dark';
  data.c21.darkSubMode = 'oled_dark';
  assert.equal(validateDiscoveryComponent(21, data).valid, true);
  assert.equal(computeInactiveBranches(data).c21_darkCalibration.inactive, false);
  assert.equal(computeInactiveBranches(data).c21_lightCalibration.inactive, true);

  // Component 22 custom hex validation
  data.c22.useCustomColors = true;
  data.c22.customPrimary = 'not-a-hex';
  data.c22.customAccent = '#F59E0B';
  assert.equal(validateDiscoveryComponent(22, data).valid, false);
  data.c22.customPrimary = '#09090B';
  assert.equal(validateDiscoveryComponent(22, data).valid, true);
  data.c22.useCustomColors = false;
  data.c22.darkPaletteId = 'royal_gold_black';
  assert.equal(validateDiscoveryComponent(22, data).valid, true);

  // Component 23–25 selections
  data.c23.typographyPreset = 'geometric_tech';
  data.c23.mappedFontStyleId = 'geometric_tech';
  assert.equal(validateDiscoveryComponent(23, data).valid, true);

  data.c24.visualStyle = 'minimalist_monochrome';
  data.c24.cornerGeometry = 'rounded';
  data.c24.mappedCornerStyleId = 'soft_14';
  data.c24.layoutDensity = 'balanced';
  assert.equal(validateDiscoveryComponent(24, data).valid, true);

  data.c25.priorityDevice = 'mobile_first';
  data.c25.accessibilityFeatures = ['wcag_contrast', 'readable_typography'];
  assert.equal(validateDiscoveryComponent(25, data).valid, true);

  const completion = computeDiscoveryStepCompletion(data);
  assert.equal(completion[4], true);
  assert.equal(completion[5], true);
  assert.equal(completion[6], true);

  // Sync into ClientRequestDraft updates styleConfig, logo, socialLinks, driveAssetLinks & referenceEntries
  const synced = syncDiscoveryIntoDraft(createEmptyClientDraft(), data);
  assert.equal(synced.hasLogo, 'yes');
  assert.equal(synced.logoDataUrl, 'data:image/png;base64,AAA');
  assert.equal(synced.styleConfig.themePreference, 'dark');
  assert.equal(synced.styleConfig.darkSubMode, 'oled_dark');
  assert.equal(synced.styleConfig.darkPaletteId, 'royal_gold_black');
  assert.deepEqual(synced.styleConfig.visualStyles, ['minimalist_monochrome']);
  assert.equal(synced.styleConfig.cornerStyle, 'soft_14');
  assert.equal(synced.socialLinks.instagram, 'https://instagram.com/atmabalagokarna');
  assert.equal(synced.driveAssetLinks.length, 1);
  assert.equal(synced.referenceEntries.length, 1);
});

test('validates Pass 3 Components 26–42, preserves conditional branches, and syncs layout/domain fields into ClientRequestDraft', () => {
  const data = createEmptyDiscoveryData();

  // Step 07 (Components 26–30)
  data.c26.selectedPages = ['home', 'about', 'services', 'contact', 'cart', 'checkout'];
  data.c26.customPages = ['Gokarna Cab Packages'];
  assert.equal(validateDiscoveryComponent(26, data).valid, true);
  assert.equal(validateDiscoveryComponent(27, data).valid, true); // Optional

  assert.equal(validateDiscoveryComponent(28, data).valid, false);
  data.c28.primaryCta = 'whatsapp_enquiry';
  data.c28.placements = ['header', 'hero', 'floating_button'];
  assert.equal(validateDiscoveryComponent(28, data).valid, true);

  assert.equal(validateDiscoveryComponent(29, data).valid, false);
  data.c29.wireframeStatus = 'agency_to_create';
  data.c29.primaryCustomerJourney =
    'Visitor lands on Home, selects Travels or Rooms, and taps WhatsApp enquiry.';
  assert.equal(validateDiscoveryComponent(29, data).valid, true);

  assert.equal(validateDiscoveryComponent(30, data).valid, false);
  data.c30.animationIntensity = 'subtle';
  data.c30.selectedAnimations = ['fade_slide_in', 'spotlight_hover_glow'];
  assert.equal(validateDiscoveryComponent(30, data).valid, true);

  // Step 08 (Components 31–36)
  assert.equal(validateDiscoveryComponent(31, data).valid, false);
  data.c31.cmsRequired = 'yes';
  data.c31.contentManager = 'shared';
  assert.equal(validateDiscoveryComponent(31, data).valid, true);
  assert.equal(validateDiscoveryComponent(32, data).valid, true); // Optional

  // Component 33 conditional auth validation & preservation
  assert.equal(validateDiscoveryComponent(33, data).valid, false);
  data.c33.loginRequired = 'yes';
  assert.equal(validateDiscoveryComponent(33, data).valid, false);
  data.c33.authMethods = ['email_password', 'phone_otp'];
  data.c33.userRoles = ['admin', 'customer'];
  data.c33.rolePermissionsNotes = 'Admin approves bookings.';
  assert.equal(validateDiscoveryComponent(33, data).valid, true);
  data.c33.loginRequired = 'no';
  assert.equal(computeInactiveBranches(data).c33_authDetails.inactive, true);
  assert.equal(data.c33.rolePermissionsNotes, 'Admin approves bookings.');
  assert.equal(validateDiscoveryComponent(33, data).valid, true);

  assert.equal(validateDiscoveryComponent(34, data).valid, false);
  data.c34.adminCapabilities = ['enquiry_management', 'orders_bookings'];
  assert.equal(validateDiscoveryComponent(34, data).valid, true);

  assert.equal(validateDiscoveryComponent(35, data).valid, true); // Optional
  data.c35.selectedIntegrations = ['payment_gateway', 'whatsapp_api'];
  assert.equal(computeInactiveBranches(data).c35_paymentGatewayDetails.inactive, false);

  assert.equal(validateDiscoveryComponent(36, data).valid, false);
  data.c36.externalApiRequired = 'yes';
  assert.equal(validateDiscoveryComponent(36, data).valid, false);
  data.c36.externalApiProviderDocs = 'https://docs.razorpay.com';
  assert.equal(validateDiscoveryComponent(36, data).valid, true);

  // Step 09 (Components 37–42)
  assert.equal(validateDiscoveryComponent(37, data).valid, false);
  data.c37.ownsDomain = 'yes';
  assert.equal(validateDiscoveryComponent(37, data).valid, false);
  data.c37.existingDomainUrl = 'atmabalagokarna.in';
  assert.equal(validateDiscoveryComponent(37, data).valid, true);

  assert.equal(validateDiscoveryComponent(38, data).valid, false);
  data.c38.hostingArrangement = 'managed_hosting';
  assert.equal(validateDiscoveryComponent(38, data).valid, true);

  assert.equal(validateDiscoveryComponent(39, data).valid, false);
  data.c39.accountOwnership = 'client';
  assert.equal(validateDiscoveryComponent(39, data).valid, true);

  // Optional 40–42
  assert.equal(validateDiscoveryComponent(40, data).valid, true);
  assert.equal(validateDiscoveryComponent(41, data).valid, true);
  assert.equal(validateDiscoveryComponent(42, data).valid, true);

  const completion = computeDiscoveryStepCompletion(data);
  assert.equal(completion[7], true);
  assert.equal(completion[8], true);
  assert.equal(completion[9], true);

  const synced = syncDiscoveryIntoDraft(createEmptyClientDraft(), data);
  assert.equal(synced.hasDomain, 'yes');
  assert.equal(synced.domainName, 'atmabalagokarna.in');
  assert.ok(synced.layoutConfig.selectedPages.includes('home'));
  assert.ok(synced.layoutConfig.selectedPages.includes('services_products'));
  assert.ok(synced.layoutConfig.animations.includes('spotlight_hover_glow'));
  assert.ok(
    synced.layoutConfig.sections.some(
      (s) => s.id === 'floating_whatsapp_call' && s.enabled
    )
  );
});

test('validates Pass 4 Components 43–50, builds canonical structured cloud payload, generates 1200 DPI PDF, and syncs Admin billing/prompt', () => {
  const data = createEmptyDiscoveryData();

  // Populate core earlier essentials so C50 and downstream tools have full context
  data.c01.projectName = 'Atmabala Gokarna Platform';
  data.c01.projectType = 'new_website';
  data.c02.fullName = 'Rajesh Hegde';
  data.c02.primaryPhoneNumber = '9845012345';
  data.c02.businessEmail = 'rajesh@atmabalagokarna.in';
  data.c04.organizationName = 'Atmabala Gokarna';
  data.c05.primaryIndustry = 'travel_tours_mobility';
  data.c11.solutionCategory = 'booking_appointment';
  data.c12.selectedModules = ['cab_route_packages', 'room_booking_inquiry', 'whatsapp_booking'];
  data.c15.hasOfficialLogo = 'no';
  data.c26.selectedPages = ['home', 'about', 'services', 'contact'];
  data.c26.customPages = ['Gokarna Sightseeing'];
  data.c31.cmsRequired = 'yes';
  data.c31.contentManager = 'shared';
  data.c33.loginRequired = 'no';
  data.c34.adminCapabilities = ['enquiry_management', 'orders_bookings'];
  data.c35.selectedIntegrations = ['whatsapp_api', 'maps'];
  data.c36.externalApiRequired = 'no';
  data.c37.ownsDomain = 'no';
  data.c38.hostingArrangement = 'managed_hosting';
  data.c39.accountOwnership = 'client';
  data.skippedComponents[13] = { skipped: true, skippedAt: '2026-12-09T10:00:00.000Z' };
  data.skippedComponents[46] = { skipped: true, skippedAt: '2026-12-09T10:05:00.000Z' };

  // Component 43: INR budget band required
  assert.equal(validateDiscoveryComponent(43, data).valid, false);
  data.c43.estimatedBudgetBand = '50k_1l';
  data.c43.budgetFlexibility = 'slightly_flexible';
  data.c43.includesDomainHostingMaintenance = true;
  assert.equal(validateDiscoveryComponent(43, data).valid, true);

  // Component 44: Delivery urgency required
  assert.equal(validateDiscoveryComponent(44, data).valid, false);
  data.c44.deliveryUrgency = 'priority';
  data.c44.preferredGoLiveDate = '2027-01-15';
  data.c44.deliveryApproach = 'mvp_first';
  assert.equal(validateDiscoveryComponent(44, data).valid, true);

  // Component 45: Maintenance preference required
  assert.equal(validateDiscoveryComponent(45, data).valid, false);
  data.c45.maintenancePreference = 'monthly';
  data.c45.supportCoverage = ['security_backups', 'content_updates', 'hosting_management'];
  data.c45.needsStaffTraining = true;
  assert.equal(validateDiscoveryComponent(45, data).valid, true);

  // Component 46: Optional (always valid even empty)
  assert.equal(validateDiscoveryComponent(46, data).valid, true);

  // Components 47 & 48
  assert.equal(validateDiscoveryComponent(47, data).valid, true);
  assert.equal(validateDiscoveryComponent(48, data).valid, true);

  // Component 49: 4 mandatory legal consents required; marketingOptIn defaults to false and is optional
  assert.equal(LEGAL_CONSENT_DEFINITIONS.length, 5);
  assert.equal(data.c49.marketingOptIn, false);
  assert.equal(validateDiscoveryComponent(49, data).valid, false);
  data.c49.accuracyConfirmed = true;
  data.c49.authorityConfirmed = true;
  data.c49.termsEulaAccepted = true;
  assert.equal(validateDiscoveryComponent(49, data).valid, false); // still missing 4th mandatory checkbox
  data.c49.dataProcessingConsent = true;
  const consentIso = '2026-12-09T10:10:00.000Z';
  for (const key of Object.keys(data.c49.consentLogs) as Array<keyof typeof data.c49.consentLogs>) {
    if (data.c49.consentLogs[key].mandatory) {
      data.c49.consentLogs[key] = {
        ...data.c49.consentLogs[key],
        accepted: true,
        acceptedAt: consentIso,
      };
    }
  }
  assert.equal(validateDiscoveryComponent(49, data).valid, true);
  assert.equal(data.c49.marketingOptIn, false);

  // Component 50: Valid when C49 & contacts are complete
  assert.equal(validateDiscoveryComponent(50, data).valid, true);

  const completion = computeDiscoveryStepCompletion(data);
  assert.equal(completion[10], true);

  // Structured cloud payload has all 13 canonical top-level sections
  const structured = buildStructuredDiscoveryCloudPayload(data);
  const expectedKeys = [
    'identity',
    'contacts',
    'organization',
    'strategy',
    'scope',
    'assets',
    'design',
    'architecture',
    'infrastructure',
    'commercial',
    'approvals',
    'skippedComponents',
    'consentLogs',
  ];
  for (const key of expectedKeys) {
    assert.ok(key in structured, `Missing structuredDiscovery key: ${key}`);
  }
  assert.equal(Object.keys(structured.skippedComponents).length, 2);
  assert.equal(structured.consentLogs.length, 5);

  // Sync draft, build brief, generate 1200 DPI PDF without errors
  const draft = syncDiscoveryIntoDraft(createEmptyClientDraft(), data);
  assert.ok(draft.structuredDiscovery);
  const record: SubmittedClientRequest = {
    requestId: 'YBF-20261209-9999',
    submittedAt: '2026-12-09T10:12:00.000Z',
    status: 'Awaiting Review',
    payload: draft,
    brief: generateClientBrief(draft),
    adminNotes: '',
    quotedAmountInr: '',
  };

  const doc = generateClientSpecificationPdfDoc(record);
  assert.ok(doc.getNumberOfPages() >= 2);
  const pdfOutput = doc.output('datauristring');
  assert.ok(pdfOutput.startsWith('data:application/pdf'));

  // Admin billing importer handles 10-step discovery record (includes maintenance AMC, domain, logo)
  const lineItems = buildStructuredLineItemsFromRequest(record);
  assert.ok(lineItems.length >= 4);
  assert.ok(lineItems.some((item) => /Maintenance|AMC/i.test(item.description)));
  assert.ok(lineItems.some((item) => /Domain/i.test(item.description)));

  // Developer build prompt appends 10-step Discovery Engineering Annex
  const devPrompt = generateDeveloperBuildPrompt(record);
  assert.ok(devPrompt.includes('10-STEP DISCOVERY ENGINEERING ANNEX'));
  assert.ok(devPrompt.includes('Skipped Optional Components'));
  assert.ok(devPrompt.includes('50,000'));
});

test('Dual-Track Intake: isolated localStorage draft buckets, track resolution, and Express vs Enterprise prompt/billing/PDF parity', () => {
  // Minimal in-memory window.localStorage polyfill for Node test environment
  const memStore = new Map<string, string>();
  const storageShim = {
    get length() {
      return memStore.size;
    },
    clear() {
      memStore.clear();
    },
    getItem(key: string) {
      return memStore.has(key) ? memStore.get(key)! : null;
    },
    key(idx: number) {
      return Array.from(memStore.keys())[idx] ?? null;
    },
    removeItem(key: string) {
      memStore.delete(key);
    },
    setItem(key: string, val: string) {
      memStore.set(key, String(val));
    },
  } as Storage;

  const prevWindow = (globalThis as { window?: unknown }).window;
  const prevStorage = (globalThis as { localStorage?: Storage }).localStorage;
  (globalThis as { localStorage?: Storage }).localStorage = storageShim;
  (globalThis as { window?: unknown }).window = {
    localStorage: storageShim,
  };

  try {
    // 1. Independent Express & Enterprise draft isolation
    const baseExpress = createEmptyClientDraft();
    const expressDraft = {
      ...baseExpress,
      intakeMode: 'express' as const,
      fullName: 'Rohan Kulkarni',
      businessName: 'Coastal Brew Roasters',
      email: 'rohan@coastalbrew.in',
      mobileWhatsapp: '+91 9876543210',
      websiteCategory: 'restaurant_cafe' as const,
      hasDomain: 'no' as const,
      hasLogo: 'yes' as const,
    };

    const enterpriseDraft = syncDiscoveryIntoDraft(createEmptyClientDraft(), {
      ...createEmptyDiscoveryData(),
      c01: {
        ...createEmptyDiscoveryData().c01,
        projectName: 'Apex ERP Portal',
        projectType: 'new_website',
        briefDescription: 'Multi-tenant procurement portal with RBAC and API sync.',
      },
      c02: {
        ...createEmptyDiscoveryData().c02,
        fullName: 'Meera Nair',
        businessEmail: 'meera@apexerp.in',
        primaryPhoneCode: '+91',
        primaryPhoneNumber: '9845012345',
      },
      c04: {
        ...createEmptyDiscoveryData().c04,
        organizationName: 'Apex Industrial Systems',
      },
    });
    enterpriseDraft.intakeMode = 'enterprise';

    saveTrackDraft('express', expressDraft);
    assert.equal(memStore.has(EXPRESS_DRAFT_STORAGE_KEY), true);
    assert.equal(memStore.has(ENTERPRISE_DRAFT_STORAGE_KEY), false);
    assert.equal(hasSavedTrackDraft('express'), true);
    assert.equal(hasSavedTrackDraft('enterprise'), false);

    saveTrackDraft('enterprise', enterpriseDraft);
    assert.equal(hasSavedTrackDraft('express'), true);
    assert.equal(hasSavedTrackDraft('enterprise'), true);

    const loadedExpress = loadTrackDraft('express');
    const loadedEnterprise = loadTrackDraft('enterprise');
    assert.equal(loadedExpress.businessName, 'Coastal Brew Roasters');
    assert.equal(loadedExpress.intakeMode, 'express');
    assert.equal(loadedEnterprise.businessName, 'Apex Industrial Systems');
    assert.equal(loadedEnterprise.intakeMode, 'enterprise');

    // Clearing Express must NEVER wipe Enterprise
    clearTrackDraft('express');
    assert.equal(hasSavedTrackDraft('express'), false);
    assert.equal(hasSavedTrackDraft('enterprise'), true);
    assert.equal(
      loadTrackDraft('enterprise').businessName,
      'Apex Industrial Systems'
    );

    // 2. Smart track resolution for revision routing & Admin badges
    const expressRecord: SubmittedClientRequest = {
      requestId: 'YBF-20261209-EX01',
      submittedAt: '2026-12-09T11:00:00.000Z',
      status: 'Awaiting Review',
      payload: expressDraft,
      brief: generateClientBrief(expressDraft),
      adminNotes: '',
      quotedAmountInr: '22000',
    };
    const enterpriseRecord: SubmittedClientRequest = {
      requestId: 'YBF-20261209-EN01',
      submittedAt: '2026-12-09T11:05:00.000Z',
      status: 'Awaiting Review',
      payload: enterpriseDraft,
      brief: generateClientBrief(enterpriseDraft),
      adminNotes: '',
      quotedAmountInr: '85000',
    };

    assert.equal(resolveIntakeMode(expressRecord), 'express');
    assert.equal(resolveIntakeMode(enterpriseRecord), 'enterprise');

    // Legacy fallback: no explicit intakeMode + no discovery => express; with discovery => enterprise
    const legacyExpress = { ...expressDraft, intakeMode: undefined };
    const legacyEnterprise = { ...enterpriseDraft, intakeMode: undefined };
    assert.equal(resolveIntakeMode(legacyExpress), 'express');
    assert.equal(resolveIntakeMode(legacyEnterprise), 'enterprise');

    // 3. Express Developer Prompt stays concise (no Section 12 annex); Enterprise includes Section 12
    const expressPrompt = generateDeveloperBuildPrompt(expressRecord);
    assert.ok(expressPrompt.includes('Track: Express Discovery'));
    assert.equal(
      expressPrompt.includes('10-STEP DISCOVERY ENGINEERING ANNEX'),
      false
    );

    const enterprisePrompt = generateDeveloperBuildPrompt(enterpriseRecord);
    assert.ok(enterprisePrompt.includes('Track: Enterprise Custom'));
    assert.ok(enterprisePrompt.includes('10-STEP DISCOVERY ENGINEERING ANNEX'));

    // 4. Billing import respects track & keeps quoted total exact
    const expressProject = buildProjectFromIntakeRequest(expressRecord, []);
    assert.ok(expressProject.notes.startsWith('[EXPRESS]'));
    const expressTotal = expressProject.lineItems.reduce(
      (sum, li) => sum + li.rate * li.quantity,
      0
    );
    assert.equal(expressTotal, 22000);

    const enterpriseProject = buildProjectFromIntakeRequest(enterpriseRecord, []);
    assert.ok(enterpriseProject.notes.startsWith('[ENTERPRISE]'));
    const enterpriseTotal = enterpriseProject.lineItems.reduce(
      (sum, li) => sum + li.rate * li.quantity,
      0
    );
    assert.equal(enterpriseTotal, 85000);

    // 5. Express 1200 DPI PDF remains a crisp 2-page document
    const expressPdf = generateClientSpecificationPdfDoc(expressRecord);
    assert.equal(expressPdf.getNumberOfPages(), 2);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
    if (prevStorage === undefined) {
      delete (globalThis as { localStorage?: Storage }).localStorage;
    } else {
      (globalThis as { localStorage?: Storage }).localStorage = prevStorage;
    }
  }
});


