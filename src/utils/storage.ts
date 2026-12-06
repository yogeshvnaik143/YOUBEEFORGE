import { DEFAULT_SERVICE_PRESETS, DEFAULT_STUDIO_PROFILE } from '../data/defaults';
import type {
  CustomDocumentTemplate,
  PaperSizeId,
  PrintQualityMode,
  ProjectRecord,
  ServicePreset,
  StudioProfile,
  ThemeMode,
} from '../types/studio';
import {
  isSafeImageDataUrl,
  normalizeProjectRecord,
  normalizeServicePreset,
} from './billing';
import { isPaperSizeId } from './paperSizes';

const PROFILE_KEY = 'youbeeforge_studio_profile_v1';
const PROJECTS_KEY = 'youbeeforge_projects_v1';
const PRESETS_KEY = 'youbeeforge_service_presets_v1';
const THEME_KEY = 'youbeeforge_theme_mode_v1';
const PAPER_SIZE_KEY = 'youbeeforge_paper_size_v1';
const PRINT_QUALITY_KEY = 'youbeeforge_print_quality_v1';
const CUSTOM_PIN_HASH_KEY = 'youbeeforge_admin_pin_hash_v1';
const CUSTOM_TEMPLATES_KEY = 'youbeeforge_custom_doc_templates_v1';

export interface StorageResult {
  ok: boolean;
  error?: string;
}

export function loadThemeMode(): ThemeMode {
  try {
    const val = window.localStorage.getItem(THEME_KEY);
    if (val === 'light' || val === 'dark') return val;
    return 'dark'; // Pure OLED Dark Mode is the default
  } catch {
    return 'dark';
  }
}

export function saveThemeMode(mode: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, mode);
  } catch {
    // ignore
  }
}

export function loadPaperSize(): PaperSizeId {
  try {
    const val = window.localStorage.getItem(PAPER_SIZE_KEY);
    return isPaperSizeId(val) ? val : 'iso';
  } catch {
    return 'iso';
  }
}

export function savePaperSize(size: PaperSizeId): void {
  try {
    window.localStorage.setItem(PAPER_SIZE_KEY, size);
  } catch {
    // ignore
  }
}

export function loadPrintQuality(): PrintQualityMode {
  try {
    const val = window.localStorage.getItem(PRINT_QUALITY_KEY);
    return val === 'standard' || val === 'ultra' ? val : 'ultra';
  } catch {
    return 'ultra';
  }
}

export function savePrintQuality(quality: PrintQualityMode): void {
  try {
    window.localStorage.setItem(PRINT_QUALITY_KEY, quality);
  } catch {
    // ignore
  }
}

export function loadStudioProfile(): StudioProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_STUDIO_PROFILE;
    const parsed = JSON.parse(raw) as Partial<StudioProfile>;
    return {
      ...DEFAULT_STUDIO_PROFILE,
      ...parsed,
      upiId: parsed.upiId?.trim() || DEFAULT_STUDIO_PROFILE.upiId,
      bankAccountNumber:
        parsed.bankAccountNumber?.trim() || DEFAULT_STUDIO_PROFILE.bankAccountNumber,
      bankIfsc: parsed.bankIfsc?.trim() || DEFAULT_STUDIO_PROFILE.bankIfsc,
      bankAccountHolder:
        parsed.bankAccountHolder?.trim() || DEFAULT_STUDIO_PROFILE.bankAccountHolder,
      bankName: parsed.bankName?.trim() || DEFAULT_STUDIO_PROFILE.bankName,
      bankDetails: parsed.bankDetails?.trim() || DEFAULT_STUDIO_PROFILE.bankDetails,
      logoDataUrl: isSafeImageDataUrl(parsed.logoDataUrl)
        ? parsed.logoDataUrl
        : null,
      signatureDataUrl: isSafeImageDataUrl(parsed.signatureDataUrl)
        ? parsed.signatureDataUrl
        : null,
      stampDataUrl: isSafeImageDataUrl(parsed.stampDataUrl)
        ? parsed.stampDataUrl
        : null,
      stampMultiplyBlend:
        typeof parsed.stampMultiplyBlend === 'boolean'
          ? parsed.stampMultiplyBlend
          : true,
      paymentQrDataUrl: isSafeImageDataUrl(parsed.paymentQrDataUrl)
        ? parsed.paymentQrDataUrl
        : null,
    };
  } catch {
    return DEFAULT_STUDIO_PROFILE;
  }
}

