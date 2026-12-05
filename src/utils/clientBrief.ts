import {
  ANIMATION_EFFECT_OPTIONS,
  BUDGET_RANGE_OPTIONS,
  COLOR_PALETTE_OPTIONS,
  CORNER_STYLE_OPTIONS,
  EXPECTED_TIMELINE_OPTIONS,
  FONT_STYLE_OPTIONS,
  FOOTER_STYLE_OPTIONS,
  HEADER_STYLE_OPTIONS,
  HERO_STYLE_OPTIONS,
  HOME_SECTION_BLOCK_OPTIONS,
  MUST_HAVE_FEATURE_OPTIONS,
  PREFERRED_CONTACT_OPTIONS,
  TARGET_CUSTOMER_OPTIONS,
  VISUAL_STYLE_OPTIONS,
  WEBSITE_CATEGORY_OPTIONS,
  WEBSITE_LANGUAGE_OPTIONS,
  WEBSITE_PAGE_OPTIONS,
  WEBSITE_THEME_OPTIONS,
  YOUBEEFORGE_INFO,
} from '../data/portalOptions';
import type {
  BriefColorSwatch,
  BriefLayoutBlockItem,
  ClientRequestDraft,
  GeneratedClientBrief,
  SubmittedClientRequest,
} from '../types/portal';
import { computeLayoutEstimate, normalizeHexColor } from './portalStorage';

const REQUEST_ID_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * Generates a clean, readable unique request ID: YBF-REQ-2026-XXXX
 */
export function generateRequestId(now: Date = new Date()): string {
  const year = now.getFullYear();
  let suffix = '';
  const cryptoObj =
    typeof globalThis !== 'undefined' && 'crypto' in globalThis
      ? globalThis.crypto
      : undefined;

  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const bytes = new Uint8Array(4);
    cryptoObj.getRandomValues(bytes);
    for (let i = 0; i < 4; i++) {
      suffix += REQUEST_ID_ALPHABET[bytes[i] % REQUEST_ID_ALPHABET.length];
    }
  } else {
    for (let i = 0; i < 4; i++) {
      suffix +=
        REQUEST_ID_ALPHABET[
          Math.floor(Math.random() * REQUEST_ID_ALPHABET.length)
        ];
    }
  }

  return `YBF-REQ-${year}-${suffix}`;
}

export function formatSubmissionDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return 'Today';
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Today';
  }
}

export function formatSubmissionDateTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return 'Just now';
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return 'Just now';
  }
}

function joinNaturalList(items: string[], maxItems = 4): string {
  const clean = items.map((s) => s.trim()).filter(Boolean);
  if (clean.length === 0) return '';
  const shown = clean.slice(0, maxItems);
  const remaining = clean.length - shown.length;
  if (shown.length === 1) return shown[0];
  if (remaining > 0) {
    return `${shown.join(', ')}, and ${remaining} more`;
  }
  return `${shown.slice(0, -1).join(', ')} and ${shown[shown.length - 1]}`;
}

/**
 * Auto-Generated Plain-English Brief Summary Engine.
 * Reads all selections from Steps 1–4 and compiles:
 *  A. Quick-Glance Spec (Project Type, Pages, Theme & Color Swatches, Visual Style,
 *     Layout Sequence, Animations, Must-Have Features, Budget & Timeline)
 *  B. Concise 4–6 line Executive Summary paragraph for YOGESH V NAIK.
 */
