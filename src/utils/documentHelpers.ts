import type { ProjectRecord } from '../types/studio';

function normalizeSafeHttpsUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return '';
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return '';
    }
    return parsed.toString().replace(/\/+$/, '');
  } catch {
    return '';
  }
}

/**
 * Single Source of Truth for YouBeeForge Studio Identity & Payment Coordinates
 * shared identically across both the Client Portal (/) and Admin Command Center (/admin).
 */
export const STUDIO_IDENTITY = {
  companyName: 'YouBeeForge',
  authorizedSignatory: 'YOGESH V NAIK',
  phone: '+91 8088577045',
  whatsappDigits: '918088577045',
  email: 'yogeshvnaik99@gmail.com',
  jurisdiction: 'Karnataka, India',
  location: 'Gokarna / Uttara Kannada, Karnataka, India',
  portalUrl: 'https://youbeeforge.vercel.app/',
  tagline: 'Web Engineering & Digital Architecture',
  upiId: 'Q369086822@yb',
  bankAccountNumber: '42380486479',
  bankIfsc: 'SBIN0041090',
  bankAccountHolder: 'YOGESH V NAIK',
  bankName: 'State Bank of India',
  bankDetails:
    'Account Holder: YOGESH V NAIK · Bank: State Bank of India\nAccount No: 42380486479 · IFSC: SBIN0041090',
} as const;

export interface SlaTierDefinition {
  code: 'P1' | 'P2' | 'P3' | 'P4';
  label: string;
  severityLabel: string;
  scope: string;
  initialResponse: string;
  targetResolution: string;
  tone: 'critical' | 'high' | 'normal' | 'planned';
}

/**
 * Unified Enterprise SLA Matrix shared identically between
 * Page 8 (Post-Launch Support & Warranty Terms) and Page 24 (Service Level Agreement Matrix)
 * so response and resolution targets never contradict across the dossier.
 */
export const ENTERPRISE_SLA_MATRIX: ReadonlyArray<SlaTierDefinition> = [
  {
    code: 'P1',
    label: 'P1 — Critical',
    severityLabel: 'P1 · Critical',
    scope: 'Complete site outage, DNS failure, SSL certificate error, or security compromise',
    initialResponse: 'Within 2 hrs',
    targetResolution: 'Within 8 hrs',
    tone: 'critical',
  },
  {
    code: 'P2',
    label: 'P2 — High',
    severityLabel: 'P2 · High',
    scope: 'Major feature degradation, contact/booking form delivery failure, or checkout disruption',
    initialResponse: 'Within 6 hrs',
    targetResolution: '1 business day',
    tone: 'high',
  },
  {
    code: 'P3',
    label: 'P3 — Routine',
    severityLabel: 'P3 · Normal',
    scope: 'Non-critical layout defect, isolated browser quirk, or routine text/image updates',
    initialResponse: 'Within 24 hrs',
    targetResolution: '2–3 business days',
    tone: 'normal',
  },
  {
    code: 'P4',
    label: 'P4 — Planned',
    severityLabel: 'P4 · Planned',
    scope: 'Scheduled enhancements, new landing pages, or structural redesign requests',
    initialResponse: 'Within 48 hrs',
    targetResolution: 'Per Change Order',
    tone: 'planned',
  },
] as const;

export const PENDING_DOMAIN_LABEL = 'Pending Domain Provisioning';
export const PENDING_PRODUCTION_LABEL = 'Pending Production Verification';

/**
 * Normalizes studio UPI IDs so common OCR/typo variants (e.g., leading '0' instead of 'Q')
 * are corrected to the canonical verified UPI handle.
 */
export function normalizeUpiId(rawUpi: string | null | undefined): string {
  const cleaned = String(rawUpi ?? '').trim();
  if (!cleaned) return STUDIO_IDENTITY.upiId;
  if (/^0369086822@yb$/i.test(cleaned)) {
    return STUDIO_IDENTITY.upiId;
  }
  return cleaned;
}

/**
 * Normalizes legacy studio email values to the canonical studio address.
 */
export function normalizeStudioEmail(rawEmail: string | null | undefined): string {
  const cleaned = String(rawEmail ?? '').trim();
  if (!cleaned || /^youbeeforge@gmail\.com$/i.test(cleaned)) {
    return STUDIO_IDENTITY.email;
  }
  return cleaned;
}

/**
 * Formats a project + organization title cleanly without duplicating identical strings
 * (e.g., prevents "Malnad Coffee & Spice Estate for Malnad Coffee & Spice Estate").
 */
