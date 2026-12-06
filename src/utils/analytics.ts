import type {
  PaymentMode,
  ProjectRecord,
  StudioProfile,
} from '../types/studio';
import {
  calculateProjectBillingSummary,
  formatDateIN,
  formatINR,
} from './billing';

// ============================================================================
// SHARED CHART SLICE & SERIES TYPES
// ============================================================================

export interface ChartSlice {
  id: string;
  label: string;
  value: number;
  count: number;
  percentage: number;
  color: string;
}

export interface PortfolioMetrics {
  totalLiveDeployments: number;
  activeManagedDomains: number;
  upcomingRenewalsCount: number;
  expiredDomainsCount: number;
  avgDeliveryCycleDays: number;
}

export interface DomainRenewalStatus {
  daysRemaining: number | null;
  urgency: 'expired' | 'critical' | 'upcoming' | 'healthy' | 'unknown';
  label: string;
}

export interface DeploymentTimelinePoint {
  key: string;
  label: string;
  deployments: number;
  activeDomains: number;
}

export type RevenuePeriodPreset =
  | 'this_month'
  | 'last_quarter'
  | 'indian_fy'
  | 'all_time'
  | 'custom';

export interface ResolvedPeriodRange {
  preset: RevenuePeriodPreset;
  label: string;
  startIso: string | null;
  endIso: string | null;
}

export interface MonthlyFinancialPoint {
  monthKey: string; // YYYY-MM
  label: string;
  billed: number;
  collected: number;
  receivables: number;
  tax: number;
  invoiceCount: number;
}

export type ServiceRevenueBucket =
  | 'Web Engineering'
  | 'Maintenance & AMC'
  | 'Domains & Hosting'
  | 'Updates & Fixes';

export interface TopClientEntry {
  key: string;
  clientLabel: string;
  businessName: string;
  invoiceCount: number;
  totalBilledInr: number;
  totalCollectedInr: number;
  pendingInr: number;
  sharePercent: number;
}

export interface AgingBucketSummary {
  id: 'current' | '1_15' | '16_30' | 'over_30';
  label: string;
  amountInr: number;
  invoiceCount: number;
  color: string;
}

const CHART_PALETTE = [
  '#F59E0B', // Amber
  '#10B981', // Emerald
  '#38BDF8', // Sky
  '#8B5CF6', // Violet
  '#F43F5E', // Rose
  '#14B8A6', // Teal
  '#FB923C', // Orange
  '#6366F1', // Indigo
];

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function parseIsoDate(iso?: string): Date | null {
  if (!iso || typeof iso !== 'string') return null;
  const trimmed = iso.trim().slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;
  const dt = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function toIsoDate(dt: Date): string {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function diffDays(from: Date, to: Date): number {
  const msPerDay = 86_400_000;
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b - a) / msPerDay);
}

// ============================================================================
// PAGE 5: PORTFOLIO & DELIVERY INTELLIGENCE ANALYTICS
// ============================================================================

export function getDomainRenewalCountdown(
  expiryDate?: string,
  now: Date = new Date()
): DomainRenewalStatus {
  const exp = parseIsoDate(expiryDate);
  if (!exp) {
    return { daysRemaining: null, urgency: 'unknown', label: 'No Expiry Set' };
  }
  const days = diffDays(now, exp);
  if (days < 0) {
    return {
      daysRemaining: days,
      urgency: 'expired',
      label: `Expired ${Math.abs(days)}d ago`,
    };
  }
  if (days <= 30) {
    return {
      daysRemaining: days,
      urgency: 'critical',
      label: days === 0 ? 'Renews Today' : `${days}d to Renewal`,
    };
  }
  if (days <= 90) {
    return {
      daysRemaining: days,
      urgency: 'upcoming',
      label: `${days}d remaining`,
    };
  }
  return {
    daysRemaining: days,
    urgency: 'healthy',
    label: `${days}d active`,
  };
}

export function deriveLifecycleLabel(
  project: ProjectRecord
): 'Live / Deployed' | 'In Development' | 'Under AMC' | 'Completed' {
  if (project.projectStatus === 'Maintenance') return 'Under AMC';
  if (project.projectStatus === 'In Progress') return 'In Development';
  if ((project.liveUrl || '').trim().length > 0) return 'Live / Deployed';
  return 'Completed';
}

