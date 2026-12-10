import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import { verifyAdminPinAsync } from './_adminAuth.ts';

export type RequestStatus =
  | 'New'
  | 'Awaiting Review'
  | 'Reviewed'
  | 'Quoted'
  | 'In Progress'
  | 'Completed'
  | 'Declined';

export const VALID_STATUSES: ReadonlySet<RequestStatus> = new Set([
  'New',
  'Awaiting Review',
  'Reviewed',
  'Quoted',
  'In Progress',
  'Completed',
  'Declined',
]);

const MAX_BODY_BYTES = 1_800_000; // 1.8 MB max (supports compressed client logo)
const MAX_ID_LENGTH = 64;
const MAX_SHORT_TEXT = 240;
const MAX_NOTES_LENGTH = 8000;
const MAX_DECLINE_REASON_LENGTH = 1500;

export interface ApiRequestLike extends IncomingMessage {
  body?: unknown;
  query?: Record<string, unknown>;
}

export interface ApiResponseLike extends ServerResponse {
  status?: (code: number) => ApiResponseLike;
  json?: (body: unknown) => ApiResponseLike | void;
}

export interface DbRequestRow {
  id: string;
  created_at: string | Date;
  updated_at: string | Date;
  status: string;
  client_name: string;
  business_name: string;
  phone: string;
  quoted_amount: string;
  admin_notes: string;
  decline_reason?: string | null;
  payload: unknown;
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

function getExpectedAdminPin(): string {
  const configured = (process.env.ADMIN_PIN || '').trim();
  return configured.length > 0 ? configured : '1334';
}

export function verifySecretConstantTime(
  provided: string,
  expected: string
): boolean {
  const a = Buffer.from(provided.trim(), 'utf8');
  const b = Buffer.from(expected.trim(), 'utf8');
  if (a.length === 0 || b.length === 0 || a.length !== b.length) {
    const dummy = Buffer.alloc(b.length || 4);
    crypto.timingSafeEqual(dummy, b.length ? b : dummy);
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export function verifyPinConstantTime(
  providedPin: string,
  expectedPin = getExpectedAdminPin()
): boolean {
  return verifySecretConstantTime(providedPin, expectedPin);
}

/**
 * Extracts canonical 10-digit Indian mobile number from any formatted input
 * (e.g., "+91 98450 11223", "919845011223", "09845011223", "9845011223").
 */
export function extractIndian10Digits(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  if (digits.length > 10) return digits.slice(-10);
  return digits;
}

export function extractStoredEmailFromRow(row: DbRequestRow): string {
  if (!row.payload || typeof row.payload !== 'object' || Array.isArray(row.payload)) {
    return '';
  }
  const p = row.payload as Record<string, unknown>;
  const draft =
    p.draft && typeof p.draft === 'object' && !Array.isArray(p.draft)
      ? (p.draft as Record<string, unknown>)
      : p;
  const rawEmail = typeof draft.email === 'string' ? draft.email : '';
  return rawEmail.trim().toLowerCase();
}

export function verifyClientCredentialsForRow(
  row: DbRequestRow,
  providedEmail: string,
  providedPhone: string
): boolean {
  const storedEmail = extractStoredEmailFromRow(row);
  const cleanEmail = providedEmail.trim().toLowerCase();
  if (!storedEmail || !cleanEmail) return false;

  const storedDigits = extractIndian10Digits(row.phone);
  const providedDigits = extractIndian10Digits(providedPhone);
  if (storedDigits.length !== 10 || providedDigits.length !== 10) return false;

  const emailMatches = verifySecretConstantTime(cleanEmail, storedEmail);
  const phoneMatches = verifySecretConstantTime(providedDigits, storedDigits);
  return emailMatches && phoneMatches;
}

/**
 * Strips private Admin fields (internal notes & quoted amount) before
 * returning a record to a self-service client session.
 */
function sanitizeRowForClient(row: DbRequestRow): DbRequestRow {
  return {
    ...row,
    quoted_amount: '',
    admin_notes: '',
  };
}

/**
 * Strips accidental wrapping quotes/whitespace from DATABASE_URL env values.
 */
export function sanitizeDatabaseUrl(raw: string | undefined): string {
  if (!raw) return '';
  let trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

/**
 * Validates that DATABASE_URL is a real postgres:// or postgresql:// URL
 * so mistyped values (like pasting an Admin PIN "1334") never crash neon().
 */
export function isValidPostgresUrl(raw: string | undefined): boolean {
  const cleaned = sanitizeDatabaseUrl(raw);
  if (!cleaned) return false;
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') {
      return false;
    }
    const host = parsed.hostname.trim().toLowerCase();
    if (!host || host === '...' || host === 'host' || host === 'ep-...') {
      return false;
    }
    return true;
  } catch {
    return false;
  }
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

function getQueryParam(req: ApiRequestLike, key: string): string {
  if (req.query && req.query[key] !== undefined) {
    const val = req.query[key];
    return Array.isArray(val) ? (val[0] || '').trim() : String(val).trim();
  }
  try {
    const parsed = new URL(req.url || '/', 'http://localhost');
    return (parsed.searchParams.get(key) || '').trim();
  } catch {
    return '';
  }
}

function sanitizeId(raw: unknown): string {
  if (typeof raw === 'string') {
    const cleaned = raw
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, MAX_ID_LENGTH);
    if (cleaned.length >= 3) return cleaned;
  }
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `YBF-REQ-${year}-${suffix}`;
}

export interface ValidatedCreateRequest {
  id: string;
  createdAt: string;
  status: RequestStatus;
  clientName: string;
  businessName: string;
  phone: string;
  quotedAmount: string;
  adminNotes: string;
  declineReason: string;
  storedPayload: Record<string, unknown>;
}

export function validateCreateRequestBody(
  body: unknown,
  options?: { allowAdminFields?: boolean }
): { ok: true; data: ValidatedCreateRequest } | { ok: false; error: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const obj = body as Record<string, unknown>;
  const nestedPayload =
    obj.payload && typeof obj.payload === 'object' && !Array.isArray(obj.payload)
      ? (obj.payload as Record<string, unknown>)
      : null;

  const clientName = String(
    obj.client_name ?? obj.fullName ?? nestedPayload?.fullName ?? ''
  )
    .trim()
    .slice(0, MAX_SHORT_TEXT);

  const businessName = String(
    obj.business_name ?? obj.businessName ?? nestedPayload?.businessName ?? ''
  )
    .trim()
    .slice(0, MAX_SHORT_TEXT);

  const phone = String(
    obj.phone ?? obj.mobileWhatsapp ?? nestedPayload?.mobileWhatsapp ?? ''
  )
    .trim()
    .slice(0, 60);

  if (!clientName) {
    return { ok: false, error: 'Missing required field: client_name.' };
  }
  if (!businessName) {
    return { ok: false, error: 'Missing required field: business_name.' };
  }
  const phoneDigits = phone.replace(/\D/g, '');
  if (!phone || phoneDigits.length < 10) {
    return { ok: false, error: 'Missing or invalid required field: phone.' };
  }

  const allowAdminFields = Boolean(options?.allowAdminFields);
  const rawStatus = typeof obj.status === 'string' ? obj.status.trim() : 'New';
  const status: RequestStatus =
    allowAdminFields && VALID_STATUSES.has(rawStatus as RequestStatus)
      ? (rawStatus as RequestStatus)
      : rawStatus === 'Awaiting Review'
      ? 'Awaiting Review'
      : 'New';

  const id = sanitizeId(obj.id ?? obj.requestId);
  const rawCreated =
    typeof obj.created_at === 'string'
      ? obj.created_at
      : typeof obj.submittedAt === 'string'
      ? obj.submittedAt
      : '';
  const parsedDate = rawCreated ? new Date(rawCreated) : new Date();
  const createdAt = Number.isNaN(parsedDate.getTime())
    ? new Date().toISOString()
    : parsedDate.toISOString();

  const quotedAmount = allowAdminFields
    ? String(obj.quoted_amount ?? obj.quotedAmountInr ?? '')
        .trim()
        .slice(0, 64)
    : '';
  const adminNotes = allowAdminFields
    ? String(obj.admin_notes ?? obj.adminNotes ?? '')
        .trim()
        .slice(0, MAX_NOTES_LENGTH)
    : '';
  const declineReason = allowAdminFields
    ? String(obj.decline_reason ?? obj.declineReason ?? '')
        .trim()
        .slice(0, MAX_DECLINE_REASON_LENGTH)
    : '';

  const structuredDiscovery =
    obj.structuredDiscovery &&
    typeof obj.structuredDiscovery === 'object' &&
    !Array.isArray(obj.structuredDiscovery)
      ? obj.structuredDiscovery
      : nestedPayload?.structuredDiscovery &&
        typeof nestedPayload.structuredDiscovery === 'object' &&
        !Array.isArray(nestedPayload.structuredDiscovery)
      ? nestedPayload.structuredDiscovery
      : null;

  const rawIntakeMode =
    obj.intakeMode ??
    nestedPayload?.intakeMode ??
    (structuredDiscovery || nestedPayload?.discovery ? 'enterprise' : 'express');
  const intakeMode: 'express' | 'enterprise' =
    rawIntakeMode === 'enterprise' ? 'enterprise' : 'express';

  // Store structured specification payload (intakeMode + draft + brief + 10-step structuredDiscovery) inside JSONB for multi-device sync
  const storedPayload: Record<string, unknown> = nestedPayload
    ? {
        intakeMode,
        draft: { ...nestedPayload, intakeMode },
        ...(obj.brief && typeof obj.brief === 'object' ? { brief: obj.brief } : {}),
        ...(structuredDiscovery ? { structuredDiscovery } : {}),
      }
    : {
        intakeMode,
        draft: {
          intakeMode,
          fullName: clientName,
          businessName,
          mobileWhatsapp: phone,
        },
        ...(obj.brief && typeof obj.brief === 'object' ? { brief: obj.brief } : {}),
        ...(structuredDiscovery ? { structuredDiscovery } : {}),
      };

  return {
    ok: true,
    data: {
      id,
      createdAt,
      status,
      clientName,
      businessName,
      phone,
      quotedAmount,
      adminNotes,
      declineReason,
      storedPayload,
    },
  };
}

export interface ValidatedPatchRequest {
  id: string;
  status?: RequestStatus;
  quotedAmount?: string;
  adminNotes?: string;
  declineReason?: string;
  clientName?: string;
  businessName?: string;
  phone?: string;
  payload?: Record<string, unknown>;
}

export function validatePatchRequestBody(
  body: unknown,
  options?: { clientOnly?: boolean }
): { ok: true; data: ValidatedPatchRequest } | { ok: false; error: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Patch body must be a JSON object.' };
  }

  const obj = body as Record<string, unknown>;
  const id =
    typeof obj.id === 'string'
      ? obj.id.trim()
      : typeof obj.requestId === 'string'
      ? obj.requestId.trim()
      : '';

  if (!id || id.length > MAX_ID_LENGTH) {
    return { ok: false, error: 'Missing or invalid request id.' };
  }

  const clientOnly = Boolean(options?.clientOnly);
  const data: ValidatedPatchRequest = { id };

  if (!clientOnly) {
    if (obj.status !== undefined) {
      const s = String(obj.status).trim();
      if (!VALID_STATUSES.has(s as RequestStatus)) {
        return { ok: false, error: 'Invalid status value.' };
      }
      data.status = s as RequestStatus;
    }

    if (obj.quoted_amount !== undefined || obj.quotedAmountInr !== undefined) {
      const rawQ = obj.quoted_amount ?? obj.quotedAmountInr ?? '';
      data.quotedAmount = String(rawQ).trim().slice(0, 64);
    }

    if (obj.admin_notes !== undefined || obj.adminNotes !== undefined) {
      const rawN = obj.admin_notes ?? obj.adminNotes ?? '';
      data.adminNotes = String(rawN).slice(0, MAX_NOTES_LENGTH);
    }

    if (obj.decline_reason !== undefined || obj.declineReason !== undefined) {
      const rawD = obj.decline_reason ?? obj.declineReason ?? '';
      data.declineReason = String(rawD).trim().slice(0, MAX_DECLINE_REASON_LENGTH);
    }
  }

  if (obj.client_name !== undefined) {
    const clean = String(obj.client_name).trim().slice(0, MAX_SHORT_TEXT);
    if (!clean) return { ok: false, error: 'Client name cannot be empty.' };
    data.clientName = clean;
  }

  if (obj.business_name !== undefined) {
    const clean = String(obj.business_name).trim().slice(0, MAX_SHORT_TEXT);
    if (!clean) return { ok: false, error: 'Business name cannot be empty.' };
    data.businessName = clean;
  }

  if (obj.phone !== undefined) {
    const clean = String(obj.phone).trim().slice(0, 60);
    if (extractIndian10Digits(clean).length !== 10) {
      return { ok: false, error: 'Valid 10-digit Indian mobile number required.' };
    }
    data.phone = clean;
  }

  if (obj.payload !== undefined) {
    if (
      !obj.payload ||
      typeof obj.payload !== 'object' ||
      Array.isArray(obj.payload)
    ) {
      return { ok: false, error: 'Invalid payload object.' };
    }
    const rawPayload = obj.payload as Record<string, unknown>;
    const patchStructured =
      obj.structuredDiscovery &&
      typeof obj.structuredDiscovery === 'object' &&
      !Array.isArray(obj.structuredDiscovery)
        ? obj.structuredDiscovery
        : rawPayload.structuredDiscovery &&
          typeof rawPayload.structuredDiscovery === 'object' &&
          !Array.isArray(rawPayload.structuredDiscovery)
        ? rawPayload.structuredDiscovery
        : rawPayload.draft &&
          typeof rawPayload.draft === 'object' &&
          (rawPayload.draft as Record<string, unknown>).structuredDiscovery
        ? (rawPayload.draft as Record<string, unknown>).structuredDiscovery
        : null;
    const patchRawMode =
      obj.intakeMode ??
      rawPayload.intakeMode ??
      (rawPayload.draft && typeof rawPayload.draft === 'object'
        ? (rawPayload.draft as Record<string, unknown>).intakeMode
        : undefined);
    const patchIntakeMode: 'express' | 'enterprise' | undefined =
      patchRawMode === 'express' || patchRawMode === 'enterprise'
        ? patchRawMode
        : undefined;

    data.payload =
      rawPayload.draft && typeof rawPayload.draft === 'object'
        ? {
            ...rawPayload,
            ...(patchIntakeMode ? { intakeMode: patchIntakeMode } : {}),
            draft: {
              ...(rawPayload.draft as Record<string, unknown>),
              ...(patchIntakeMode ? { intakeMode: patchIntakeMode } : {}),
            },
            ...(patchStructured ? { structuredDiscovery: patchStructured } : {}),
          }
        : {
            ...(patchIntakeMode ? { intakeMode: patchIntakeMode } : {}),
            draft: {
              ...rawPayload,
              ...(patchIntakeMode ? { intakeMode: patchIntakeMode } : {}),
            },
            ...(obj.brief && typeof obj.brief === 'object'
              ? { brief: obj.brief }
              : {}),
            ...(patchStructured ? { structuredDiscovery: patchStructured } : {}),
          };
  }

  if (
    data.status === undefined &&
    data.quotedAmount === undefined &&
    data.adminNotes === undefined &&
    data.declineReason === undefined &&
    data.clientName === undefined &&
    data.businessName === undefined &&
    data.phone === undefined &&
    data.payload === undefined
  ) {
    return { ok: false, error: 'No updatable fields provided.' };
  }

  return { ok: true, data };
}

export interface ValidatedClientLookup {
  id: string;
  email: string;
  phone: string;
}

export function validateClientLookupBody(
  body: unknown
): { ok: true; data: ValidatedClientLookup } | { ok: false; error: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Lookup body must be a JSON object.' };
  }
  const obj = body as Record<string, unknown>;
  const id = String(obj.id ?? obj.requestId ?? '').trim().slice(0, MAX_ID_LENGTH);
  const email = String(obj.email ?? '').trim().toLowerCase().slice(0, MAX_SHORT_TEXT);
  const phone = extractIndian10Digits(String(obj.phone ?? ''));

