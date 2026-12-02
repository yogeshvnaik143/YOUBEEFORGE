import { DEFAULT_STUDIO_PROFILE } from '../data/defaults';
import type { ProjectRecord, StudioProfile } from '../types/studio';
import { isSafeImageDataUrl, normalizeProjectRecord } from './billing';

const PROFILE_KEY = 'youbeeforge_studio_profile_v1';
const PROJECTS_KEY = 'youbeeforge_projects_v1';
const CUSTOM_PIN_HASH_KEY = 'youbeeforge_admin_pin_hash_v1';

export interface StorageResult {
  ok: boolean;
  error?: string;
}

export function loadStudioProfile(): StudioProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_STUDIO_PROFILE;
    const parsed = JSON.parse(raw) as Partial<StudioProfile>;
    return {
      ...DEFAULT_STUDIO_PROFILE,
      ...parsed,
      logoDataUrl: isSafeImageDataUrl(parsed.logoDataUrl)
        ? parsed.logoDataUrl
        : null,
      signatureDataUrl: isSafeImageDataUrl(parsed.signatureDataUrl)
        ? parsed.signatureDataUrl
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
        'Browser storage is full. Try uploading a smaller logo/signature image or exporting a backup.',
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

export function clearAllStudioStorage(): void {
  try {
    window.localStorage.removeItem(PROFILE_KEY);
    window.localStorage.removeItem(PROJECTS_KEY);
    window.localStorage.removeItem(CUSTOM_PIN_HASH_KEY);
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

/**
 * Validates and compresses an uploaded raster image using an offscreen canvas
 * so logos and digital signatures never blow through localStorage quota.
 */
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
        // Preserve transparency for PNG/WebP, otherwise JPEG for compact storage
        const outputMime = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';
        const compressed = canvas.toDataURL(outputMime, 0.85);
        resolve(compressed);
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}
