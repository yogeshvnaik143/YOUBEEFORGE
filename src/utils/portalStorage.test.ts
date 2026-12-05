import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANATOMY_ZONE_OPTIONS,
  ANIMATION_EFFECT_OPTIONS,
  BUDGET_RANGE_OPTIONS,
  COLOR_PALETTE_OPTIONS,
  CORNER_STYLE_OPTIONS,
  createDefaultLayoutConfig,
  createEmptyClientDraft,
  FONT_STYLE_OPTIONS,
  HOME_SECTION_BLOCK_OPTIONS,
  MUST_HAVE_FEATURE_OPTIONS,
  VISUAL_STYLE_OPTIONS,
  WEBSITE_CATEGORY_OPTIONS,
  WEBSITE_PAGE_OPTIONS,
  WEBSITE_THEME_OPTIONS,
  WIZARD_STEPS,
} from '../data/portalOptions';
import {
  computeLayoutEstimate,
  getReadableTextOnHex,
  normalizeClientDraft,
  normalizeHexColor,
  normalizeLayoutConfig,
  normalizeStyleConfig,
  validateStep1,
} from './portalStorage';

test('portal options include 5 wizard steps, 11 website categories, 10 features, 5 budget presets, and all Step 3 & Step 4 visual catalogs', () => {
  assert.equal(WIZARD_STEPS.length, 5);
  assert.equal(WEBSITE_CATEGORY_OPTIONS.length, 11);
  assert.equal(MUST_HAVE_FEATURE_OPTIONS.length, 10);
  assert.equal(BUDGET_RANGE_OPTIONS.length, 5);
  assert.equal(WEBSITE_THEME_OPTIONS.length, 3);
  assert.equal(COLOR_PALETTE_OPTIONS.length, 10);
  assert.equal(FONT_STYLE_OPTIONS.length, 4);
  assert.equal(VISUAL_STYLE_OPTIONS.length, 6);
  assert.equal(CORNER_STYLE_OPTIONS.length, 3);
  assert.equal(ANATOMY_ZONE_OPTIONS.length, 6);
  assert.equal(WEBSITE_PAGE_OPTIONS.length, 10);
  assert.equal(HOME_SECTION_BLOCK_OPTIONS.length, 13);
  assert.equal(ANIMATION_EFFECT_OPTIONS.length, 10);
});

