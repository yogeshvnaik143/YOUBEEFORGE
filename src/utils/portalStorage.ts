import {
  ANIMATION_EFFECT_OPTIONS,
  BUDGET_RANGE_OPTIONS,
  COLOR_PALETTE_OPTIONS,
  CORNER_STYLE_OPTIONS,
  createDefaultLayoutConfig,
  createDefaultStyleConfig,
  createEmptyClientDraft,
  DARK_SUB_MODE_OPTIONS,
  DELIVERY_TIMELINE_OPTIONS,
  DRIVE_ASSET_CATEGORY_OPTIONS,
  FONT_STYLE_OPTIONS,
  FOOTER_STYLE_OPTIONS,
  HEADER_STYLE_OPTIONS,
  HERO_STYLE_OPTIONS,
  HOME_SECTION_BLOCK_OPTIONS,
  LIGHT_SUB_MODE_OPTIONS,
  VISUAL_STYLE_OPTIONS,
  WEBSITE_CATEGORY_OPTIONS,
  WEBSITE_PAGE_OPTIONS,
} from '../data/portalOptions';
import type {
  AnimationEffectId,
  BudgetRangeId,
  ClientRequestDraft,
  ColorPaletteId,
  CornerStyleId,
  DarkSubModeId,
  DeliveryTimelineId,
  DriveAssetCategoryId,
  DriveAssetLinkEntry,
  FontStyleId,
  FooterStyleVariant,
  HeaderStyleVariant,
  HeroStyleVariant,
  HomeSectionBlockId,
  HomeSectionBlockItem,
  LightSubModeId,
  PortalThemeMode,
  ReferenceWebsiteEntry,
  SubmittedClientRequest,
  SubmittedRequestStatus,
  VisualStyleId,
  WebsiteCategoryId,
  IntakeTrackMode,
  WebsiteLayoutConfig,
  WebsitePageId,
  WebsiteStyleConfig,
  WebsiteThemePreference,
} from '../types/portal';

export const PORTAL_THEME_KEY = 'ybf_portal_theme_v1';
export const CLIENT_DRAFT_STORAGE_KEY = 'ybf_client_request_draft_v1';
export const EXPRESS_DRAFT_STORAGE_KEY = 'ybf_draft_express';
export const ENTERPRISE_DRAFT_STORAGE_KEY = 'ybf_draft_enterprise';
export const SUBMITTED_REQUESTS_STORAGE_KEY = 'ybf_client_requests_v1';
export const WEBHOOK_URL_STORAGE_KEY = 'ybf_client_webhook_url_v1';

export function resolveIntakeMode(
  source?: Partial<ClientRequestDraft> | SubmittedClientRequest | null
): IntakeTrackMode {
  if (!source) return 'express';
  const draftLike =
    'payload' in source && source.payload
      ? (source.payload as Partial<ClientRequestDraft>)
      : (source as Partial<ClientRequestDraft>);
  if (draftLike.intakeMode === 'express') return 'express';
  if (draftLike.intakeMode === 'enterprise') return 'enterprise';
  if (draftLike.discovery || draftLike.structuredDiscovery) return 'enterprise';
  return 'express';
}

const VALID_THEME_PREFS = new Set<WebsiteThemePreference>([
  'dark',
  'light',
  'both',
]);
const VALID_DARK_SUB_MODES = new Set<DarkSubModeId>(
  DARK_SUB_MODE_OPTIONS.map((m) => m.id)
);
const VALID_LIGHT_SUB_MODES = new Set<LightSubModeId>(
  LIGHT_SUB_MODE_OPTIONS.map((m) => m.id)
);
const VALID_CATEGORIES = new Set<WebsiteCategoryId>(
  WEBSITE_CATEGORY_OPTIONS.map((c) => c.id)
);
const VALID_TIMELINES = new Set<DeliveryTimelineId>(
  DELIVERY_TIMELINE_OPTIONS.map((t) => t.id)
);
const VALID_BUDGETS = new Set<BudgetRangeId>(
  BUDGET_RANGE_OPTIONS.map((b) => b.id)
);
const VALID_DRIVE_CATEGORIES = new Set<DriveAssetCategoryId>(
  DRIVE_ASSET_CATEGORY_OPTIONS.map((c) => c.id)
);
const VALID_PALETTES = new Set<ColorPaletteId>(
  COLOR_PALETTE_OPTIONS.map((p) => p.id)
);
const VALID_FONTS = new Set<FontStyleId>(FONT_STYLE_OPTIONS.map((f) => f.id));
const VALID_VISUAL_STYLES = new Set<VisualStyleId>(
  VISUAL_STYLE_OPTIONS.map((v) => v.id)
);
const VALID_CORNERS = new Set<CornerStyleId>(
  CORNER_STYLE_OPTIONS.map((c) => c.id)
);
const VALID_PAGES = new Set<WebsitePageId>(
  WEBSITE_PAGE_OPTIONS.map((p) => p.id)
);
const VALID_SECTION_IDS = new Set<HomeSectionBlockId>(
  HOME_SECTION_BLOCK_OPTIONS.map((b) => b.id)
);
const VALID_HEADERS = new Set<HeaderStyleVariant>(
  HEADER_STYLE_OPTIONS.map((h) => h.id)
);
const VALID_HEROES = new Set<HeroStyleVariant>(
  HERO_STYLE_OPTIONS.map((h) => h.id)
);
const VALID_FOOTERS = new Set<FooterStyleVariant>(
  FOOTER_STYLE_OPTIONS.map((f) => f.id)
);
const VALID_ANIMATIONS = new Set<AnimationEffectId>(
  ANIMATION_EFFECT_OPTIONS.map((a) => a.id)
);