export function formatProjectTitle(
  projectName: string | null | undefined,
  businessName: string | null | undefined,
  connector = ' for ',
  fallbackProject = 'Custom Web Application'
): string {
  const cleanProject = String(projectName ?? '').trim();
  const cleanBusiness = String(businessName ?? '').trim();

  if (cleanProject && cleanBusiness) {
    const normProject = cleanProject.toLowerCase().replace(/\s+/g, ' ');
    const normBusiness = cleanBusiness.toLowerCase().replace(/\s+/g, ' ');
    if (normProject === normBusiness) {
      return cleanBusiness;
    }
    return `${cleanProject}${connector}${cleanBusiness}`;
  }
  if (cleanProject) return cleanProject;
  if (cleanBusiness) return cleanBusiness;
  return fallbackProject;
}

/**
 * Returns true when projectName and businessName represent the exact same entity name.
 */
export function isDuplicateEntityName(
  projectName: string | null | undefined,
  businessName: string | null | undefined
): boolean {
  const a = String(projectName ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  const b = String(businessName ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  return Boolean(a && b && a === b);
}

/**
 * Eliminates hardcoded dummy domains ("TBD Domain Name", "domain.in", "clientdomain.com")
 * across all 25 Admin documents.
 */
export function formatDomainDisplay(domainName: string | null | undefined): string {
  const cleaned = String(domainName ?? '').trim();
  if (
    !cleaned ||
    /^(tbd|tbd domain name|domain\.in|clientdomain\.com|example\.com|-|—)$/i.test(cleaned)
  ) {
    return PENDING_DOMAIN_LABEL;
  }
  return cleaned;
}

/**
 * Eliminates bare "https://" or invalid placeholder URLs across all documents.
 */
export function formatLiveUrlDisplay(
  liveUrl: string | null | undefined,
  domainName?: string | null | undefined
): string {
  const candidate = String(liveUrl ?? '').trim() || String(domainName ?? '').trim();
  if (
    !candidate ||
    /^(https?:\/\/)?(tbd|tbd domain name|domain\.in|clientdomain\.com|example\.com)?\/?$/i.test(
      candidate
    )
  ) {
    return PENDING_DOMAIN_LABEL;
  }
  const normalized = normalizeSafeHttpsUrl(candidate);
  return normalized || PENDING_DOMAIN_LABEL;
}

/**
 * Formats an admin panel URL cleanly without producing broken "/admin" or "https:///admin".
 */
export function formatAdminPanelUrlDisplay(
  liveUrl: string | null | undefined,
  domainName?: string | null | undefined
): string {
  const resolved = formatLiveUrlDisplay(liveUrl, domainName);
  if (resolved === PENDING_DOMAIN_LABEL) {
    return PENDING_DOMAIN_LABEL;
  }
  return `${resolved}/admin`;
}

export interface AmcEnrollmentStatus {
  enrolled: boolean;
  billedFeeInr: number;
  statusLabel: string;
  shortBadge: string;
}

/**
 * Inspects actual billed invoice line items and project lifecycle status to determine
 * whether the client has an active Annual Maintenance Contract (AMC).
 * Prevents falsely certifying paid AMC enrollment when no AMC has been billed.
 */
export function resolveAmcEnrollment(project: ProjectRecord): AmcEnrollmentStatus {
  const amcLine = (project.lineItems || []).find(
    (item) =>
      /\b(amc|annual maintenance|managed maintenance|maintenance contract|retainer)\b/i.test(
        item.description || ''
      ) &&
      Number(item.rate) > 0 &&
      Number(item.quantity) > 0
  );

  if (amcLine) {
    const billedFeeInr = Math.round(Number(amcLine.rate) * Number(amcLine.quantity));
    return {
      enrolled: true,
      billedFeeInr,
      statusLabel: 'Active Enrolled Plan',
      shortBadge: 'ACTIVE AMC',
    };
  }

  if (project.projectStatus === 'Maintenance') {
    return {
      enrolled: true,
      billedFeeInr: 0,
      statusLabel: 'Active Managed Maintenance',
      shortBadge: 'ACTIVE AMC',
    };
  }

  return {
    enrolled: false,
    billedFeeInr: 0,
    statusLabel: 'Optional Add-On (Not Active)',
    shortBadge: 'NOT ACTIVE',
  };
}

/**
 * Commercial & Production Certification Guard:
 * Certificates of Handover (Page 10), SSL Security (Page 18), and Live SSL Deployment Log (Page 23)
 * are only certified live when the project is Completed, has received payment, AND has a provisioned domain.
 * Otherwise documents display a subtle "DRAFT / PROVISIONAL" watermark and "Pending Production Verification".
 */
export function isProductionCertified(project: ProjectRecord): boolean {
  const hasDomain = formatDomainDisplay(project.domainName) !== PENDING_DOMAIN_LABEL;
  const isCompleted =
    project.projectStatus === 'Completed' || project.projectStatus === 'Maintenance';
  const hasSettlement =
    project.paymentStatus !== 'Unpaid' && Number(project.amountPaid) > 0;
  return hasDomain && isCompleted && hasSettlement;
}
