import type {
  BackupPayload,
  BillingLineItem,
  BillingSummary,
  DashboardKPIs,
  MonthlyRevenuePoint,
  PaymentStatus,
  ProjectRecord,
  ProjectStatus,
  SslStatus,
  StudioProfile,
} from '../types/studio';

const VALID_PROJECT_STATUSES: ReadonlySet<ProjectStatus> = new Set([
  'In Progress',
  'Completed',
  'Maintenance',
]);

const VALID_PAYMENT_STATUSES: ReadonlySet<PaymentStatus> = new Set([
  'Unpaid',
  'Partial / Advance Paid',
  'Paid in Full',
]);

const VALID_SSL_STATUSES: ReadonlySet<SslStatus> = new Set([
  'Active (Auto-SSL / HTTPS)',
  'Active (Cloudflare Full Strict)',
  'Active (Commercial SSL)',
  'Pending Configuration',
]);

const SAFE_IMAGE_DATA_URL_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;

export function isSafeImageDataUrl(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length <= 1_500_000 &&
    SAFE_IMAGE_DATA_URL_RE.test(value.trim())
  );
}

export function sanitizeNumber(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return num;
}

function safeString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

export function calculateBillingSummary(
  lineItems: BillingLineItem[],
  discountInput: number,
  amountPaidInput: number
): BillingSummary {
  const subtotal = lineItems.reduce((sum, item) => {
    const qty = sanitizeNumber(item.quantity);
    const rate = sanitizeNumber(item.rate);
    return sum + qty * rate;
  }, 0);

  const rawDiscount = sanitizeNumber(discountInput);
  const discount = Math.min(rawDiscount, subtotal);
  const grandTotal = Math.max(0, subtotal - discount);
  const amountPaid = sanitizeNumber(amountPaidInput);
  const balanceDue = Math.max(0, grandTotal - amountPaid);

  return {
    subtotal,
    discount,
    grandTotal,
    amountPaid,
    balanceDue,
  };
}

export function derivePaymentStatus(grandTotal: number, amountPaid: number): PaymentStatus {
  const safeTotal = sanitizeNumber(grandTotal);
  const safePaid = sanitizeNumber(amountPaid);
  if (safePaid <= 0) return 'Unpaid';
  if (safeTotal > 0 && safePaid >= safeTotal) return 'Paid in Full';
  if (safeTotal === 0 && safePaid === 0) return 'Unpaid';
  return 'Partial / Advance Paid';
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const rounded = Math.round(safe);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(rounded);
}

