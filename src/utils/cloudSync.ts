import type {
  SubmittedClientRequest,
  SubmittedRequestStatus,
} from '../types/portal';
import { generateClientBrief } from './clientBrief';
import { normalizeClientDraft } from './portalStorage';

const API_REQUESTS_ENDPOINT = '/api/requests';
const API_SETTINGS_ENDPOINT = '/api/settings';
export const PENDING_CLOUD_SUBMISSIONS_KEY = 'ybf_pending_cloud_submissions_v1';
export const PENDING_ADMIN_MUTATIONS_KEY = 'ybf_pending_admin_mutations_v1';

export type CloudSyncMode = 'synced' | 'syncing' | 'degraded' | 'error';

export interface CloudSyncStatus {
  mode: CloudSyncMode;
  lastSyncedAt: string | null;
  pendingCount: number;
  unauthorized?: boolean;
  latencyMs?: number | null;
  storage?: string;
  errorMessage?: string;
}

export interface DbRequestRowPayload {
  id: string;
  created_at?: string;
  updated_at?: string;
  status?: string;
  client_name?: string;
  business_name?: string;
  phone?: string;
  quoted_amount?: string;
  admin_notes?: string;
  decline_reason?: string | null;
  payload?: unknown;
}

export type PendingAdminMutation =
  | {
      type: 'upsert';
      id: string;
      record: SubmittedClientRequest;
      queuedAt: string;
    }
  | {
      type: 'patch';
      id: string;
      patch: Partial<
        Pick<
          SubmittedClientRequest,
          'status' | 'adminNotes' | 'quotedAmountInr' | 'declineReason'
        >
      >;
      queuedAt: string;
    }
  | {
      type: 'delete';
      id: string;
      queuedAt: string;
    };

const VALID_STATUSES = new Set<SubmittedRequestStatus>([
  'New',
  'Awaiting Review',
  'Reviewed',
  'Quoted',
  'In Progress',
  'Completed',
  'Declined',
]);

export function mapDbRowToSubmittedRequest(
  row: DbRequestRowPayload
): SubmittedClientRequest | null {
  if (!row || typeof row !== 'object' || typeof row.id !== 'string') {
    return null;
  }

  const rawPayloadObj =
    row.payload && typeof row.payload === 'object' && !Array.isArray(row.payload)
      ? (row.payload as Record<string, unknown>)
      : {};

  const rawDraft =
    rawPayloadObj.draft && typeof rawPayloadObj.draft === 'object'
      ? (rawPayloadObj.draft as Record<string, unknown>)
      : rawPayloadObj;

  const rawIntakeMode =
    rawPayloadObj.intakeMode === 'express' ||
    rawPayloadObj.intakeMode === 'enterprise'
      ? rawPayloadObj.intakeMode
      : rawDraft.intakeMode === 'express' || rawDraft.intakeMode === 'enterprise'
      ? rawDraft.intakeMode
      : undefined;

  const draft = normalizeClientDraft({
    ...rawDraft,
    ...(rawIntakeMode ? { intakeMode: rawIntakeMode } : {}),
    fullName:
      typeof rawDraft.fullName === 'string' && rawDraft.fullName.trim()
        ? rawDraft.fullName
        : row.client_name || '',
    businessName:
      typeof rawDraft.businessName === 'string' && rawDraft.businessName.trim()
        ? rawDraft.businessName
        : row.business_name || '',
    mobileWhatsapp:
      typeof rawDraft.mobileWhatsapp === 'string' && rawDraft.mobileWhatsapp.trim()
        ? rawDraft.mobileWhatsapp
        : row.phone || '',
  });

  if (
    !draft.structuredDiscovery &&
    rawPayloadObj.structuredDiscovery &&
    typeof rawPayloadObj.structuredDiscovery === 'object'
  ) {
    draft.structuredDiscovery =
      rawPayloadObj.structuredDiscovery as SubmittedClientRequest['payload']['structuredDiscovery'];
  }

  if (!draft.intakeMode) {
    draft.intakeMode =
      draft.discovery || draft.structuredDiscovery ? 'enterprise' : 'express';
  }

  const rawBrief =
    rawPayloadObj.brief &&
    typeof rawPayloadObj.brief === 'object' &&
    'quickGlance' in (rawPayloadObj.brief as Record<string, unknown>) &&
    'executiveSummary' in (rawPayloadObj.brief as Record<string, unknown>)
      ? (rawPayloadObj.brief as SubmittedClientRequest['brief'])
      : generateClientBrief(draft);

  const status: SubmittedRequestStatus =
    typeof row.status === 'string' &&
    VALID_STATUSES.has(row.status as SubmittedRequestStatus)
      ? (row.status as SubmittedRequestStatus)
      : 'New';

  const submittedAt =
    typeof row.created_at === 'string' && row.created_at
      ? row.created_at
      : new Date().toISOString();

  return {
    requestId: row.id,
    submittedAt,
    status,
    payload: draft,
    brief: rawBrief,
    adminNotes: typeof row.admin_notes === 'string' ? row.admin_notes : '',
    quotedAmountInr:
      typeof row.quoted_amount === 'string' ? row.quoted_amount : '',
    declineReason:
      typeof row.decline_reason === 'string' ? row.decline_reason : '',
  };
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs = 10000
): Promise<Response> {
  const controller =
    typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller
    ? window.setTimeout(() => controller.abort(), timeoutMs)
    : null;
  try {
    return await fetch(url, {
      ...options,
      signal: controller?.signal,
    });
  } finally {
    if (timer !== null) window.clearTimeout(timer);
  }
}