export function computePortfolioMetrics(
  projects: ProjectRecord[],
  now: Date = new Date()
): PortfolioMetrics {
  let totalLiveDeployments = 0;
  let upcomingRenewalsCount = 0;
  let expiredDomainsCount = 0;
  const domainSet = new Set<string>();
  const deliverySamples: number[] = [];

  for (const project of projects) {
    const hasLiveUrl = Boolean((project.liveUrl || '').trim());
    if (
      hasLiveUrl ||
      project.projectStatus === 'Completed' ||
      project.projectStatus === 'Maintenance'
    ) {
      totalLiveDeployments += 1;
    }

    const dom = (project.domainName || '').trim().toLowerCase();
    if (dom) {
      domainSet.add(dom);
      const status = getDomainRenewalCountdown(project.expiryDate, now);
      if (status.urgency === 'expired') {
        expiredDomainsCount += 1;
        upcomingRenewalsCount += 1;
      } else if (status.urgency === 'critical') {
        upcomingRenewalsCount += 1;
      }
    }

    if (
      typeof project.deliveryDays === 'number' &&
      Number.isFinite(project.deliveryDays) &&
      project.deliveryDays > 0
    ) {
      deliverySamples.push(project.deliveryDays);
    } else {
      const start = parseIsoDate(project.invoiceDate);
      const launch = parseIsoDate(project.launchDate || project.registrationDate);
      if (start && launch) {
        const delta = Math.abs(diffDays(start, launch));
        if (delta > 0 && delta <= 180) {
          deliverySamples.push(delta);
        }
      }
    }
  }

  const avgDeliveryCycleDays =
    deliverySamples.length > 0
      ? Math.round(
          deliverySamples.reduce((acc, n) => acc + n, 0) / deliverySamples.length
        )
      : projects.length > 0
      ? 14
      : 0;

  return {
    totalLiveDeployments,
    activeManagedDomains: domainSet.size,
    upcomingRenewalsCount,
    expiredDomainsCount,
    avgDeliveryCycleDays,
  };
}

export function computeIndustryDistribution(
  projects: ProjectRecord[]
): ChartSlice[] {
  const counts = new Map<string, number>();
  for (const project of projects) {
    const key = (project.projectCategory || 'General Web').trim() || 'General Web';
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const total = projects.length || 1;
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([label, count], idx) => ({
      id: label.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      label,
      value: count,
      count,
      percentage: Math.round((count / total) * 100),
      color: CHART_PALETTE[idx % CHART_PALETTE.length],
    }));
}

export function computeLifecycleDistribution(
  projects: ProjectRecord[]
): ChartSlice[] {
  const order: Array<{
    label: 'Live / Deployed' | 'In Development' | 'Under AMC' | 'Completed';
    color: string;
  }> = [
    { label: 'Live / Deployed', color: '#10B981' },
    { label: 'In Development', color: '#F59E0B' },
    { label: 'Under AMC', color: '#38BDF8' },
    { label: 'Completed', color: '#8B5CF6' },
  ];

  const counts = new Map<string, number>();
  for (const project of projects) {
    const label = deriveLifecycleLabel(project);
    counts.set(label, (counts.get(label) || 0) + 1);
  }

  const total = projects.length || 1;
  return order
    .map((entry) => {
      const count = counts.get(entry.label) || 0;
      return {
        id: entry.label.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        label: entry.label,
        value: count,
        count,
        percentage: projects.length > 0 ? Math.round((count / total) * 100) : 0,
        color: entry.color,
      };
    })
    .filter((item) => item.count > 0);
}