export function generateClientBrief(
  requestData: ClientRequestDraft
): GeneratedClientBrief {
  const projectType =
    requestData.websiteCategory === 'other_custom'
      ? requestData.customCategoryName.trim() || 'Custom Business Website'
      : WEBSITE_CATEGORY_OPTIONS.find((c) => c.id === requestData.websiteCategory)
          ?.label || 'Business Website (Category Pending)';

  const preferredContactLabel =
    PREFERRED_CONTACT_OPTIONS.find((p) => p.id === requestData.preferredContact)
      ?.label || 'WhatsApp';

  const targetCustomersLabel =
    TARGET_CUSTOMER_OPTIONS.find((t) => t.id === requestData.targetCustomers)
      ?.label || 'Local Village / Town';

  const languagesList = requestData.websiteLanguages.map((langId) => {
    if (langId === 'other_bilingual' && requestData.otherLanguageNote.trim()) {
      return `Other / Bilingual (${requestData.otherLanguageNote.trim()})`;
    }
    return (
      WEBSITE_LANGUAGE_OPTIONS.find((l) => l.id === langId)?.label || langId
    );
  });
  if (languagesList.length === 0) {
    languagesList.push('English');
  }

  const timelineLabel =
    EXPECTED_TIMELINE_OPTIONS.find((t) => t.id === requestData.expectedTimeline)
      ?.label || 'Standard (2–3 Weeks)';

  const budgetLabel =
    BUDGET_RANGE_OPTIONS.find((b) => b.id === requestData.budgetRange)?.label ||
    'Not Sure — Suggest Best Option';

  // Step 3 visual identity
  const themeLabel =
    WEBSITE_THEME_OPTIONS.find(
      (t) => t.id === requestData.styleConfig.themePreference
    )?.label || 'Pure Dark / OLED Mode';

  const paletteMeta =
    COLOR_PALETTE_OPTIONS.find(
      (p) => p.id === requestData.styleConfig.paletteId
    ) || COLOR_PALETTE_OPTIONS[0];

  const isCustomPalette = requestData.styleConfig.useCustomColors;
  const colorPaletteName = isCustomPalette
    ? 'Custom Brand Colors'
    : paletteMeta.name;

  const swatches: BriefColorSwatch[] = isCustomPalette
    ? [
        {
          label: 'Primary Brand',
          hex: normalizeHexColor(
            requestData.styleConfig.customColors.primary,
            paletteMeta.primary
          ),
        },
        {
          label: 'Accent / CTA',
          hex: normalizeHexColor(
            requestData.styleConfig.customColors.accent,
            paletteMeta.accent
          ),
        },
        {
          label: 'Background Tint',
          hex: normalizeHexColor(
            requestData.styleConfig.customColors.backgroundTint,
            paletteMeta.darkBg
          ),
        },
      ]
    : [
        {
          label: 'Primary Brand',
          hex: paletteMeta.primary.toUpperCase(),
        },
        {
          label: 'Accent / CTA',
          hex: paletteMeta.accent.toUpperCase(),
        },
        {
          label: 'Light Surface',
          hex: paletteMeta.lightBg.toUpperCase(),
        },
        {
          label: 'Dark Surface',
          hex: paletteMeta.darkBg.toUpperCase(),
        },
      ];

  const fontStyleLabel =
    FONT_STYLE_OPTIONS.find((f) => f.id === requestData.styleConfig.fontStyle)
      ?.label || 'Clean & Modern';

  const visualStyles = requestData.styleConfig.visualStyles.map(
    (vId) =>
      VISUAL_STYLE_OPTIONS.find((v) => v.id === vId)?.label || vId
  );

  const cornerStyleLabel =
    CORNER_STYLE_OPTIONS.find(
      (c) => c.id === requestData.styleConfig.cornerStyle
    )?.label || 'Soft Rounded';

  // Step 4 pages, layout sequence & animations
  const pagesList = requestData.layoutConfig.selectedPages.map(
    (pageId) =>
      WEBSITE_PAGE_OPTIONS.find((p) => p.id === pageId)?.label || pageId
  );

  const headerStyleLabel =
    HEADER_STYLE_OPTIONS.find(
      (h) => h.id === requestData.layoutConfig.headerStyle
    )?.label || 'Classic Top Menu';

  const heroStyleLabel =
    HERO_STYLE_OPTIONS.find((h) => h.id === requestData.layoutConfig.heroStyle)
      ?.label || 'Split Text + Image';

  const footerStyleLabel =
    FOOTER_STYLE_OPTIONS.find(
      (f) => f.id === requestData.layoutConfig.footerStyle
    )?.label || 'Detailed Multi-Column + Map';

  const layoutSequence: BriefLayoutBlockItem[] = requestData.layoutConfig.sections
    .filter((s) => s.enabled)
    .map((s, idx) => {
      const meta = HOME_SECTION_BLOCK_OPTIONS.find((opt) => opt.id === s.id);
      let variantLabel: string | undefined;
      if (s.id === 'header_nav') variantLabel = headerStyleLabel;
      if (s.id === 'hero_banner') variantLabel = heroStyleLabel;
      if (s.id === 'footer_section') variantLabel = footerStyleLabel;
      return {
        order: idx + 1,
        id: s.id,
        label: meta?.label || s.id,
        variantLabel,
      };
    });

  const selectedAnimations = requestData.layoutConfig.animations.map(
    (aId) =>
      ANIMATION_EFFECT_OPTIONS.find((a) => a.id === aId)?.label || aId
  );

  const mustHaveFeatures = requestData.selectedFeatures.map(
    (fId) =>
      MUST_HAVE_FEATURE_OPTIONS.find((f) => f.id === fId)?.label || fId
  );

  const layoutEstimate = computeLayoutEstimate(requestData.layoutConfig);

  // Build crisp 4–6 line human-readable Executive Summary
  const clientName = requestData.fullName.trim() || 'The client';
  const businessName = requestData.businessName.trim() || 'their business';
  const locationPart = requestData.cityVillageAddress.trim()
    ? ` based in ${requestData.cityVillageAddress.trim()}`
    : '';
  const storySnippet = requestData.businessStory.trim()
    ? ` In their own words, the goal is: "${requestData.businessStory.trim().slice(0, 180)}${
        requestData.businessStory.trim().length > 180 ? '...' : ''
      }"`
    : '';

  const featuresText =
    mustHaveFeatures.length > 0
      ? joinNaturalList(mustHaveFeatures, 4)
      : 'core business showcase and direct contact actions';

  const animText =
    selectedAnimations.length > 0
      ? joinNaturalList(selectedAnimations, 3)
      : 'clean standard transitions';

  const primaryHex = swatches[0]?.hex || '#D97706';
  const accentHex = swatches[1]?.hex || '#F59E0B';
  const domainNote =
    requestData.hasDomain === 'yes' && requestData.domainName.trim()
      ? `They already own the domain ${requestData.domainName.trim()}`
      : 'They need guidance on domain setup';
  const logoNote =
    requestData.hasLogo === 'yes'
      ? requestData.logoDataUrl
        ? 'and have uploaded their logo.'
        : 'and have an existing logo ready to share.'
      : 'and will need YouBeeForge to design a clean logo.';

  const executiveSummary = [
    `${clientName} is requesting a ${layoutEstimate.complexity.toLowerCase()}-tier ${projectType} website for ${businessName}${locationPart}, targeting ${targetCustomersLabel.toLowerCase()} customers in ${joinNaturalList(languagesList, 3)}.${storySnippet}`,
    `For visual branding, they prefer ${themeLabel} using ${colorPaletteName} (${primaryHex} primary / ${accentHex} accent) paired with ${fontStyleLabel} typography and ${cornerStyleLabel.toLowerCase()} corners.`,
    `The planned architecture spans ${pagesList.length} page${pagesList.length === 1 ? '' : 's'} (${joinNaturalList(pagesList, 4)}) with ${layoutSequence.length} ordered home sections featuring a ${headerStyleLabel} header, ${heroStyleLabel} hero banner, and ${footerStyleLabel} footer.`,
    `Key functional priorities include ${featuresText}, enhanced with ${layoutEstimate.animationLevel.toLowerCase()}-tier motion (${animText}).`,
    `${domainNote} ${logoNote} Target delivery is ${timelineLabel} within a comfort budget of ${budgetLabel}, with preferred follow-up via ${preferredContactLabel}.`,
  ].join(' ');

  return {
    quickGlance: {
      projectType,
      pagesList,
      themeLabel,
      colorPaletteName,
      isCustomPalette,
      swatches,
      fontStyleLabel,
      visualStyles,
      cornerStyleLabel,
      headerStyleLabel,
      heroStyleLabel,
      footerStyleLabel,
      layoutSequence,
      selectedAnimations,
      mustHaveFeatures,
      budgetLabel,
      timelineLabel,
      targetCustomersLabel,
      languagesList,
      preferredContactLabel,
      animationLevel: layoutEstimate.animationLevel,
      complexity: layoutEstimate.complexity,
    },
    executiveSummary,
  };
}