test('validateStep1 enforces required fullName, mobileWhatsapp, and businessName', () => {
  const empty = createEmptyClientDraft();
  const invalid = validateStep1(empty);
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.mobileWhatsapp);
  assert.ok(invalid.errors.businessName);

  const valid = validateStep1({
    ...empty,
    fullName: 'Ramesh Shetty',
    mobileWhatsapp: '+91 9845011223',
    businessName: 'Coastal Organic Spices',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('normalizeClientDraft recovers cleanly from partial saved drafts and blocks unsafe logo URLs', () => {
  const normalized = normalizeClientDraft({
    fullName: 'Anita Naik',
    businessName: 'Karwar Bakery',
    hasDomain: 'yes',
    domainName: 'karwarbakery.in',
    logoDataUrl: 'javascript:alert(1)',
    websiteLanguages: ['english', 'kannada'],
    socialLinks: { instagram: '@karwarbakery' },
    styleConfig: {
      themePreference: 'both',
      paletteId: 'ocean_teal',
      useCustomColors: true,
      customColors: {
        primary: '#0f766e',
        accent: '#f59',
        backgroundTint: 'not-a-color',
      },
      fontStyle: 'classic_trustworthy',
      visualStyles: ['real_business_photos', 'indian_festive_touch', 'invalid_id'],
      cornerStyle: 'fully_pill',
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
      animations: ['typing_headline', 'number_counters', 'bogus_anim'],
    },
  });

  assert.equal(normalized.fullName, 'Anita Naik');
  assert.equal(normalized.hasDomain, 'yes');
  assert.equal(normalized.domainName, 'karwarbakery.in');
  assert.equal(normalized.logoDataUrl, null);
  assert.deepEqual(normalized.websiteLanguages, ['english', 'kannada']);
  assert.equal(normalized.socialLinks.instagram, '@karwarbakery');
  assert.equal(normalized.socialLinks.facebook, '');
  assert.equal(normalized.styleConfig.themePreference, 'both');
  assert.equal(normalized.styleConfig.paletteId, 'ocean_teal');
  assert.equal(normalized.styleConfig.useCustomColors, true);
  assert.equal(normalized.styleConfig.customColors.primary, '#0F766E');
  assert.equal(normalized.styleConfig.customColors.accent, '#FF5599');
  assert.equal(normalized.styleConfig.customColors.backgroundTint, '#09090B');
  assert.equal(normalized.styleConfig.fontStyle, 'classic_trustworthy');
  assert.deepEqual(normalized.styleConfig.visualStyles, [
    'real_business_photos',
    'indian_festive_touch',
  ]);
  assert.equal(normalized.styleConfig.cornerStyle, 'fully_pill');
  // Home page always restored & custom section order preserved with all 13 blocks present
  assert.deepEqual(normalized.layoutConfig.selectedPages, ['home', 'about', 'faq']);
  assert.equal(normalized.layoutConfig.sections.length, 13);
  assert.equal(normalized.layoutConfig.sections[0].id, 'hero_banner');
  assert.equal(normalized.layoutConfig.sections[1].id, 'header_nav');
  assert.equal(normalized.layoutConfig.headerStyle, 'centered_logo');
  assert.equal(normalized.layoutConfig.heroStyle, 'video_slider');
  assert.equal(normalized.layoutConfig.footerStyle, 'simple_one_row');
  assert.deepEqual(normalized.layoutConfig.animations, [
    'typing_headline',
    'number_counters',
  ]);
});

test('hex normalization, contrast helper, and Step 4 smart auto-estimator compute accurate tiers', () => {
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
    selectedPages: ['home', 'about', 'services_products', 'gallery', 'contact_map', 'pricing_packages', 'faq'],
    sections: createDefaultLayoutConfig().sections.map((s) => ({
      ...s,
      enabled: true,
    })),
    animations: [
      'fade_slide_in',
      'card_hover_tilt_3d',
      'parallax_depth',
      'glassmorphism',
      'shimmer_buttons',
    ],
  });
  assert.equal(advanced.animationLevel, 'Rich');
  assert.equal(advanced.complexity, 'Advanced');
});

test('Part 4 brief generator, request ID, WhatsApp link builder, and webhook URL validator work accurately', async () => {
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
    mobileWhatsapp: '+91 9845123456',
    businessName: 'Gokarna Coastal Homestay',
    cityVillageAddress: 'Main Beach Road, Gokarna',
    websiteCategory: 'travel_hotel' as const,
    businessStory: 'Family-run beachside homestay with 8 AC rooms and local cab tours.',
    targetCustomers: 'all_india' as const,
    websiteLanguages: ['english' as const, 'kannada' as const],
    expectedTimeline: 'urgent_1_week' as const,
    budgetRange: '10k_20k' as const,
    hasDomain: 'yes' as const,
    domainName: 'gokarnacoastal.in',
  };

  const brief = generateClientBrief(draft);
  assert.equal(brief.quickGlance.projectType, 'Travel, Taxi & Hotel');
  assert.ok(brief.quickGlance.swatches.length >= 3);
  assert.ok(brief.quickGlance.layoutSequence.length > 0);
  assert.match(brief.executiveSummary, /Suresh Hegde/);
  assert.match(brief.executiveSummary, /Gokarna Coastal Homestay/);
  assert.match(brief.executiveSummary, /gokarnacoastal\.in/);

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
  assert.ok(decoded.includes('Gokarna Coastal Homestay'));
  assert.ok(decoded.includes('Travel, Taxi & Hotel'));

  assert.equal(isValidWebhookUrl('https://formspree.io/f/abcd1234'), true);
  assert.equal(isValidWebhookUrl('javascript:alert(1)'), false);
  assert.equal(isValidWebhookUrl('not-a-url'), false);
});

test('Part 5 demo requests, Developer/AI Build Prompt generator, safe contact links, and JSON backup round-trip work cleanly', async () => {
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

  // Verify Master Build Prompt includes all key client specs & hex swatches
  const prompt = generateDeveloperBuildPrompt(demos[0]);
  assert.ok(prompt.includes('Karwar & Gokarna Coastal Travels'));
  assert.ok(prompt.includes('#0F766E'));
  assert.ok(prompt.includes('EXACT HOME PAGE SECTION ORDER'));
  assert.ok(prompt.includes('Floating Bar'));
  assert.ok(prompt.includes('Full Photo'));

  // Safe social / phone link helpers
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

  // JSON Backup export -> import round-trip
  const backupJson = serializeRequestsBackupJson(demos);
  const restored = parseRequestsBackupJson(backupJson, generateClientBrief);
  assert.equal(restored.ok, true);
  assert.equal(restored.requests?.length, 3);
  assert.equal(restored.requests?.[1].quotedAmountInr, '18500');

  // Reject malformed backup JSON
  const bad = parseRequestsBackupJson('{"not":"requests"}', generateClientBrief);
  assert.equal(bad.ok, false);
});