  if (!id || id.length < 4) {
    return { ok: false, error: 'Enter a valid Reference Number.' };
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Enter a valid registered email address.' };
  }
  if (phone.length !== 10) {
    return { ok: false, error: 'Enter a valid 10-digit registered mobile number.' };
  }

  return { ok: true, data: { id, email, phone } };
}

// ============================================================================
// STORAGE ADAPTERS:
// 1. Primary: Neon Serverless PostgreSQL (when valid DATABASE_URL is configured)
// 2. Built-in Node Server Store (when running on Express/Node without DATABASE_URL)
// ============================================================================

let tableInitPromise: Promise<void> | null = null;
let initializedUrl = '';

function getSqlClient():
  | { mode: 'neon'; sql: NeonQueryFunction<false, false>; databaseUrl: string }
  | { mode: 'fallback'; invalidConfigured: boolean } {
  const candidates = [
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.NEON_DATABASE_URL,
  ]
    .map((val) => sanitizeDatabaseUrl(val))
    .filter((val) => val.length > 0);

  if (candidates.length === 0) {
    return { mode: 'fallback', invalidConfigured: false };
  }

  const validUrl = candidates.find((url) => isValidPostgresUrl(url));
  if (!validUrl) {
    return { mode: 'fallback', invalidConfigured: true };
  }

  try {
    return { mode: 'neon', sql: neon(validUrl), databaseUrl: validUrl };
  } catch {
    return { mode: 'fallback', invalidConfigured: true };
  }
}