/**
 * Builds a clean, pre-filled WhatsApp confirmation URL targeting YouBeeForge (+91 8088577045).
 */
export function buildWhatsAppConfirmationUrl(
  request: SubmittedClientRequest
): string {
  const { payload, brief, requestId } = request;
  const q = brief.quickGlance;
  const swatchSummary = q.swatches.map((s) => `${s.label}: ${s.hex}`).join(', ');
  const layoutTop = q.layoutSequence
    .slice(0, 8)
    .map((b) => `${b.order}. ${b.label}`)
    .join('\n');
  const remainingBlocks =
    q.layoutSequence.length > 8
      ? `\n...and ${q.layoutSequence.length - 8} more blocks`
      : '';

  const lines = [
    `Hello ${YOUBEEFORGE_INFO.studioName} (${YOUBEEFORGE_INFO.ownerName}),`,
    `I just submitted my Website Request Blueprint!`,
    '',
    `*Request ID:* ${requestId}`,
    `*Client:* ${payload.fullName.trim()} (${payload.mobileWhatsapp.trim()})`,
    `*Business:* ${payload.businessName.trim()}${
      payload.cityVillageAddress.trim()
        ? ` — ${payload.cityVillageAddress.trim()}`
        : ''
    }`,
    `*Category:* ${q.projectType}`,
    `*Languages:* ${q.languagesList.join(', ')}`,
    `*Theme & Colors:* ${q.themeLabel} | ${q.colorPaletteName} (${swatchSummary})`,
    `*Font & Corners:* ${q.fontStyleLabel} | ${q.cornerStyleLabel}`,
    `*Pages (${q.pagesList.length}):* ${q.pagesList.join(', ')}`,
    `*Must-Have Features (${q.mustHaveFeatures.length}):* ${
      q.mustHaveFeatures.length > 0
        ? q.mustHaveFeatures.join(', ')
        : 'Standard business features'
    }`,
    `*Home Layout (${q.layoutSequence.length} blocks):*\n${layoutTop}${remainingBlocks}`,
    `*Animations:* ${
      q.selectedAnimations.length > 0
        ? q.selectedAnimations.join(', ')
        : 'Standard smooth transitions'
    }`,
    `*Timeline:* ${q.timelineLabel}`,
    `*Budget Comfort:* ${q.budgetLabel}`,
    `*Portal:* ${YOUBEEFORGE_INFO.websiteUrl}`,
    '',
    `Please review my blueprint and share the next steps.`,
  ];

  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${YOUBEEFORGE_INFO.whatsappDigits}?text=${text}`;
}
