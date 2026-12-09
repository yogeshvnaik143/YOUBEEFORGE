import {
  ANIMATION_EFFECT_OPTIONS,
  BUDGET_RANGE_OPTIONS,
  COLOR_PALETTE_OPTIONS,
  CORNER_STYLE_OPTIONS,
  DARK_SUB_MODE_OPTIONS,
  DELIVERY_TIMELINE_OPTIONS,
  FONT_STYLE_OPTIONS,
  FOOTER_STYLE_OPTIONS,
  HEADER_STYLE_OPTIONS,
  HERO_STYLE_OPTIONS,
  HOME_SECTION_BLOCK_OPTIONS,
  LIGHT_SUB_MODE_OPTIONS,
  MUST_HAVE_FEATURE_OPTIONS,
  TARGET_CUSTOMER_OPTIONS,
  VISUAL_STYLE_OPTIONS,
  WEBSITE_CATEGORY_OPTIONS,
  WEBSITE_LANGUAGE_OPTIONS,
  WEBSITE_PAGE_OPTIONS,
  WEBSITE_THEME_OPTIONS,
  YOUBEEFORGE_INFO,
} from '../data/portalOptions';
import {
  getBudgetBandLabel,
  getDeliveryApproachLabel,
  getDeliveryUrgencyLabel,
} from '../data/discoveryPass4Options';
import type {
  BriefColorSwatch,
  BriefLayoutBlockEntry,
  ClientRequestDraft,
  GeneratedClientBrief,
  SubmittedClientRequest,
} from '../types/portal';
import { computeLayoutEstimate, formatIndianPhoneDisplay } from './portalStorage';

const SAFE_ID_CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function generateRequestId(now = new Date()): string {
  const year = now.getFullYear();
  let code = '';
  for (let i = 0; i < 4; i += 1) {
    const idx = Math.floor(Math.random() * SAFE_ID_CHARS.length);
    code += SAFE_ID_CHARS[idx];
  }
  return `YBF-REQ-${year}-${code}`;
}

export function formatSubmissionDate(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

export function formatSubmissionDateTime(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoDate;
  }
}

export function formatTargetLaunchDate(isoDate?: string): string {
  const cleaned = (isoDate || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) return '';
  try {
    const [y, m, d] = cleaned.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    if (Number.isNaN(dt.getTime())) return cleaned;
    return dt.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return cleaned;
  }
}

export function formatBudgetDisplay(draft: ClientRequestDraft): string {
  const bandId = draft.discovery?.c43?.estimatedBudgetBand;
  if (bandId) {
    return getBudgetBandLabel(bandId);
  }
  if (draft.budgetRange === 'custom_budget') {
    const rawDigits = (draft.customBudgetInr || '').replace(/[^\d]/g, '');
    if (rawDigits) {
      const numeric = Number(rawDigits);
      if (Number.isFinite(numeric) && numeric > 0) {
        const formatted = new Intl.NumberFormat('en-IN', {
          maximumFractionDigits: 0,
        }).format(numeric);
        return `Custom Budget (₹${formatted})`;
      }
    }
    return 'Custom Budget / Request Estimate';
  }
  return (
    BUDGET_RANGE_OPTIONS.find((b) => b.id === draft.budgetRange)?.label ||
    'Custom Budget / Request Estimate'
  );
}

