import {
  ANIMATION_EFFECT_OPTIONS,
  COLOR_PALETTE_OPTIONS,
  CORNER_STYLE_OPTIONS,
  createDefaultLayoutConfig,
  createDefaultStyleConfig,
  createEmptyClientDraft,
  FONT_STYLE_OPTIONS,
  HOME_SECTION_BLOCK_OPTIONS,
  VISUAL_STYLE_OPTIONS,
  WEBSITE_PAGE_OPTIONS,
} from '../data/portalOptions';
import type {
  AnimationEffectId,
  ClientRequestDraft,
  ColorPaletteId,
  CornerStyleId,
  FontStyleId,
  HomeSectionBlockId,
  HomeSectionBlockState,
  PortalThemeMode,
  VisualStyleId,
  WebsiteLayoutConfig,
  WebsitePageId,
  WebsiteStyleConfig,
  WizardStepNumber,
} from '../types/portal';
import { isSafeImageDataUrl } from './billing';

const DRAFT_STORAGE_KEY = 'youbeeforge_client_request_draft_v1';
const STEP_STORAGE_KEY = 'youbeeforge_client_request_step_v1';
const THEME_STORAGE_KEY = 'youbeeforge_portal_theme_v1';

export function loadPortalTheme(): PortalThemeMode {
  try {
    const val = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (val === 'light' || val === 'dark') return val;
    return 'dark'; // Pure OLED Dark Mode default
  } catch {
    return 'dark';
  }
}

export function savePortalTheme(mode: PortalThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // ignore storage restrictions
  }
}

export function loadSavedStep(): WizardStepNumber {
  try {
    const raw = Number(window.localStorage.getItem(STEP_STORAGE_KEY));
    if (raw === 1 || raw === 2 || raw === 3 || raw === 4 || raw === 5) {
      return raw;
    }
    return 1;
  } catch {
    return 1;
  }
}

export function saveCurrentStep(step: WizardStepNumber): void {
  try {
    window.localStorage.setItem(STEP_STORAGE_KEY, String(step));
  } catch {
    // ignore
  }
}

const VALID_PALETTE_IDS = new Set<string>(
  COLOR_PALETTE_OPTIONS.map((p) => p.id)
);
const VALID_FONT_IDS = new Set<string>(FONT_STYLE_OPTIONS.map((f) => f.id));
const VALID_VISUAL_IDS = new Set<string>(VISUAL_STYLE_OPTIONS.map((v) => v.id));
const VALID_CORNER_IDS = new Set<string>(CORNER_STYLE_OPTIONS.map((c) => c.id));

export function normalizeHexColor(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return fallback;
}

/**
 * Returns crisp dark or white text color with high contrast for any hex surface.
 */
export function getReadableTextOnHex(hexColor: string): '#0F172A' | '#FFFFFF' {
  const clean = normalizeHexColor(hexColor, '#09090B').slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  // Relative perceived brightness (YIQ)
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 150 ? '#0F172A' : '#FFFFFF';
}

export function isHexColorDark(hexColor: string): boolean {
  return getReadableTextOnHex(hexColor) === '#FFFFFF';
}