test('strict URL path routing isolates /admin from public / client app and includes Vercel URL in WhatsApp confirmation', async () => {
  const { resolveAppRoute } = await import('./routing');
  const { buildWhatsAppConfirmationUrl, generateClientBrief } = await import('./clientBrief');

  assert.equal(resolveAppRoute('/'), 'client');
  assert.equal(resolveAppRoute('/unknown-page'), 'client');
  assert.equal(resolveAppRoute('/admin/settings'), 'client');
  assert.equal(resolveAppRoute('/admin'), 'admin');
  assert.equal(resolveAppRoute('/admin/'), 'admin');

  const draft = {
    ...createEmptyClientDraft(),
    fullName: 'Test Client',
    mobileWhatsapp: '+91 9845000001',
    businessName: 'Test Studio',
  };
  const brief = generateClientBrief(draft);
  const waUrl = buildWhatsAppConfirmationUrl({
    requestId: 'YBF-REQ-2026-TEST',
    submittedAt: '2026-06-15T10:00:00Z',
    status: 'New',
    payload: draft,
    brief,
  });
  const decoded = decodeURIComponent(waUrl.split('text=')[1]);
  assert.ok(decoded.includes('https://youbeeforge.vercel.app/'));
});

test('Cloud Sync API helpers validate PIN in constant time, guard DATABASE_URL, enforce public/admin field rules, and map PostgreSQL rows cleanly', async () => {
  const {
    verifyPinConstantTime,
    isValidPostgresUrl,
    sanitizeDatabaseUrl,
    validateCreateRequestBody,
    validatePatchRequestBody,
  } = await import('../../api/requests');
  const { mapDbRowToSubmittedRequest } = await import('./cloudSync');

  // DATABASE_URL validation rejects PINs, placeholders, and non-postgres schemes
  assert.equal(isValidPostgresUrl('1334'), false);
  assert.equal(isValidPostgresUrl(''), false);
  assert.equal(isValidPostgresUrl('postgresql://...'), false);
  assert.equal(isValidPostgresUrl('https://youbeeforge.vercel.app'), false);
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

  // Constant-time PIN verification
  assert.equal(verifyPinConstantTime('1334', '1334'), true);
  assert.equal(verifyPinConstantTime('0000', '1334'), false);
  assert.equal(verifyPinConstantTime('13345', '1334'), false);
  assert.equal(verifyPinConstantTime('', '1334'), false);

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

  // Admin-authenticated POST preserves restored status/quote/notes
  const adminValid = validateCreateRequestBody(
    {
      id: 'YBF-REQ-2026-CLD2',
      client_name: 'Deepak Kamat',
      business_name: 'Kamat Spices Hub',
      phone: '+91 98450 11223',
      status: 'Quoted',
      quoted_amount: '15000',
      admin_notes: 'Sent PDF quote',
    },
    { allowAdminFields: true }
  );
  assert.equal(adminValid.ok, true);
  if (adminValid.ok) {
    assert.equal(adminValid.data.status, 'Quoted');
    assert.equal(adminValid.data.quotedAmount, '15000');
    assert.equal(adminValid.data.adminNotes, 'Sent PDF quote');
  }

  // Missing required fields rejected
  assert.equal(validateCreateRequestBody({}).ok, false);
  assert.equal(
    validateCreateRequestBody({
      client_name: 'Test',
      business_name: 'Shop',
      phone: '123',
    }).ok,
    false
  );

  // PATCH validation
  assert.equal(
    validatePatchRequestBody({ id: 'YBF-REQ-2026-CLD1', status: 'In Progress' }).ok,
    true
  );
  assert.equal(
    validatePatchRequestBody({ id: 'YBF-REQ-2026-CLD1', status: 'BogusStatus' }).ok,
    false
  );
  assert.equal(validatePatchRequestBody({ status: 'Quoted' }).ok, false);

  // DB JSONB row -> SubmittedClientRequest mapping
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
        mobileWhatsapp: '+91 98451 55443',
        websiteCategory: 'travel_hotel',
      },
    },
  });
  assert.ok(mapped);
  assert.equal(mapped.requestId, 'YBF-REQ-2026-SYNC');
  assert.equal(mapped.status, 'Quoted');
  assert.equal(mapped.quotedAmountInr, '12500');
  assert.equal(mapped.adminNotes, 'Follow up Friday');
  assert.equal(mapped.brief.quickGlance.projectType, 'Travel, Taxi & Hotel');
});




