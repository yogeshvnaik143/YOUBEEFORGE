import {
  computeDueDateFromTerms,
  DEFAULT_STUDIO_PROFILE,
  FALLBACK_RATES_FROM_INR,
} from '../data/defaults';
import { normalizeStudioEmail, normalizeUpiId } from './documentHelpers';
import type {
  BackupPayload,
  BillingCalculationOptions,
  BillingLineItem,
  BillingSummary,
  CommercialDocumentType,
  CurrencyCode,
  DashboardKPIs,
  DiscountType,
  GstMode,
  MonthlyRevenuePoint,
  PaymentMode,
  PaymentStatus,
  PaymentTermsOption,
  ProjectRecord,
  ProjectStatus,
  ServiceBillingCycle,
  ServicePreset,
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

const VALID_PAYMENT_MODES: ReadonlySet<PaymentMode> = new Set([
  'UPI',
  'Bank Transfer',
  'International Card/Wire',
  'Cash',
]);

const VALID_DOCUMENT_TYPES: ReadonlySet<CommercialDocumentType> = new Set([
  'Commercial Invoice',
  'Proforma Estimate',
  'Payment Receipt',
  'Retainer Statement',
  'Credit Note',
]);

const VALID_PAYMENT_TERMS: ReadonlySet<PaymentTermsOption> = new Set([
  'Due on Receipt',
  'Net 7',
  'Net 15',
  '50/50 Milestone',
]);

const VALID_SSL_STATUSES: ReadonlySet<SslStatus> = new Set([
  'Active (Auto-SSL / HTTPS)',
  'Active (Cloudflare Full Strict)',
  'Active (Commercial SSL)',
  'Pending Configuration',
]);

const VALID_CURRENCIES: ReadonlySet<CurrencyCode> = new Set([
  'INR',
  'USD',
  'EUR',
  'GBP',
  'AED',
  'SAR',
  'CAD',
  'AUD',
  'SGD',
  'JPY',
  'CHF',
  'NZD',
]);

const VALID_BILLING_CYCLES: ReadonlySet<ServiceBillingCycle> = new Set([
  'One-Time',
  'Monthly Retainer',
  'Annual AMC',
  'Hourly',
  'Monthly',
  'Yearly',
  'Per Task',
]);

const SAFE_IMAGE_DATA_URL_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;

export function isSafeImageDataUrl(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length <= 1_800_000 &&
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
  amountPaidInput: number,
  options?: BillingCalculationOptions
): BillingSummary {
  const subtotal = lineItems.reduce((sum, item) => {
    const qty = sanitizeNumber(item.quantity);
    const rate = sanitizeNumber(item.rate);
    return sum + qty * rate;
  }, 0);

  const discountType: DiscountType =
    options?.discountType === 'percent' ? 'percent' : 'amount';
  const rawDiscountVal = sanitizeNumber(discountInput);
  const computedDiscount =
    discountType === 'percent'
      ? subtotal * (Math.min(100, rawDiscountVal) / 100)
      : rawDiscountVal;
  const discount = Math.min(computedDiscount, subtotal);

  const taxableAmount = Math.max(0, subtotal - discount);
  const gstRatePercent = Math.min(50, sanitizeNumber(options?.gstRatePercent ?? 0));
  const gstMode: GstMode = options?.gstMode === 'igst' ? 'igst' : 'cgst_sgst';
  const gstAmount = gstRatePercent > 0 ? taxableAmount * (gstRatePercent / 100) : 0;
  const cgstAmount = gstMode === 'cgst_sgst' ? gstAmount / 2 : 0;
  const sgstAmount = gstMode === 'cgst_sgst' ? gstAmount / 2 : 0;
  const igstAmount = gstMode === 'igst' ? gstAmount : 0;

  const grandTotal = Math.max(0, taxableAmount + gstAmount);
  const amountPaid = sanitizeNumber(amountPaidInput);
  const balanceDue = Math.max(0, grandTotal - amountPaid);

  return {
    subtotal,
    discount,
    discountType,
    taxableAmount,
    gstRatePercent,
    gstMode,
    gstAmount,
    cgstAmount,
    sgstAmount,
    igstAmount,
    grandTotal,
    amountPaid,
    balanceDue,
  };
}

export function calculateProjectBillingSummary(project: ProjectRecord): BillingSummary {
  return calculateBillingSummary(
    project.lineItems,
    project.discount,
    project.amountPaid,
    {
      discountType: project.discountType,
      gstRatePercent: project.gstRatePercent,
      gstMode: project.gstMode,
    }
  );
}

export function derivePaymentStatus(grandTotal: number, amountPaid: number): PaymentStatus {
  const safeTotal = sanitizeNumber(grandTotal);
  const safePaid = sanitizeNumber(amountPaid);
  if (safePaid <= 0) return 'Unpaid';
  if (safeTotal > 0 && safePaid >= safeTotal - 0.01) return 'Paid in Full';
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

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

function convertBelowThousand(n: number): string {
  const num = Math.floor(n);
  if (num === 0) return '';
  if (num < 20) return ONES[num];
  if (num < 100) {
    const t = Math.floor(num / 10);
    const o = num % 10;
    return o ? `${TENS[t]} ${ONES[o]}` : TENS[t];
  }
  const h = Math.floor(num / 100);
  const rest = num % 100;
  return rest ? `${ONES[h]} Hundred ${convertBelowThousand(rest)}` : `${ONES[h]} Hundred`;
}

function integerToIndianWords(value: number): string {
  const n = Math.floor(Math.max(0, value));
  if (n === 0) return 'Zero';
  const parts: string[] = [];
  const crore = Math.floor(n / 10_000_000);
  const lakh = Math.floor((n % 10_000_000) / 100_000);
  const thousand = Math.floor((n % 100_000) / 1_000);
  const hundredRest = n % 1_000;

  if (crore > 0) parts.push(`${integerToIndianWords(crore)} Crore`);
  if (lakh > 0) parts.push(`${convertBelowThousand(lakh)} Lakh`);
  if (thousand > 0) parts.push(`${convertBelowThousand(thousand)} Thousand`);
  if (hundredRest > 0) parts.push(convertBelowThousand(hundredRest));

  return parts.join(' ').trim();
}

function integerToInternationalWords(value: number): string {
  const n = Math.floor(Math.max(0, value));
  if (n === 0) return 'Zero';
  const parts: string[] = [];
  const billion = Math.floor(n / 1_000_000_000);
  const million = Math.floor((n % 1_000_000_000) / 1_000_000);
  const thousand = Math.floor((n % 1_000_000) / 1_000);
  const hundredRest = n % 1_000;

  if (billion > 0) parts.push(`${convertBelowThousand(billion)} Billion`);
  if (million > 0) parts.push(`${convertBelowThousand(million)} Million`);
  if (thousand > 0) parts.push(`${convertBelowThousand(thousand)} Thousand`);
  if (hundredRest > 0) parts.push(convertBelowThousand(hundredRest));

  return parts.join(' ').trim();
}

const CURRENCY_WORD_LABELS: Record<CurrencyCode, { major: string; minor: string }> = {
  INR: { major: 'Rupees', minor: 'Paise' },
  USD: { major: 'US Dollars', minor: 'Cents' },
  EUR: { major: 'Euros', minor: 'Cents' },
  GBP: { major: 'British Pounds', minor: 'Pence' },
  AED: { major: 'UAE Dirhams', minor: 'Fils' },
  SAR: { major: 'Saudi Riyals', minor: 'Halalas' },
  CAD: { major: 'Canadian Dollars', minor: 'Cents' },
  AUD: { major: 'Australian Dollars', minor: 'Cents' },
  SGD: { major: 'Singapore Dollars', minor: 'Cents' },
  JPY: { major: 'Japanese Yen', minor: 'Sen' },
  CHF: { major: 'Swiss Francs', minor: 'Rappen' },
  NZD: { major: 'New Zealand Dollars', minor: 'Cents' },
};

/**
 * Converts a payable commercial figure into formal accounting words
 * (Indian Lakh/Crore numbering for INR, International numbering for foreign currencies).
 */
export function amountToWords(
  amount: number,
  currencyCode: CurrencyCode = 'INR'
): string {
  const safe = Number.isFinite(amount) && amount > 0 ? amount : 0;
  const labels = CURRENCY_WORD_LABELS[currencyCode] || CURRENCY_WORD_LABELS.INR;

  if (currencyCode === 'INR' || currencyCode === 'JPY') {
    const whole = Math.round(safe);
    const words =
      currencyCode === 'INR'
        ? integerToIndianWords(whole)
        : integerToInternationalWords(whole);
    return `${currencyCode === 'INR' ? 'Indian ' : ''}${labels.major} ${words} Only`;
  }

  const whole = Math.floor(safe);
  const fractional = Math.round((safe - whole) * 100);
  const wholeWords = integerToInternationalWords(whole);
  if (fractional > 0) {
    return `${labels.major} ${wholeWords} and ${convertBelowThousand(fractional)} ${labels.minor} Only`;
  }
  return `${labels.major} ${wholeWords} Only`;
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
    const summary = calculateProjectBillingSummary(project);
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
    const summary = calculateProjectBillingSummary(project);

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
      sacCode: safeString(item.sacCode, '').slice(0, 16) || undefined,
      quantity: sanitizeNumber(item.quantity),
      rate: sanitizeNumber(item.rate),
    }));

  const discount = sanitizeNumber(raw.discount);
  const discountType: DiscountType =
    raw.discountType === 'percent' ? 'percent' : 'amount';
  const gstRatePercent = Math.min(50, sanitizeNumber(raw.gstRatePercent));
  const gstMode: GstMode = raw.gstMode === 'igst' ? 'igst' : 'cgst_sgst';
  const amountPaid = sanitizeNumber(raw.amountPaid);

  const summary = calculateBillingSummary(lineItems, discount, amountPaid, {
    discountType,
    gstRatePercent,
    gstMode,
  });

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

  const paymentMode: PaymentMode =
    typeof raw.paymentMode === 'string' &&
    VALID_PAYMENT_MODES.has(raw.paymentMode as PaymentMode)
      ? (raw.paymentMode as PaymentMode)
      : 'UPI';

  const documentType: CommercialDocumentType =
    typeof raw.documentType === 'string' &&
    VALID_DOCUMENT_TYPES.has(raw.documentType as CommercialDocumentType)
      ? (raw.documentType as CommercialDocumentType)
      : 'Commercial Invoice';

  const paymentTerms: PaymentTermsOption =
    typeof raw.paymentTerms === 'string' &&
    VALID_PAYMENT_TERMS.has(raw.paymentTerms as PaymentTermsOption)
      ? (raw.paymentTerms as PaymentTermsOption)
      : '50/50 Milestone';

  const sslStatus: SslStatus =
    typeof raw.sslStatus === 'string' &&
    VALID_SSL_STATUSES.has(raw.sslStatus as SslStatus)
      ? (raw.sslStatus as SslStatus)
      : 'Active (Auto-SSL / HTTPS)';

  const currencyCode: CurrencyCode =
    typeof raw.currencyCode === 'string' &&
    VALID_CURRENCIES.has(raw.currencyCode as CurrencyCode)
      ? (raw.currencyCode as CurrencyCode)
      : 'INR';

  const rawRate = sanitizeNumber(raw.exchangeRateToInr);
  const exchangeRateToInr =
    currencyCode === 'INR'
      ? 1
      : rawRate > 0
      ? rawRate
      : FALLBACK_RATES_FROM_INR[currencyCode];

  const exchangeMarkupPercent =
    currencyCode === 'INR' ? 0 : Math.min(50, sanitizeNumber(raw.exchangeMarkupPercent));

  const today = new Date().toISOString().slice(0, 10);
  const invoiceDate = safeString(raw.invoiceDate, today);
  const dueDate =
    safeString(raw.dueDate, '') || computeDueDateFromTerms(invoiceDate, paymentTerms);

  return {
    id: safeString(raw.id, fallbackId).trim() || fallbackId,
    documentType,
    invoiceDate,
    dueDate,
    paymentTerms,
    linkedRequestId: safeString(raw.linkedRequestId, ''),
    clientName: safeString(raw.clientName, ''),
    businessName: safeString(raw.businessName, ''),
    clientTaxId: safeString(raw.clientTaxId, ''),
    clientAddress: safeString(raw.clientAddress, ''),
    clientCityCountry: safeString(raw.clientCityCountry, ''),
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
    projectCategory: safeString(raw.projectCategory, 'Corporate Website'),
    projectStatus,
    paymentStatus,
    paymentMode,
    transactionRef: safeString(raw.transactionRef, ''),
    currencyCode,
    exchangeRateToInr,
    exchangeMarkupPercent,
    manualRateOverride: Boolean(raw.manualRateOverride),
    lineItems,
    discount,
    discountType,
    gstRatePercent,
    gstMode,
    amountPaid,
    notes: safeString(raw.notes, ''),
    updatedAt: safeString(raw.updatedAt, new Date().toISOString()),
  };
}