// ============================================================================
// SELF-SERVICE CLIENT LOOKUP & REVISION (/)
// ============================================================================

export type ClientLookupResult =
  | { ok: true; locked: false; request: SubmittedClientRequest }
  | {
      ok: true;
      locked: true;
      status: 'Completed' | 'Declined';
      requestId: string;
      businessName: string;
      message: string;
      declineReason?: string;
    }
  | { ok: false; error: string; offline?: boolean };

export async function lookupClientRequestForRevision(credentials: {
  requestId: string;
  email: string;
  phone: string;
}): Promise<ClientLookupResult> {
  try {
    const res = await fetchWithTimeout(API_REQUESTS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        action: 'client_lookup',
        id: credentials.requestId.trim(),
        email: credentials.email.trim(),
        phone: credentials.phone.trim(),
      }),
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        offline: true,
        error: 'Cloud verification service is currently unreachable.',
      };
    }

    const json = (await res.json()) as {
      success?: boolean;
      locked?: boolean;
      status?: string;
      id?: string;
      business_name?: string;
      decline_reason?: string;
      message?: string;
      request?: DbRequestRowPayload;
      error?: string;
    };

    if (!res.ok || !json.success) {
      return {
        ok: false,
        offline: res.status >= 500,
        error:
          json.error ||
          'No matching specification found for the provided credentials.',
      };
    }

    if (json.locked) {
      const lockedStatus: 'Completed' | 'Declined' =
        json.status === 'Declined' ? 'Declined' : 'Completed';
      return {
        ok: true,
        locked: true,
        status: lockedStatus,
        requestId: json.id || credentials.requestId.trim().toUpperCase(),
        businessName: json.business_name || '',
        declineReason:
          lockedStatus === 'Declined'
            ? (json.decline_reason || '').trim() ||
              'This project request could not be approved under current studio parameters.'
            : undefined,
        message:
          json.message ||
          (lockedStatus === 'Declined'
            ? 'This project request has been declined. Specification editing is locked.'
            : 'This project has been marked Completed. Specification modifications are locked.'),
      };
    }

    const mapped = json.request ? mapDbRowToSubmittedRequest(json.request) : null;
    if (!mapped) {
      return {
        ok: false,
        error: 'Unable to reconstruct saved specification payload.',
      };
    }

    return { ok: true, locked: false, request: mapped };
  } catch {
    return {
      ok: false,
      offline: true,
      error: 'Network unavailable. Verify connectivity and retry.',
    };
  }
}

