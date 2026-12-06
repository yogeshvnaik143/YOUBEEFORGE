import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

export const PIN_REGEX = /^\d{4,6}$/;
const ADMIN_PIN_KEY = 'admin_pin_hash';

interface LocalSettingsStore {
  [key: string]: {
    value: unknown;
    updated_at: string;
  };
}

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

export function isVercelServerless(): boolean {
  return process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
}

export function getSqlClient():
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

export function getDefaultAdminPin(): string {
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

export function isValidPinFormat(pin: string): boolean {
  return PIN_REGEX.test(pin.trim());
}

export function hashAdminPinScrypt(pin: string): string {
  const clean = pin.trim();
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(clean, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyAdminPinScrypt(
  providedPin: string,
  storedHash: string
): boolean {
  const clean = providedPin.trim();
  if (!clean || !storedHash.startsWith('scrypt:')) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  try {
    const derivedBuf = crypto.scryptSync(clean, salt, 64);
    const expectedBuf = Buffer.from(expectedHex, 'hex');
    if (derivedBuf.length !== expectedBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(derivedBuf, expectedBuf);
  } catch {
    return false;
  }
}

// ============================================================================
// SETTINGS TABLE & LOCAL SERVER-STORE PERSISTENCE
// ============================================================================

let settingsTableInitPromise: Promise<void> | null = null;
let initializedSettingsUrl = '';

async function ensureSettingsTableExists(
  sql: NeonQueryFunction<false, false>,
  databaseUrl: string
): Promise<void> {
  if (settingsTableInitPromise && initializedSettingsUrl === databaseUrl) {
    return settingsTableInitPromise;
  }
  initializedSettingsUrl = databaseUrl;
  settingsTableInitPromise = (async () => {
    await sql`
      CREATE TABLE IF NOT EXISTS ybf_settings (
        key TEXT PRIMARY KEY,
        value JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
  })().catch((err) => {
    settingsTableInitPromise = null;
    throw err;
  });

  return settingsTableInitPromise;
}

const PRIMARY_SETTINGS_PATH = path.join(
  process.cwd(),
  '.ybf-data',
  'ybf_settings.json'
);
const TMP_SETTINGS_PATH = path.join(os.tmpdir(), 'ybf_settings_store.json');

let activeSettingsPath: string | null = null;
let settingsMutex: Promise<unknown> = Promise.resolve();

function withSettingsLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = settingsMutex.then(fn, fn);
  settingsMutex = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

async function resolveWritableSettingsPath(): Promise<string> {
  if (activeSettingsPath) return activeSettingsPath;
  try {
    await fs.mkdir(path.dirname(PRIMARY_SETTINGS_PATH), { recursive: true });
    activeSettingsPath = PRIMARY_SETTINGS_PATH;
    return activeSettingsPath;
  } catch {
    activeSettingsPath = TMP_SETTINGS_PATH;
    return activeSettingsPath;
  }
}

async function readLocalSettings(): Promise<LocalSettingsStore> {
  const filePath = await resolveWritableSettingsPath();
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as LocalSettingsStore)
      : {};
  } catch {
    return {};
  }
}

async function writeLocalSettings(data: LocalSettingsStore): Promise<void> {
  const filePath = await resolveWritableSettingsPath();
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tempPath, filePath);
}

// Short in-memory cache (5s) invalidated immediately on write
let cachedPinHash: { value: string | null; expiresAt: number } | null = null;

export function invalidatePinCache(): void {
  cachedPinHash = null;
}

export async function getStoredAdminPinHash(): Promise<string | null> {
  if (cachedPinHash && Date.now() < cachedPinHash.expiresAt) {
    return cachedPinHash.value;
  }

  const db = getSqlClient();
  let hash: string | null = null;

  if (db.mode === 'neon') {
    try {
      await ensureSettingsTableExists(db.sql, db.databaseUrl);
      const rows = (await db.sql`
        SELECT value FROM ybf_settings WHERE key = ${ADMIN_PIN_KEY} LIMIT 1
      `) as Array<{ value: unknown }>;
      const val = rows[0]?.value;
      if (typeof val === 'string' && val.startsWith('scrypt:')) {
        hash = val;
      } else if (
        val &&
        typeof val === 'object' &&
        typeof (val as Record<string, unknown>).hash === 'string'
      ) {
        const candidate = (val as Record<string, unknown>).hash as string;
        if (candidate.startsWith('scrypt:')) hash = candidate;
      }
    } catch {
      return null;
    }
  } else if (!isVercelServerless()) {
    hash = await withSettingsLock(async () => {
      const store = await readLocalSettings();
      const entry = store[ADMIN_PIN_KEY]?.value;
      if (typeof entry === 'string' && entry.startsWith('scrypt:')) {
        return entry;
      }
      if (
        entry &&
        typeof entry === 'object' &&
        typeof (entry as Record<string, unknown>).hash === 'string'
      ) {
        const candidate = (entry as Record<string, unknown>).hash as string;
        return candidate.startsWith('scrypt:') ? candidate : null;
      }
      return null;
    });
  }

  cachedPinHash = { value: hash, expiresAt: Date.now() + 5000 };
  return hash;
}

export async function setStoredAdminPinHash(
  pinHash: string | null
): Promise<{ ok: true; storage: 'neon-postgres' | 'server-store' } | { ok: false; error: string }> {
  const db = getSqlClient();

  if (db.mode === 'fallback' && isVercelServerless()) {
    return {
      ok: false,
      error: 'Cloud database not configured for persistent PIN storage.',
    };
  }

  if (db.mode === 'neon') {
    await ensureSettingsTableExists(db.sql, db.databaseUrl);
    if (pinHash === null) {
      await db.sql`DELETE FROM ybf_settings WHERE key = ${ADMIN_PIN_KEY}`;
    } else {
      await db.sql`
        INSERT INTO ybf_settings (key, value, updated_at)
        VALUES (${ADMIN_PIN_KEY}, ${JSON.stringify({ hash: pinHash })}::jsonb, NOW())
        ON CONFLICT (key) DO UPDATE SET
          value = EXCLUDED.value,
          updated_at = NOW()
      `;
    }
    invalidatePinCache();
    return { ok: true, storage: 'neon-postgres' };
  }

  await withSettingsLock(async () => {
    const store = await readLocalSettings();
    if (pinHash === null) {
      delete store[ADMIN_PIN_KEY];
    } else {
      store[ADMIN_PIN_KEY] = {
        value: { hash: pinHash },
        updated_at: new Date().toISOString(),
      };
    }
    await writeLocalSettings(store);
  });

  invalidatePinCache();
  return { ok: true, storage: 'server-store' };
}

export async function verifyAdminPinAsync(providedPin: string): Promise<boolean> {
  const clean = providedPin.trim();
  if (!clean || clean.length > 16) return false;

  const storedHash = await getStoredAdminPinHash();
  if (storedHash) {
    return verifyAdminPinScrypt(clean, storedHash);
  }
  return verifySecretConstantTime(clean, getDefaultAdminPin());
}

export async function getStoredSettingJson(
  key: string
): Promise<{ ok: true; value: unknown; storage: 'neon-postgres' | 'server-store' | 'unconfigured' } | { ok: false; error: string }> {
  const db = getSqlClient();

  if (db.mode === 'fallback' && isVercelServerless()) {
    return { ok: true, value: null, storage: 'unconfigured' };
  }

  if (db.mode === 'neon') {
    try {
      await ensureSettingsTableExists(db.sql, db.databaseUrl);
      const rows = (await db.sql`
        SELECT value FROM ybf_settings WHERE key = ${key} LIMIT 1
      `) as Array<{ value: unknown }>;
      return { ok: true, value: rows[0]?.value ?? null, storage: 'neon-postgres' };
    } catch {
      return { ok: false, error: 'Unable to read cloud setting.' };
    }
  }

  const value = await withSettingsLock(async () => {
    const store = await readLocalSettings();
    return store[key]?.value ?? null;
  });
  return { ok: true, value, storage: 'server-store' };
}

export async function setStoredSettingJson(
  key: string,
  value: unknown
): Promise<{ ok: true; storage: 'neon-postgres' | 'server-store' } | { ok: false; error: string }> {
  const db = getSqlClient();

  if (db.mode === 'fallback' && isVercelServerless()) {
    return {
      ok: false,
      error: 'Cloud database not configured for persistent settings storage.',
    };
  }

  if (db.mode === 'neon') {
    try {
      await ensureSettingsTableExists(db.sql, db.databaseUrl);
      await db.sql`
        INSERT INTO ybf_settings (key, value, updated_at)
        VALUES (${key}, ${JSON.stringify(value)}::jsonb, NOW())
        ON CONFLICT (key) DO UPDATE SET
          value = EXCLUDED.value,
          updated_at = NOW()
      `;
      return { ok: true, storage: 'neon-postgres' };
    } catch {
      return { ok: false, error: 'Unable to persist setting to cloud database.' };
    }
  }

  await withSettingsLock(async () => {
    const store = await readLocalSettings();
    store[key] = {
      value,
      updated_at: new Date().toISOString(),
    };
    await writeLocalSettings(store);
  });

  return { ok: true, storage: 'server-store' };
}