export function normalizeStyleConfig(raw: unknown): WebsiteStyleConfig {
  const defaults = createDefaultStyleConfig();
  if (!raw || typeof raw !== 'object') return defaults;
  const obj = raw as Record<string, unknown>;
  const rawCustom =
    obj.customColors && typeof obj.customColors === 'object'
      ? (obj.customColors as Record<string, unknown>)
      : {};

  const themePreference =
    obj.themePreference === 'light' ||
    obj.themePreference === 'dark' ||
    obj.themePreference === 'both'
      ? obj.themePreference
      : defaults.themePreference;

  const paletteId =
    typeof obj.paletteId === 'string' && VALID_PALETTE_IDS.has(obj.paletteId)
      ? (obj.paletteId as ColorPaletteId)
      : defaults.paletteId;

  const fontStyle =
    typeof obj.fontStyle === 'string' && VALID_FONT_IDS.has(obj.fontStyle)
      ? (obj.fontStyle as FontStyleId)
      : defaults.fontStyle;

  const cornerStyle =
    typeof obj.cornerStyle === 'string' && VALID_CORNER_IDS.has(obj.cornerStyle)
      ? (obj.cornerStyle as CornerStyleId)
      : defaults.cornerStyle;

  const visualStyles = Array.isArray(obj.visualStyles)
    ? Array.from(
        new Set(
          obj.visualStyles.filter(
            (id): id is VisualStyleId =>
              typeof id === 'string' && VALID_VISUAL_IDS.has(id)
          )
        )
      )
    : defaults.visualStyles;

  return {
    themePreference,
    paletteId,
    useCustomColors: obj.useCustomColors === true,
    customColors: {
      primary: normalizeHexColor(rawCustom.primary, defaults.customColors.primary),
      accent: normalizeHexColor(rawCustom.accent, defaults.customColors.accent),
      backgroundTint: normalizeHexColor(
        rawCustom.backgroundTint,
        defaults.customColors.backgroundTint
      ),
    },
    fontStyle,
    visualStyles,
    cornerStyle,
  };
}

const VALID_PAGE_IDS = new Set<string>(WEBSITE_PAGE_OPTIONS.map((p) => p.id));
const VALID_SECTION_IDS = new Set<string>(
  HOME_SECTION_BLOCK_OPTIONS.map((s) => s.id)
);
const VALID_ANIMATION_IDS = new Set<string>(
  ANIMATION_EFFECT_OPTIONS.map((a) => a.id)
);

export function normalizeLayoutConfig(raw: unknown): WebsiteLayoutConfig {
  const defaults = createDefaultLayoutConfig();
  if (!raw || typeof raw !== 'object') return defaults;
  const obj = raw as Record<string, unknown>;

  const rawPages = Array.isArray(obj.selectedPages)
    ? Array.from(
        new Set(
          obj.selectedPages.filter(
            (id): id is WebsitePageId =>
              typeof id === 'string' && VALID_PAGE_IDS.has(id)
          )
        )
      )
    : defaults.selectedPages;

  // Always guarantee Index / Home Page is included
  const selectedPages: WebsitePageId[] = rawPages.includes('home')
    ? rawPages
    : ['home', ...rawPages];

  // Preserve custom section order while guaranteeing all 13 blocks exist exactly once
  const seenSections = new Set<HomeSectionBlockId>();
  const normalizedSections: HomeSectionBlockState[] = [];
  if (Array.isArray(obj.sections)) {
    for (const item of obj.sections) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Record<string, unknown>;
      if (
        typeof rec.id === 'string' &&
        VALID_SECTION_IDS.has(rec.id) &&
        !seenSections.has(rec.id as HomeSectionBlockId)
      ) {
        seenSections.add(rec.id as HomeSectionBlockId);
        normalizedSections.push({
          id: rec.id as HomeSectionBlockId,
          enabled: rec.enabled !== false,
        });
      }
    }
  }
  for (const defBlock of defaults.sections) {
    if (!seenSections.has(defBlock.id)) {
      normalizedSections.push({ ...defBlock });
    }
  }

  const headerStyle =
    obj.headerStyle === 'classic_top' ||
    obj.headerStyle === 'centered_logo' ||
    obj.headerStyle === 'sticky_floating'
      ? obj.headerStyle
      : defaults.headerStyle;

  const heroStyle =
    obj.heroStyle === 'big_photo' ||
    obj.heroStyle === 'split_text_image' ||
    obj.heroStyle === 'video_slider'
      ? obj.heroStyle
      : defaults.heroStyle;

  const footerStyle =
    obj.footerStyle === 'simple_one_row' ||
    obj.footerStyle === 'detailed_multi_column'
      ? obj.footerStyle
      : defaults.footerStyle;

  const animations = Array.isArray(obj.animations)
    ? Array.from(
        new Set(
          obj.animations.filter(
            (id): id is AnimationEffectId =>
              typeof id === 'string' && VALID_ANIMATION_IDS.has(id)
          )
        )
      )
    : defaults.animations;

  return {
    selectedPages,
    sections: normalizedSections,
    headerStyle,
    heroStyle,
    footerStyle,
    animations,
  };
}