export async function submitClientRevisionToCloud(
  record: SubmittedClientRequest,
  credentials: { email: string; phone: string }
): Promise<{
  ok: boolean;
  id?: string;
  locked?: boolean;
  offline?: boolean;
  error?: string;
}> {
  try {
    const res = await fetchWithTimeout(API_REQUESTS_ENDPOINT, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        id: record.requestId,
        client_auth: {
          email: credentials.email.trim(),
          phone: credentials.phone.trim(),
        },
        client_name: record.payload.fullName.trim(),
        business_name: record.payload.businessName.trim(),
        phone: record.payload.mobileWhatsapp.trim(),
        intakeMode:
          record.payload.intakeMode ||
          (record.payload.discovery || record.payload.structuredDiscovery
            ? 'enterprise'
            : 'express'),
        payload: {
          intakeMode:
            record.payload.intakeMode ||
            (record.payload.discovery || record.payload.structuredDiscovery
              ? 'enterprise'
              : 'express'),
          draft: record.payload,
          brief: record.brief,
          ...(record.payload.structuredDiscovery
            ? { structuredDiscovery: record.payload.structuredDiscovery }
            : {}),
        },
      }),
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { ok: false, offline: true, error: 'Cloud API unavailable.' };
    }

    const json = (await res.json()) as {
      success?: boolean;
      id?: string;
      code?: string;
      error?: string;
    };

    if (res.ok && json.success) {
      return { ok: true, id: json.id || record.requestId };
    }

    if (
      res.status === 403 &&
      (json.code === 'PROJECT_COMPLETED' || json.code === 'PROJECT_DECLINED')
    ) {
      return {
        ok: false,
        locked: true,
        error:
          json.error ||
          (json.code === 'PROJECT_DECLINED'
            ? 'This project request has been Declined. Specification modifications are locked.'
            : 'This project has been marked Completed. Specification modifications are locked.'),
      };
    }

    return {
      ok: false,
      offline: res.status >= 500,
      error: json.error || 'Unable to submit specification revision.',
    };
  } catch {
    return {
      ok: false,
      offline: true,
      error: 'Network unavailable. Retry submission when connected.',
    };
  }
}

// ============================================================================
// CLIENT SUBMISSION & OFFLINE RETRY QUEUE (/)
// ============================================================================

export function loadPendingCloudSubmissions(): SubmittedClientRequest[] {
  try {
    const raw = window.localStorage.getItem(PENDING_CLOUD_SUBMISSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SubmittedClientRequest[]) : [];
  } catch {
    return [];
  }
}

function savePendingCloudSubmissions(items: SubmittedClientRequest[]): void {
  try {
    if (items.length === 0) {
      window.localStorage.removeItem(PENDING_CLOUD_SUBMISSIONS_KEY);
    } else {
      window.localStorage.setItem(
        PENDING_CLOUD_SUBMISSIONS_KEY,
        JSON.stringify(items)
      );
    }
  } catch {
    // ignore quota errors
  }
}

export function enqueuePendingCloudSubmission(
  record: SubmittedClientRequest
): void {
  const existing = loadPendingCloudSubmissions().filter(
    (item) => item.requestId !== record.requestId
  );
  savePendingCloudSubmissions([...existing, record]);
}