async function ensureTableExists(
  sql: NeonQueryFunction<false, false>,
  databaseUrl: string
): Promise<void> {
  if (tableInitPromise && initializedUrl === databaseUrl) {
    return tableInitPromise;
  }
  initializedUrl = databaseUrl;
  tableInitPromise = (async () => {
    await sql`
      CREATE TABLE IF NOT EXISTS ybf_requests (
        id TEXT PRIMARY KEY,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        status TEXT NOT NULL DEFAULT 'New',
        client_name TEXT NOT NULL,
        business_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        quoted_amount TEXT NOT NULL DEFAULT '',
        admin_notes TEXT NOT NULL DEFAULT '',
        decline_reason TEXT NOT NULL DEFAULT '',
        payload JSONB NOT NULL
      )
    `;
    await sql`
      ALTER TABLE ybf_requests
      ADD COLUMN IF NOT EXISTS decline_reason TEXT NOT NULL DEFAULT ''
    `;
    await sql`
      CREATE INDEX IF NOT EXISTS idx_ybf_requests_created_at
      ON ybf_requests (created_at DESC)
    `;
  })().catch((err) => {
    tableInitPromise = null;
    throw err;
  });

  return tableInitPromise;
}

const PRIMARY_STORE_PATH = path.join(
  process.cwd(),
  '.ybf-data',
  'ybf_requests.json'
);
const TMP_STORE_PATH = path.join(os.tmpdir(), 'ybf_requests_store.json');