export function computeDeploymentTimeline(
  projects: ProjectRecord[],
  granularity: 'monthly' | 'quarterly'
): DeploymentTimelinePoint[] {
  const buckets = new Map<
    string,
    { label: string; deployments: number; domains: Set<string> }
  >();

  for (const project of projects) {
    const dt =
      parseIsoDate(project.launchDate) ||
      parseIsoDate(project.registrationDate) ||
      parseIsoDate(project.invoiceDate);
    if (!dt) continue;

    const year = dt.getFullYear();
    const month = dt.getMonth();
    let key: string;
    let label: string;

    if (granularity === 'quarterly') {
      const q = Math.floor(month / 3) + 1;
      key = `${year}-Q${q}`;
      label = `Q${q} '${String(year).slice(-2)}`;
    } else {
      key = `${year}-${String(month + 1).padStart(2, '0')}`;
      label = `${SHORT_MONTHS[month]} '${String(year).slice(-2)}`;
    }

    const bucket = buckets.get(key) || {
      label,
      deployments: 0,
      domains: new Set<string>(),
    };
    bucket.deployments += 1;
    const dom = (project.domainName || '').trim().toLowerCase();
    if (dom) bucket.domains.add(dom);
    buckets.set(key, bucket);
  }

  return Array.from(buckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-8)
    .map(([key, bucket]) => ({
      key,
      label: bucket.label,
      deployments: bucket.deployments,
      activeDomains: bucket.domains.size,
    }));
}

// ============================================================================
// PAGE 6: REVENUE & FINANCIAL INTELLIGENCE ENGINE
// ============================================================================

export function resolvePeriodDateRange(
  preset: RevenuePeriodPreset,
  customStart = '',
  customEnd = '',
  now: Date = new Date()
): ResolvedPeriodRange {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0..11

  if (preset === 'this_month') {
    const start = new Date(year, month, 1);
    const end = new Date(year, month + 1, 0);
    return {
      preset,
      label: `${SHORT_MONTHS[month]} ${year}`,
      startIso: toIsoDate(start),
      endIso: toIsoDate(end),
    };
  }

  if (preset === 'last_quarter') {
    const start = new Date(year, month - 2, 1);
    const end = new Date(year, month + 1, 0);
    return {
      preset,
      label: `Last 3 Months (${SHORT_MONTHS[start.getMonth()]}–${SHORT_MONTHS[end.getMonth()]} ${year})`,
      startIso: toIsoDate(start),
      endIso: toIsoDate(end),
    };
  }

  if (preset === 'indian_fy') {
    // Indian Financial Year: April 1 to March 31
    const fyStartYear = month >= 3 ? year : year - 1;
    const fyEndYear = fyStartYear + 1;
    return {
      preset,
      label: `FY ${fyStartYear}–${String(fyEndYear).slice(-2)} (Apr–Mar)`,
      startIso: `${fyStartYear}-04-01`,
      endIso: `${fyEndYear}-03-31`,
    };
  }

  if (preset === 'custom') {
    const cleanStart = parseIsoDate(customStart) ? customStart.slice(0, 10) : null;
    const cleanEnd = parseIsoDate(customEnd) ? customEnd.slice(0, 10) : null;
    const rangeLabel =
      cleanStart && cleanEnd
        ? `${formatDateIN(cleanStart)} – ${formatDateIN(cleanEnd)}`
        : cleanStart
        ? `From ${formatDateIN(cleanStart)}`
        : cleanEnd
        ? `Through ${formatDateIN(cleanEnd)}`
        : 'Custom Date Range';
    return {
      preset,
      label: rangeLabel,
      startIso: cleanStart,
      endIso: cleanEnd,
    };
  }

  return {
    preset: 'all_time',
    label: 'All Time Ledger',
    startIso: null,
    endIso: null,
  };
}

export function filterProjectsByDateRange(
  projects: ProjectRecord[],
  startIso: string | null,
  endIso: string | null
): ProjectRecord[] {
  if (!startIso && !endIso) return projects;
  return projects.filter((p) => {
    const dateKey = (p.invoiceDate || '').trim().slice(0, 10);
    if (!dateKey) return false;
    if (startIso && dateKey < startIso) return false;
    if (endIso && dateKey > endIso) return false;
    return true;
  });
}