export interface LayoutEstimateSummary {
  pagesCount: number;
  sectionsCount: number;
  animationLevel: 'Fast' | 'Balanced' | 'Rich';
  complexity: 'Starter' | 'Business' | 'Advanced';
}

export function computeLayoutEstimate(
  layoutConfig: WebsiteLayoutConfig
): LayoutEstimateSummary {
  const pagesCount = layoutConfig.selectedPages.length;
  const sectionsCount = layoutConfig.sections.filter((s) => s.enabled).length;
  const activeNonFastAnims = layoutConfig.animations.filter(
    (a) => a !== 'ultra_fast_no_heavy'
  ).length;
  const isUltraFast = layoutConfig.animations.includes('ultra_fast_no_heavy');

  const animationLevel: LayoutEstimateSummary['animationLevel'] =
    isUltraFast || activeNonFastAnims <= 1
      ? 'Fast'
      : activeNonFastAnims <= 4
      ? 'Balanced'
      : 'Rich';

  const score =
    pagesCount * 2 +
    sectionsCount +
    (animationLevel === 'Rich' ? 5 : animationLevel === 'Balanced' ? 2 : 0);

  const complexity: LayoutEstimateSummary['complexity'] =
    score <= 15 ? 'Starter' : score <= 25 ? 'Business' : 'Advanced';

  return {
    pagesCount,
    sectionsCount,
    animationLevel,
    complexity,
  };
}

export function normalizeClientDraft(raw: unknown): ClientRequestDraft {
  const base = createEmptyClientDraft();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;
  const rawSocial =
    obj.socialLinks && typeof obj.socialLinks === 'object'
      ? (obj.socialLinks as Record<string, unknown>)
      : {};

  const str = (v: unknown, fallback = ''): string =>
    typeof v === 'string' ? v : fallback;

  return {
    ...base,
    draftId: str(obj.draftId, base.draftId),
    fullName: str(obj.fullName),
    mobileWhatsapp: str(obj.mobileWhatsapp),
    alternatePhone: str(obj.alternatePhone),
    email: str(obj.email),
    preferredContact:
      obj.preferredContact === 'whatsapp' ||
      obj.preferredContact === 'call' ||
      obj.preferredContact === 'email'
        ? obj.preferredContact
        : 'whatsapp',

    businessName: str(obj.businessName),
    businessTagline: str(obj.businessTagline),
    cityVillageAddress: str(obj.cityVillageAddress),
    googleMapsLink: str(obj.googleMapsLink),
    workingDaysTimings: str(obj.workingDaysTimings),
    hasDomain: obj.hasDomain === 'yes' ? 'yes' : 'no',
    domainName: str(obj.domainName),
    hasLogo: obj.hasLogo === 'yes' ? 'yes' : 'no',
    logoDataUrl: isSafeImageDataUrl(obj.logoDataUrl) ? obj.logoDataUrl : null,

    socialLinks: {
      whatsappBusiness: str(rawSocial.whatsappBusiness),
      instagram: str(rawSocial.instagram),
      facebook: str(rawSocial.facebook),
      youtube: str(rawSocial.youtube),
      linkedin: str(rawSocial.linkedin),
      twitterX: str(rawSocial.twitterX),
      googleBusinessProfile: str(rawSocial.googleBusinessProfile),
      existingWebsiteOrCatalog: str(rawSocial.existingWebsiteOrCatalog),
    },

    websiteCategory: str(obj.websiteCategory) as ClientRequestDraft['websiteCategory'],
    customCategoryName: str(obj.customCategoryName),
    businessStory: str(obj.businessStory),
    targetCustomers:
      obj.targetCustomers === 'local_village_town' ||
      obj.targetCustomers === 'district_state' ||
      obj.targetCustomers === 'all_india' ||
      obj.targetCustomers === 'international'
        ? obj.targetCustomers
        : 'local_village_town',
    websiteLanguages: Array.isArray(obj.websiteLanguages)
      ? (obj.websiteLanguages.filter((l): l is ClientRequestDraft['websiteLanguages'][number] =>
          l === 'english' || l === 'kannada' || l === 'hindi' || l === 'other_bilingual'
        ))
      : ['english'],
    otherLanguageNote: str(obj.otherLanguageNote),
    selectedFeatures: Array.isArray(obj.selectedFeatures)
      ? (obj.selectedFeatures.filter((f): f is ClientRequestDraft['selectedFeatures'][number] =>
          typeof f === 'string'
        ))
      : base.selectedFeatures,
    designVisionNotes: str(obj.designVisionNotes),
    referenceLinks: str(obj.referenceLinks),
    expectedTimeline:
      obj.expectedTimeline === 'urgent_1_week' ||
      obj.expectedTimeline === 'standard_2_3_weeks' ||
      obj.expectedTimeline === 'flexible'
        ? obj.expectedTimeline
        : 'standard_2_3_weeks',
    budgetRange:
      obj.budgetRange === '5k_10k' ||
      obj.budgetRange === '10k_20k' ||
      obj.budgetRange === '20k_40k' ||
      obj.budgetRange === '40k_plus' ||
      obj.budgetRange === 'not_sure'
        ? obj.budgetRange
        : 'not_sure',
    styleConfig: normalizeStyleConfig(obj.styleConfig),
    layoutConfig: normalizeLayoutConfig(obj.layoutConfig),
    lastSavedAt: str(obj.lastSavedAt, base.lastSavedAt),
  };
}