const LEGACY_CATEGORY_MAP: Record<string, WebsiteCategoryId> = {
  online_store: 'ecommerce_retail',
  digital_service: 'portfolio_agency',
  other: 'personal_brand_creator',
};

const LEGACY_TIMELINE_MAP: Record<string, DeliveryTimelineId> = {
  urgent_1_week: 'express_7_10_days',
  flexible_1_month: 'flexible',
};

const LEGACY_BUDGET_MAP: Record<string, BudgetRangeId> = {
  not_sure: 'custom_budget',
};

const LEGACY_FONT_MAP: Record<string, FontStyleId> = {
  clean_modern: 'geometric_tech',
  classic_trustworthy: 'classic_corporate',
  bold_stylish: 'display_bold',
  friendly_rounded: 'rounded_modern',
};

const LEGACY_VISUAL_STYLE_MAP: Record<string, VisualStyleId> = {
  real_business_photos: 'editorial_grid',
  flat_minimal_illustrations: 'bento_modular_grid',
  flat_vector: 'bento_modular_grid',
  modern_3d_graphics: 'isometric_3d',
  clean_glass_cards: 'glassmorphism',
  indian_festive_touch: 'mesh_gradient',
  dark_neon_glow: 'brutalist_border',
};

const LEGACY_CORNER_MAP: Record<string, CornerStyleId> = {
  sharp_formal: 'sharp_0',
  soft_rounded: 'soft_14',
  fully_pill: 'pill_999',
};

const LEGACY_ANIMATION_MAP: Record<string, AnimationEffectId> = {
  floating_elements: 'floating_3d_drift',
};

// ============================================================================
// STRICT INDIAN PHONE UTILITIES (+91 + 10 DIGITS)
// ============================================================================

export function sanitizeIndianPhoneDigits(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2, 12);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1, 11);
  }
  return digits.slice(0, 10);
}

export function formatIndianPhoneDisplay(raw: string): string {
  const digits = sanitizeIndianPhoneDigits(raw);
  if (!digits) return '';
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return `+91 ${digits}`;
}

export function isValidIndianPhone(raw: string): boolean {
  const digits = sanitizeIndianPhoneDigits(raw);
  return digits.length === 10 && /^[0-9]{10}$/.test(digits);
}