let activeStorePath: string | null = null;
let storeMutex: Promise<unknown> = Promise.resolve();

function withStoreLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = storeMutex.then(fn, fn);
  storeMutex = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

async function resolveWritableStorePath(): Promise<string> {
  if (activeStorePath) return activeStorePath;
  try {
    await fs.mkdir(path.dirname(PRIMARY_STORE_PATH), { recursive: true });
    activeStorePath = PRIMARY_STORE_PATH;
    return activeStorePath;
  } catch {
    activeStorePath = TMP_STORE_PATH;
    return activeStorePath;
  }
}

async function readLocalStoreRows(): Promise<DbRequestRow[]> {
  const filePath = await resolveWritableStorePath();
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DbRequestRow[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalStoreRows(rows: DbRequestRow[]): Promise<void> {
  const filePath = await resolveWritableStorePath();
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(rows, null, 2), 'utf8');
  await fs.rename(tempPath, filePath);
}

function sortRowsDesc(rows: DbRequestRow[]): DbRequestRow[] {
  return [...rows]
    .sort((a, b) => {
      const ta = new Date(a.created_at).getTime() || 0;
      const tb = new Date(b.created_at).getTime() || 0;
      return tb - ta;
    })
    .slice(0, 500);
}

function isVercelServerless(): boolean {
  return process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
}

function logSafeDbError(action: string, error: unknown): void {
  const safeName = error instanceof Error ? error.name : 'DatabaseError';
  console.error(`${action} failed (${safeName}).`);
}

function extractClientAuthFromBody(
  body: unknown
): { email: string; phone: string } | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const obj = body as Record<string, unknown>;
  if (
    !obj.client_auth ||
    typeof obj.client_auth !== 'object' ||
    Array.isArray(obj.client_auth)
  ) {
    return null;
  }
  const auth = obj.client_auth as Record<string, unknown>;
  const email = typeof auth.email === 'string' ? auth.email.trim() : '';
  const phone = typeof auth.phone === 'string' ? auth.phone.trim() : '';
  if (!email || !phone) return null;
  return { email, phone };
}