export async function submitRequestToCloud(
  record: SubmittedClientRequest,
  adminPin?: string
): Promise<{ ok: boolean; id?: string; offline?: boolean; error?: string }> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    if (adminPin) {
      headers['x-admin-pin'] = adminPin;
    }

    const res = await fetchWithTimeout(API_REQUESTS_ENDPOINT, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        id: record.requestId,
        requestId: record.requestId,
        submittedAt: record.submittedAt,
        status: record.status,
        client_name: record.payload.fullName.trim(),
        business_name: record.payload.businessName.trim(),
        phone: record.payload.mobileWhatsapp.trim(),
        quoted_amount: record.quotedAmountInr || '',
        admin_notes: record.adminNotes || '',
        decline_reason: record.declineReason || '',
        intakeMode:
          record.payload.intakeMode ||
          (record.payload.discovery || record.payload.structuredDiscovery
            ? 'enterprise'
            : 'express'),
        payload: {
          ...record.payload,
          intakeMode:
            record.payload.intakeMode ||
            (record.payload.discovery || record.payload.structuredDiscovery
              ? 'enterprise'
              : 'express'),
        },
        brief: record.brief,
        ...(record.payload.structuredDiscovery
          ? { structuredDiscovery: record.payload.structuredDiscovery }
          : {}),
      }),
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { ok: false, offline: true, error: 'Cloud API unavailable.' };
    }

    const json = (await res.json()) as {
      success?: boolean;
      id?: string;
      error?: string;
    };

    if (res.ok && json.success) {
      return { ok: true, id: json.id || record.requestId };
    }

    if (res.status >= 500 || res.status === 404) {
      return {
        ok: false,
        offline: true,
        error: json.error || 'Cloud database temporarily unavailable.',
      };
    }

    return {
      ok: false,
      offline: false,
      error: json.error || 'Request validation failed.',
    };
  } catch {
    return {
      ok: false,
      offline: true,
      error: 'Network unavailable. Queued for automatic cloud retry.',
    };
  }
}

export async function flushPendingCloudSubmissions(): Promise<{
  sentCount: number;
  remainingCount: number;
}> {
  const queue = loadPendingCloudSubmissions();
  if (queue.length === 0) {
    return { sentCount: 0, remainingCount: 0 };
  }

  const remaining: SubmittedClientRequest[] = [];
  let sentCount = 0;

  for (const record of queue) {
    const result = await submitRequestToCloud(record);
    if (result.ok) {
      sentCount += 1;
    } else if (result.offline) {
      remaining.push(record);
    }
  }

  savePendingCloudSubmissions(remaining);
  return { sentCount, remainingCount: remaining.length };
}

// ============================================================================
// ADMIN MULTI-DEVICE LIVE CLOUD SYNC & OFFLINE MUTATION QUEUE (/admin)
// ============================================================================

export function loadPendingAdminMutations(): PendingAdminMutation[] {
  try {
    const raw = window.localStorage.getItem(PENDING_ADMIN_MUTATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PendingAdminMutation[]) : [];
  } catch {
    return [];
  }
}

function savePendingAdminMutations(items: PendingAdminMutation[]): void {
  try {
    if (items.length === 0) {
      window.localStorage.removeItem(PENDING_ADMIN_MUTATIONS_KEY);
    } else {
      window.localStorage.setItem(
        PENDING_ADMIN_MUTATIONS_KEY,
        JSON.stringify(items)
      );
    }
  } catch {
    // ignore storage errors
  }
}

export function enqueueAdminMutation(mutation: PendingAdminMutation): void {
  const existing = loadPendingAdminMutations();
  if (mutation.type === 'delete') {
    const pruned = existing.filter((m) => m.id !== mutation.id);
    savePendingAdminMutations([...pruned, mutation]);
    return;
  }
  if (mutation.type === 'patch') {
    const idx = existing.findIndex(
      (m) => m.id === mutation.id && m.type === 'patch'
    );
    if (idx !== -1 && existing[idx].type === 'patch') {
      const merged: PendingAdminMutation = {
        type: 'patch',
        id: mutation.id,
        patch: { ...existing[idx].patch, ...mutation.patch },
        queuedAt: mutation.queuedAt,
      };
      const copy = [...existing];
      copy[idx] = merged;
      savePendingAdminMutations(copy);
      return;
    }
  }
  savePendingAdminMutations([...existing, mutation]);
}