export function buildAutoExecutiveSummary(draft: ClientRequestDraft): string {
  const categoryObj = WEBSITE_CATEGORY_OPTIONS.find(
    (c) => c.id === draft.websiteCategory
  );
  const projectType = categoryObj?.label || 'Custom Web Application';

  const themeObj = WEBSITE_THEME_OPTIONS.find(
    (t) => t.id === draft.styleConfig.themePreference
  );
  const darkSubObj = DARK_SUB_MODE_OPTIONS.find(
    (s) => s.id === draft.styleConfig.darkSubMode
  );
  const lightSubObj = LIGHT_SUB_MODE_OPTIONS.find(
    (s) => s.id === draft.styleConfig.lightSubMode
  );
  const themeLabel =
    draft.styleConfig.themePreference === 'both'
      ? `Dual Mode (${darkSubObj?.label || 'OLED Dark'} + ${lightSubObj?.label || 'OLED Light'})`
      : draft.styleConfig.themePreference === 'dark'
      ? darkSubObj?.label || themeObj?.label || 'OLED Dark'
      : lightSubObj?.label || themeObj?.label || 'OLED Light';

  const fontObj = FONT_STYLE_OPTIONS.find(
    (f) => f.id === draft.styleConfig.fontStyle
  );
  const fontLabel = fontObj ? `${fontObj.name} (${fontObj.pairingLabel})` : 'Geometric Tech';

  const pagesList = draft.layoutConfig.selectedPages.map(
    (id) => WEBSITE_PAGE_OPTIONS.find((p) => p.id === id)?.label || id
  );

  const customPages = draft.discovery?.c26?.customPages || [];
  const allPages = [...pagesList, ...customPages.filter(Boolean)];

  const mustHaveFeatures = draft.selectedFeatures.map(
    (id) => MUST_HAVE_FEATURE_OPTIONS.find((f) => f.id === id)?.label || id
  );

  const urgencyId = draft.discovery?.c44?.deliveryUrgency;
  const approachId = draft.discovery?.c44?.deliveryApproach;
  const timelineLabel = urgencyId
    ? `${getDeliveryUrgencyLabel(urgencyId)}${approachId ? ` · ${getDeliveryApproachLabel(approachId)}` : ''}`
    : DELIVERY_TIMELINE_OPTIONS.find((t) => t.id === draft.expectedTimeline)
        ?.label || 'Standard (2–3 Weeks)';
  const launchDateFormatted = formatTargetLaunchDate(draft.targetLaunchDate);
  const budgetLabel = formatBudgetDisplay(draft);

  const languagesList = draft.websiteLanguages.map((id) =>
    id === 'other' && draft.websiteLanguageOther.trim()
      ? draft.websiteLanguageOther.trim()
      : WEBSITE_LANGUAGE_OPTIONS.find((l) => l.id === id)?.label || id
  );

  const clientName = draft.fullName.trim() || 'Client Stakeholder';
  const businessName = draft.businessName.trim() || 'Target Organization';
  const locationText = draft.cityVillageAddress.trim()
    ? ` (${draft.cityVillageAddress.trim()})`
    : '';
  const domainClause =
    draft.hasDomain === 'yes' && draft.domainName.trim()
      ? `Domain configured: ${draft.domainName.trim()}.`
      : 'Domain procurement and DNS provisioning required.';
  const featuresClause =
    mustHaveFeatures.length > 0
      ? `Core functional modules: ${mustHaveFeatures.slice(0, 5).join(', ')}.`
      : 'Core functional modules: responsive architecture and direct conversion routing.';
  const scheduleClause = launchDateFormatted
    ? `Delivery target: ${timelineLabel} (Target Launch: ${launchDateFormatted}) | Budget allocation: ${budgetLabel}.`
    : `Delivery target: ${timelineLabel} | Budget allocation: ${budgetLabel}.`;

  return [
    `${clientName} has commissioned a ${projectType} specification for ${businessName}${locationText}.`,
    `Architecture scope spans ${allPages.length} pages (${allPages.join(', ')}) engineered in ${themeLabel} with ${fontLabel} typography across ${languagesList.join(', ')}.`,
    `${featuresClause} ${domainClause}`,
    scheduleClause,
  ].join(' ');
}