export function computeMonthlyFinancialSeries(
  projects: ProjectRecord[]
): MonthlyFinancialPoint[] {
  const buckets = new Map<string, MonthlyFinancialPoint>();

  for (const project of projects) {
    const dt = parseIsoDate(project.invoiceDate);
    if (!dt) continue;
    const monthKey = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    const label = `${SHORT_MONTHS[dt.getMonth()]} '${String(dt.getFullYear()).slice(-2)}`;
    const summary = calculateProjectBillingSummary(project);

    const existing = buckets.get(monthKey) || {
      monthKey,
      label,
      billed: 0,
      collected: 0,
      receivables: 0,
      tax: 0,
      invoiceCount: 0,
    };
    existing.billed += summary.grandTotal;
    existing.collected += summary.amountPaid;
    existing.receivables += summary.balanceDue;
    existing.tax += summary.gstAmount;
    existing.invoiceCount += 1;
    buckets.set(monthKey, existing);
  }

  return Array.from(buckets.values()).sort((a, b) =>
    a.monthKey.localeCompare(b.monthKey)
  );
}

export function classifyServiceRevenueBucket(
  description: string,
  fallbackCategory = ''
): ServiceRevenueBucket {
  const text = `${description} ${fallbackCategory}`.toLowerCase();
  if (
    text.includes('amc') ||
    text.includes('maintenance') ||
    text.includes('retainer') ||
    text.includes('support')
  ) {
    return 'Maintenance & AMC';
  }
  if (
    text.includes('domain') ||
    text.includes('hosting') ||
    text.includes('ssl') ||
    text.includes('dns') ||
    text.includes('server') ||
    text.includes('email')
  ) {
    return 'Domains & Hosting';
  }
  if (
    text.includes('fix') ||
    text.includes('bug') ||
    text.includes('defect') ||
    text.includes('revision') ||
    text.includes('update') ||
    text.includes('audit') ||
    text.includes('seo') ||
    text.includes('patch')
  ) {
    return 'Updates & Fixes';
  }
  return 'Web Engineering';
}

