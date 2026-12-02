import type {
  DocumentPageMeta,
  DocumentPageNumber,
  DocumentPreset,
  ProjectRecord,
} from '../types/studio';

const FALLBACK_ADMIN_PIN = '1334';

export function getDefaultAdminPin(): string {
  const envPin =
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.VITE_ADMIN_PIN === 'string'
      ? import.meta.env.VITE_ADMIN_PIN.trim()
      : '';
  return /^\d{4}$/.test(envPin) ? envPin : FALLBACK_ADMIN_PIN;
}

export const ALL_PAGE_NUMBERS: DocumentPageNumber[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
  11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
];

export const DOCUMENT_PAGES: DocumentPageMeta[] = [
  { pageNumber: 1, title: 'Website Development Agreement', shortTitle: 'Development Agreement', category: 'Legal' },
  { pageNumber: 2, title: 'Tax / Commercial Invoice', shortTitle: 'Commercial Invoice', category: 'Billing' },
  { pageNumber: 3, title: 'Domain Registration & Ownership Record', shortTitle: 'Domain Record', category: 'Technical' },
  { pageNumber: 4, title: 'Copyright & Intellectual Property Terms', shortTitle: 'Copyright & IP Terms', category: 'Legal' },
  { pageNumber: 5, title: 'Hosting & Server Setup Sheet', shortTitle: 'Hosting & Server Sheet', category: 'Technical' },
  { pageNumber: 6, title: 'Payment & Advance Receipt', shortTitle: 'Payment Receipt', category: 'Billing' },
  { pageNumber: 7, title: 'Scope of Work & Feature Specification', shortTitle: 'Scope & Features', category: 'Technical' },
  { pageNumber: 8, title: 'Post-Launch Support & Maintenance Terms', shortTitle: 'Post-Launch Support', category: 'Legal' },
  { pageNumber: 9, title: 'Website Handover & Acceptance Checklist', shortTitle: 'Handover Checklist', category: 'Technical' },
  { pageNumber: 10, title: 'Certificate of Website Handover & Domain Ownership', shortTitle: 'Handover Certificate', category: 'Certificate' },
  { pageNumber: 11, title: 'Project Quotation & Estimate', shortTitle: 'Quotation & Estimate', category: 'Billing' },
  { pageNumber: 12, title: 'Domain Renewal & Expiry Notice', shortTitle: 'Domain Renewal Notice', category: 'Billing' },
  { pageNumber: 13, title: 'Non-Disclosure & Data Privacy Terms', shortTitle: 'NDA & Privacy Terms', category: 'Legal' },
  { pageNumber: 14, title: 'Change Request & Extra Work Order', shortTitle: 'Change Request Form', category: 'Billing' },
  { pageNumber: 15, title: 'Website Credentials & Access Handover Sheet', shortTitle: 'Credentials Handover', category: 'Technical' },
  { pageNumber: 16, title: 'Annual Maintenance & Support Plan (AMC)', shortTitle: 'Annual Maintenance Plan', category: 'Legal' },
  { pageNumber: 17, title: 'Certificate of Original Code & Copyright Compliance', shortTitle: 'Original Code Cert', category: 'Certificate' },
  { pageNumber: 18, title: 'Certificate of SSL Security & Live Deployment', shortTitle: 'SSL Security Cert', category: 'Certificate' },
  { pageNumber: 19, title: 'Certificate of Annual Maintenance & Support (AMC)', shortTitle: 'AMC Support Cert', category: 'Certificate' },
  { pageNumber: 20, title: 'Certificate of Client Partnership & Appreciation', shortTitle: 'Partnership Cert', category: 'Certificate' },
];

export const DOCUMENT_PRESETS: DocumentPreset[] = [
  {
    id: 'starter',
    label: 'Starter Pack',
    description: 'Pages 1, 2, 3, 10',
    pages: [1, 2, 3, 10],
  },
  {
    id: 'legal_certs',
    label: 'Legal & Certificates Pack',
    description: 'Pages 1, 2, 3, 4, 6, 10, 17, 18',
    pages: [1, 2, 3, 4, 6, 10, 17, 18],
  },
  {
    id: 'renewal',
    label: 'Renewal Pack',
    description: 'Pages 2, 12, 19',
    pages: [2, 12, 19],
  },
  {
    id: 'all_20',
    label: 'Select All 20 Pages',
    description: 'Complete 20-Page Suite',
    pages: [...ALL_PAGE_NUMBERS],
  },
];

export async function hashPin(pinInput: string): Promise<string> {
  const salted = `youbeeforge-pin-v1:${pinInput.trim()}`;
  const data = new TextEncoder().encode(salted);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function verifyAdminPin(pinInput: string): boolean {
  return pinInput.trim() === getDefaultAdminPin();
}

export async function verifyAdminPinWithOverride(
  pinInput: string,
  customPinHash: string | null
): Promise<boolean> {
  const trimmed = pinInput.trim();
  if (!/^\d{4}$/.test(trimmed)) return false;
  if (customPinHash) {
    const candidateHash = await hashPin(trimmed);
    return candidateHash === customPinHash;
  }
  return trimmed === getDefaultAdminPin();
}

export function togglePageSelection(
  current: DocumentPageNumber[],
  page: DocumentPageNumber
): DocumentPageNumber[] {
  if (current.includes(page)) {
    return current.filter((p) => p !== page);
  }
  return [...current, page].sort((a, b) => a - b);
}

export function getPresetPages(presetId: DocumentPreset['id']): DocumentPageNumber[] {
  const preset = DOCUMENT_PRESETS.find((p) => p.id === presetId);
  return preset ? [...preset.pages] : [1, 2, 3, 10];
}

export function estimateDomainRenewalFee(project: ProjectRecord): number {
  const domainItem = project.lineItems.find((item) =>
    /domain/i.test(item.description)
  );
  if (domainItem && domainItem.rate > 0) {
    return domainItem.rate;
  }
  return project.domainName.toLowerCase().endsWith('.com') ? 1500 : 1200;
}

export function estimateAnnualAmcFee(project: ProjectRecord): number {
  const amcItem = project.lineItems.find((item) =>
    /amc|maintenance|support/i.test(item.description)
  );
  if (amcItem && amcItem.rate > 0) {
    return amcItem.rate;
  }
  return 6000;
}

export function addDaysIso(isoDate: string, days: number): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const d = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
  if (Number.isNaN(d.getTime())) return isoDate;
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
