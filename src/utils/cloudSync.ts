import type {
  SubmittedClientRequest,
  SubmittedRequestStatus,
} from '../types/portal';
import { generateClientBrief } from './clientBrief';
import { normalizeClientDraft } from './portalStorage';

const API_REQUESTS_ENDPOINT = '/api/requests';
export const PENDING_CLOUD_SUBMISSIONS_KEY = 'ybf_pending_cloud_submissions_v1';
export const PENDING_ADMIN_MUTATIONS_KEY = 'ybf_pending_admin_mutations_v1';

export type CloudSyncMode = 'synced' | 'syncing' | 'offline';

export interface CloudSyncStatus {
  mode: CloudSyncMode;
  lastSyncedAt: string | null;
  pendingCount: number;
  unauthorized?: boolean;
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
        Pick<SubmittedClientRequest, 'status' | 'adminNotes' | 'quotedAmountInr'>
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
  'Reviewed',
  'Quoted',
  'In Progress',
  'Completed',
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

  const draft = normalizeClientDraft({
    ...rawDraft,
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
      status: 'Completed';
      requestId: string;
      businessName: string;
      message: string;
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
      return {
        ok: true,
        locked: true,
        status: 'Completed',
        requestId: json.id || credentials.requestId.trim().toUpperCase(),
        businessName: json.business_name || '',
        message:
          json.message ||
          'This project has been marked Completed. Specification modifications are locked.',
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
        payload: {
          draft: record.payload,
          brief: record.brief,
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

    if (res.status === 403 && json.code === 'PROJECT_COMPLETED') {
      return {
        ok: false,
        locked: true,
        error:
          json.error ||
          'This project has been marked Completed. Specification modifications are locked.',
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
        payload: record.payload,
        brief: record.brief,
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
  unauthorized?: boolean;
  offline?: boolean;
  errorCode?: string;
  errorMessage?: string;
}> {
  try {
    const res = await fetchWithTimeout(API_REQUESTS_ENDPOINT, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'x-admin-pin': adminPin,
      },
    });

    if (res.status === 401) {
      return { ok: false, unauthorized: true };
    }

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { ok: false, offline: true };
    }

    const json = (await res.json()) as {
      success?: boolean;
      requests?: DbRequestRowPayload[];
      syncedAt?: string;
      code?: string;
      error?: string;
    };

    if (!res.ok || !json.success || !Array.isArray(json.requests)) {
      return {
        ok: false,
        offline: true,
        errorCode: json.code,
        errorMessage: json.error,
      };
    }

    const mapped = json.requests
      .map((row) => mapDbRowToSubmittedRequest(row))
      .filter((r): r is SubmittedClientRequest => r !== null);

    return {
      ok: true,
      requests: mapped,
      syncedAt: json.syncedAt || new Date().toISOString(),
    };
  } catch {
    return { ok: false, offline: true };
  }
}

export async function patchCloudRequest(
  adminPin: string,
  requestId: string,
  patch: Partial<
    Pick<SubmittedClientRequest, 'status' | 'adminNotes' | 'quotedAmountInr'>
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