export function loadClientDraft(): { draft: ClientRequestDraft; restored: boolean } {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return { draft: createEmptyClientDraft(), restored: false };
    const parsed = JSON.parse(raw);
    return { draft: normalizeClientDraft(parsed), restored: true };
  } catch {
    return { draft: createEmptyClientDraft(), restored: false };
  }
}

export function saveClientDraft(draft: ClientRequestDraft): {
  ok: boolean;
  error?: string;
} {
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Phone storage is nearly full. Try uploading a smaller logo image.',
    };
  }
}

export function clearClientDraft(): void {
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    window.localStorage.removeItem(STEP_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export interface Step1ValidationResult {
  valid: boolean;
  errors: Partial<Record<'fullName' | 'mobileWhatsapp' | 'businessName', string>>;
}

export function validateStep1(draft: ClientRequestDraft): Step1ValidationResult {
  const errors: Step1ValidationResult['errors'] = {};
  if (!draft.fullName.trim()) {
    errors.fullName = 'Please enter your full name.';
  }
  const phoneDigits = draft.mobileWhatsapp.replace(/\D/g, '');
  if (!draft.mobileWhatsapp.trim() || phoneDigits.length < 7) {
    errors.mobileWhatsapp = 'Please enter a valid mobile or WhatsApp number.';
  }
  if (!draft.businessName.trim()) {
    errors.businessName = 'Please enter your business, shop, or company name.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatSavedTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return 'Just now';
    return d.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return 'Just now';
  }
}

export const REQUESTS_DB_STORAGE_KEY = 'ybf_requests_db';
export const ADMIN_WEBHOOK_STORAGE_KEY = 'ybf_admin_webhook_url';

const VALID_REQUEST_STATUSES = new Set<string>([
  'New',
  'Reviewed',
  'Quoted',
  'In Progress',
  'Completed',
]);

export function normalizeSubmittedRequestRecord(
  item: unknown,
  fallbackBriefBuilder?: (
    draft: ClientRequestDraft
  ) => import('../types/portal').GeneratedClientBrief
): import('../types/portal').SubmittedClientRequest | null {
  if (!item || typeof item !== 'object') return null;
  const rec = item as Record<string, unknown>;
  const status =
    typeof rec.status === 'string' && VALID_REQUEST_STATUSES.has(rec.status)
      ? (rec.status as import('../types/portal').SubmittedRequestStatus)
      : 'New';
  const payload = normalizeClientDraft(rec.payload);
  const rawBrief =
    rec.brief &&
    typeof rec.brief === 'object' &&
    'quickGlance' in (rec.brief as Record<string, unknown>) &&
    'executiveSummary' in (rec.brief as Record<string, unknown>)
      ? (rec.brief as import('../types/portal').GeneratedClientBrief)
      : fallbackBriefBuilder
      ? fallbackBriefBuilder(payload)
      : null;

  if (!rawBrief) return null;

  return {
    requestId:
      typeof rec.requestId === 'string' && rec.requestId.trim()
        ? rec.requestId.trim()
        : `YBF-REQ-${new Date().getFullYear()}-0000`,
    submittedAt:
      typeof rec.submittedAt === 'string' && rec.submittedAt
        ? rec.submittedAt
        : new Date().toISOString(),
    status,
    payload,
    brief: rawBrief,
    webhookDelivered: rec.webhookDelivered === true,
    adminNotes: typeof rec.adminNotes === 'string' ? rec.adminNotes : '',
    quotedAmountInr:
      typeof rec.quotedAmountInr === 'string'
        ? rec.quotedAmountInr
        : typeof rec.quotedAmountInr === 'number' && Number.isFinite(rec.quotedAmountInr)
        ? String(rec.quotedAmountInr)
        : '',
  };
}

export function loadSubmittedRequests(): import('../types/portal').SubmittedClientRequest[] {
  try {
    const raw = window.localStorage.getItem(REQUESTS_DB_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => normalizeSubmittedRequestRecord(item))
      .filter(
        (r): r is import('../types/portal').SubmittedClientRequest => r !== null
      );
  } catch {
    return [];
  }
}

export function replaceSubmittedRequests(
  records: import('../types/portal').SubmittedClientRequest[]
): { ok: boolean; error?: string } {
  try {
    window.localStorage.setItem(REQUESTS_DB_STORAGE_KEY, JSON.stringify(records));
    return { ok: true };
  } catch {
    try {
      const compact = records.map((r) => ({
        ...r,
        payload: { ...r.payload, logoDataUrl: null },
      }));
      window.localStorage.setItem(REQUESTS_DB_STORAGE_KEY, JSON.stringify(compact));
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Device storage is full. Export a JSON backup and delete old requests.',
      };
    }
  }
}

export function saveSubmittedRequest(
  record: import('../types/portal').SubmittedClientRequest
): { ok: boolean; error?: string } {
  const existing = loadSubmittedRequests();
  const deduped = existing.filter((r) => r.requestId !== record.requestId);
  const next = [record, ...deduped];
  return replaceSubmittedRequests(next);
}

export function updateSubmittedRequest(
  requestId: string,
  patch: Partial<
    Pick<
      import('../types/portal').SubmittedClientRequest,
      'status' | 'adminNotes' | 'quotedAmountInr'
    >
  >
): import('../types/portal').SubmittedClientRequest[] {
  const existing = loadSubmittedRequests();
  const next = existing.map((item) =>
    item.requestId === requestId ? { ...item, ...patch } : item
  );
  replaceSubmittedRequests(next);
  return next;
}

export function deleteSubmittedRequest(
  requestId: string
): import('../types/portal').SubmittedClientRequest[] {
  const existing = loadSubmittedRequests();
  const next = existing.filter((item) => item.requestId !== requestId);
  replaceSubmittedRequests(next);
  return next;
}

export function serializeRequestsBackupJson(
  requests: import('../types/portal').SubmittedClientRequest[]
): string {
  return JSON.stringify(
    {
      app: 'YouBeeForge Admin Command Center',
      version: 1,
      exportedAt: new Date().toISOString(),
      count: requests.length,
      requests,
    },
    null,
    2
  );
}

export function parseRequestsBackupJson(
  rawText: string,
  fallbackBriefBuilder: (
    draft: ClientRequestDraft
  ) => import('../types/portal').GeneratedClientBrief
): {
  ok: boolean;
  requests?: import('../types/portal').SubmittedClientRequest[];
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawText);
    const list = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray(parsed.requests)
      ? parsed.requests
      : null;

    if (!list) {
      return {
        ok: false,
        error: 'Invalid backup file. Expected a YouBeeForge requests JSON array.',
      };
    }

    const normalized = (list as unknown[])
      .map((entry: unknown) =>
        normalizeSubmittedRequestRecord(entry, fallbackBriefBuilder)
      )
      .filter(
        (
          r: import('../types/portal').SubmittedClientRequest | null
        ): r is import('../types/portal').SubmittedClientRequest => r !== null
      );

    if (list.length > 0 && normalized.length === 0) {
      return {
        ok: false,
        error: 'Backup file did not contain valid website request entries.',
      };
    }

    return { ok: true, requests: normalized };
  } catch {
    return {
      ok: false,
      error: 'Could not read JSON file. Please select a valid .json backup.',
    };
  }
}