export function generateClientBrief(
  draft: ClientRequestDraft
): GeneratedClientBrief {
  const categoryObj = WEBSITE_CATEGORY_OPTIONS.find(
    (c) => c.id === draft.websiteCategory
  );
  const projectType = categoryObj?.label || 'Custom Web Application';

  const themeObj = WEBSITE_THEME_OPTIONS.find(
    (t) => t.id === draft.styleConfig.themePreference
  );
  const themeLabel = themeObj?.label || 'Dark Mode';

  const darkSubObj =
    DARK_SUB_MODE_OPTIONS.find((s) => s.id === draft.styleConfig.darkSubMode) ||
    DARK_SUB_MODE_OPTIONS[0];
  const lightSubObj =
    LIGHT_SUB_MODE_OPTIONS.find(
      (s) => s.id === draft.styleConfig.lightSubMode
    ) || LIGHT_SUB_MODE_OPTIONS[0];

  const isDualTheme = draft.styleConfig.themePreference === 'both';
  const darkSubModeLabel =
    draft.styleConfig.themePreference === 'dark' || isDualTheme
      ? darkSubObj.label
      : undefined;
  const lightSubModeLabel =
    draft.styleConfig.themePreference === 'light' || isDualTheme
      ? lightSubObj.label
      : undefined;

  let colorPaletteName = '';
  let swatches: BriefColorSwatch[] = [];
  let darkSwatches: BriefColorSwatch[] | undefined;
  let lightSwatches: BriefColorSwatch[] | undefined;

  if (isDualTheme) {
    const darkPalette =
      COLOR_PALETTE_OPTIONS.find(
        (p) => p.id === draft.styleConfig.darkPaletteId
      ) || COLOR_PALETTE_OPTIONS[0];
    const matchedLightPalette = COLOR_PALETTE_OPTIONS.find(
      (p) => p.id === draft.styleConfig.lightPaletteId
    );
    const lightPalette =
      matchedLightPalette ||
      COLOR_PALETTE_OPTIONS.find((p) => p.id !== darkPalette.id) ||
      COLOR_PALETTE_OPTIONS[1] ||
      COLOR_PALETTE_OPTIONS[0];

    const darkName = draft.styleConfig.useCustomDarkColors
      ? 'Custom Dark'
      : darkPalette.name;
    const lightName = draft.styleConfig.useCustomLightColors
      ? 'Custom Light'
      : lightPalette.name;
    colorPaletteName = `Dark: ${darkName} · Light: ${lightName}`;

    darkSwatches = draft.styleConfig.useCustomDarkColors
      ? [
          { label: 'Dark Primary', hex: draft.styleConfig.customDarkColors.primary },
          { label: 'Dark Accent', hex: draft.styleConfig.customDarkColors.accent },
          { label: 'Dark Canvas', hex: draft.styleConfig.customDarkColors.backgroundTint },
        ]
      : [
          { label: 'Dark Primary', hex: darkPalette.primary },
          { label: 'Dark Accent', hex: darkPalette.accent },
          { label: `${darkSubObj.label} Canvas`, hex: darkSubObj.canvasHex },
        ];

    lightSwatches = draft.styleConfig.useCustomLightColors
      ? [
          { label: 'Light Primary', hex: draft.styleConfig.customLightColors.primary },
          { label: 'Light Accent', hex: draft.styleConfig.customLightColors.accent },
          { label: 'Light Canvas', hex: draft.styleConfig.customLightColors.backgroundTint },
        ]
      : [
          { label: 'Light Primary', hex: lightPalette.primary },
          { label: 'Light Accent', hex: lightPalette.accent },
          { label: `${lightSubObj.label} Canvas`, hex: lightSubObj.canvasHex },
        ];

    swatches = [...darkSwatches, ...lightSwatches];
  } else {
    const isLightOnly = draft.styleConfig.themePreference === 'light';
    const activePaletteId = isLightOnly
      ? draft.styleConfig.lightPaletteId || draft.styleConfig.paletteId
      : draft.styleConfig.darkPaletteId || draft.styleConfig.paletteId;
    const paletteObj =
      COLOR_PALETTE_OPTIONS.find((p) => p.id === activePaletteId) ||
      COLOR_PALETTE_OPTIONS.find((p) => p.id === draft.styleConfig.paletteId) ||
      COLOR_PALETTE_OPTIONS[0];
    colorPaletteName = draft.styleConfig.useCustomColors
      ? 'Custom Hex Palette'
      : paletteObj.name;

    swatches = draft.styleConfig.useCustomColors
      ? [
          { label: 'Primary', hex: draft.styleConfig.customColors.primary },
          { label: 'Accent', hex: draft.styleConfig.customColors.accent },
          { label: 'Canvas', hex: draft.styleConfig.customColors.backgroundTint },
        ]
      : [
          { label: 'Primary', hex: paletteObj.primary },
          { label: 'Accent', hex: paletteObj.accent },
          {
            label: isLightOnly
              ? `${lightSubObj.label} Canvas`
              : `${darkSubObj.label} Canvas`,
            hex: isLightOnly ? lightSubObj.canvasHex : darkSubObj.canvasHex,
          },
        ];
  }

  const fontObj = FONT_STYLE_OPTIONS.find(
    (f) => f.id === draft.styleConfig.fontStyle
  );
  const fontStyleLabel = fontObj
    ? `${fontObj.name} (${fontObj.pairingLabel})`
    : 'Geometric Tech';

  const cornerObj = CORNER_STYLE_OPTIONS.find(
    (c) => c.id === draft.styleConfig.cornerStyle
  );
  const cornerStyleLabel = cornerObj
    ? `${cornerObj.name} (${cornerObj.radiusLabel})`
    : 'Standard (8px)';

  const visualStyles = draft.styleConfig.visualStyles.map(
    (id) => VISUAL_STYLE_OPTIONS.find((v) => v.id === id)?.name || id
  );

  const customDiscoveryPages = (draft.discovery?.c26?.customPages || []).filter(
    (p) => p.trim().length > 0
  );
  const pagesList = [
    ...draft.layoutConfig.selectedPages.map(
      (id) => WEBSITE_PAGE_OPTIONS.find((p) => p.id === id)?.label || id
    ),
    ...customDiscoveryPages,
  ];

  const mustHaveFeatures = draft.selectedFeatures.map(
    (id) => MUST_HAVE_FEATURE_OPTIONS.find((f) => f.id === id)?.label || id
  );

  const headerStyleLabel =
    HEADER_STYLE_OPTIONS.find((h) => h.id === draft.layoutConfig.headerStyle)
      ?.label || 'Standard Left-Aligned';
  const heroStyleLabel =
    HERO_STYLE_OPTIONS.find((h) => h.id === draft.layoutConfig.heroStyle)
      ?.label || 'Asymmetric Split';
  const footerStyleLabel =
    FOOTER_STYLE_OPTIONS.find((f) => f.id === draft.layoutConfig.footerStyle)
      ?.label || 'Enterprise Multi-Column';

  const layoutSequence: BriefLayoutBlockEntry[] = draft.layoutConfig.sections
    .filter((block) => block.enabled)
    .map((block, idx) => {
      const meta = HOME_SECTION_BLOCK_OPTIONS.find((m) => m.id === block.id);
      let variantLabel: string | undefined;
      if (block.id === 'header_nav') variantLabel = headerStyleLabel;
      if (block.id === 'hero_banner') variantLabel = heroStyleLabel;
      if (block.id === 'footer_section') variantLabel = footerStyleLabel;
      return {
        order: idx + 1,
        id: block.id,
        label: meta?.label || block.id,
        variantLabel,
      };
    });

  const selectedAnimations = draft.layoutConfig.animations.map(
    (id) => ANIMATION_EFFECT_OPTIONS.find((a) => a.id === id)?.name || id
  );

  const estimate = computeLayoutEstimate(draft.layoutConfig);

  const urgencyId = draft.discovery?.c44?.deliveryUrgency;
  const approachId = draft.discovery?.c44?.deliveryApproach;
  const timelineLabel = urgencyId
    ? `${getDeliveryUrgencyLabel(urgencyId)}${approachId ? ` · ${getDeliveryApproachLabel(approachId)}` : ''}`
    : DELIVERY_TIMELINE_OPTIONS.find((t) => t.id === draft.expectedTimeline)
        ?.label || 'Standard (2–3 Weeks)';
  const targetLaunchDate = formatTargetLaunchDate(draft.targetLaunchDate) || undefined;
  const budgetLabel = formatBudgetDisplay(draft);

  const languagesList = draft.websiteLanguages.map((id) =>
    id === 'other' && draft.websiteLanguageOther.trim()
      ? draft.websiteLanguageOther.trim()
      : WEBSITE_LANGUAGE_OPTIONS.find((l) => l.id === id)?.label || id
  );

  const targetCustomersLabel =
    TARGET_CUSTOMER_OPTIONS.find((t) => t.id === draft.targetCustomers)
      ?.label || 'Local / Hyperlocal';

  const referenceEntries = (draft.referenceEntries || []).filter(
    (entry) => entry.url.trim().length > 0 || entry.adoptNotes.trim().length > 0
  );
  const driveAssetLinks = (draft.driveAssetLinks || []).filter(
    (entry) => entry.url.trim().length > 0
  );

  const executiveSummary =
    draft.executiveScopeSummary && draft.executiveScopeSummary.trim().length > 0
      ? draft.executiveScopeSummary.trim()
      : buildAutoExecutiveSummary(draft);

  return {
    quickGlance: {
      projectType,
      themeLabel,
      ...(darkSubModeLabel ? { darkSubModeLabel } : {}),
      ...(lightSubModeLabel ? { lightSubModeLabel } : {}),
      colorPaletteName,
      swatches,
      ...(darkSwatches ? { darkSwatches } : {}),
      ...(lightSwatches ? { lightSwatches } : {}),
      fontStyleLabel,
      cornerStyleLabel,
      visualStyles,
      pagesList,
      mustHaveFeatures,
      headerStyleLabel,
      heroStyleLabel,
      footerStyleLabel,
      layoutSequence,
      selectedAnimations,
      animationLevel: estimate.animationLevel,
      complexity: estimate.complexity,
      timelineLabel,
      ...(targetLaunchDate ? { targetLaunchDate } : {}),
      budgetLabel,
      languagesList,
      targetCustomersLabel,
      ...(referenceEntries.length > 0 ? { referenceEntries } : {}),
      ...(driveAssetLinks.length > 0 ? { driveAssetLinks } : {}),
    },
    executiveSummary,
  };
}