export async function fetchCloudRequests(adminPin: string): Promise<{
  ok: boolean;
  requests?: SubmittedClientRequest[];
  syncedAt?: string;
  storage?: string;
  latencyMs?: number;
  unauthorized?: boolean;
  offline?: boolean;
  criticalOutage?: boolean;
  errorCode?: string;
  errorMessage?: string;
}> {
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  try {
    const res = await fetchWithTimeout(API_REQUESTS_ENDPOINT, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'x-admin-pin': adminPin,
      },
    });

    const elapsed = Math.max(
      1,
      Math.round(
        (typeof performance !== 'undefined' ? performance.now() : Date.now()) -
          startedAt
      )
    );

    if (res.status === 401) {
      return { ok: false, unauthorized: true, latencyMs: elapsed };
    }

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        offline: true,
        criticalOutage: true,
        latencyMs: elapsed,
        errorMessage: 'Database endpoint unavailable.',
      };
    }

    const json = (await res.json()) as {
      success?: boolean;
      storage?: string;
      requests?: DbRequestRowPayload[];
      syncedAt?: string;
      code?: string;
      error?: string;
    };

    if (!res.ok || !json.success || !Array.isArray(json.requests)) {
      return {
        ok: false,
        offline: true,
        criticalOutage: res.status >= 500,
        latencyMs: elapsed,
        errorCode: json.code,
        errorMessage: json.error || 'Database synchronization error.',
      };
    }

    const mapped = json.requests
      .map((row) => mapDbRowToSubmittedRequest(row))
      .filter((r): r is SubmittedClientRequest => r !== null);

    return {
      ok: true,
      requests: mapped,
      storage: json.storage,
      latencyMs: elapsed,
      syncedAt: json.syncedAt || new Date().toISOString(),
    };
  } catch {
    const elapsed = Math.max(
      1,
      Math.round(
        (typeof performance !== 'undefined' ? performance.now() : Date.now()) -
          startedAt
      )
    );
    return {
      ok: false,
      offline: true,
      criticalOutage: true,
      latencyMs: elapsed,
      errorMessage: 'Cloud connection failed.',
    };
  }
}

export async function patchCloudRequest(
  adminPin: string,
  requestId: string,
  patch: Partial<
    Pick<
      SubmittedClientRequest,
      'status' | 'adminNotes' | 'quotedAmountInr' | 'declineReason'
    >
  >
): Promise<{ ok: boolean; unauthorized?: boolean; offline?: boolean }> {
  try {
    const res = await fetchWithTimeout(API_REQUESTS_ENDPOINT, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-admin-pin': adminPin,
      },
      body: JSON.stringify({
        id: requestId,
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.quotedAmountInr !== undefined
          ? { quoted_amount: patch.quotedAmountInr }
          : {}),
        ...(patch.adminNotes !== undefined
          ? { admin_notes: patch.adminNotes }
          : {}),
        ...(patch.declineReason !== undefined
          ? { decline_reason: patch.declineReason }
          : {}),
      }),
    });

    if (res.status === 401) {
      return { ok: false, unauthorized: true };
    }

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { ok: false, offline: true };
    }

    if (res.ok) {
      return { ok: true };
    }

    return { ok: false, offline: res.status >= 500 || res.status === 404 };
  } catch {
    return { ok: false, offline: true };
  }
}

