import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_STUDIO_PROFILE } from '../data/defaults';
import {
  ANIMATION_EFFECT_OPTIONS,
  MUST_HAVE_FEATURE_OPTIONS,
  VISUAL_STYLE_OPTIONS,
  WEBSITE_PAGE_OPTIONS,
  YOUBEEFORGE_INFO,
  createDefaultLayoutConfig,
  createDefaultStyleConfig,
  createEmptyClientDraft,
} from '../data/portalOptions';
import type { ClientRequestDraft, SubmittedClientRequest } from '../types/portal';
import type { ProjectRecord } from '../types/studio';
import { generateClientBrief } from './clientBrief';
import {
  generateClientSpecificationPdfDoc,
  sanitizePdfText,
} from './clientPdfGenerator';
import {
  ENTERPRISE_SLA_MATRIX,
  PENDING_DOMAIN_LABEL,
  PENDING_PRODUCTION_LABEL,
  STUDIO_IDENTITY,
  formatAdminPanelUrlDisplay,
  formatDomainDisplay,
  formatLiveUrlDisplay,
  formatProjectTitle,
  isDuplicateEntityName,
  isProductionCertified,
  normalizeStudioEmail,
  normalizeUpiId,
  resolveAmcEnrollment,
} from './documentHelpers';

function makeProject(overrides: Partial<ProjectRecord> = {}): ProjectRecord {
  return {
    id: 'YBF-2026-0042',
    invoiceDate: '2026-04-01',
    clientName: 'Ramesh Shenoy',
    businessName: 'Malnad Coffee & Spice Estate',
    clientTaxId: '',
    clientAddress: 'Estate Road, Chikmagalur',
    clientCityCountry: 'Karnataka, India',
    clientPhone: '+91 9845012345',
    clientEmail: 'ramesh@malnadestate.in',
    websiteName: 'Malnad Coffee & Spice Estate',
    liveUrl: '',
    domainName: '',
    registrar: 'Cloudflare',
    registrationDate: '2026-04-01',
    expiryDate: '2027-04-01',
    hostingProvider: 'Vercel',
    sslStatus: 'Pending Configuration',
    projectCategory: 'Hospitality & Resort',
    projectStatus: 'In Progress',
    paymentStatus: 'Unpaid',
    paymentMode: 'UPI',
    transactionRef: '',
    currencyCode: 'INR',
    exchangeRateToInr: 1,
    exchangeMarkupPercent: 0,
    manualRateOverride: false,
    lineItems: [
      {
        id: 'li-1',
        description: 'Enterprise Web Engineering & Responsive Architecture',
        quantity: 1,
        rate: 36000,
      },
    ],
    discount: 0,
    amountPaid: 0,
    notes: '',
    updatedAt: '2026-04-01T10:00:00.000Z',
    ...overrides,
  };
}

test('Studio Identity binds Client Portal and Admin defaults to canonical email, phone, and UPI', () => {
  assert.equal(STUDIO_IDENTITY.email, 'yogeshvnaik99@gmail.com');
  assert.equal(STUDIO_IDENTITY.phone, '+91 8088577045');
  assert.equal(STUDIO_IDENTITY.upiId, 'Q369086822@yb');
  assert.equal(STUDIO_IDENTITY.authorizedSignatory, 'YOGESH V NAIK');

  assert.equal(YOUBEEFORGE_INFO.email, 'yogeshvnaik99@gmail.com');
  assert.equal(YOUBEEFORGE_INFO.phone, '+91 8088577045');
  assert.equal(YOUBEEFORGE_INFO.ownerName, 'YOGESH V NAIK');

  assert.equal(DEFAULT_STUDIO_PROFILE.email, 'yogeshvnaik99@gmail.com');
  assert.equal(DEFAULT_STUDIO_PROFILE.phone, '+91 8088577045');
  assert.equal(DEFAULT_STUDIO_PROFILE.upiId, 'Q369086822@yb');
});

test('UPI and studio email normalizers auto-correct OCR typos and legacy addresses', () => {
  assert.equal(normalizeUpiId('0369086822@yb'), 'Q369086822@yb');
  assert.equal(normalizeUpiId(''), 'Q369086822@yb');
  assert.equal(normalizeUpiId('Q369086822@yb'), 'Q369086822@yb');

  assert.equal(
    normalizeStudioEmail('youbeeforge@gmail.com'),
    'yogeshvnaik99@gmail.com'
  );
  assert.equal(normalizeStudioEmail(''), 'yogeshvnaik99@gmail.com');
  assert.equal(
    normalizeStudioEmail('yogeshvnaik99@gmail.com'),
    'yogeshvnaik99@gmail.com'
  );
});

