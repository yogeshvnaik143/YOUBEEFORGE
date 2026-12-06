import fs from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {
  getSqlClient,
  getStoredAdminPinHash,
  getStoredSettingJson,
  hashAdminPinScrypt,
  isValidPinFormat,
  isVercelServerless,
  setStoredAdminPinHash,
  setStoredSettingJson,
  verifyAdminPinAsync,
} from './_adminAuth.ts';

interface ApiRequestLike extends IncomingMessage {
  body?: unknown;
  query?: Record<string, unknown>;
}

interface ApiResponseLike extends ServerResponse {
  status?: (code: number) => ApiResponseLike;
  json?: (body: unknown) => ApiResponseLike | void;
}

const MAX_BODY_BYTES = 2_097_152;
const CUSTOM_DOC_TEMPLATES_KEY = 'custom_doc_templates';
const STUDIO_PROJECTS_KEY = 'studio_projects_ledger';
const VALID_DOC_CATEGORIES = new Set([
  'agreements',
  'commercial',
  'infrastructure',
  'support_sla',
  'certificates',
]);

function sanitizeCustomTemplatesPayload(raw: unknown): Array<Record<string, unknown>> | null {
  if (!Array.isArray(raw)) return null;
  if (raw.length > 75) return null; // Built-in 25 + up to 75 custom = 100 instruments max

  const usedNumbers = new Set<number>();
  const cleaned: Array<Record<string, unknown>> = [];

  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const obj = item as Record<string, unknown>;
    const rawNum = Math.floor(Number(obj.pageNumber));
    const pageNumber =
      Number.isFinite(rawNum) && rawNum >= 26 && rawNum <= 100 && !usedNumbers.has(rawNum)
        ? rawNum
        : (() => {
            for (let candidate = 26; candidate <= 100; candidate += 1) {
              if (!usedNumbers.has(candidate)) return candidate;
            }
            return -1;
          })();
    if (pageNumber < 26 || pageNumber > 100) continue;
    usedNumbers.add(pageNumber);

    const title = String(obj.title ?? '').trim().slice(0, 140);
    if (!title) continue;
    const shortTitle = String(obj.shortTitle ?? title).trim().slice(0, 64) || title.slice(0, 64);
    const id =
      String(obj.id ?? `custom-doc-${pageNumber}`)
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .slice(0, 48) || `custom-doc-${pageNumber}`;
    const docCode =
      String(obj.docCode ?? `CUST-${String(pageNumber).padStart(3, '0')}`)
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .slice(0, 24) || `CUST-${String(pageNumber).padStart(3, '0')}`;
    const rawCategory = String(obj.enterpriseCategory ?? 'agreements').trim();
    const enterpriseCategory = VALID_DOC_CATEGORIES.has(rawCategory)
      ? rawCategory
      : 'agreements';
    const layoutStyle =
      obj.layoutStyle === 'certificate' ? 'certificate' : 'standard_contract';

    const rawSections = Array.isArray(obj.sections) ? obj.sections : [];
    const sections = rawSections
      .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
      .slice(0, 12)
      .map((s) => ({
        heading: String(s.heading ?? '').trim().slice(0, 140),
        body: String(s.body ?? '').trim().slice(0, 2400),
      }))
      .filter((s) => s.heading.length > 0 || s.body.length > 0);

    cleaned.push({
      id,
      pageNumber,
      docCode,
      title,
      shortTitle,
      enterpriseCategory,
      subtitle: String(obj.subtitle ?? '').trim().slice(0, 180),
      summary: String(obj.summary ?? '').trim().slice(0, 260),
      layoutStyle,
      sections:
        sections.length > 0
          ? sections
          : [
              {
                heading: '1. Purpose & Operative Terms',
                body: 'Formal terms executed between {{COMPANY_NAME}} and {{BUSINESS_NAME}}.',
              },
            ],
      includeDualSignature:
        typeof obj.includeDualSignature === 'boolean' ? obj.includeDualSignature : true,
      updatedAt: new Date().toISOString(),
    });
  }

  return cleaned;
}

