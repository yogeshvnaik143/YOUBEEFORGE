import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANATOMY_ZONE_OPTIONS,
  ANIMATION_EFFECT_OPTIONS,
  BUDGET_RANGE_OPTIONS,
  COLOR_PALETTE_OPTIONS,
  CORNER_STYLE_OPTIONS,
  createDefaultLayoutConfig,
  createDefaultStyleConfig,
  createEmptyClientDraft,
  DARK_COLOR_PALETTES,
  DARK_SUB_MODE_OPTIONS,
  DELIVERY_TIMELINE_OPTIONS,
  DRIVE_ASSET_CATEGORY_OPTIONS,
  FONT_STYLE_OPTIONS,
  getIndustryAdaptiveProfile,
  getSmartRankedPalettes,
  HOME_SECTION_BLOCK_OPTIONS,
  LIGHT_COLOR_PALETTES,
  LIGHT_SUB_MODE_OPTIONS,
  MUST_HAVE_FEATURE_OPTIONS,
  VISUAL_STYLE_OPTIONS,
  WEBSITE_CATEGORY_OPTIONS,
  WEBSITE_PAGE_OPTIONS,
  WEBSITE_THEME_OPTIONS,
  WIZARD_STEPS,
} from '../data/portalOptions';
import {
  computeLayoutEstimate,
  formatIndianPhoneDisplay,
  getReadableTextOnHex,
  isValidIndianPhone,
  normalizeClientDraft,
  normalizeHexColor,
  normalizeLayoutConfig,
  normalizeStyleConfig,
  sanitizeIndianPhoneDigits,
  validateStep1,
} from './portalStorage';

test('portal options include 5 wizard steps, 20 categories, 5+5 sub-modes, 60 palettes (30 dark + 30 light), 8 fonts, 15 aesthetics, 5 corner radii, and 20 motion presets', () => {
  assert.equal(WIZARD_STEPS.length, 5);
  assert.equal(WEBSITE_CATEGORY_OPTIONS.length, 20);
  assert.equal(MUST_HAVE_FEATURE_OPTIONS.length, 10);
  assert.equal(DELIVERY_TIMELINE_OPTIONS.length, 4);
  assert.equal(BUDGET_RANGE_OPTIONS.length, 5);
  assert.equal(DRIVE_ASSET_CATEGORY_OPTIONS.length, 5);
  assert.equal(WEBSITE_THEME_OPTIONS.length, 3);
  assert.equal(DARK_SUB_MODE_OPTIONS.length, 5);
  assert.equal(LIGHT_SUB_MODE_OPTIONS.length, 5);
  assert.equal(DARK_COLOR_PALETTES.length, 30);
  assert.equal(LIGHT_COLOR_PALETTES.length, 30);
  assert.equal(COLOR_PALETTE_OPTIONS.length, 60);
  assert.equal(FONT_STYLE_OPTIONS.length, 8);
  assert.equal(VISUAL_STYLE_OPTIONS.length, 15);
  assert.equal(CORNER_STYLE_OPTIONS.length, 5);
  assert.equal(ANATOMY_ZONE_OPTIONS.length, 6);
  assert.equal(WEBSITE_PAGE_OPTIONS.length, 10);
  assert.equal(HOME_SECTION_BLOCK_OPTIONS.length, 13);
  assert.equal(ANIMATION_EFFECT_OPTIONS.length, 20);

  const rankedDark = getSmartRankedPalettes('dark', 'travel_hotel', 'oled_dark');
  assert.equal(rankedDark.top6.length, 6);
  assert.equal(rankedDark.more24.length, 24);

  const rankedLight = getSmartRankedPalettes('light', 'clinic_hospital', 'cool_light');
  assert.equal(rankedLight.top6.length, 6);
  assert.equal(rankedLight.more24.length, 24);
});