export default async function handler(
  req: ApiRequestLike,
  res: ApiResponseLike
): Promise<void> {
  const method = (req.method || 'GET').toUpperCase();

  if (method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.statusCode = 204;
    res.end();
    return;
  }

  if (
    method !== 'GET' &&
    method !== 'POST' &&
    method !== 'PATCH' &&
    method !== 'DELETE'
  ) {
    res.setHeader('Allow', 'GET, POST, PATCH, DELETE, OPTIONS');
    sendJson(res, 405, { success: false, error: 'Method not allowed.' });
    return;
  }

  // Strictly enforce Admin PIN (cloud-synced or default) BEFORE any DB work on GET & DELETE
  const providedPin = getHeaderValue(req, 'x-admin-pin');
  const isValidAdmin =
    providedPin.length > 0 && (await verifyAdminPinAsync(providedPin));

  if ((method === 'GET' || method === 'DELETE') && !isValidAdmin) {
    sendJson(res, 401, {
      success: false,
      error: 'Unauthorized: Invalid admin PIN.',
    });
    return;
  }

  // Parse and validate JSON body on mutations
  let parsedBody: unknown = {};
  if (method === 'POST' || method === 'PATCH' || method === 'DELETE') {
    try {
      parsedBody = await readJsonBody(req);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'PAYLOAD_TOO_LARGE') {
        sendJson(res, 413, {
          success: false,
          error: 'Request payload is too large.',
        });
        return;
      }
      sendJson(res, 400, { success: false, error: 'Malformed JSON body.' });
      return;
    }
  }

  // On PATCH, require EITHER valid Admin PIN OR client_auth credentials
  const clientAuth = method === 'PATCH' ? extractClientAuthFromBody(parsedBody) : null;
  if (method === 'PATCH' && !isValidAdmin && !clientAuth) {
    sendJson(res, 401, {
      success: false,
      error: 'Unauthorized: Admin PIN or verified client credentials required.',
    });
    return;
  }

  const db = getSqlClient();

  if (db.mode === 'fallback' && isVercelServerless()) {
    sendJson(res, 503, {
      success: false,
      code: db.invalidConfigured ? 'DB_INVALID_URL' : 'DB_NOT_CONFIGURED',
      error: db.invalidConfigured
        ? 'DATABASE_URL must be a valid postgresql:// Neon URL.'
        : 'Configure Neon PostgreSQL DATABASE_URL in Vercel Environment Variables to enable cloud sync.',
    });
    return;
  }

  // --------------------------------------------------------------------------
  // POST /api/requests — Action 1: Self-Service Client Lookup
  // --------------------------------------------------------------------------
  if (
    method === 'POST' &&
    parsedBody &&
    typeof parsedBody === 'object' &&
    !Array.isArray(parsedBody) &&
    (parsedBody as Record<string, unknown>).action === 'client_lookup'
  ) {
    const lookup = validateClientLookupBody(parsedBody);
    if (!lookup.ok) {
      sendJson(res, 400, { success: false, error: lookup.error });
      return;
    }

    const { id, email, phone } = lookup.data;
    const normalizedId = id.toUpperCase();

    try {
      let matchedRow: DbRequestRow | null = null;

      if (db.mode === 'fallback') {
        const rows = await withStoreLock(async () => readLocalStoreRows());
        matchedRow =
          rows.find((r) => r.id.trim().toUpperCase() === normalizedId) ?? null;
      } else {
        await ensureTableExists(db.sql, db.databaseUrl);
        const rows = (await db.sql`
          SELECT
            id, created_at, updated_at, status,
            client_name, business_name, phone,
            quoted_amount, admin_notes, decline_reason, payload
          FROM ybf_requests
          WHERE UPPER(id) = ${normalizedId}
          LIMIT 1
        `) as DbRequestRow[];
        matchedRow = rows[0] ?? null;
      }

      if (!matchedRow || !verifyClientCredentialsForRow(matchedRow, email, phone)) {
        sendJson(res, 404, {
          success: false,
          code: 'NOT_FOUND_OR_MISMATCH',
          error:
            'No matching specification found for the provided Reference Number, Email, and Mobile Number.',
        });
        return;
      }

      if (matchedRow.status === 'Completed') {
        sendJson(res, 200, {
          success: true,
          locked: true,
          status: 'Completed',
          id: matchedRow.id,
          business_name: matchedRow.business_name,
          message:
            'This project has been marked Completed. Specification modifications are locked.',
        });
        return;
      }

      if (matchedRow.status === 'Declined') {
        sendJson(res, 200, {
          success: true,
          locked: true,
          status: 'Declined',
          id: matchedRow.id,
          business_name: matchedRow.business_name,
          decline_reason:
            (matchedRow.decline_reason || '').trim() ||
            'This project request could not be approved under current studio parameters.',
          message:
            'This project request has been declined. Specification editing is locked.',
        });
        return;
      }

      sendJson(res, 200, {
        success: true,
        locked: false,
        status: matchedRow.status,
        id: matchedRow.id,
        storage: db.mode === 'neon' ? 'neon-postgres' : 'server-store',
        request: sanitizeRowForClient(matchedRow),
      });
      return;
    } catch (error) {
      logSafeDbError('POST /api/requests client_lookup', error);
      sendJson(res, 500, {
        success: false,
        error: 'Unable to verify specification credentials at this time.',
      });
      return;
    }
  }

  // --------------------------------------------------------------------------
  // POST /api/requests — Action 2: New Specification Submission / Admin Upsert
  // --------------------------------------------------------------------------
  if (method === 'POST') {
    const validated = validateCreateRequestBody(parsedBody, {
      allowAdminFields: isValidAdmin,
    });
    if (!validated.ok) {
      sendJson(res, 400, { success: false, error: validated.error });
      return;
    }

    const d = validated.data;

    if (db.mode === 'fallback') {
      try {
        const result = await withStoreLock(async () => {
          const rows = await readLocalStoreRows();
          const nowIso = new Date().toISOString();
          const idx = rows.findIndex((r) => r.id === d.id);
          if (
            idx !== -1 &&
            !isValidAdmin &&
            (rows[idx].status === 'Completed' || rows[idx].status === 'Declined')
          ) {
            return { locked: true as const, lockedStatus: rows[idx].status };
          }
          let record: DbRequestRow;
          if (idx !== -1) {
            const existing = rows[idx];
            record = {
              ...existing,
              updated_at: nowIso,
              client_name: d.clientName,
              business_name: d.businessName,
              phone: d.phone,
              payload: d.storedPayload,
              ...(isValidAdmin
                ? {
                    status: d.status,
                    quoted_amount: d.quotedAmount,
                    admin_notes: d.adminNotes,
                    decline_reason: d.declineReason,
                  }
                : {}),
            };
            rows[idx] = record;
          } else {
            record = {
              id: d.id,
              created_at: d.createdAt,
              updated_at: nowIso,
              status: d.status,
              client_name: d.clientName,
              business_name: d.businessName,
              phone: d.phone,
              quoted_amount: d.quotedAmount,
              admin_notes: d.adminNotes,
              decline_reason: d.declineReason,
              payload: d.storedPayload,
            };
            rows.unshift(record);
          }
          await writeLocalStoreRows(sortRowsDesc(rows));
          return { locked: false as const, record };
        });

        if (result.locked) {
          const isDeclined = result.lockedStatus === 'Declined';
          sendJson(res, 403, {
            success: false,
            code: isDeclined ? 'PROJECT_DECLINED' : 'PROJECT_COMPLETED',
            error: isDeclined
              ? 'This project request has been Declined. Specification modifications are locked.'
              : 'This project has been marked Completed. Specification modifications are locked.',
          });
          return;
        }

        sendJson(res, 201, {
          success: true,
          id: d.id,
          storage: 'server-store',
          request: isValidAdmin
            ? result.record
            : sanitizeRowForClient(result.record),
        });
        return;
      } catch (error) {
        logSafeDbError('POST /api/requests server-store', error);
        sendJson(res, 500, {
          success: false,
          error: 'Could not persist specification on server.',
        });
        return;
      }
    }

    try {
      await ensureTableExists(db.sql, db.databaseUrl);
      if (!isValidAdmin) {
        const existingCheck = (await db.sql`
          SELECT status FROM ybf_requests WHERE id = ${d.id} LIMIT 1
        `) as Array<{ status: string }>;
        const existingStatus = existingCheck[0]?.status;
        if (existingStatus === 'Completed' || existingStatus === 'Declined') {
          const isDeclined = existingStatus === 'Declined';
          sendJson(res, 403, {
            success: false,
            code: isDeclined ? 'PROJECT_DECLINED' : 'PROJECT_COMPLETED',
            error: isDeclined
              ? 'This project request has been Declined. Specification modifications are locked.'
              : 'This project has been marked Completed. Specification modifications are locked.',
          });
          return;
        }
      }

      const rows = (await db.sql`
        INSERT INTO ybf_requests (
          id, created_at, updated_at, status,
          client_name, business_name, phone,
          quoted_amount, admin_notes, decline_reason, payload
        )
        VALUES (
          ${d.id},
          ${d.createdAt}::timestamptz,
          NOW(),
          ${d.status},
          ${d.clientName},
          ${d.businessName},
          ${d.phone},
          ${d.quotedAmount},
          ${d.adminNotes},
          ${d.declineReason},
          ${JSON.stringify(d.storedPayload)}::jsonb
        )
        ON CONFLICT (id) DO UPDATE SET
          updated_at = NOW(),
          client_name = EXCLUDED.client_name,
          business_name = EXCLUDED.business_name,
          phone = EXCLUDED.phone,
          payload = EXCLUDED.payload
        RETURNING
          id, created_at, updated_at, status,
          client_name, business_name, phone,
          quoted_amount, admin_notes, decline_reason, payload
      `) as DbRequestRow[];

      const saved = rows[0] ?? null;
      sendJson(res, 201, {
        success: true,
        id: d.id,
        storage: 'neon-postgres',
        request: saved
          ? isValidAdmin
            ? saved
            : sanitizeRowForClient(saved)
          : null,
      });
      return;
    } catch (error) {
      logSafeDbError('POST /api/requests neon', error);
      sendJson(res, 500, {
        success: false,
        error: 'Could not persist specification to cloud database.',
      });
      return;
    }
  }

  // --------------------------------------------------------------------------
  // GET /api/requests (Admin PIN protected)
  // --------------------------------------------------------------------------
  if (method === 'GET') {
    if (db.mode === 'fallback') {
      try {
        const rows = await withStoreLock(async () =>
          sortRowsDesc(await readLocalStoreRows())
        );
        sendJson(res, 200, {
          success: true,
          storage: 'server-store',
          requests: rows,
          syncedAt: new Date().toISOString(),
        });
        return;
      } catch (error) {
        logSafeDbError('GET /api/requests server-store', error);
        sendJson(res, 500, {
          success: false,
          error: 'Could not load specifications from server.',
        });
        return;
      }
    }

    try {
      await ensureTableExists(db.sql, db.databaseUrl);
      const rows = (await db.sql`
        SELECT
          id, created_at, updated_at, status,
          client_name, business_name, phone,
          quoted_amount, admin_notes, decline_reason, payload
        FROM ybf_requests
        ORDER BY created_at DESC
        LIMIT 500
      `) as DbRequestRow[];

      sendJson(res, 200, {
        success: true,
        storage: 'neon-postgres',
        requests: rows,
        syncedAt: new Date().toISOString(),
      });
      return;
    } catch (error) {
      logSafeDbError('GET /api/requests neon', error);
      sendJson(res, 500, {
        success: false,
        error: 'Could not load specifications from cloud database.',
      });
      return;
    }
  }

  // --------------------------------------------------------------------------
  // PATCH /api/requests (Admin PIN OR verified Client Revision credentials)
  // --------------------------------------------------------------------------
  if (method === 'PATCH') {
    const isClientRevision = !isValidAdmin && Boolean(clientAuth);
    const validated = validatePatchRequestBody(parsedBody, {
      clientOnly: isClientRevision,
    });
    if (!validated.ok) {
      sendJson(res, 400, { success: false, error: validated.error });
      return;
    }

    const d = validated.data;

    if (db.mode === 'fallback') {
      try {
        const outcome = await withStoreLock(async () => {
          const rows = await readLocalStoreRows();
          const idx = rows.findIndex(
            (r) => r.id.trim().toUpperCase() === d.id.trim().toUpperCase()
          );
          if (idx === -1) return { kind: 'not_found' as const };
          const current = rows[idx];

          if (isClientRevision) {
            if (
              !clientAuth ||
              !verifyClientCredentialsForRow(
                current,
                clientAuth.email,
                clientAuth.phone
              )
            ) {
              return { kind: 'unauthorized' as const };
            }
            if (current.status === 'Completed' || current.status === 'Declined') {
              return { kind: 'locked' as const, lockedStatus: current.status };
            }
          }

          const resolvedStatus = isClientRevision
            ? current.status
            : d.status ?? current.status;
          const resolvedDeclineReason = isClientRevision
            ? current.decline_reason || ''
            : d.declineReason !== undefined
            ? d.declineReason
            : resolvedStatus === 'Declined'
            ? current.decline_reason || ''
            : '';

          const nextRow: DbRequestRow = {
            ...current,
            status: resolvedStatus,
            quoted_amount: isClientRevision
              ? current.quoted_amount
              : d.quotedAmount ?? current.quoted_amount,
            admin_notes: isClientRevision
              ? current.admin_notes
              : d.adminNotes ?? current.admin_notes,
            decline_reason: resolvedDeclineReason,
            client_name: d.clientName ?? current.client_name,
            business_name: d.businessName ?? current.business_name,
            phone: d.phone ?? current.phone,
            payload: d.payload !== undefined ? d.payload : current.payload,
            updated_at: new Date().toISOString(),
          };
          rows[idx] = nextRow;
          await writeLocalStoreRows(sortRowsDesc(rows));
          return { kind: 'updated' as const, row: nextRow };
        });

        if (outcome.kind === 'not_found') {
          sendJson(res, 404, { success: false, error: 'Specification not found.' });
          return;
        }
        if (outcome.kind === 'unauthorized') {
          sendJson(res, 401, {
            success: false,
            error: 'Credential verification failed for this specification.',
          });
          return;
        }
        if (outcome.kind === 'locked') {
          const isDeclined = outcome.lockedStatus === 'Declined';
          sendJson(res, 403, {
            success: false,
            code: isDeclined ? 'PROJECT_DECLINED' : 'PROJECT_COMPLETED',
            error: isDeclined
              ? 'This project request has been Declined. Specification modifications are locked.'
              : 'This project has been marked Completed. Specification modifications are locked.',
          });
          return;
        }

        sendJson(res, 200, {
          success: true,
          id: outcome.row.id,
          storage: 'server-store',
          request: isClientRevision
            ? sanitizeRowForClient(outcome.row)
            : outcome.row,
        });
        return;
      } catch (error) {
        logSafeDbError('PATCH /api/requests server-store', error);
        sendJson(res, 500, {
          success: false,
          error: 'Could not update specification on server.',
        });
        return;
      }
    }

    try {
      await ensureTableExists(db.sql, db.databaseUrl);
      const existingRows = (await db.sql`
        SELECT
          id, created_at, updated_at, status,
          client_name, business_name, phone,
          quoted_amount, admin_notes, decline_reason, payload
        FROM ybf_requests
        WHERE UPPER(id) = ${d.id.trim().toUpperCase()}
        LIMIT 1
      `) as DbRequestRow[];

      const current = existingRows[0];
      if (!current) {
        sendJson(res, 404, { success: false, error: 'Specification not found.' });
        return;
      }

      if (isClientRevision) {
        if (
          !clientAuth ||
          !verifyClientCredentialsForRow(
            current,
            clientAuth.email,
            clientAuth.phone
          )
        ) {
          sendJson(res, 401, {
            success: false,
            error: 'Credential verification failed for this specification.',
          });
          return;
        }
        if (current.status === 'Completed' || current.status === 'Declined') {
          const isDeclined = current.status === 'Declined';
          sendJson(res, 403, {
            success: false,
            code: isDeclined ? 'PROJECT_DECLINED' : 'PROJECT_COMPLETED',
            error: isDeclined
              ? 'This project request has been Declined. Specification modifications are locked.'
              : 'This project has been marked Completed. Specification modifications are locked.',
          });
          return;
        }
      }

      const nextStatus = isClientRevision
        ? current.status
        : d.status ?? current.status;
      const nextQuoted = isClientRevision
        ? current.quoted_amount
        : d.quotedAmount ?? current.quoted_amount;
      const nextNotes = isClientRevision
        ? current.admin_notes
        : d.adminNotes ?? current.admin_notes;
      const nextDeclineReason = isClientRevision
        ? current.decline_reason || ''
        : d.declineReason !== undefined
        ? d.declineReason
        : nextStatus === 'Declined'
        ? current.decline_reason || ''
        : '';
      const nextClientName = d.clientName ?? current.client_name;
      const nextBusinessName = d.businessName ?? current.business_name;
      const nextPhone = d.phone ?? current.phone;
      const nextPayloadJson =
        d.payload !== undefined
          ? JSON.stringify(d.payload)
          : JSON.stringify(current.payload);

      const updatedRows = (await db.sql`
        UPDATE ybf_requests
        SET
          status = ${nextStatus},
          quoted_amount = ${nextQuoted},
          admin_notes = ${nextNotes},
          decline_reason = ${nextDeclineReason},
          client_name = ${nextClientName},
          business_name = ${nextBusinessName},
          phone = ${nextPhone},
          payload = ${nextPayloadJson}::jsonb,
          updated_at = NOW()
        WHERE id = ${current.id}
        RETURNING
          id, created_at, updated_at, status,
          client_name, business_name, phone,
          quoted_amount, admin_notes, decline_reason, payload
      `) as DbRequestRow[];

      const updated = updatedRows[0] ?? null;
      sendJson(res, 200, {
        success: true,
        id: current.id,
        storage: 'neon-postgres',
        request: updated
          ? isClientRevision
            ? sanitizeRowForClient(updated)
            : updated
          : null,
      });
      return;
    } catch (error) {
      logSafeDbError('PATCH /api/requests neon', error);
      sendJson(res, 500, {
        success: false,
        error: 'Could not update specification in cloud database.',
      });
      return;
    }
  }

  // --------------------------------------------------------------------------
  // DELETE /api/requests (Admin PIN protected)
  // --------------------------------------------------------------------------
  if (method === 'DELETE') {
    const bodyObj =
      parsedBody && typeof parsedBody === 'object' && !Array.isArray(parsedBody)
        ? (parsedBody as Record<string, unknown>)
        : {};
    const id =
      getQueryParam(req, 'id') ||
      (typeof bodyObj.id === 'string' ? bodyObj.id.trim() : '') ||
      (typeof bodyObj.requestId === 'string' ? bodyObj.requestId.trim() : '');

    if (!id || id.length > MAX_ID_LENGTH) {
      sendJson(res, 400, {
        success: false,
        error: 'Missing or invalid request id.',
      });
      return;
    }

    if (db.mode === 'fallback') {
      try {
        const existed = await withStoreLock(async () => {
          const rows = await readLocalStoreRows();
          const filtered = rows.filter((r) => r.id !== id);
          if (filtered.length === rows.length) return false;
          await writeLocalStoreRows(filtered);
          return true;
        });

        if (!existed) {
          sendJson(res, 404, { success: false, error: 'Request not found.' });
          return;
        }

        sendJson(res, 200, { success: true, id, storage: 'server-store' });
        return;
      } catch (error) {
        logSafeDbError('DELETE /api/requests server-store', error);
        sendJson(res, 500, {
          success: false,
          error: 'Could not delete request from server.',
        });
        return;
      }
    }

    try {
      await ensureTableExists(db.sql, db.databaseUrl);
      const deleted = (await db.sql`
        DELETE FROM ybf_requests
        WHERE id = ${id}
        RETURNING id
      `) as Array<{ id: string }>;

      if (deleted.length === 0) {
        sendJson(res, 404, { success: false, error: 'Request not found.' });
        return;
      }

      sendJson(res, 200, { success: true, id, storage: 'neon-postgres' });
      return;
    } catch (error) {
      logSafeDbError('DELETE /api/requests neon', error);
      sendJson(res, 500, {
        success: false,
        error: 'Could not delete request from cloud database.',
      });
      return;
    }
  }
}