export function isValidEmailAddress(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function normalizeHexColor(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return fallback;
}

export function isHexColorDark(hex: string): boolean {
  const clean = normalizeHexColor(hex, '#09090B').slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.52;
}

export function getReadableTextOnHex(hex: string): '#FFFFFF' | '#0F172A' {
  return isHexColorDark(hex) ? '#FFFFFF' : '#0F172A';
}

export function normalizeStyleConfig(raw: unknown): WebsiteStyleConfig {
  const base = createDefaultStyleConfig();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<WebsiteStyleConfig>;

  const themePreference = VALID_THEME_PREFS.has(
    obj.themePreference as WebsiteThemePreference
  )
    ? (obj.themePreference as WebsiteThemePreference)
    : base.themePreference;

  const darkSubMode = VALID_DARK_SUB_MODES.has(
    obj.darkSubMode as DarkSubModeId
  )
    ? (obj.darkSubMode as DarkSubModeId)
    : base.darkSubMode;

  const lightSubMode = VALID_LIGHT_SUB_MODES.has(
    obj.lightSubMode as LightSubModeId
  )
    ? (obj.lightSubMode as LightSubModeId)
    : base.lightSubMode;

  const paletteId = VALID_PALETTES.has(obj.paletteId as ColorPaletteId)
    ? (obj.paletteId as ColorPaletteId)
    : base.paletteId;

  const darkPaletteId = VALID_PALETTES.has(obj.darkPaletteId as ColorPaletteId)
    ? (obj.darkPaletteId as ColorPaletteId)
    : paletteId;

  const lightPaletteId = VALID_PALETTES.has(
    obj.lightPaletteId as ColorPaletteId
  )
    ? (obj.lightPaletteId as ColorPaletteId)
    : paletteId === 'royal_gold_black'
    ? 'trust_blue_white'
    : paletteId;

  const rawFont = typeof obj.fontStyle === 'string' ? obj.fontStyle : '';
  const mappedFont = LEGACY_FONT_MAP[rawFont] || rawFont;
  const fontStyle = VALID_FONTS.has(mappedFont as FontStyleId)
    ? (mappedFont as FontStyleId)
    : base.fontStyle;

  const rawCorner = typeof obj.cornerStyle === 'string' ? obj.cornerStyle : '';
  const mappedCorner = LEGACY_CORNER_MAP[rawCorner] || rawCorner;
  const cornerStyle = VALID_CORNERS.has(mappedCorner as CornerStyleId)
    ? (mappedCorner as CornerStyleId)
    : base.cornerStyle;

  const visualStyles = Array.isArray(obj.visualStyles)
    ? Array.from(
        new Set(
          obj.visualStyles
            .map((v) =>
              typeof v === 'string' ? LEGACY_VISUAL_STYLE_MAP[v] || v : ''
            )
            .filter((v): v is VisualStyleId =>
              VALID_VISUAL_STYLES.has(v as VisualStyleId)
            )
        )
      )
    : base.visualStyles;

  const customColors = {
    primary: normalizeHexColor(
      obj.customColors?.primary,
      base.customColors.primary
    ),
    accent: normalizeHexColor(
      obj.customColors?.accent,
      base.customColors.accent
    ),
    backgroundTint: normalizeHexColor(
      obj.customColors?.backgroundTint,
      base.customColors.backgroundTint
    ),
  };

  const customDarkColors = {
    primary: normalizeHexColor(
      obj.customDarkColors?.primary,
      customColors.primary
    ),
    accent: normalizeHexColor(
      obj.customDarkColors?.accent,
      customColors.accent
    ),
    backgroundTint: normalizeHexColor(
      obj.customDarkColors?.backgroundTint,
      base.customDarkColors.backgroundTint
    ),
  };

  const customLightColors = {
    primary: normalizeHexColor(
      obj.customLightColors?.primary,
      base.customLightColors.primary
    ),
    accent: normalizeHexColor(
      obj.customLightColors?.accent,
      base.customLightColors.accent
    ),
    backgroundTint: normalizeHexColor(
      obj.customLightColors?.backgroundTint,
      base.customLightColors.backgroundTint
    ),
  };

  return {
    themePreference,
    darkSubMode,
    lightSubMode,
    paletteId,
    useCustomColors: Boolean(obj.useCustomColors),
    customColors,
    darkPaletteId,
    useCustomDarkColors: Boolean(obj.useCustomDarkColors),
    customDarkColors,
    lightPaletteId,
    useCustomLightColors: Boolean(obj.useCustomLightColors),
    customLightColors,
    fontStyle,
    visualStyles,
    cornerStyle,
  };
}

export function normalizeLayoutConfig(raw: unknown): WebsiteLayoutConfig {
  const base = createDefaultLayoutConfig();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<WebsiteLayoutConfig>;

  const rawPages = Array.isArray(obj.selectedPages)
    ? obj.selectedPages.filter((p): p is WebsitePageId =>
        VALID_PAGES.has(p as WebsitePageId)
      )
    : base.selectedPages;
  const selectedPages: WebsitePageId[] = rawPages.includes('home')
    ? Array.from(new Set(rawPages))
    : ['home', ...Array.from(new Set(rawPages))];

  const seenSections = new Set<HomeSectionBlockId>();
  const normalizedSections: HomeSectionBlockItem[] = [];

  if (Array.isArray(obj.sections)) {
    for (const item of obj.sections) {
      if (
        item &&
        typeof item === 'object' &&
        VALID_SECTION_IDS.has(item.id as HomeSectionBlockId) &&
        !seenSections.has(item.id as HomeSectionBlockId)
      ) {
        seenSections.add(item.id as HomeSectionBlockId);
        normalizedSections.push({
          id: item.id as HomeSectionBlockId,
          enabled: Boolean(item.enabled),
        });
      }
    }
  }

  for (const def of HOME_SECTION_BLOCK_OPTIONS) {
    if (!seenSections.has(def.id)) {
      normalizedSections.push({
        id: def.id,
        enabled: def.defaultEnabled,
      });
    }
  }

  const headerStyle = VALID_HEADERS.has(obj.headerStyle as HeaderStyleVariant)
    ? (obj.headerStyle as HeaderStyleVariant)
    : base.headerStyle;

  const heroStyle = VALID_HEROES.has(obj.heroStyle as HeroStyleVariant)
    ? (obj.heroStyle as HeroStyleVariant)
    : base.heroStyle;

  const footerStyle = VALID_FOOTERS.has(obj.footerStyle as FooterStyleVariant)
    ? (obj.footerStyle as FooterStyleVariant)
    : base.footerStyle;

  const animations = Array.isArray(obj.animations)
    ? Array.from(
        new Set(
          obj.animations
            .map((a) =>
              typeof a === 'string' ? LEGACY_ANIMATION_MAP[a] || a : ''
            )
            .filter((a): a is AnimationEffectId =>
              VALID_ANIMATIONS.has(a as AnimationEffectId)
            )
        )
      )
    : base.animations;

  return {
    selectedPages,
    sections: normalizedSections,
    headerStyle,
    heroStyle,
    footerStyle,
    animations,
  };
}

export interface LayoutComplexityEstimate {
  pageCount: number;
  enabledSectionCount: number;
  animationCount: number;
  animationLevel: 'Fast' | 'Balanced' | 'Rich';
  complexity: 'Starter' | 'Standard' | 'Advanced';
}

export function computeLayoutEstimate(
  layout: WebsiteLayoutConfig
): LayoutComplexityEstimate {
  const pageCount = layout.selectedPages.length;
  const enabledSectionCount = layout.sections.filter((s) => s.enabled).length;
  const activeAnims = layout.animations.filter(
    (id) => id !== 'ultra_fast_no_heavy'
  );
  const animationCount = activeAnims.length;

  let animationLevel: 'Fast' | 'Balanced' | 'Rich' = 'Fast';
  if (
    layout.animations.includes('ultra_fast_no_heavy') &&
    animationCount === 0
  ) {
    animationLevel = 'Fast';
  } else if (
    animationCount >= 4 ||
    activeAnims.includes('parallax_depth') ||
    activeAnims.includes('gradient_wave') ||
    activeAnims.includes('sticky_scroll_reveal') ||
    activeAnims.includes('floating_3d_drift')
  ) {
    animationLevel = 'Rich';
  } else if (animationCount >= 1) {
    animationLevel = 'Balanced';
  }

  let complexity: 'Starter' | 'Standard' | 'Advanced' = 'Starter';
  if (pageCount >= 6 || enabledSectionCount >= 10 || animationLevel === 'Rich') {
    complexity = 'Advanced';
  } else if (pageCount >= 4 || enabledSectionCount >= 7) {
    complexity = 'Standard';
  }

  return {
    pageCount,
    enabledSectionCount,
    animationCount,
    animationLevel,
    complexity,
  };
}

export function loadPortalTheme(): PortalThemeMode {
  try {
    const saved = window.localStorage.getItem(PORTAL_THEME_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function savePortalTheme(theme: PortalThemeMode): void {
  try {
    window.localStorage.setItem(PORTAL_THEME_KEY, theme);
  } catch {
    // ignore storage errors
  }
}

function normalizeReferenceEntries(
  rawEntries: unknown,
  legacyReferenceLinks?: unknown
): ReferenceWebsiteEntry[] {
  if (Array.isArray(rawEntries)) {
    return rawEntries
      .filter((item): item is Record<string, unknown> =>
        Boolean(item && typeof item === 'object')
      )
      .map((item, idx) => ({
        id:
          typeof item.id === 'string' && item.id.trim()
            ? item.id.trim()
            : `ref-${idx + 1}`,
        url: typeof item.url === 'string' ? item.url.slice(0, 600) : '',
        adoptNotes:
          typeof item.adoptNotes === 'string'
            ? item.adoptNotes.slice(0, 600)
            : '',
      }))
      .slice(0, 12);
  }

  if (typeof legacyReferenceLinks === 'string' && legacyReferenceLinks.trim()) {
    const tokens = legacyReferenceLinks
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 6);
    if (tokens.length > 0) {
      return tokens.map((url, idx) => ({
        id: `legacy-ref-${idx + 1}`,
        url,
        adoptNotes: '',
      }));
    }
  }

  return [];
}

function normalizeDriveAssetLinks(rawLinks: unknown): DriveAssetLinkEntry[] {
  if (!Array.isArray(rawLinks)) return [];
  return rawLinks
    .filter((item): item is Record<string, unknown> =>
      Boolean(item && typeof item === 'object')
    )
    .map((item, idx) => {
      const cat = VALID_DRIVE_CATEGORIES.has(
        item.category as DriveAssetCategoryId
      )
        ? (item.category as DriveAssetCategoryId)
        : 'photos_media';
      return {
        id:
          typeof item.id === 'string' && item.id.trim()
            ? item.id.trim()
            : `drive-${idx + 1}`,
        category: cat,
        url: typeof item.url === 'string' ? item.url.slice(0, 800) : '',
        note: typeof item.note === 'string' ? item.note.slice(0, 300) : '',
      };
    })
    .slice(0, 15);
}

export function normalizeClientDraft(raw: unknown): ClientRequestDraft {
  const base = createEmptyClientDraft();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<ClientRequestDraft>;

  const rawCategory =
    typeof obj.websiteCategory === 'string' ? obj.websiteCategory : '';
  const mappedCategory = LEGACY_CATEGORY_MAP[rawCategory] || rawCategory;
  const websiteCategory = VALID_CATEGORIES.has(
    mappedCategory as WebsiteCategoryId
  )
    ? (mappedCategory as WebsiteCategoryId)
    : base.websiteCategory;

  const rawTimeline =
    typeof obj.expectedTimeline === 'string' ? obj.expectedTimeline : '';
  const mappedTimeline = LEGACY_TIMELINE_MAP[rawTimeline] || rawTimeline;
  const expectedTimeline = VALID_TIMELINES.has(
    mappedTimeline as DeliveryTimelineId
  )
    ? (mappedTimeline as DeliveryTimelineId)
    : base.expectedTimeline;

  const rawBudget =
    typeof obj.budgetRange === 'string' ? obj.budgetRange : '';
  const mappedBudget = LEGACY_BUDGET_MAP[rawBudget] || rawBudget;
  const budgetRange = VALID_BUDGETS.has(mappedBudget as BudgetRangeId)
    ? (mappedBudget as BudgetRangeId)
    : base.budgetRange;

  const referenceEntries = normalizeReferenceEntries(
    obj.referenceEntries,
    obj.referenceLinks
  );
  const driveAssetLinks = normalizeDriveAssetLinks(obj.driveAssetLinks);

  const syncedReferenceLinks =
    typeof obj.referenceLinks === 'string' && obj.referenceLinks.trim()
      ? obj.referenceLinks
      : referenceEntries
          .map((r) => r.url.trim())
          .filter(Boolean)
          .join('\n');

  return {
    ...base,
    ...obj,
    websiteCategory,
    expectedTimeline,
    budgetRange,
    customBudgetInr:
      typeof obj.customBudgetInr === 'string'
        ? obj.customBudgetInr.slice(0, 48)
        : '',
    targetLaunchDate:
      typeof obj.targetLaunchDate === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(obj.targetLaunchDate.trim())
        ? obj.targetLaunchDate.trim()
        : '',
    referenceLinks: syncedReferenceLinks,
    referenceEntries,
    driveAssetLinks,
    mobileWhatsapp: sanitizeIndianPhoneDigits(obj.mobileWhatsapp || ''),
    alternatePhone: sanitizeIndianPhoneDigits(obj.alternatePhone || ''),
    businessPhone: sanitizeIndianPhoneDigits(obj.businessPhone || ''),
    socialLinks: {
      ...base.socialLinks,
      ...(obj.socialLinks && typeof obj.socialLinks === 'object'
        ? obj.socialLinks
        : {}),
    },
    websiteLanguages:
      Array.isArray(obj.websiteLanguages) && obj.websiteLanguages.length > 0
        ? obj.websiteLanguages
        : base.websiteLanguages,
    selectedFeatures: Array.isArray(obj.selectedFeatures)
      ? obj.selectedFeatures
      : base.selectedFeatures,
    hasDomain: obj.hasDomain === 'yes' ? 'yes' : 'no',
    hasLogo: obj.hasLogo === 'yes' ? 'yes' : 'no',
    logoDataUrl:
      typeof obj.logoDataUrl === 'string' &&
      obj.logoDataUrl.startsWith('data:image/')
        ? obj.logoDataUrl
        : null,
    styleConfig: normalizeStyleConfig(obj.styleConfig),
    layoutConfig: normalizeLayoutConfig(obj.layoutConfig),
    executiveScopeSummary:
      typeof obj.executiveScopeSummary === 'string'
        ? obj.executiveScopeSummary
        : '',
    ...(obj.intakeMode === 'express' || obj.intakeMode === 'enterprise'
      ? { intakeMode: obj.intakeMode }
      : {}),
    ...(obj.discovery && typeof obj.discovery === 'object'
      ? { discovery: obj.discovery }
      : {}),
    ...(obj.structuredDiscovery && typeof obj.structuredDiscovery === 'object'
      ? { structuredDiscovery: obj.structuredDiscovery }
      : {}),
  };
}

export function getTrackDraftStorageKey(mode: IntakeTrackMode): string {
  return mode === 'express'
    ? EXPRESS_DRAFT_STORAGE_KEY
    : ENTERPRISE_DRAFT_STORAGE_KEY;
}

export function hasDraftContentForTrack(
  draft: ClientRequestDraft,
  mode: IntakeTrackMode
): boolean {
  if (mode === 'express') {
    return Boolean(
      draft.fullName.trim() ||
        draft.businessName.trim() ||
        draft.email.trim() ||
        draft.mobileWhatsapp.trim() ||
        draft.businessStory.trim() ||
        draft.selectedFeatures.length > 0 ||
        draft.designVisionNotes.trim() ||
        draft.referenceEntries.length > 0 ||
        draft.driveAssetLinks.length > 0 ||
        draft.executiveScopeSummary.trim()
    );
  }
  const d = draft.discovery;
  if (
    draft.fullName.trim() ||
    draft.businessName.trim() ||
    draft.email.trim() ||
    draft.mobileWhatsapp.trim()
  ) {
    return true;
  }
  if (!d) return false;
  return Boolean(
    d.c01.projectName.trim() ||
      d.c01.briefDescription.trim() ||
      d.c01.projectType ||
      d.c02.fullName.trim() ||
      d.c02.businessEmail.trim() ||
      d.c04.organizationName.trim() ||
      d.c07.organizationOverview.trim() ||
      d.activeComponent > 1
  );
}

export function loadTrackDraft(mode: IntakeTrackMode): ClientRequestDraft {
  try {
    const key = getTrackDraftStorageKey(mode);
    const raw =
      window.localStorage.getItem(key) ??
      (mode === 'enterprise'
        ? window.localStorage.getItem(CLIENT_DRAFT_STORAGE_KEY)
        : null);
    if (!raw) {
      return { ...createEmptyClientDraft(), intakeMode: mode };
    }
    const normalized = normalizeClientDraft(JSON.parse(raw));
    return {
      ...normalized,
      intakeMode: mode,
      ...(mode === 'express'
        ? { discovery: undefined, structuredDiscovery: undefined }
        : {}),
    };
  } catch {
    return { ...createEmptyClientDraft(), intakeMode: mode };
  }
}

export function saveTrackDraft(
  mode: IntakeTrackMode,
  draft: ClientRequestDraft
): void {
  try {
    const key = getTrackDraftStorageKey(mode);
    window.localStorage.setItem(
      key,
      JSON.stringify({
        ...draft,
        intakeMode: mode,
        ...(mode === 'express'
          ? { discovery: undefined, structuredDiscovery: undefined }
          : {}),
        lastSavedAt: new Date().toISOString(),
      })
    );
  } catch {
    // ignore quota errors
  }
}

export function clearTrackDraft(mode: IntakeTrackMode): void {
  try {
    window.localStorage.removeItem(getTrackDraftStorageKey(mode));
    if (mode === 'enterprise') {
      window.localStorage.removeItem(CLIENT_DRAFT_STORAGE_KEY);
    }
  } catch {
    // ignore
  }
}

export function hasSavedTrackDraft(mode: IntakeTrackMode): boolean {
  try {
    const key = getTrackDraftStorageKey(mode);
    const raw =
      window.localStorage.getItem(key) ??
      (mode === 'enterprise'
        ? window.localStorage.getItem(CLIENT_DRAFT_STORAGE_KEY)
        : null);
    if (!raw) return false;
    const normalized = normalizeClientDraft(JSON.parse(raw));
    return hasDraftContentForTrack(normalized, mode);
  } catch {
    return false;
  }
}

export function loadClientDraft(): ClientRequestDraft {
  try {
    const raw = window.localStorage.getItem(CLIENT_DRAFT_STORAGE_KEY);
    if (!raw) return createEmptyClientDraft();
    return normalizeClientDraft(JSON.parse(raw));
  } catch {
    return createEmptyClientDraft();
  }
}

export function saveClientDraft(draft: ClientRequestDraft): void {
  try {
    window.localStorage.setItem(
      CLIENT_DRAFT_STORAGE_KEY,
      JSON.stringify({
        ...draft,
        lastSavedAt: new Date().toISOString(),
      })
    );
  } catch {
    // ignore quota errors
  }
}

export function clearClientDraft(): void {
  try {
    window.localStorage.removeItem(CLIENT_DRAFT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function loadSubmittedRequests(): SubmittedClientRequest[] {
  try {
    const raw = window.localStorage.getItem(SUBMITTED_REQUESTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SubmittedClientRequest[]) : [];
  } catch {
    return [];
  }
}

export function saveSubmittedRequest(
  record: SubmittedClientRequest
): { ok: boolean; error?: string } {
  try {
    const existing = loadSubmittedRequests();
    const filtered = existing.filter((r) => r.requestId !== record.requestId);
    const next = [record, ...filtered];
    window.localStorage.setItem(
      SUBMITTED_REQUESTS_STORAGE_KEY,
      JSON.stringify(next)
    );
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Local storage capacity exceeded. Export your Project Specification Document directly.',
    };
  }
}

export function saveAllSubmittedRequests(
  records: SubmittedClientRequest[]
): { ok: boolean; error?: string } {
  try {
    window.localStorage.setItem(
      SUBMITTED_REQUESTS_STORAGE_KEY,
      JSON.stringify(records)
    );
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Local storage capacity exceeded. Remove archived records first.',
    };
  }
}

export function updateSubmittedRequest(
  requestId: string,
  patch: Partial<
    Pick<
      SubmittedClientRequest,
      | 'status'
      | 'adminNotes'
      | 'quotedAmountInr'
      | 'declineReason'
      | 'webhookDelivered'
    >
  >
): SubmittedClientRequest[] {
  const existing = loadSubmittedRequests();
  const next = existing.map((item) =>
    item.requestId === requestId ? { ...item, ...patch } : item
  );
  saveAllSubmittedRequests(next);
  return next;
}

export function deleteSubmittedRequest(
  requestId: string
): SubmittedClientRequest[] {
  const existing = loadSubmittedRequests();
  const next = existing.filter((item) => item.requestId !== requestId);
  saveAllSubmittedRequests(next);
  return next;
}

const VALID_REQUEST_STATUSES = new Set<SubmittedRequestStatus>([
  'New',
  'Reviewed',
  'Quoted',
  'In Progress',
  'Completed',
  'Declined',
]);

export function serializeRequestsBackupJson(
  records: SubmittedClientRequest[]
): string {
  return JSON.stringify(
    {
      schema: 'youbeeforge_client_requests_v1',
      exportedAt: new Date().toISOString(),
      count: records.length,
      requests: records,
    },
    null,
    2
  );
}

export function parseRequestsBackupJson(
  rawJson: string,
  rebuildBrief: (draft: ClientRequestDraft) => SubmittedClientRequest['brief']
): { ok: boolean; requests?: SubmittedClientRequest[]; error?: string } {
  try {
    const parsed = JSON.parse(rawJson);
    const list: unknown[] = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray(parsed.requests)
      ? parsed.requests
      : [];

    if (list.length === 0) {
      return {
        ok: false,
        error: 'No valid specification records found in the selected JSON file.',
      };
    }

    const sanitized: SubmittedClientRequest[] = [];
    for (const entry of list) {
      if (!entry || typeof entry !== 'object') continue;
      const item = entry as Partial<SubmittedClientRequest>;
      const draft = normalizeClientDraft(item.payload);
      if (!draft.businessName.trim() && !draft.fullName.trim()) continue;

      const requestId =
        typeof item.requestId === 'string' && item.requestId.trim().length >= 4
          ? item.requestId.trim().slice(0, 48)
          : `YBF-REQ-IMP-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

      const status: SubmittedRequestStatus = VALID_REQUEST_STATUSES.has(
        item.status as SubmittedRequestStatus
      )
        ? (item.status as SubmittedRequestStatus)
        : 'New';

      const submittedAt =
        typeof item.submittedAt === 'string' && item.submittedAt.trim()
          ? item.submittedAt
          : new Date().toISOString();

      sanitized.push({
        requestId,
        submittedAt,
        status,
        payload: draft,
        brief: rebuildBrief(draft),
        webhookDelivered: Boolean(item.webhookDelivered),
        adminNotes:
          typeof item.adminNotes === 'string' ? item.adminNotes.slice(0, 4000) : '',
        quotedAmountInr:
          typeof item.quotedAmountInr === 'string'
            ? item.quotedAmountInr.slice(0, 40)
            : '',
        declineReason:
          typeof item.declineReason === 'string'
            ? item.declineReason.slice(0, 1500)
            : '',
      });
    }

    if (sanitized.length === 0) {
      return {
        ok: false,
        error: 'File did not contain valid YouBeeForge specification entries.',
      };
    }

    return { ok: true, requests: sanitized };
  } catch {
    return {
      ok: false,
      error: 'Invalid JSON syntax. Select a valid YouBeeForge backup file.',
    };
  }
}

export function loadWebhookUrl(): string {
  try {
    return (window.localStorage.getItem(WEBHOOK_URL_STORAGE_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function saveWebhookUrl(url: string): void {
  try {
    const clean = url.trim();
    if (!clean) {
      window.localStorage.removeItem(WEBHOOK_URL_STORAGE_KEY);
    } else {
      window.localStorage.setItem(WEBHOOK_URL_STORAGE_KEY, clean);
    }
  } catch {
    // ignore
  }
}

export const loadAdminWebhookUrl = loadWebhookUrl;
export const saveAdminWebhookUrl = saveWebhookUrl;

export function replaceSubmittedRequests(
  records: SubmittedClientRequest[]
): { ok: boolean; error?: string } {
  return saveAllSubmittedRequests(records);
}

export function formatSavedTime(isoDate?: string | null): string {
  if (!isoDate) return '';
  try {
    return new Date(isoDate).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function isValidWebhookUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export interface Step1ValidationResult {
  valid: boolean;
  errors: {
    fullName?: string;
    mobileWhatsapp?: string;
    alternatePhone?: string;
    email?: string;
    businessName?: string;
    businessPhone?: string;
  };
}

export function validateStep1(draft: ClientRequestDraft): Step1ValidationResult {
  const errors: Step1ValidationResult['errors'] = {};

  if (!draft.fullName.trim()) {
    errors.fullName = 'Primary contact name is required.';
  }

  const primaryDigits = sanitizeIndianPhoneDigits(draft.mobileWhatsapp);
  if (!primaryDigits) {
    errors.mobileWhatsapp = 'Primary 10-digit Indian mobile number is required.';
  } else if (primaryDigits.length !== 10) {
    errors.mobileWhatsapp = 'Enter an exact 10-digit Indian mobile number.';
  }

  const altRaw = draft.alternatePhone.trim();
  if (altRaw && sanitizeIndianPhoneDigits(altRaw).length !== 10) {
    errors.alternatePhone = 'Alternate number must be exactly 10 digits.';
  }

  if (!draft.email.trim()) {
    errors.email = 'Registered email address is required for revision access.';
  } else if (!isValidEmailAddress(draft.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!draft.businessName.trim()) {
    errors.businessName = 'Organization or brand name is required.';
  }

  const bizPhoneRaw = draft.businessPhone.trim();
  if (bizPhoneRaw && sanitizeIndianPhoneDigits(bizPhoneRaw).length !== 10) {
    errors.businessPhone = 'Business contact number must be exactly 10 digits.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export async function compressLogoFileToDataUrl(
  file: File,
  maxDimension = 1600
): Promise<{ dataUrl: string; fileName: string }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Select a valid image file (PNG, JPG, WebP, or SVG).');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('Logo file size must not exceed 8 MB.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  if (file.type === 'image/svg+xml' && rawDataUrl.length < 360000) {
    return { dataUrl: rawDataUrl, fileName: file.name };
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
    image.src = rawDataUrl;
  });

  if (
    img.width <= maxDimension &&
    img.height <= maxDimension &&
    rawDataUrl.length <= 1_400_000
  ) {
    return { dataUrl: rawDataUrl, fileName: file.name };
  }

  const scale = Math.min(1, maxDimension / Math.max(img.width, img.height, 1));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { dataUrl: rawDataUrl, fileName: file.name };
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const losslessPng = canvas.toDataURL('image/png');
  return {
    dataUrl: losslessPng.length <= rawDataUrl.length * 1.25 ? losslessPng : rawDataUrl,
    fileName: file.name,
  };
}