export async function deleteCloudRequest(
  adminPin: string,
  requestId: string
): Promise<{ ok: boolean; unauthorized?: boolean; offline?: boolean }> {
  try {
    const res = await fetchWithTimeout(
      `${API_REQUESTS_ENDPOINT}?id=${encodeURIComponent(requestId)}`,
      {
        method: 'DELETE',
        headers: {
          Accept: 'application/json',
          'x-admin-pin': adminPin,
        },
      }
    );

    if (res.status === 401) {
      return { ok: false, unauthorized: true };
    }

    if (res.ok || res.status === 404) {
      return { ok: true };
    }

    return { ok: false, offline: res.status >= 500 };
  } catch {
    return { ok: false, offline: true };
  }
}

export async function flushPendingAdminMutations(adminPin: string): Promise<{
  flushed: number;
  remaining: number;
  unauthorized?: boolean;
}> {
  const queue = loadPendingAdminMutations();
  if (queue.length === 0) {
    return { flushed: 0, remaining: 0 };
  }

  const remaining: PendingAdminMutation[] = [];
  let flushed = 0;

  for (let i = 0; i < queue.length; i += 1) {
    const mut = queue[i];
    if (mut.type === 'upsert') {
      const res = await submitRequestToCloud(mut.record, adminPin);
      if (res.ok) flushed += 1;
      else if (res.offline) {
        remaining.push(...queue.slice(i));
        break;
      }
    } else if (mut.type === 'patch') {
      const res = await patchCloudRequest(adminPin, mut.id, mut.patch);
      if (res.unauthorized) {
        return { flushed, remaining: queue.length - i, unauthorized: true };
      }
      if (res.ok) flushed += 1;
      else if (res.offline) {
        remaining.push(...queue.slice(i));
        break;
      }
    } else if (mut.type === 'delete') {
      const res = await deleteCloudRequest(adminPin, mut.id);
      if (res.unauthorized) {
        return { flushed, remaining: queue.length - i, unauthorized: true };
      }
      if (res.ok) flushed += 1;
      else if (res.offline) {
        remaining.push(...queue.slice(i));
        break;
      }
    }
  }

  savePendingAdminMutations(remaining);
  return { flushed, remaining: remaining.length };
}

// ============================================================================
// CLOUD SECURITY PIN, LATENCY DIAGNOSTICS & DEMO PURGE (/api/settings)
// ============================================================================

export async function verifyAdminPinOnServer(pin: string): Promise<{
  ok: boolean;
  offline?: boolean;
  hasCustomPin?: boolean;
  storage?: string;
  latencyMs?: number;
  error?: string;
}> {
  try {
    const res = await fetchWithTimeout(API_SETTINGS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ action: 'verify_pin', pin: pin.trim() }),
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { ok: false, offline: true, error: 'Authentication service unreachable.' };
    }

    const json = (await res.json()) as {
      success?: boolean;
      verified?: boolean;
      hasCustomPin?: boolean;
      storage?: string;
      latencyMs?: number;
      error?: string;
    };

    if (res.ok && json.success && json.verified) {
      return {
        ok: true,
        hasCustomPin: Boolean(json.hasCustomPin),
        storage: json.storage,
        latencyMs: json.latencyMs,
      };
    }

    if (res.status >= 500) {
      return {
        ok: false,
        offline: true,
        error: json.error || 'Authentication service degraded.',
      };
    }

    return {
      ok: false,
      offline: false,
      error: json.error || 'Invalid security PIN.',
    };
  } catch {
    return { ok: false, offline: true, error: 'Network unavailable.' };
  }
}

export async function changeAdminPinOnServer(
  currentPin: string,
  newPin: string
): Promise<{
  ok: boolean;
  storage?: string;
  error?: string;
}> {
  try {
    const res = await fetchWithTimeout(API_SETTINGS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-admin-pin': currentPin.trim(),
      },
      body: JSON.stringify({
        action: 'change_pin',
        currentPin: currentPin.trim(),
        newPin: newPin.trim(),
      }),
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { ok: false, error: 'Cloud settings endpoint unreachable.' };
    }

    const json = (await res.json()) as {
      success?: boolean;
      storage?: string;
      error?: string;
    };

    if (res.ok && json.success) {
      return { ok: true, storage: json.storage };
    }

    return { ok: false, error: json.error || 'Unable to update security PIN.' };
  } catch {
    return { ok: false, error: 'Network error while updating security PIN.' };
  }
}