export function loadAdminWebhookUrl(): string {
  try {
    const raw = window.localStorage.getItem(ADMIN_WEBHOOK_STORAGE_KEY);
    return typeof raw === 'string' ? raw.trim() : '';
  } catch {
    return '';
  }
}

export function saveAdminWebhookUrl(url: string): void {
  try {
    const cleaned = url.trim();
    if (!cleaned) {
      window.localStorage.removeItem(ADMIN_WEBHOOK_STORAGE_KEY);
    } else {
      window.localStorage.setItem(ADMIN_WEBHOOK_STORAGE_KEY, cleaned);
    }
  } catch {
    // ignore storage errors
  }
}

export function isValidWebhookUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Best-effort silent JSON POST if Admin configured an optional Remote Webhook / Formspree /
 * Google Apps Script URL. Never throws or blocks client submission confirmation.
 */
export async function postRequestToWebhookSilently(
  record: import('../types/portal').SubmittedClientRequest
): Promise<boolean> {
  const url = loadAdminWebhookUrl();
  if (!url || !isValidWebhookUrl(url)) return false;

  const controller =
    typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller
    ? window.setTimeout(() => controller.abort(), 8000)
    : null;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        source: 'YouBeeForge Client Portal',
        requestId: record.requestId,
        submittedAt: record.submittedAt,
        status: record.status,
        executiveSummary: record.brief.executiveSummary,
        quickGlance: record.brief.quickGlance,
        client: {
          fullName: record.payload.fullName,
          mobileWhatsapp: record.payload.mobileWhatsapp,
          alternatePhone: record.payload.alternatePhone,
          email: record.payload.email,
          preferredContact: record.payload.preferredContact,
          businessName: record.payload.businessName,
          businessTagline: record.payload.businessTagline,
          cityVillageAddress: record.payload.cityVillageAddress,
          googleMapsLink: record.payload.googleMapsLink,
          workingDaysTimings: record.payload.workingDaysTimings,
          hasDomain: record.payload.hasDomain,
          domainName: record.payload.domainName,
          hasLogo: record.payload.hasLogo,
          socialLinks: record.payload.socialLinks,
        },
        payload: {
          ...record.payload,
          logoDataUrl: record.payload.logoDataUrl ? '[UPLOADED_LOGO_DATA_URL]' : null,
        },
      }),
      signal: controller?.signal,
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    if (timeoutId !== null) window.clearTimeout(timeoutId);
  }
}