test('Entity deduplication, domain/URL placeholder guards, and unified SLA matrix work cleanly', () => {
  assert.equal(
    formatProjectTitle(
      'Malnad Coffee & Spice Estate',
      'Malnad Coffee & Spice Estate'
    ),
    'Malnad Coffee & Spice Estate'
  );
  assert.equal(
    isDuplicateEntityName(
      'Malnad Coffee & Spice Estate',
      'malnad  coffee & spice estate'
    ),
    true
  );
  assert.equal(
    formatProjectTitle('Estate Booking Portal', 'Malnad Coffee & Spice Estate'),
    'Estate Booking Portal for Malnad Coffee & Spice Estate'
  );

  assert.equal(formatDomainDisplay(''), PENDING_DOMAIN_LABEL);
  assert.equal(formatDomainDisplay('TBD Domain Name'), PENDING_DOMAIN_LABEL);
  assert.equal(formatDomainDisplay('domain.in'), PENDING_DOMAIN_LABEL);
  assert.equal(formatDomainDisplay('clientdomain.com'), PENDING_DOMAIN_LABEL);
  assert.equal(formatDomainDisplay('malnadestate.in'), 'malnadestate.in');

  assert.equal(formatLiveUrlDisplay('', ''), PENDING_DOMAIN_LABEL);
  assert.equal(formatLiveUrlDisplay('https://', ''), PENDING_DOMAIN_LABEL);
  assert.equal(
    formatLiveUrlDisplay('', 'malnadestate.in'),
    'https://malnadestate.in'
  );

  assert.equal(formatAdminPanelUrlDisplay('', ''), PENDING_DOMAIN_LABEL);
  assert.equal(
    formatAdminPanelUrlDisplay('malnadestate.in'),
    'https://malnadestate.in/admin'
  );
  assert.equal(PENDING_PRODUCTION_LABEL, 'Pending Production Verification');

  assert.equal(ENTERPRISE_SLA_MATRIX.length, 4);
  assert.deepEqual(
    ENTERPRISE_SLA_MATRIX.map((t) => t.code),
    ['P1', 'P2', 'P3', 'P4']
  );
  assert.equal(ENTERPRISE_SLA_MATRIX[0].initialResponse, 'Within 2 hrs');
  assert.equal(ENTERPRISE_SLA_MATRIX[0].targetResolution, 'Within 8 hrs');
  assert.equal(ENTERPRISE_SLA_MATRIX[1].initialResponse, 'Within 6 hrs');
  assert.equal(ENTERPRISE_SLA_MATRIX[1].targetResolution, '1 business day');
});

test('Commercial guards distinguish unbilled vs billed AMC and provisional vs certified production', () => {
  const unpaidProject = makeProject();
  const unbilledAmc = resolveAmcEnrollment(unpaidProject);
  assert.equal(unbilledAmc.enrolled, false);
  assert.equal(unbilledAmc.statusLabel, 'Optional Add-On (Not Active)');

  const billedProject = makeProject({
    lineItems: [
      {
        id: 'li-amc',
        description: 'Annual Maintenance Contract (AMC) & SSL Care',
        quantity: 1,
        rate: 9000,
      },
    ],
  });
  const activeAmc = resolveAmcEnrollment(billedProject);
  assert.equal(activeAmc.enrolled, true);
  assert.equal(activeAmc.billedFeeInr, 9000);

  assert.equal(isProductionCertified(makeProject()), false);
  assert.equal(
    isProductionCertified(
      makeProject({
        projectStatus: 'Completed',
        paymentStatus: 'Paid in Full',
        amountPaid: 36000,
        domainName: '',
      })
    ),
    false
  );
  assert.equal(
    isProductionCertified(
      makeProject({
        projectStatus: 'Completed',
        paymentStatus: 'Unpaid',
        amountPaid: 0,
        domainName: 'malnadestate.in',
      })
    ),
    false
  );
  assert.equal(
    isProductionCertified(
      makeProject({
        projectStatus: 'Completed',
        paymentStatus: 'Paid in Full',
        amountPaid: 36000,
        domainName: 'malnadestate.in',
      })
    ),
    true
  );
});