export async function resetAdminPinOnServer(currentPin: string): Promise<{
  ok: boolean;
  storage?: string;
  error?: string;
}> {
  try {
    const res = await fetchWithTimeout(API_SETTINGS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-admin-pin': currentPin.trim(),
      },
      body: JSON.stringify({
        action: 'reset_pin',
        currentPin: currentPin.trim(),
      }),
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { ok: false, error: 'Cloud settings endpoint unreachable.' };
    }

    const json = (await res.json()) as {
      success?: boolean;
      storage?: string;
      error?: string;
    };

    if (res.ok && json.success) {
      return { ok: true, storage: json.storage };
    }
    return { ok: false, error: json.error || 'Unable to reset security PIN.' };
  } catch {
    return { ok: false, error: 'Network error while resetting security PIN.' };
  }
}

export async function purgeLegacyDemoDataOnServer(adminPin: string): Promise<{
  ok: boolean;
  purgedCount: number;
}> {
  try {
    const res = await fetchWithTimeout(API_SETTINGS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-admin-pin': adminPin,
      },
      body: JSON.stringify({ action: 'purge_demo_data' }),
    });
    if (!res.ok) return { ok: false, purgedCount: 0 };
    const json = (await res.json()) as {
      success?: boolean;
      purgedCount?: number;
    };
    return {
      ok: Boolean(json.success),
      purgedCount: Number(json.purgedCount) || 0,
    };
  } catch {
    return { ok: false, purgedCount: 0 };
  }
}

export async function checkApiLatencyDiagnostics(adminPin: string): Promise<{
  ok: boolean;
  storage?: string;
  hasCustomPin?: boolean;
  latencyMs: number;
  checkedAt: string;
  error?: string;
}> {
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  try {
    const res = await fetchWithTimeout(API_SETTINGS_ENDPOINT, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'x-admin-pin': adminPin,
      },
    });
    const roundTripMs = Math.max(
      1,
      Math.round(
        (typeof performance !== 'undefined' ? performance.now() : Date.now()) -
          startedAt
      )
    );
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        latencyMs: roundTripMs,
        checkedAt: new Date().toISOString(),
        error: 'Endpoint did not return JSON.',
      };
    }
    const json = (await res.json()) as {
      success?: boolean;
      storage?: string;
      hasCustomPin?: boolean;
      latencyMs?: number;
      checkedAt?: string;
      error?: string;
    };

    if (res.ok && json.success) {
      return {
        ok: true,
        storage: json.storage,
        hasCustomPin: Boolean(json.hasCustomPin),
        latencyMs: roundTripMs,
        checkedAt: json.checkedAt || new Date().toISOString(),
      };
    }

    return {
      ok: false,
      latencyMs: roundTripMs,
      checkedAt: new Date().toISOString(),
      error: json.error || `HTTP ${res.status}`,
    };
  } catch {
    const roundTripMs = Math.max(
      1,
      Math.round(
        (typeof performance !== 'undefined' ? performance.now() : Date.now()) -
          startedAt
      )
    );
    return {
      ok: false,
      latencyMs: roundTripMs,
      checkedAt: new Date().toISOString(),
      error: 'Connection timeout or network error.',
    };
  }
}