test('strict Indian +91 10-digit phone helpers and Step 1 validation enforce required fields and reject incomplete numbers', () => {
  assert.equal(sanitizeIndianPhoneDigits('+91 98450 11223'), '9845011223');
  assert.equal(sanitizeIndianPhoneDigits('09845011223'), '9845011223');
  assert.equal(sanitizeIndianPhoneDigits('98450abc11223999'), '9845011223');
  assert.equal(formatIndianPhoneDisplay('9845011223'), '+91 98450 11223');
  assert.equal(isValidIndianPhone('9845011223'), true);
  assert.equal(isValidIndianPhone('98450'), false);

  const empty = createEmptyClientDraft();
  const invalid = validateStep1(empty);
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.mobileWhatsapp);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.businessName);

  // Reject incomplete optional alternate/business phones
  const partialPhone = validateStep1({
    ...empty,
    fullName: 'Ramesh Shetty',
    mobileWhatsapp: '9845011223',
    alternatePhone: '98450',
    businessPhone: '1234',
    email: 'ramesh@coastalspices.in',
    businessName: 'Coastal Organic Spices',
  });
  assert.equal(partialPhone.valid, false);
  assert.ok(partialPhone.errors.alternatePhone);
  assert.ok(partialPhone.errors.businessPhone);

  const valid = validateStep1({
    ...empty,
    fullName: 'Ramesh Shetty',
    mobileWhatsapp: '+91 9845011223',
    businessPhone: '9448166320',
    email: 'ramesh@coastalspices.in',
    businessName: 'Coastal Organic Spices',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('industry-adaptive matrix returns valid tailored recommendations for every vertical', () => {
  for (const cat of WEBSITE_CATEGORY_OPTIONS) {
    const profile = getIndustryAdaptiveProfile(cat.id);
    assert.ok(profile.recommendedFeatures.length >= 4);
    assert.ok(profile.recommendedPalettes.length >= 4);
    assert.ok(profile.recommendedPages.includes('home'));
    assert.ok(profile.recommendedSections.length >= 6);
    assert.ok(profile.recommendedAnimations.length >= 4);
  }
});

test('normalizeClientDraft recovers cleanly from legacy drafts, maps legacy IDs, and supports independent dual-theme palettes', () => {
  const normalized = normalizeClientDraft({
    fullName: 'Anita Naik',
    mobileWhatsapp: '+91 98450 11223',
    businessPhone: '+91 80885 77045',
    businessName: 'Karwar Bakery',
    hasDomain: 'yes',
    domainName: 'karwarbakery.in',
    logoDataUrl: 'javascript:alert(1)',
    websiteLanguages: ['english', 'kannada'],
    socialLinks: { instagram: '@karwarbakery' },
    styleConfig: {
      themePreference: 'both',
      paletteId: 'ocean_teal',
      darkPaletteId: 'cyber_slate_cyan',
      lightPaletteId: 'trust_blue_white',
      useCustomColors: true,
      customColors: {
        primary: '#0f766e',
        accent: '#f59',
        backgroundTint: 'not-a-color',
      },
      // Legacy IDs should migrate cleanly
      fontStyle: 'classic_trustworthy' as unknown as 'classic_corporate',
      visualStyles: [
        'real_business_photos' as unknown as 'editorial_grid',
        'clean_glass_cards' as unknown as 'glassmorphism',
        'invalid_id' as unknown as 'glassmorphism',
      ],
      cornerStyle: 'fully_pill' as unknown as 'pill_999',
    },
    layoutConfig: {
      selectedPages: ['about', 'faq'],
      sections: [
        { id: 'hero_banner', enabled: true },
        { id: 'header_nav', enabled: true },
      ],
      headerStyle: 'centered_logo',
      heroStyle: 'video_slider',
      footerStyle: 'simple_one_row',
      animations: [
        'typing_headline',
        'floating_elements' as unknown as 'magnetic_glow',
        'bogus_anim' as unknown as 'fade_slide_in',
      ],
    },
  });

  assert.equal(normalized.fullName, 'Anita Naik');
  assert.equal(normalized.mobileWhatsapp, '9845011223');
  assert.equal(normalized.businessPhone, '8088577045');
  assert.equal(normalized.logoDataUrl, null);
  assert.equal(normalized.styleConfig.themePreference, 'both');
  assert.equal(normalized.styleConfig.darkPaletteId, 'cyber_slate_cyan');
  assert.equal(normalized.styleConfig.lightPaletteId, 'trust_blue_white');
  assert.equal(normalized.styleConfig.customColors.primary, '#0F766E');
  assert.equal(normalized.styleConfig.customColors.accent, '#FF5599');
  assert.equal(normalized.styleConfig.customColors.backgroundTint, '#000000');
  assert.equal(normalized.styleConfig.fontStyle, 'classic_corporate');
  assert.deepEqual(normalized.styleConfig.visualStyles, [
    'editorial_grid',
    'glassmorphism',
  ]);
  assert.equal(normalized.styleConfig.cornerStyle, 'pill_999');
  assert.deepEqual(normalized.layoutConfig.selectedPages, ['home', 'about', 'faq']);
  assert.equal(normalized.layoutConfig.sections.length, 13);
  assert.deepEqual(normalized.layoutConfig.animations, [
    'typing_headline',
    'floating_3d_drift',
  ]);
});

test('hex normalization, contrast helper, and Step 4 estimator compute accurate tiers', () => {
  assert.equal(normalizeHexColor('#abc', '#000000'), '#AABBCC');
  assert.equal(normalizeHexColor('bad', '#123456'), '#123456');
  assert.equal(getReadableTextOnHex('#FFFFFF'), '#0F172A');
  assert.equal(getReadableTextOnHex('#09090B'), '#FFFFFF');
  assert.equal(getReadableTextOnHex('#F59E0B'), '#0F172A');
  assert.equal(normalizeStyleConfig(null).paletteId, 'royal_gold_black');
  assert.equal(normalizeLayoutConfig(null).sections.length, 13);

  const starter = computeLayoutEstimate({
    ...createDefaultLayoutConfig(),
    selectedPages: ['home', 'contact_map'],
    sections: createDefaultLayoutConfig().sections.map((s, idx) => ({
      ...s,
      enabled: idx < 5,
    })),
    animations: ['ultra_fast_no_heavy'],
  });
  assert.equal(starter.animationLevel, 'Fast');
  assert.equal(starter.complexity, 'Starter');

  const advanced = computeLayoutEstimate({
    ...createDefaultLayoutConfig(),
    selectedPages: [
      'home',
      'about',
      'services_products',
      'gallery',
      'contact_map',
      'pricing_packages',
      'faq',
    ],
    sections: createDefaultLayoutConfig().sections.map((s) => ({
      ...s,
      enabled: true,
    })),
    animations: [
      'fade_slide_in',
      'card_hover_tilt_3d',
      'parallax_depth',
      'glassmorphism',
      'magnetic_glow',
    ],
  });
  assert.equal(advanced.animationLevel, 'Rich');
  assert.equal(advanced.complexity, 'Advanced');
});

test('brief generator supports dual-theme swatches, custom executiveScopeSummary, and zero A4 mentions in WhatsApp confirmation', async () => {
  const {
    buildWhatsAppConfirmationUrl,
    generateClientBrief,
    generateRequestId,
  } = await import('./clientBrief');
  const { isValidWebhookUrl } = await import('./portalStorage');

  const reqId = generateRequestId(new Date('2026-06-15T10:00:00Z'));
  assert.match(reqId, /^YBF-REQ-2026-[23456789A-HJ-NP-Z]{4}$/);

  const draft = {
    ...createEmptyClientDraft(),
    fullName: 'Suresh Hegde',
    mobileWhatsapp: '9845123456',
    businessPhone: '9845123456',
    email: 'suresh@gokarnacoastal.in',
    businessName: 'Gokarna Coastal Homestay',
    cityVillageAddress: 'Main Beach Road, Gokarna',
    websiteCategory: 'travel_hotel' as const,
    targetCustomers: 'all_india' as const,
    websiteLanguages: ['english' as const, 'kannada' as const],
    expectedTimeline: 'express_7_10_days' as const,
    targetLaunchDate: '2026-08-15',
    budgetRange: 'custom_budget' as const,
    customBudgetInr: '55000',
    referenceEntries: [
      {
        id: 'ref-1',
        url: 'https://tajhotels.com',
        adoptNotes: 'Hero showcase pacing and direct booking drawer',
      },
    ],
    driveAssetLinks: [
      {
        id: 'drv-1',
        category: 'photos_media' as const,
        url: 'https://drive.google.com/drive/folders/gokarna-photos',
        note: 'High-res room & beach photos',
      },
    ],
    hasDomain: 'yes' as const,
    domainName: 'gokarnacoastal.in',
    styleConfig: {
      ...createDefaultStyleConfig(),
      themePreference: 'both' as const,
      darkSubMode: 'cool_dark' as const,
      lightSubMode: 'warm_light' as const,
      darkPaletteId: 'ocean_teal' as const,
      lightPaletteId: 'trust_blue_white' as const,
    },
    executiveScopeSummary: 'Custom client executive scope remark for phase 1 launch.',
  };

  const brief = generateClientBrief(draft);
  assert.equal(brief.quickGlance.projectType, 'Hospitality, Hotels & Resorts');
  assert.equal(brief.quickGlance.darkSubModeLabel, 'Cool Tone Dark');
  assert.equal(brief.quickGlance.lightSubModeLabel, 'Warm Tone Light');
  assert.equal(brief.quickGlance.targetLaunchDate, '15 Aug 2026');
  assert.equal(brief.quickGlance.budgetLabel, 'Custom Budget (₹55,000)');
  assert.equal(brief.quickGlance.referenceEntries?.length, 1);
  assert.equal(brief.quickGlance.driveAssetLinks?.length, 1);
  assert.equal(brief.quickGlance.darkSwatches?.length, 3);
  assert.equal(brief.quickGlance.lightSwatches?.length, 3);
  assert.equal(
    brief.executiveSummary,
    'Custom client executive scope remark for phase 1 launch.'
  );

  const waUrl = buildWhatsAppConfirmationUrl({
    requestId: reqId,
    submittedAt: '2026-06-15T10:00:00Z',
    status: 'New',
    payload: draft,
    brief,
  });
  assert.ok(waUrl.startsWith('https://wa.me/918088577045?text='));
  const decoded = decodeURIComponent(waUrl.split('text=')[1]);
  assert.ok(decoded.includes(reqId));
  assert.ok(decoded.includes('Project Specification Document'));
  assert.ok(!decoded.includes('A4'));
  assert.ok(decoded.includes('https://youbeeforge.vercel.app/'));

  assert.equal(isValidWebhookUrl('https://formspree.io/f/abcd1234'), true);
  assert.equal(isValidWebhookUrl('javascript:alert(1)'), false);
});

test('demo requests, Master Developer Prompt, safe links, and JSON backup round-trip work cleanly', async () => {
  const { createDemoClientRequests } = await import('../data/demoRequests');
  const {
    buildClientTelHref,
    buildClientWhatsAppHref,
    formatQuotedINR,
    generateDeveloperBuildPrompt,
    normalizeSocialOrExternalHref,
  } = await import('./adminTools');
  const { generateClientBrief } = await import('./clientBrief');
  const {
    parseRequestsBackupJson,
    serializeRequestsBackupJson,
  } = await import('./portalStorage');

  const demos = createDemoClientRequests();
  assert.equal(demos.length, 3);
  assert.equal(demos[0].status, 'New');
  assert.equal(demos[1].status, 'Quoted');
  assert.equal(demos[2].status, 'In Progress');

  const prompt = generateDeveloperBuildPrompt(demos[0]);
  assert.ok(prompt.includes('Karwar & Gokarna Coastal Travels'));
  assert.ok(prompt.includes('#0D9488'));
  assert.ok(prompt.includes('EXACT HOME PAGE SECTION ORDER'));
  assert.ok(prompt.includes('Business Contact Number'));

  assert.equal(buildClientTelHref('+91 98452 77104'), 'tel:+919845277104');
  assert.ok(
    buildClientWhatsAppHref('9845277104', 'Test Shop', 'YBF-REQ-2026-TRV1').startsWith(
      'https://wa.me/919845277104?text='
    )
  );
  assert.equal(
    normalizeSocialOrExternalHref('@gokarnacoastaltravels', 'instagram'),
    'https://instagram.com/gokarnacoastaltravels'
  );
  assert.equal(
    normalizeSocialOrExternalHref('javascript:alert(1)', 'generic'),
    null
  );
  assert.equal(formatQuotedINR('18500'), '₹18,500');

  const backupJson = serializeRequestsBackupJson(demos);
  const restored = parseRequestsBackupJson(backupJson, generateClientBrief);
  assert.equal(restored.ok, true);
  assert.equal(restored.requests?.length, 3);
  assert.equal(restored.requests?.[1].quotedAmountInr, '18500');

  const bad = parseRequestsBackupJson('{"not":"requests"}', generateClientBrief);
  assert.equal(bad.ok, false);
});

test('strict URL path routing isolates /admin from public / client app', async () => {
  const { resolveAppRoute } = await import('./routing');
  assert.equal(resolveAppRoute('/'), 'client');
  assert.equal(resolveAppRoute('/unknown-page'), 'client');
  assert.equal(resolveAppRoute('/admin/settings'), 'client');
  assert.equal(resolveAppRoute('/admin'), 'admin');
  assert.equal(resolveAppRoute('/admin/'), 'admin');
});

test('Cloud Sync API helpers enforce constant-time PIN, 3-credential client verification, and clientOnly PATCH privilege boundaries', async () => {
  const {
    verifyPinConstantTime,
    isValidPostgresUrl,
    sanitizeDatabaseUrl,
    validateCreateRequestBody,
    validatePatchRequestBody,
    validateClientLookupBody,
    verifyClientCredentialsForRow,
    extractIndian10Digits,
  } = await import('../../api/requests');
  const { mapDbRowToSubmittedRequest } = await import('./cloudSync');

  assert.equal(isValidPostgresUrl('1334'), false);
  assert.equal(
    isValidPostgresUrl(
      '"postgresql://neondb_owner:secret@ep-cool-123.us-east-2.aws.neon.tech/neondb?sslmode=require"'
    ),
    true
  );
  assert.equal(
    sanitizeDatabaseUrl(' "postgresql://user:pw@db.neon.tech/app" '),
    'postgresql://user:pw@db.neon.tech/app'
  );

  assert.equal(verifyPinConstantTime('1334', '1334'), true);
  assert.equal(verifyPinConstantTime('0000', '1334'), false);

  // 3-credential lookup validation
  assert.equal(
    validateClientLookupBody({
      id: 'YBF-REQ-2026-CLD1',
      email: 'client@example.in',
      phone: '+91 98450 11223',
    }).ok,
    true
  );
  assert.equal(
    validateClientLookupBody({
      id: 'YBF-REQ-2026-CLD1',
      email: 'invalid-email',
      phone: '9845011223',
    }).ok,
    false
  );
  assert.equal(
    validateClientLookupBody({
      id: 'YBF-REQ-2026-CLD1',
      email: 'client@example.in',
      phone: '12345',
    }).ok,
    false
  );

  // Constant-time credential matching against DB row
  const sampleRow = {
    id: 'YBF-REQ-2026-CLD1',
    created_at: '2026-06-20T09:15:00.000Z',
    updated_at: '2026-06-20T09:15:00.000Z',
    status: 'Reviewed',
    client_name: 'Deepak Kamat',
    business_name: 'Kamat Spices Hub',
    phone: '+91 98450 11223',
    quoted_amount: '15000',
    admin_notes: 'Private internal note',
    payload: {
      draft: {
        email: 'Deepak@KamatSpices.IN',
      },
    },
  };
  assert.equal(extractIndian10Digits('+91 98450 11223'), '9845011223');
  assert.equal(
    verifyClientCredentialsForRow(sampleRow, 'deepak@kamatspices.in', '9845011223'),
    true
  );
  assert.equal(
    verifyClientCredentialsForRow(sampleRow, 'wrong@kamatspices.in', '9845011223'),
    false
  );
  assert.equal(
    verifyClientCredentialsForRow(sampleRow, 'deepak@kamatspices.in', '9845099999'),
    false
  );

  // Client-only PATCH strips admin fields (status, quoted_amount, admin_notes)
  const clientPatchAttempt = validatePatchRequestBody(
    {
      id: 'YBF-REQ-2026-CLD1',
      status: 'Completed',
      quoted_amount: '1',
      admin_notes: 'hacked',
      business_name: 'Kamat Spices Updated',
    },
    { clientOnly: true }
  );
  assert.equal(clientPatchAttempt.ok, true);
  if (clientPatchAttempt.ok) {
    assert.equal(clientPatchAttempt.data.status, undefined);
    assert.equal(clientPatchAttempt.data.quotedAmount, undefined);
    assert.equal(clientPatchAttempt.data.adminNotes, undefined);
    assert.equal(clientPatchAttempt.data.businessName, 'Kamat Spices Updated');
  }

  // Public POST strips admin-only status/quoted_amount/admin_notes
  const publicValid = validateCreateRequestBody({
    id: 'YBF-REQ-2026-CLD1',
    client_name: 'Deepak Kamat',
    business_name: 'Kamat Spices Hub',
    phone: '+91 98450 11223',
    status: 'Completed',
    quoted_amount: '99999',
    admin_notes: 'Injected note',
  });
  assert.equal(publicValid.ok, true);
  if (publicValid.ok) {
    assert.equal(publicValid.data.status, 'New');
    assert.equal(publicValid.data.quotedAmount, '');
    assert.equal(publicValid.data.adminNotes, '');
  }

  // DB row mapping
  const mapped = mapDbRowToSubmittedRequest({
    id: 'YBF-REQ-2026-SYNC',
    created_at: '2026-06-20T09:15:00.000Z',
    status: 'Quoted',
    client_name: 'Meera Bhat',
    business_name: 'Bhat Ayurveda Clinic',
    phone: '+91 98451 55443',
    quoted_amount: '12500',
    admin_notes: 'Follow up Friday',
    payload: {
      draft: {
        ...createEmptyClientDraft(),
        fullName: 'Meera Bhat',
        businessName: 'Bhat Ayurveda Clinic',
        mobileWhatsapp: '9845155443',
        email: 'meera@bhatclinic.in',
        websiteCategory: 'travel_hotel',
      },
    },
  });
  assert.ok(mapped);
  assert.equal(mapped.requestId, 'YBF-REQ-2026-SYNC');
  assert.equal(mapped.brief.quickGlance.projectType, 'Hospitality, Hotels & Resorts');
});

test('server-side Admin PIN scrypt hashing and 4-6 digit validation work securely', async () => {
  const {
    hashAdminPinScrypt,
    isValidPinFormat,
    verifyAdminPinScrypt,
  } = await import('../../api/_adminAuth.ts');

  assert.equal(isValidPinFormat('1334'), true);
  assert.equal(isValidPinFormat('246810'), true);
  assert.equal(isValidPinFormat('123'), false);
  assert.equal(isValidPinFormat('1234567'), false);
  assert.equal(isValidPinFormat('abcd'), false);

  const hashA = hashAdminPinScrypt('482910');
  const hashB = hashAdminPinScrypt('482910');
  assert.ok(hashA.startsWith('scrypt:'));
  assert.notEqual(hashA, hashB); // unique random salt per hash
  assert.equal(verifyAdminPinScrypt('482910', hashA), true);
  assert.equal(verifyAdminPinScrypt('482910', hashB), true);
  assert.equal(verifyAdminPinScrypt('482911', hashA), false);
  assert.equal(verifyAdminPinScrypt('', hashA), false);
  assert.equal(verifyAdminPinScrypt('482910', 'invalid-hash'), false);
});

test('Decline workflow supports 15 presets, Declined status + declineReason, and strips decline fields on clientOnly PATCH', async () => {
  const { DECLINE_REASON_PRESETS } = await import('../data/declineReasons');
  const { validatePatchRequestBody } = await import('../../api/requests');
  const { mapDbRowToSubmittedRequest } = await import('./cloudSync');
  const { generateClientBrief } = await import('./clientBrief');
  const { parseRequestsBackupJson, serializeRequestsBackupJson } = await import(
    './portalStorage'
  );

  assert.equal(DECLINE_REASON_PRESETS.length, 15);
  for (const preset of DECLINE_REASON_PRESETS) {
    assert.ok(preset.trim().length >= 8);
  }

  // Admin PATCH accepts Declined status and decline_reason
  const adminDecline = validatePatchRequestBody(
    {
      id: 'YBF-REQ-2026-DCL1',
      status: 'Declined',
      decline_reason:
        'Budget Below Minimum Project Threshold — please resubmit with updated allocation.',
    },
    { clientOnly: false }
  );
  assert.equal(adminDecline.ok, true);
  if (adminDecline.ok) {
    assert.equal(adminDecline.data.status, 'Declined');
    assert.equal(
      adminDecline.data.declineReason,
      'Budget Below Minimum Project Threshold — please resubmit with updated allocation.'
    );
  }

  // Client-only PATCH must strip status and decline_reason
  const clientEscalation = validatePatchRequestBody(
    {
      id: 'YBF-REQ-2026-DCL1',
      status: 'Declined',
      decline_reason: 'Injected reason',
      business_name: 'Legit Edit',
    },
    { clientOnly: true }
  );
  assert.equal(clientEscalation.ok, true);
  if (clientEscalation.ok) {
    assert.equal(clientEscalation.data.status, undefined);
    assert.equal(clientEscalation.data.declineReason, undefined);
    assert.equal(clientEscalation.data.businessName, 'Legit Edit');
  }

  // DB row mapping & backup round-trip preserve Declined status and declineReason
  const mapped = mapDbRowToSubmittedRequest({
    id: 'YBF-REQ-2026-DCL1',
    created_at: '2026-07-01T10:00:00.000Z',
    status: 'Declined',
    client_name: 'Vikram Rao',
    business_name: 'Rao Logistics',
    phone: '+91 98450 22334',
    decline_reason: 'Unrealistic / Impossible Delivery Timeline',
    payload: {
      draft: {
        ...createEmptyClientDraft(),
        fullName: 'Vikram Rao',
        businessName: 'Rao Logistics',
        mobileWhatsapp: '9845022334',
        email: 'vikram@raologistics.in',
      },
    },
  });
  assert.ok(mapped);
  assert.equal(mapped.status, 'Declined');
  assert.equal(mapped.declineReason, 'Unrealistic / Impossible Delivery Timeline');

  const backupJson = serializeRequestsBackupJson([mapped]);
  const restored = parseRequestsBackupJson(backupJson, generateClientBrief);
  assert.equal(restored.ok, true);
  assert.equal(restored.requests?.[0].status, 'Declined');
  assert.equal(
    restored.requests?.[0].declineReason,
    'Unrealistic / Impossible Delivery Timeline'
  );
});

test('2-page Client Specification & EULA PDF generator creates strictly 2 vector pages and clean YouBeeForge_<RefID>.pdf filenames', async () => {
  const { YOUBEEFORGE_EULA_CLAUSES, YOUBEEFORGE_EULA_HEADER } = await import(
    '../data/clientEula'
  );
  const { generateClientBrief } = await import('./clientBrief');
  const {
    buildClientSpecificationPdfFilename,
    generateClientSpecificationPdfDoc,
    sanitizePdfText,
  } = await import('./clientPdfGenerator');

  assert.equal(YOUBEEFORGE_EULA_CLAUSES.length, 7);
  assert.equal(YOUBEEFORGE_EULA_HEADER.proprietor, 'YOGESH V NAIK');
  assert.equal(YOUBEEFORGE_EULA_HEADER.jurisdiction, 'Karnataka, India');

  assert.equal(
    buildClientSpecificationPdfFilename('YBF-REQ-2026-ABCD'),
    'YouBeeForge_YBF-REQ-2026-ABCD.pdf'
  );
  assert.equal(sanitizePdfText('₹25,000 · Phase — 1'), 'INR 25,000 | Phase - 1');

  const draft = {
    ...createEmptyClientDraft(),
    fullName: 'Ananya Deshpande',
    mobileWhatsapp: '9845077889',
    email: 'ananya@coastalstudios.in',
    businessName: 'Coastal Architecture Studios',
    businessTagline: 'Sustainable tropical architecture in Karnataka',
    cityVillageAddress: 'Gokarna, Karnataka',
    websiteCategory: 'travel_hotel' as const,
  };
  const brief = generateClientBrief(draft);
  const pdfDoc = generateClientSpecificationPdfDoc({
    requestId: 'YBF-REQ-2026-PDF2',
    submittedAt: '2026-07-10T11:30:00.000Z',
    status: 'New',
    payload: draft,
    brief,
  });

  assert.equal(pdfDoc.getNumberOfPages(), 2);
});