test('Client PDF sanitizer eliminates broken Rupee glyphs and heavy 13-block / 10-page briefs paginate cleanly', () => {
  assert.equal(
    sanitizePdfText('₹15,000 – ₹36,000'),
    'INR 15,000 - INR 36,000'
  );
  assert.equal(
    sanitizePdfText('☐ Pending · ✓ Verified'),
    'Pending | OK Verified'
  );

  const heavyDraft: ClientRequestDraft = {
    ...createEmptyClientDraft(),
    fullName: 'Ramesh Shenoy',
    mobileWhatsapp: '9845012345',
    businessPhone: '9845012345',
    email: 'ramesh@malnadestate.in',
    businessName: 'Malnad Coffee & Spice Estate',
    cityVillageAddress: 'Estate Road, Chikmagalur, Karnataka',
    hasDomain: 'no',
    domainName: '',
    websiteCategory: 'travel_hotel',
    targetCustomers: 'all_india',
    websiteLanguages: ['english', 'kannada', 'hindi'],
    selectedFeatures: MUST_HAVE_FEATURE_OPTIONS.map((f) => f.id),
    expectedTimeline: 'standard_2_3_weeks',
    targetLaunchDate: '2026-10-01',
    budgetRange: 'custom_budget',
    customBudgetInr: '45000',
    designVisionNotes:
      'Include seasonal coffee harvest tour calendar, estate bungalow tariff matrix, and direct WhatsApp reservation handoff with zero OTA commission. Provide dedicated coffee estate plantation walk booking schedule, spice tasting experience overview, homestay villa floorplans, chef-curated Malnad culinary menu, monsoon travel advisories, airport transfer logistics from Mangalore and Bengaluru, corporate retreat group packages, and verified guest testimonials with high-resolution gallery showcases.',
    referenceLinks: 'https://tamara.co.in, https://evolveback.com, https://tajhotels.com, https://oberoihotels.com',
    referenceEntries: [
      {
        id: 'ref-heavy-1',
        url: 'https://tamara.co.in',
        adoptNotes: 'Resort villa showcase cards and transparent tariff table',
      },
      {
        id: 'ref-heavy-2',
        url: 'https://evolveback.com',
        adoptNotes: 'Editorial heritage storytelling and plantation walk itinerary',
      },
    ],
    driveAssetLinks: [
      {
        id: 'drv-heavy-1',
        category: 'photos_media',
        url: 'https://drive.google.com/drive/folders/malnad-estate-photos',
        note: 'Coffee estate drone & villa interiors',
      },
    ],
    executiveScopeSummary:
      'Full-stack hospitality booking showcase for Malnad Coffee & Spice Estate with 13 curated landing modules, 10 structured sitemap pages, dual Dark & Light themes, direct WhatsApp concierge inquiry routing, multilingual copy, and sub-second performance engineering.',
    styleConfig: {
      ...createDefaultStyleConfig(),
      themePreference: 'both',
      darkPaletteId: 'royal_gold_black',
      lightPaletteId: 'trust_blue_white',
      visualStyles: VISUAL_STYLE_OPTIONS.slice(0, 4).map((v) => v.id),
    },
    layoutConfig: {
      ...createDefaultLayoutConfig(),
      selectedPages: WEBSITE_PAGE_OPTIONS.map((p) => p.id),
      sections: createDefaultLayoutConfig().sections.map((s) => ({
        ...s,
        enabled: true,
      })),
      animations: ANIMATION_EFFECT_OPTIONS.map((a) => a.id),
    },
  };

  const brief = generateClientBrief(heavyDraft);
  assert.ok(brief.quickGlance.darkSwatches);
  assert.ok(brief.quickGlance.lightSwatches);
  assert.notDeepEqual(
    brief.quickGlance.darkSwatches,
    brief.quickGlance.lightSwatches
  );
  assert.equal(brief.quickGlance.layoutSequence.length, 13);
  assert.equal(brief.quickGlance.pagesList.length, 10);

  const submitted: SubmittedClientRequest = {
    requestId: 'YBF-2026-HEAVY1',
    submittedAt: '2026-04-01T10:30:00.000Z',
    status: 'New',
    payload: heavyDraft,
    brief,
  };

  const doc = generateClientSpecificationPdfDoc(submitted);
  const totalPages = doc.getNumberOfPages();
  // Heavy 13-block / 10-page / 10-module / 12-motion / long-notes brief paginates cleanly across >= 3 pages (spec + continuation + dedicated EULA)
  assert.ok(
    totalPages >= 3,
    `Expected >= 3 pages for ultra-heavy brief, got ${totalPages}`
  );
  const internalPages = (
    doc.internal as unknown as { pages?: Array<string[] | undefined> }
  ).pages;
  const allUncompressedStreams = (internalPages || [])
    .filter(Array.isArray)
    .map((p) => p.join('\n'))
    .join('\n');
  assert.ok(allUncompressedStreams.includes('yogeshvnaik99@gmail.com'));
  assert.equal(allUncompressedStreams.includes('youbeeforge@gmail.com'), false);
  assert.ok(allUncompressedStreams.includes(`PAGE 1 OF ${totalPages}`));
  assert.ok(
    allUncompressedStreams.includes(`PAGE ${totalPages} OF ${totalPages}`)
  );
});