export function normalizeServicePreset(raw: Record<string, unknown>, fallbackId: string): ServicePreset {
  const rawCycle = typeof raw.billingCycle === 'string' ? raw.billingCycle : 'One-Time';
  const mappedCycle: ServiceBillingCycle =
    rawCycle === 'Monthly'
      ? 'Monthly Retainer'
      : rawCycle === 'Yearly'
      ? 'Annual AMC'
      : rawCycle === 'Per Task'
      ? 'Hourly'
      : VALID_BILLING_CYCLES.has(rawCycle as ServiceBillingCycle)
      ? (rawCycle as ServiceBillingCycle)
      : 'One-Time';

  return {
    id: safeString(raw.id, fallbackId).trim() || fallbackId,
    name: safeString(raw.name, 'Untitled Service').trim() || 'Untitled Service',
    category: safeString(raw.category, 'Web Engineering').trim() || 'Web Engineering',
    defaultPriceInr: sanitizeNumber(raw.defaultPriceInr),
    billingCycle: mappedCycle,
    sacCode: safeString(raw.sacCode, '998314').trim().slice(0, 16),
    description: safeString(raw.description, ''),
    archived: Boolean(raw.archived),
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

  const imageFields: Array<['logoDataUrl' | 'signatureDataUrl' | 'stampDataUrl' | 'paymentQrDataUrl', string]> = [
    ['logoDataUrl', 'logo'],
    ['signatureDataUrl', 'signature'],
    ['stampDataUrl', 'stamp'],
    ['paymentQrDataUrl', 'payment QR'],
  ];

  for (const [field, label] of imageFields) {
    if (
      rawProfile[field] !== null &&
      rawProfile[field] !== undefined &&
      !isSafeImageDataUrl(rawProfile[field])
    ) {
      return { valid: false, error: `Backup contains an unsupported or unsafe ${label} image format.` };
    }
  }

  const studioProfile: StudioProfile = {
    companyName: safeString(rawProfile.companyName, DEFAULT_STUDIO_PROFILE.companyName),
    authorizedSignatory: safeString(rawProfile.authorizedSignatory, DEFAULT_STUDIO_PROFILE.authorizedSignatory),
    phone: safeString(rawProfile.phone, DEFAULT_STUDIO_PROFILE.phone),
    email: normalizeStudioEmail(safeString(rawProfile.email, DEFAULT_STUDIO_PROFILE.email)),
    jurisdiction: safeString(rawProfile.jurisdiction, DEFAULT_STUDIO_PROFILE.jurisdiction),
    upiId: normalizeUpiId(safeString(rawProfile.upiId, DEFAULT_STUDIO_PROFILE.upiId)),
    bankAccountNumber: safeString(rawProfile.bankAccountNumber, DEFAULT_STUDIO_PROFILE.bankAccountNumber),
    bankIfsc: safeString(rawProfile.bankIfsc, DEFAULT_STUDIO_PROFILE.bankIfsc),
    bankAccountHolder: safeString(rawProfile.bankAccountHolder, DEFAULT_STUDIO_PROFILE.bankAccountHolder),
    bankName: safeString(rawProfile.bankName, DEFAULT_STUDIO_PROFILE.bankName),
    bankDetails: safeString(rawProfile.bankDetails, DEFAULT_STUDIO_PROFILE.bankDetails),
    logoDataUrl: isSafeImageDataUrl(rawProfile.logoDataUrl) ? rawProfile.logoDataUrl : null,
    signatureDataUrl: isSafeImageDataUrl(rawProfile.signatureDataUrl)
      ? rawProfile.signatureDataUrl
      : null,
    stampDataUrl: isSafeImageDataUrl(rawProfile.stampDataUrl)
      ? rawProfile.stampDataUrl
      : null,
    stampMultiplyBlend:
      typeof rawProfile.stampMultiplyBlend === 'boolean'
        ? rawProfile.stampMultiplyBlend
        : true,
    paymentQrDataUrl: isSafeImageDataUrl(rawProfile.paymentQrDataUrl)
      ? rawProfile.paymentQrDataUrl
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

  let normalizedPresets: ServicePreset[] | undefined;
  if (Array.isArray(candidate.servicePresets)) {
    normalizedPresets = candidate.servicePresets
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item, idx) => normalizeServicePreset(item, `srv-import-${idx + 1}`));
  }

  return {
    valid: true,
    payload: {
      version: typeof candidate.version === 'number' ? candidate.version : 2,
      exportedAt: safeString(candidate.exportedAt, new Date().toISOString()),
      studioProfile,
      projects: normalizedProjects,
      ...(normalizedPresets ? { servicePresets: normalizedPresets } : {}),
    },
  };
}