export function buildWhatsAppConfirmationUrl(
  record: SubmittedClientRequest,
  isRevision = false
): string {
  const { requestId, payload, brief } = record;
  const primaryContact = formatIndianPhoneDisplay(payload.mobileWhatsapp);
  const subModeParts = [
    brief.quickGlance.darkSubModeLabel,
    brief.quickGlance.lightSubModeLabel,
  ].filter(Boolean);
  const themeDescriptor =
    subModeParts.length > 0
      ? `${brief.quickGlance.themeLabel} (${subModeParts.join(' + ')})`
      : brief.quickGlance.themeLabel;

  const lines = [
    `Hello ${YOUBEEFORGE_INFO.studioName} Engineering Team,`,
    '',
    isRevision
      ? `I have submitted an updated Project Specification Document revision.`
      : `I have submitted a new Project Specification Document.`,
    `Reference ID: ${requestId}`,
    `Organization: ${payload.businessName.trim() || 'N/A'}`,
    `Contact: ${payload.fullName.trim() || 'N/A'} (${primaryContact})`,
    `Solution Category: ${brief.quickGlance.projectType}`,
    `Visual System: ${themeDescriptor} · ${brief.quickGlance.colorPaletteName}`,
    `Architecture: ${brief.quickGlance.pagesList.length} Pages · ${brief.quickGlance.layoutSequence.length} Sections (${brief.quickGlance.complexity})`,
    `Delivery Target: ${brief.quickGlance.timelineLabel}${brief.quickGlance.targetLaunchDate ? ` (Launch: ${brief.quickGlance.targetLaunchDate})` : ''}`,
    `Budget Allocation: ${brief.quickGlance.budgetLabel}`,
    '',
    `Portal: ${YOUBEEFORGE_INFO.portalUrl}`,
  ];

  return `https://wa.me/${YOUBEEFORGE_INFO.whatsappDigits}?text=${encodeURIComponent(
    lines.join('\n')
  )}`;
}