function isSafeRemoteOrImageUrl(url: string): boolean {
  if (!url) return true;
  if (/^https?:\/\//i.test(url)) return true;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[a-zA-Z0-9+/=]+$/i.test(url)) {
    return url.length <= 280_000;
  }
  return false;
}

function sanitizeProjectsPayload(raw: unknown): Array<Record<string, unknown>> | null {
  if (!Array.isArray(raw)) return null;
  if (raw.length > 500) return null;

  const cleaned: Array<Record<string, unknown>> = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const obj = item as Record<string, unknown>;
    const id = String(obj.id ?? '').trim().slice(0, 64);
    if (!id) continue;

    const rawUrl = String(obj.liveUrl ?? '').trim().slice(0, 320);
    const safeLiveUrl =
      rawUrl && !/^(javascript|data|vbscript):/i.test(rawUrl) ? rawUrl : '';

    const rawThumb =
      typeof obj.thumbnailDataUrl === 'string' ? obj.thumbnailDataUrl.trim() : '';
    const safeThumb =
      rawThumb && isSafeRemoteOrImageUrl(rawThumb) ? rawThumb : null;

    const rawTags = Array.isArray(obj.stackTags)
      ? obj.stackTags
          .map((t) => String(t ?? '').trim().slice(0, 36))
          .filter(Boolean)
          .slice(0, 12)
      : undefined;

    const rawLineItems = Array.isArray(obj.lineItems)
      ? obj.lineItems
          .filter((li): li is Record<string, unknown> => Boolean(li && typeof li === 'object'))
          .slice(0, 50)
          .map((li, idx) => ({
            id: String(li.id ?? `li-${idx}`).slice(0, 48),
            description: String(li.description ?? '').slice(0, 260),
            sacCode: li.sacCode ? String(li.sacCode).slice(0, 24) : undefined,
            quantity: Math.max(0, Number(li.quantity) || 0),
            rate: Math.max(0, Number(li.rate) || 0),
          }))
      : [];

    cleaned.push({
      ...obj,
      id,
      liveUrl: safeLiveUrl,
      thumbnailDataUrl: safeThumb,
      stackTags: rawTags,
      lineItems: rawLineItems,
      updatedAt: String(obj.updatedAt ?? new Date().toISOString()).slice(0, 40),
    });
  }
  return cleaned;
}

const LEGACY_DEMO_IDS = new Set([
  'YBF-REQ-2026-TRV1',
  'YBF-REQ-2026-SPC2',
  'YBF-REQ-2026-DNT3',
  'YBF-2026-001',
  'YBF-2026-002',
  'YBF-2026-003',
]);

const LEGACY_DEMO_BUSINESSES = new Set([
  'coastal trails gokarna',
  'malnad heritage spice estate',
  'prana dental & implant care',
  'coastal crest resorts pvt. ltd.',
  'northstar precision logistics llc',
  'prana dental & implant center',
]);

function isLegacyDemoRow(id: string, businessName: string): boolean {
  const upperId = id.trim().toUpperCase();
  if (
    LEGACY_DEMO_IDS.has(upperId) ||
    upperId.endsWith('-TRV1') ||
    upperId.endsWith('-SPC2') ||
    upperId.endsWith('-DNT3')
  ) {
    return true;
  }
  return LEGACY_DEMO_BUSINESSES.has(businessName.trim().toLowerCase());
}

function sendJson(res: ApiResponseLike, statusCode: number, data: unknown): void {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (typeof res.status === 'function') {
    const nextRes = res.status(statusCode);
    if (typeof nextRes.json === 'function') {
      nextRes.json(data);
      return;
    }
  }
  res.statusCode = statusCode;
  res.end(JSON.stringify(data));
}

function getHeaderValue(req: ApiRequestLike, name: string): string {
  const raw = req.headers[name.toLowerCase()];
  if (Array.isArray(raw)) return (raw[0] || '').trim();
  return typeof raw === 'string' ? raw.trim() : '';
}

async function readJsonBody(req: ApiRequestLike): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
        throw new Error('PAYLOAD_TOO_LARGE');
      }
      return req.body.trim() ? JSON.parse(req.body) : {};
    }
    return req.body;
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });

    req.on('error', () => reject(new Error('READ_ERROR')));
  });
}

