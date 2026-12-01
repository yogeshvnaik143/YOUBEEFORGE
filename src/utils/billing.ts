import type {
  BackupPayload,
  BillingLineItem,
  BillingSummary,
  DashboardKPIs,
  MonthlyRevenuePoint,
  PaymentStatus,
  ProjectRecord,
} from '../types/studio';

export function sanitizeNumber(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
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
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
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
    totalCollected += Math.min(summary.amountPaid, summary.grandTotal > 0 ? summary.amountPaid : summary.amountPaid);
    totalPendingBalance += summary.balanceDue;

    if (project.projectStatus === 'Completed') completedCount += 1;
    else if (project.projectStatus === 'In Progress') inProgressCount += 1;
    else if (project.projectStatus === 'Maintenance') maintenanceCount += 1;

    const cleanDomain = project.domainName.trim().toLowerCase();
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

  const profile = candidate.studioProfile as Record<string, unknown>;
  if (typeof profile.companyName !== 'string' || typeof profile.authorizedSignatory !== 'string') {
    return { valid: false, error: 'Studio profile fields are incomplete.' };
  }

  for (const item of candidate.projects) {
    if (!item || typeof item !== 'object') {
      return { valid: false, error: 'One or more project records are malformed.' };
    }
    const rec = item as Record<string, unknown>;
    if (typeof rec.id !== 'string' || !Array.isArray(rec.lineItems)) {
      return { valid: false, error: 'Project records must include an id and lineItems array.' };
    }
  }

  return {
    valid: true,
    payload: candidate as unknown as BackupPayload,
  };
}