export function computeServiceCategoryBreakdown(
  projects: ProjectRecord[]
): ChartSlice[] {
  const totals: Record<ServiceRevenueBucket, { value: number; count: number }> = {
    'Web Engineering': { value: 0, count: 0 },
    'Maintenance & AMC': { value: 0, count: 0 },
    'Domains & Hosting': { value: 0, count: 0 },
    'Updates & Fixes': { value: 0, count: 0 },
  };

  for (const project of projects) {
    const summary = calculateProjectBillingSummary(project);
    const items = project.lineItems || [];
    const rawSubtotal = items.reduce(
      (sum, li) => sum + Math.max(0, li.quantity) * Math.max(0, li.rate),
      0
    );

    if (items.length === 0 || rawSubtotal <= 0) {
      const bucket = classifyServiceRevenueBucket(project.projectCategory || '');
      totals[bucket].value += summary.grandTotal;
      totals[bucket].count += 1;
      continue;
    }

    // Prorate project grandTotal (after discounts & GST) across line items
    const scale = summary.grandTotal / rawSubtotal;
    const seenBuckets = new Set<ServiceRevenueBucket>();
    for (const li of items) {
      const lineRaw = Math.max(0, li.quantity) * Math.max(0, li.rate);
      if (lineRaw <= 0) continue;
      const bucket = classifyServiceRevenueBucket(
        li.description,
        project.projectCategory
      );
      totals[bucket].value += lineRaw * scale;
      if (!seenBuckets.has(bucket)) {
        seenBuckets.add(bucket);
        totals[bucket].count += 1;
      }
    }
  }

  const colors: Record<ServiceRevenueBucket, string> = {
    'Web Engineering': '#F59E0B',
    'Maintenance & AMC': '#10B981',
    'Domains & Hosting': '#38BDF8',
    'Updates & Fixes': '#8B5CF6',
  };

  const grandSum =
    Object.values(totals).reduce((acc, item) => acc + item.value, 0) || 1;

  return (Object.keys(totals) as ServiceRevenueBucket[])
    .map((label) => ({
      id: label.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      label,
      value: Math.round(totals[label].value),
      count: totals[label].count,
      percentage: Math.round((totals[label].value / grandSum) * 100),
      color: colors[label],
    }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
}

export function computePaymentModeBreakdown(
  projects: ProjectRecord[]
): ChartSlice[] {
  const colorMap: Record<PaymentMode, string> = {
    UPI: '#10B981',
    'Bank Transfer': '#38BDF8',
    'International Card/Wire': '#8B5CF6',
    Cash: '#F59E0B',
  };

  const totals = new Map<PaymentMode, { value: number; count: number }>();
  for (const project of projects) {
    const summary = calculateProjectBillingSummary(project);
    const mode: PaymentMode = project.paymentMode || 'UPI';
    const current = totals.get(mode) || { value: 0, count: 0 };
    current.value += summary.amountPaid > 0 ? summary.amountPaid : summary.grandTotal;
    current.count += 1;
    totals.set(mode, current);
  }

  const grandSum =
    Array.from(totals.values()).reduce((acc, item) => acc + item.value, 0) || 1;

  return Array.from(totals.entries())
    .map(([mode, data]) => ({
      id: mode.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      label: mode,
      value: Math.round(data.value),
      count: data.count,
      percentage: Math.round((data.value / grandSum) * 100),
      color: colorMap[mode] || '#F59E0B',
    }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
}

export function computeTopClientsAndAging(
  projects: ProjectRecord[],
  now: Date = new Date()
): {
  topClients: TopClientEntry[];
  agingBuckets: AgingBucketSummary[];
} {
  const clientMap = new Map<string, TopClientEntry>();
  let totalGross = 0;

  const aging: Record<AgingBucketSummary['id'], { amount: number; count: number }> = {
    current: { amount: 0, count: 0 },
    '1_15': { amount: 0, count: 0 },
    '16_30': { amount: 0, count: 0 },
    over_30: { amount: 0, count: 0 },
  };

  for (const project of projects) {
    const summary = calculateProjectBillingSummary(project);
    totalGross += summary.grandTotal;

    const biz = (project.businessName || project.clientName || project.id).trim();
    const key = biz.toLowerCase();
    const existing = clientMap.get(key) || {
      key,
      clientLabel: project.clientName || biz,
      businessName: biz,
      invoiceCount: 0,
      totalBilledInr: 0,
      totalCollectedInr: 0,
      pendingInr: 0,
      sharePercent: 0,
    };
    existing.invoiceCount += 1;
    existing.totalBilledInr += summary.grandTotal;
    existing.totalCollectedInr += summary.amountPaid;
    existing.pendingInr += summary.balanceDue;
    clientMap.set(key, existing);

    if (summary.balanceDue > 0) {
      const refDate = parseIsoDate(project.dueDate || project.invoiceDate);
      const daysPastDue = refDate ? diffDays(refDate, now) : 0;
      if (daysPastDue <= 0) {
        aging.current.amount += summary.balanceDue;
        aging.current.count += 1;
      } else if (daysPastDue <= 15) {
        aging['1_15'].amount += summary.balanceDue;
        aging['1_15'].count += 1;
      } else if (daysPastDue <= 30) {
        aging['16_30'].amount += summary.balanceDue;
        aging['16_30'].count += 1;
      } else {
        aging.over_30.amount += summary.balanceDue;
        aging.over_30.count += 1;
      }
    }
  }

  const denom = totalGross || 1;
  const topClients = Array.from(clientMap.values())
    .map((entry) => ({
      ...entry,
      sharePercent: Math.round((entry.totalBilledInr / denom) * 100),
    }))
    .sort((a, b) => b.totalBilledInr - a.totalBilledInr)
    .slice(0, 6);

  const agingBuckets: AgingBucketSummary[] = [
    {
      id: 'current',
      label: 'Current / Not Yet Due',
      amountInr: Math.round(aging.current.amount),
      invoiceCount: aging.current.count,
      color: '#10B981',
    },
    {
      id: '1_15',
      label: '1–15 Days Overdue',
      amountInr: Math.round(aging['1_15'].amount),
      invoiceCount: aging['1_15'].count,
      color: '#F59E0B',
    },
    {
      id: '16_30',
      label: '16–30 Days Overdue',
      amountInr: Math.round(aging['16_30'].amount),
      invoiceCount: aging['16_30'].count,
      color: '#FB923C',
    },
    {
      id: 'over_30',
      label: '30+ Days Overdue',
      amountInr: Math.round(aging.over_30.amount),
      invoiceCount: aging.over_30.count,
      color: '#EF4444',
    },
  ];

  return { topClients, agingBuckets };
}

// ============================================================================
// SAFE CSV & JSON FINANCIAL EXPORTS (FORMULA-INJECTION HARDENED)
// ============================================================================

export function escapeCsvCell(rawValue: string | number | null | undefined): string {
  const str = String(rawValue ?? '').replace(/\r?\n/g, ' ').trim();
  // Neutralize Excel/Sheets/Tally formula injection (=, +, -, @, tab, CR)
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return `"${neutralized}"`;
}

export function buildRevenueCsv(projects: ProjectRecord[]): string {
  const headers = [
    'Invoice ID',
    'Date',
    'Client',
    'Business',
    'Category',
    'Currency',
    'Base INR Total',
    'Tax',
    'Paid INR',
    'Pending INR',
    'Payment Mode',
    'Status',
  ];

  const rows = projects.map((project) => {
    const summary = calculateProjectBillingSummary(project);
    return [
      project.id,
      project.invoiceDate,
      project.clientName || '',
      project.businessName || '',
      project.projectCategory || 'Web Engineering',
      project.currencyCode || 'INR',
      summary.grandTotal.toFixed(2),
      summary.gstAmount.toFixed(2),
      summary.amountPaid.toFixed(2),
      summary.balanceDue.toFixed(2),
      project.paymentMode || 'UPI',
      project.paymentStatus || 'Unpaid',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  // Include UTF-8 BOM for clean Excel / Tally ₹ compatibility
  return `\uFEFF${headers.map(escapeCsvCell).join(',')}\n${rows.join('\n')}`;
}

export function buildRevenueJsonArchive(
  projects: ProjectRecord[],
  profile: StudioProfile,
  periodLabel: string
): string {
  const totals = projects.reduce(
    (acc, project) => {
      const s = calculateProjectBillingSummary(project);
      acc.grossBilledInr += s.grandTotal;
      acc.taxTotalInr += s.gstAmount;
      acc.collectedInr += s.amountPaid;
      acc.pendingReceivablesInr += s.balanceDue;
      return acc;
    },
    {
      grossBilledInr: 0,
      taxTotalInr: 0,
      collectedInr: 0,
      pendingReceivablesInr: 0,
    }
  );

  const payload = {
    schemaVersion: 2,
    reportType: 'Executive Financial Archive',
    exportedAt: new Date().toISOString(),
    period: periodLabel,
    organization: {
      companyName: profile.companyName,
      authorizedSignatory: profile.authorizedSignatory,
      jurisdiction: profile.jurisdiction,
      bankName: profile.bankName,
      bankAccountNumber: profile.bankAccountNumber,
      bankIfsc: profile.bankIfsc,
      upiId: profile.upiId,
    },
    summary: {
      recordCount: projects.length,
      grossBilledInr: Math.round(totals.grossBilledInr * 100) / 100,
      taxTotalInr: Math.round(totals.taxTotalInr * 100) / 100,
      collectedInr: Math.round(totals.collectedInr * 100) / 100,
      pendingReceivablesInr: Math.round(totals.pendingReceivablesInr * 100) / 100,
      realizationRatePercent:
        totals.grossBilledInr > 0
          ? Math.round((totals.collectedInr / totals.grossBilledInr) * 100)
          : 0,
      formattedGrossBilled: formatINR(totals.grossBilledInr),
      formattedCollected: formatINR(totals.collectedInr),
      formattedPending: formatINR(totals.pendingReceivablesInr),
    },
    serviceBreakdown: computeServiceCategoryBreakdown(projects),
    paymentModeBreakdown: computePaymentModeBreakdown(projects),
    ledger: projects.map((project) => {
      const s = calculateProjectBillingSummary(project);
      return {
        invoiceId: project.id,
        documentType: project.documentType || 'Commercial Invoice',
        invoiceDate: project.invoiceDate,
        dueDate: project.dueDate || project.invoiceDate,
        clientName: project.clientName,
        businessName: project.businessName,
        category: project.projectCategory,
        currency: project.currencyCode,
        subtotalInr: s.subtotal,
        discountInr: s.discount,
        taxInr: s.gstAmount,
        grandTotalInr: s.grandTotal,
        paidInr: s.amountPaid,
        pendingInr: s.balanceDue,
        paymentMode: project.paymentMode,
        transactionRef: project.transactionRef || '',
        paymentStatus: project.paymentStatus,
      };
    }),
  };

  return JSON.stringify(payload, null, 2);
}