async function purgeDemoRowsLocalStore(): Promise<number> {
  const candidates = [
    path.join(process.cwd(), '.ybf-data', 'ybf_requests.json'),
    path.join(os.tmpdir(), 'ybf_requests_store.json'),
  ];
  let totalPurged = 0;
  for (const filePath of candidates) {
    try {
      const raw = await fs.readFile(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) continue;
      const filtered = parsed.filter((row: Record<string, unknown>) => {
        const id = typeof row?.id === 'string' ? row.id : '';
        const biz =
          typeof row?.business_name === 'string' ? row.business_name : '';
        return !isLegacyDemoRow(id, biz);
      });
      const removed = parsed.length - filtered.length;
      if (removed > 0) {
        const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
        await fs.writeFile(tempPath, JSON.stringify(filtered, null, 2), 'utf8');
        await fs.rename(tempPath, filePath);
        totalPurged += removed;
      }
    } catch {
      // File may not exist yet
    }
  }
  return totalPurged;
}

export default async function handler(
  req: ApiRequestLike,
  res: ApiResponseLike
): Promise<void> {
  const method = (req.method || 'GET').toUpperCase();
  const startedAt = Date.now();

  if (method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    res.statusCode = 204;
    res.end();
    return;
  }

  if (method !== 'GET' && method !== 'POST') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    sendJson(res, 405, { success: false, error: 'Method not allowed.' });
    return;
  }

  // --------------------------------------------------------------------------
  // GET /api/settings — Diagnostics & Security Status (Admin PIN protected)
  // --------------------------------------------------------------------------
  if (method === 'GET') {
    const providedPin = getHeaderValue(req, 'x-admin-pin');
    const authorized =
      providedPin.length > 0 && (await verifyAdminPinAsync(providedPin));
    if (!authorized) {
      sendJson(res, 401, {
        success: false,
        error: 'Unauthorized: Invalid security PIN.',
      });
      return;
    }

    const db = getSqlClient();
    const hasCustomPin = Boolean(await getStoredAdminPinHash());

    if (db.mode === 'fallback' && isVercelServerless()) {
      sendJson(res, 503, {
        success: false,
        code: db.invalidConfigured ? 'DB_INVALID_URL' : 'DB_NOT_CONFIGURED',
        error: 'Cloud database connection is not configured.',
        latencyMs: Date.now() - startedAt,
      });
      return;
    }

    if (db.mode === 'neon') {
      try {
        await db.sql`SELECT 1 AS ok`;
        sendJson(res, 200, {
          success: true,
          storage: 'neon-postgres',
          hasCustomPin,
          latencyMs: Date.now() - startedAt,
          checkedAt: new Date().toISOString(),
        });
        return;
      } catch {
        sendJson(res, 503, {
          success: false,
          code: 'DB_UNREACHABLE',
          error: 'Cloud database health check failed.',
          latencyMs: Date.now() - startedAt,
        });
        return;
      }
    }

    sendJson(res, 200, {
      success: true,
      storage: 'server-store',
      hasCustomPin,
      latencyMs: Date.now() - startedAt,
      checkedAt: new Date().toISOString(),
    });
    return;
  }

  // --------------------------------------------------------------------------
  // POST /api/settings — verify_pin | change_pin | reset_pin | purge_demo_data
  // --------------------------------------------------------------------------
  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const code = err instanceof Error ? err.message : '';
    sendJson(res, code === 'PAYLOAD_TOO_LARGE' ? 413 : 400, {
      success: false,
      error:
        code === 'PAYLOAD_TOO_LARGE'
          ? 'Request payload is too large.'
          : 'Malformed JSON body.',
    });
    return;
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    sendJson(res, 400, {
      success: false,
      error: 'Request body must be a JSON object.',
    });
    return;
  }

  const obj = body as Record<string, unknown>;
  const action = typeof obj.action === 'string' ? obj.action.trim() : '';

  if (action === 'verify_pin') {
    const pin = typeof obj.pin === 'string' ? obj.pin.trim() : '';
    if (!pin || !isValidPinFormat(pin)) {
      sendJson(res, 401, {
        success: false,
        error: 'Invalid security PIN.',
      });
      return;
    }

    const ok = await verifyAdminPinAsync(pin);
    if (!ok) {
      sendJson(res, 401, {
        success: false,
        error: 'Invalid security PIN.',
      });
      return;
    }

    const db = getSqlClient();
    const hasCustomPin = Boolean(await getStoredAdminPinHash());
    sendJson(res, 200, {
      success: true,
      verified: true,
      hasCustomPin,
      storage: db.mode === 'neon' ? 'neon-postgres' : 'server-store',
      latencyMs: Date.now() - startedAt,
    });
    return;
  }

  if (action === 'change_pin') {
    const currentPin =
      typeof obj.currentPin === 'string' ? obj.currentPin.trim() : '';
    const newPin = typeof obj.newPin === 'string' ? obj.newPin.trim() : '';

    if (!currentPin || !(await verifyAdminPinAsync(currentPin))) {
      sendJson(res, 401, {
        success: false,
        error: 'Current security PIN verification failed.',
      });
      return;
    }

    if (!isValidPinFormat(newPin)) {
      sendJson(res, 400, {
        success: false,
        error: 'New security PIN must be 4 to 6 numeric digits.',
      });
      return;
    }

    try {
      const hashed = hashAdminPinScrypt(newPin);
      const saved = await setStoredAdminPinHash(hashed);
      if (!saved.ok) {
        sendJson(res, 503, { success: false, error: saved.error });
        return;
      }

      sendJson(res, 200, {
        success: true,
        hasCustomPin: true,
        storage: saved.storage,
        latencyMs: Date.now() - startedAt,
      });
      return;
    } catch {
      sendJson(res, 500, {
        success: false,
        error: 'Unable to update security PIN in cloud settings.',
      });
      return;
    }
  }

  if (action === 'reset_pin') {
    const currentPin =
      typeof obj.currentPin === 'string'
        ? obj.currentPin.trim()
        : getHeaderValue(req, 'x-admin-pin');

    if (!currentPin || !(await verifyAdminPinAsync(currentPin))) {
      sendJson(res, 401, {
        success: false,
        error: 'Current security PIN verification failed.',
      });
      return;
    }

    try {
      const saved = await setStoredAdminPinHash(null);
      if (!saved.ok) {
        sendJson(res, 503, { success: false, error: saved.error });
        return;
      }

      sendJson(res, 200, {
        success: true,
        hasCustomPin: false,
        storage: saved.storage,
        latencyMs: Date.now() - startedAt,
      });
      return;
    } catch {
      sendJson(res, 500, {
        success: false,
        error: 'Unable to reset security PIN.',
      });
      return;
    }
  }

  if (action === 'purge_demo_data') {
    const providedPin = getHeaderValue(req, 'x-admin-pin');
    const authorized =
      providedPin.length > 0 && (await verifyAdminPinAsync(providedPin));
    if (!authorized) {
      sendJson(res, 401, {
        success: false,
        error: 'Unauthorized: Invalid security PIN.',
      });
      return;
    }

    const db = getSqlClient();
    if (db.mode === 'fallback') {
      if (isVercelServerless()) {
        sendJson(res, 200, {
          success: true,
          purgedCount: 0,
          storage: 'unconfigured',
        });
        return;
      }
      const purgedCount = await purgeDemoRowsLocalStore();
      sendJson(res, 200, {
        success: true,
        purgedCount,
        storage: 'server-store',
      });
      return;
    }

    try {
      const deleted = (await db.sql`
        DELETE FROM ybf_requests
        WHERE id LIKE 'YBF-REQ-%-TRV1'
           OR id LIKE 'YBF-REQ-%-SPC2'
           OR id LIKE 'YBF-REQ-%-DNT3'
           OR LOWER(business_name) IN (
             'coastal trails gokarna',
             'malnad heritage spice estate',
             'prana dental & implant care'
           )
        RETURNING id
      `) as Array<{ id: string }>;

      sendJson(res, 200, {
        success: true,
        purgedCount: deleted.length,
        storage: 'neon-postgres',
      });
      return;
    } catch {
      sendJson(res, 200, {
        success: true,
        purgedCount: 0,
        storage: 'neon-postgres',
      });
      return;
    }
  }

  if (action === 'get_doc_templates') {
    const providedPin = getHeaderValue(req, 'x-admin-pin');
    const authorized =
      providedPin.length > 0 && (await verifyAdminPinAsync(providedPin));
    if (!authorized) {
      sendJson(res, 401, {
        success: false,
        error: 'Unauthorized: Invalid security PIN.',
      });
      return;
    }

    const stored = await getStoredSettingJson(CUSTOM_DOC_TEMPLATES_KEY);
    if (!stored.ok) {
      sendJson(res, 500, { success: false, error: stored.error });
      return;
    }
    const templates = Array.isArray(stored.value) ? stored.value : [];
    sendJson(res, 200, {
      success: true,
      storage: stored.storage,
      templates,
      latencyMs: Date.now() - startedAt,
    });
    return;
  }

  if (action === 'save_doc_templates') {
    const providedPin = getHeaderValue(req, 'x-admin-pin');
    const authorized =
      providedPin.length > 0 && (await verifyAdminPinAsync(providedPin));
    if (!authorized) {
      sendJson(res, 401, {
        success: false,
        error: 'Unauthorized: Invalid security PIN.',
      });
      return;
    }

    const sanitized = sanitizeCustomTemplatesPayload(obj.templates);
    if (!sanitized) {
      sendJson(res, 400, {
        success: false,
        error:
          'Invalid custom document templates array (maximum 75 custom templates).',
      });
      return;
    }

    const saved = await setStoredSettingJson(
      CUSTOM_DOC_TEMPLATES_KEY,
      sanitized
    );
    if (!saved.ok) {
      sendJson(res, 503, { success: false, error: saved.error });
      return;
    }

    sendJson(res, 200, {
      success: true,
      storage: saved.storage,
      templates: sanitized,
      count: sanitized.length,
      latencyMs: Date.now() - startedAt,
    });
    return;
  }

  if (action === 'get_projects') {
    const providedPin = getHeaderValue(req, 'x-admin-pin');
    const authorized =
      providedPin.length > 0 && (await verifyAdminPinAsync(providedPin));
    if (!authorized) {
      sendJson(res, 401, {
        success: false,
        error: 'Unauthorized: Invalid security PIN.',
      });
      return;
    }

    const stored = await getStoredSettingJson(STUDIO_PROJECTS_KEY);
    if (!stored.ok) {
      sendJson(res, 500, { success: false, error: stored.error });
      return;
    }
    const projects = Array.isArray(stored.value) ? stored.value : null;
    sendJson(res, 200, {
      success: true,
      storage: stored.storage,
      projects,
      latencyMs: Date.now() - startedAt,
    });
    return;
  }

  if (action === 'save_projects') {
    const providedPin = getHeaderValue(req, 'x-admin-pin');
    const authorized =
      providedPin.length > 0 && (await verifyAdminPinAsync(providedPin));
    if (!authorized) {
      sendJson(res, 401, {
        success: false,
        error: 'Unauthorized: Invalid security PIN.',
      });
      return;
    }

    const sanitized = sanitizeProjectsPayload(obj.projects);
    if (!sanitized) {
      sendJson(res, 400, {
        success: false,
        error: 'Invalid projects payload (maximum 500 engagement records).',
      });
      return;
    }

    const saved = await setStoredSettingJson(STUDIO_PROJECTS_KEY, sanitized);
    if (!saved.ok) {
      sendJson(res, 503, { success: false, error: saved.error });
      return;
    }

    sendJson(res, 200, {
      success: true,
      storage: saved.storage,
      projects: sanitized,
      count: sanitized.length,
      latencyMs: Date.now() - startedAt,
    });
    return;
  }

  sendJson(res, 400, {
    success: false,
    error: 'Unsupported settings action.',
  });
}