export function saveStudioProfile(profile: StudioProfile): StorageResult {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Browser storage is full. Try uploading smaller images or exporting a JSON backup.',
    };
  }
}

export function loadProjects(): ProjectRecord[] {
  try {
    const raw = window.localStorage.getItem(PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> =>
        Boolean(item && typeof item === 'object')
      )
      .map((item, idx) =>
        normalizeProjectRecord(item, `YBF-SAVED-${String(idx + 1).padStart(3, '0')}`)
      );
  } catch {
    return [];
  }
}

export function saveProjects(projects: ProjectRecord[]): StorageResult {
  try {
    window.localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Could not save projects: browser storage limit reached. Export a JSON backup and remove unused large images.',
    };
  }
}

export function loadServicePresets(): ServicePreset[] {
  try {
    const raw = window.localStorage.getItem(PRESETS_KEY);
    if (!raw) return DEFAULT_SERVICE_PRESETS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_SERVICE_PRESETS;
    return parsed
      .filter((item): item is Record<string, unknown> =>
        Boolean(item && typeof item === 'object')
      )
      .map((item, idx) => normalizeServicePreset(item, `srv-${idx + 1}`));
  } catch {
    return DEFAULT_SERVICE_PRESETS;
  }
}

export function saveServicePresets(presets: ServicePreset[]): StorageResult {
  try {
    window.localStorage.setItem(PRESETS_KEY, JSON.stringify(presets));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Could not save service catalog to browser storage.',
    };
  }
}

export function loadCustomPinHash(): string | null {
  try {
    const val = window.localStorage.getItem(CUSTOM_PIN_HASH_KEY);
    return val && /^[a-f0-9]{64}$/i.test(val) ? val : null;
  } catch {
    return null;
  }
}

export function saveCustomPinHash(hash: string): StorageResult {
  try {
    window.localStorage.setItem(CUSTOM_PIN_HASH_KEY, hash);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Could not save custom PIN to browser storage.' };
  }
}

export function clearCustomPinHash(): void {
  try {
    window.localStorage.removeItem(CUSTOM_PIN_HASH_KEY);
  } catch {
    // ignore
  }
}

export function loadCustomDocTemplates(): CustomDocumentTemplate[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_TEMPLATES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CustomDocumentTemplate =>
        Boolean(item && typeof item === 'object' && typeof item.title === 'string')
    );
  } catch {
    return [];
  }
}

export function saveCustomDocTemplates(
  templates: CustomDocumentTemplate[]
): StorageResult {
  try {
    window.localStorage.setItem(CUSTOM_TEMPLATES_KEY, JSON.stringify(templates));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Could not cache custom document templates locally.',
    };
  }
}

export function clearAllStudioStorage(): void {
  try {
    window.localStorage.removeItem(PROFILE_KEY);
    window.localStorage.removeItem(PROJECTS_KEY);
    window.localStorage.removeItem(PRESETS_KEY);
    window.localStorage.removeItem(CUSTOM_PIN_HASH_KEY);
    window.localStorage.removeItem(CUSTOM_TEMPLATES_KEY);
  } catch {
    // ignore
  }
}

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

export function compressImageFileToDataUrl(
  file: File,
  maxWidth = 480,
  maxHeight = 240
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
      reject(new Error('Please upload a PNG, JPG, WebP, or GIF image file.'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('Image exceeds 5 MB limit. Please pick a smaller file.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawUrl) {
        reject(new Error('Empty image data.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Invalid or corrupted image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const outputMime = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';
        const compressed = canvas.toDataURL(outputMime, 0.88);
        resolve(compressed);
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}