export function formatDateIN(isoDate: string): string {
  if (!isoDate) return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const d = new Date(Date.UTC(year, month, day));
  if (Number.isNaN(d.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

export function normalizeWebsiteUrl(urlOrDomain: string): string {
  const trimmed = urlOrDomain.trim();
  if (!trimmed) return '';

  // Reject any explicit non-http(s) protocol (e.g. javascript:, data:, vbscript:, file:)
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return '';
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return '';
    }
    return parsed.href.replace(/\/$/, '');
  } catch {
    return '';
  }
}

export function buildPrintDocumentTitle(project: ProjectRecord, companyName: string): string {
  const rawName = project.businessName.trim() || project.clientName.trim() || 'Client';
  const slug = rawName
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const studioSlug = (companyName.trim() || 'YouBeeForge').replace(/[^a-zA-Z0-9]+/g, '-');
  return `${project.id || 'DOC'}-${slug || 'Client'}-${studioSlug}`;
}

export function calculateDashboardKPIs(projects: ProjectRecord[]): DashboardKPIs {
  let totalGrossRevenue = 0;
  let totalCollected = 0;
  let totalPendingBalance = 0;
  let completedCount = 0;
  let inProgressCount = 0;
  let maintenanceCount = 0;
  const domains = new Set<string>();

  for (const project of projects) {
    const summary = calculateBillingSummary(
      project.lineItems,
      project.discount,
      project.amountPaid
    );
    totalGrossRevenue += summary.grandTotal;
    totalCollected += summary.amountPaid;
    totalPendingBalance += summary.balanceDue;

    if (project.projectStatus === 'Completed') completedCount += 1;
    else if (project.projectStatus === 'In Progress') inProgressCount += 1;
    else if (project.projectStatus === 'Maintenance') maintenanceCount += 1;

    const cleanDomain = (project.domainName || '').trim().toLowerCase();
    if (cleanDomain) domains.add(cleanDomain);
  }

  return {
    totalGrossRevenue,
    totalCollected,
    totalPendingBalance,
    totalProjects: projects.length,
    completedCount,
    inProgressCount,
    maintenanceCount,
    activeDomainsCount: domains.size,
  };
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function calculateMonthlyRevenue(projects: ProjectRecord[]): MonthlyRevenuePoint[] {
  const buckets = new Map<string, MonthlyRevenuePoint>();

  for (const project of projects) {
    const rawDate = project.invoiceDate || project.registrationDate || '';
    const match = /^(\d{4})-(\d{2})/.exec(rawDate);
    if (!match) continue;

    const year = match[1];
    const monthIdx = Number(match[2]) - 1;
    if (monthIdx < 0 || monthIdx > 11) continue;

    const monthKey = `${year}-${match[2]}`;
    const label = `${SHORT_MONTHS[monthIdx]} ${year.slice(2)}`;
    const summary = calculateBillingSummary(
      project.lineItems,
      project.discount,
      project.amountPaid
    );

    const existing = buckets.get(monthKey);
    if (existing) {
      existing.billed += summary.grandTotal;
      existing.collected += summary.amountPaid;
      existing.projectCount += 1;
    } else {
      buckets.set(monthKey, {
        monthKey,
        label,
        billed: summary.grandTotal,
        collected: summary.amountPaid,
        projectCount: 1,
      });
    }
  }

  return Array.from(buckets.values()).sort((a, b) => a.monthKey.localeCompare(b.monthKey));
}

export function generateProjectId(existingProjects: ProjectRecord[], year = new Date().getFullYear()): string {
  const prefix = `YBF-${year}-`;
  let maxNum = 0;
  for (const p of existingProjects) {
    if (p.id.startsWith(prefix)) {
      const parsed = Number.parseInt(p.id.slice(prefix.length), 10);
      if (Number.isFinite(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
}

export function normalizeProjectRecord(raw: Record<string, unknown>, fallbackId: string): ProjectRecord {
  const rawLineItems = Array.isArray(raw.lineItems) ? raw.lineItems : [];
  const lineItems: BillingLineItem[] = rawLineItems
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => ({
      id: safeString(item.id, `li-${idx + 1}`),
      description: safeString(item.description, ''),
      quantity: sanitizeNumber(item.quantity),
      rate: sanitizeNumber(item.rate),
    }));

  const discount = sanitizeNumber(raw.discount);
  const amountPaid = sanitizeNumber(raw.amountPaid);
  const summary = calculateBillingSummary(lineItems, discount, amountPaid);

  const projectStatus: ProjectStatus =
    typeof raw.projectStatus === 'string' &&
    VALID_PROJECT_STATUSES.has(raw.projectStatus as ProjectStatus)
      ? (raw.projectStatus as ProjectStatus)
      : 'In Progress';

  const paymentStatus: PaymentStatus =
    typeof raw.paymentStatus === 'string' &&
    VALID_PAYMENT_STATUSES.has(raw.paymentStatus as PaymentStatus)
      ? (raw.paymentStatus as PaymentStatus)
      : derivePaymentStatus(summary.grandTotal, summary.amountPaid);

  const sslStatus: SslStatus =
    typeof raw.sslStatus === 'string' &&
    VALID_SSL_STATUSES.has(raw.sslStatus as SslStatus)
      ? (raw.sslStatus as SslStatus)
      : 'Active (Auto-SSL / HTTPS)';

  const today = new Date().toISOString().slice(0, 10);

  return {
    id: safeString(raw.id, fallbackId).trim() || fallbackId,
    invoiceDate: safeString(raw.invoiceDate, today),
    clientName: safeString(raw.clientName, ''),
    businessName: safeString(raw.businessName, ''),
    clientAddress: safeString(raw.clientAddress, ''),
    clientPhone: safeString(raw.clientPhone, ''),
    clientEmail: safeString(raw.clientEmail, ''),
    websiteName: safeString(raw.websiteName, ''),
    liveUrl: safeString(raw.liveUrl, ''),
    domainName: safeString(raw.domainName, ''),
    registrar: safeString(raw.registrar, 'Hostinger'),
    registrationDate: safeString(raw.registrationDate, today),
    expiryDate: safeString(raw.expiryDate, today),
    hostingProvider: safeString(raw.hostingProvider, 'Vercel'),
    sslStatus,
    projectStatus,
    paymentStatus,
    lineItems,
    discount,
    amountPaid,
    notes: safeString(raw.notes, ''),
    updatedAt: safeString(raw.updatedAt, new Date().toISOString()),
  };
}

export function validateBackupPayload(raw: unknown): {
  valid: boolean;
  error?: string;
  payload?: BackupPayload;
} {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Backup file must contain a JSON object.' };
  }

  const candidate = raw as Record<string, unknown>;
  if (!Array.isArray(candidate.projects)) {
    return { valid: false, error: 'Backup file is missing a valid projects array.' };
  }

  if (!candidate.studioProfile || typeof candidate.studioProfile !== 'object') {
    return { valid: false, error: 'Backup file is missing studioProfile settings.' };
  }

  const rawProfile = candidate.studioProfile as Record<string, unknown>;
  if (typeof rawProfile.companyName !== 'string' || typeof rawProfile.authorizedSignatory !== 'string') {
    return { valid: false, error: 'Studio profile fields are incomplete.' };
  }

  // Reject unsafe non-image data URLs if present
  if (
    rawProfile.logoDataUrl !== null &&
    rawProfile.logoDataUrl !== undefined &&
    !isSafeImageDataUrl(rawProfile.logoDataUrl)
  ) {
    return { valid: false, error: 'Backup contains an unsupported or unsafe logo image format.' };
  }

  if (
    rawProfile.signatureDataUrl !== null &&
    rawProfile.signatureDataUrl !== undefined &&
    !isSafeImageDataUrl(rawProfile.signatureDataUrl)
  ) {
    return { valid: false, error: 'Backup contains an unsupported or unsafe signature image format.' };
  }

  const studioProfile: StudioProfile = {
    companyName: safeString(rawProfile.companyName, 'YouBeeForge'),
    authorizedSignatory: safeString(rawProfile.authorizedSignatory, 'YOGESH V NAIK'),
    phone: safeString(rawProfile.phone, ''),
    email: safeString(rawProfile.email, ''),
    jurisdiction: safeString(rawProfile.jurisdiction, 'Karnataka, India'),
    upiId: safeString(rawProfile.upiId, ''),
    bankDetails: safeString(rawProfile.bankDetails, ''),
    logoDataUrl: isSafeImageDataUrl(rawProfile.logoDataUrl) ? rawProfile.logoDataUrl : null,
    signatureDataUrl: isSafeImageDataUrl(rawProfile.signatureDataUrl)
      ? rawProfile.signatureDataUrl
      : null,
  };

  const normalizedProjects: ProjectRecord[] = [];
  for (let i = 0; i < candidate.projects.length; i += 1) {
    const item = candidate.projects[i];
    if (!item || typeof item !== 'object') {
      return { valid: false, error: 'One or more project records are malformed.' };
    }
    const rec = item as Record<string, unknown>;
    if (typeof rec.id !== 'string' || !Array.isArray(rec.lineItems)) {
      return { valid: false, error: 'Project records must include an id and lineItems array.' };
    }
    normalizedProjects.push(
      normalizeProjectRecord(rec, `YBF-IMPORT-${String(i + 1).padStart(3, '0')}`)
    );
  }

  return {
    valid: true,
    payload: {
      version: typeof candidate.version === 'number' ? candidate.version : 1,
      exportedAt: safeString(candidate.exportedAt, new Date().toISOString()),
      studioProfile,
      projects: normalizedProjects,
    },
  };
}