export async function fetchCustomDocTemplatesFromCloud(adminPin: string): Promise<{
  ok: boolean;
  templates?: import('../types/studio').CustomDocumentTemplate[];
  storage?: string;
  error?: string;
}> {
  try {
    const res = await fetchWithTimeout(API_SETTINGS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-admin-pin': adminPin,
      },
      body: JSON.stringify({ action: 'get_doc_templates' }),
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { ok: false, error: 'Cloud settings endpoint unreachable.' };
    }
    const json = (await res.json()) as {
      success?: boolean;
      templates?: import('../types/studio').CustomDocumentTemplate[];
      storage?: string;
      error?: string;
    };
    if (res.ok && json.success && Array.isArray(json.templates)) {
      return { ok: true, templates: json.templates, storage: json.storage };
    }
    return { ok: false, error: json.error || 'Unable to load custom templates.' };
  } catch {
    return { ok: false, error: 'Network error loading custom templates.' };
  }
}

export async function saveCustomDocTemplatesToCloud(
  adminPin: string,
  templates: import('../types/studio').CustomDocumentTemplate[]
): Promise<{
  ok: boolean;
  templates?: import('../types/studio').CustomDocumentTemplate[];
  storage?: string;
  error?: string;
}> {
  try {
    const res = await fetchWithTimeout(API_SETTINGS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-admin-pin': adminPin,
      },
      body: JSON.stringify({ action: 'save_doc_templates', templates }),
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { ok: false, error: 'Cloud settings endpoint unreachable.' };
    }
    const json = (await res.json()) as {
      success?: boolean;
      templates?: import('../types/studio').CustomDocumentTemplate[];
      storage?: string;
      error?: string;
    };
    if (res.ok && json.success) {
      return {
        ok: true,
        templates: Array.isArray(json.templates) ? json.templates : templates,
        storage: json.storage,
      };
    }
    return { ok: false, error: json.error || 'Unable to persist custom templates.' };
  } catch {
    return { ok: false, error: 'Network error saving custom templates.' };
  }
}

export async function fetchCloudProjects(adminPin: string): Promise<{
  ok: boolean;
  projects?: import('../types/studio').ProjectRecord[] | null;
  storage?: string;
  unauthorized?: boolean;
  error?: string;
}> {
  try {
    const res = await fetchWithTimeout(API_SETTINGS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-admin-pin': adminPin,
      },
      body: JSON.stringify({ action: 'get_projects' }),
    });
    if (res.status === 401) {
      return { ok: false, unauthorized: true, error: 'Unauthorized PIN.' };
    }
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { ok: false, error: 'Cloud settings endpoint unreachable.' };
    }
    const json = (await res.json()) as {
      success?: boolean;
      projects?: import('../types/studio').ProjectRecord[] | null;
      storage?: string;
      error?: string;
    };
    if (res.ok && json.success) {
      return {
        ok: true,
        projects: Array.isArray(json.projects) ? json.projects : null,
        storage: json.storage,
      };
    }
    return { ok: false, error: json.error || 'Unable to load cloud engagements.' };
  } catch {
    return { ok: false, error: 'Network error loading cloud engagements.' };
  }
}

export async function saveCloudProjects(
  adminPin: string,
  projects: import('../types/studio').ProjectRecord[]
): Promise<{
  ok: boolean;
  projects?: import('../types/studio').ProjectRecord[];
  storage?: string;
  unauthorized?: boolean;
  error?: string;
}> {
  try {
    const res = await fetchWithTimeout(API_SETTINGS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-admin-pin': adminPin,
      },
      body: JSON.stringify({ action: 'save_projects', projects }),
    });
    if (res.status === 401) {
      return { ok: false, unauthorized: true, error: 'Unauthorized PIN.' };
    }
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { ok: false, error: 'Cloud settings endpoint unreachable.' };
    }
    const json = (await res.json()) as {
      success?: boolean;
      projects?: import('../types/studio').ProjectRecord[];
      storage?: string;
      error?: string;
    };
    if (res.ok && json.success) {
      return {
        ok: true,
        projects: Array.isArray(json.projects) ? json.projects : projects,
        storage: json.storage,
      };
    }
    return { ok: false, error: json.error || 'Unable to save cloud engagements.' };
  } catch {
    return { ok: false, error: 'Network error saving cloud engagements.' };
  }
}


