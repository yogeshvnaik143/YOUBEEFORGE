import type {
  CustomDocumentTemplate,
  DocumentFilterCategory,
  DocumentPageMeta,
  DocumentPageNumber,
  DocumentPreset,
  EnterpriseDocCategory,
  ProjectRecord,
  StudioProfile,
} from '../types/studio';
import { calculateProjectBillingSummary, formatDateIN, formatINR } from './billing';
import { calculateProjectMultiCurrencyBilling, formatMoney } from './currency';
import { formatDomainDisplay } from './documentHelpers';

const FALLBACK_ADMIN_PIN = '1334';

export const MAX_ENTERPRISE_DOCUMENTS = 100;

export function getDefaultAdminPin(): string {
  const envPin =
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.VITE_ADMIN_PIN === 'string'
      ? import.meta.env.VITE_ADMIN_PIN.trim()
      : '';
  return /^\d{4,6}$/.test(envPin) ? envPin : FALLBACK_ADMIN_PIN;
}

export interface EnterpriseDocCategoryMeta {
  id: DocumentFilterCategory;
  label: string;
  shortLabel: string;
  description: string;
}

export const ENTERPRISE_DOC_CATEGORIES: ReadonlyArray<EnterpriseDocCategoryMeta> = [
  {
    id: 'all',
    label: 'All Documents (Master Index)',
    shortLabel: 'All Documents',
    description: 'Complete master registry across all legal, financial, technical, SLA, and certificate instruments.',
  },
  {
    id: 'agreements',
    label: 'Agreements & Legal Contracts',
    shortLabel: 'Agreements & Legal',
    description: 'Binding commercial service agreements, scope schedules, confidentiality covenants, IP assignments, and privacy addenda.',
  },
  {
    id: 'commercial',
    label: 'Commercial & Financial Instruments',
    shortLabel: 'Commercial & Financial',
    description: 'Proposals, commercial tax invoices, advance settlement receipts, milestone schedules, and renewal notices.',
  },
  {
    id: 'infrastructure',
    label: 'Infrastructure, Domain & Access',
    shortLabel: 'Infrastructure & Access',
    description: 'Authoritative domain ownership records, cloud architecture specs, TLS/SSL deployment logs, credential vaults, and QA sign-offs.',
  },
  {
    id: 'support_sla',
    label: 'Support, Maintenance & SLA',
    shortLabel: 'Support & SLA',
    description: 'Post-launch defect warranties, annual maintenance contracts (AMC), service level matrices, and incident response protocols.',
  },
  {
    id: 'certificates',
    label: 'Official Certificates & Attestations',
    shortLabel: 'Certificates',
    description: 'Engraved executive certificates attesting handover, source code originality, SSL security, active AMC coverage, and partnership.',
  },
];

export const ALL_PAGE_NUMBERS: DocumentPageNumber[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
  11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
  21, 22, 23, 24, 25,
];

export const CORE_20_PAGE_NUMBERS: DocumentPageNumber[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
  11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
];

export const DOCUMENT_PAGES: DocumentPageMeta[] = [
  // Category 1: Agreements & Legal Contracts
  {
    pageNumber: 1,
    docCode: 'MSA-01',
    title: 'Master Website Development Agreement',
    shortTitle: 'Master Development Agreement',
    category: 'Legal',
    enterpriseCategory: 'agreements',
    summary: 'Principal contractual agreement governing scope, deliverables, payment milestones, ownership, and governing jurisdiction.',
  },
  {
    pageNumber: 7,
    docCode: 'SOW-07',
    title: 'Scope of Work & Deliverables Schedule',
    shortTitle: 'Scope of Work Schedule',
    category: 'Legal',
    enterpriseCategory: 'agreements',
    summary: 'Itemized engineering deliverables, technical inclusions, out-of-scope boundaries, and acceptance milestones.',
  },
  {
    pageNumber: 13,
    docCode: 'NDA-13',
    title: 'Non-Disclosure & Confidentiality Agreement (NDA)',
    shortTitle: 'Confidentiality Agreement (NDA)',
    category: 'Legal',
    enterpriseCategory: 'agreements',
    summary: 'Mutual confidentiality obligations protecting source code, trade secrets, credentials, and commercial pricing.',
  },
  {
    pageNumber: 14,
    docCode: 'CRO-14',
    title: 'Change Request & Addendum Order',
    shortTitle: 'Change Request Order',
    category: 'Legal',
    enterpriseCategory: 'agreements',
    summary: 'Formal scope variation addendum documenting incremental modules, effort estimates, and revised delivery dates.',
  },
  {
    pageNumber: 4,
    docCode: 'IPA-04',
    title: 'Intellectual Property & Source Code Assignment',
    shortTitle: 'IP & Source Code Assignment',
    category: 'Legal',
    enterpriseCategory: 'agreements',
    summary: 'Transfer of bespoke source code and brand assets upon final settlement alongside reusable framework license terms.',
  },
  {
    pageNumber: 21,
    docCode: 'DPA-21',
    title: 'Data Processing & Privacy Addendum',
    shortTitle: 'Data Processing Addendum',
    category: 'Legal',
    enterpriseCategory: 'agreements',
    summary: 'Enterprise data governance, DPDP Act compliance, security safeguards, sub-processor disclosures, and breach notification.',
  },

  // Category 2: Commercial & Financial Instruments
  {
    pageNumber: 11,
    docCode: 'PRO-11',
    title: 'Formal Project Proposal & Quotation',
    shortTitle: 'Project Proposal & Quotation',
    category: 'Billing',
    enterpriseCategory: 'commercial',
    summary: 'Structured commercial proposal detailing service line items, SAC codes, applicable taxes, and validity terms.',
  },
  {
    pageNumber: 2,
    docCode: 'INV-02',
    title: 'Commercial Tax Invoice',
    shortTitle: 'Commercial Tax Invoice',
    category: 'Billing',
    enterpriseCategory: 'commercial',
    summary: 'Official multi-currency tax invoice with GST breakdown, amount in words, SBI wire coordinates, and UPI settlement QR.',
  },
  {
    pageNumber: 6,
    docCode: 'RCP-06',
    title: 'Advance & Settlement Receipt',
    shortTitle: 'Payment Settlement Receipt',
    category: 'Billing',
    enterpriseCategory: 'commercial',
    summary: 'Auditable acknowledgement of mobilization advance, milestone remittance, or full commercial balance settlement.',
  },
  {
    pageNumber: 22,
    docCode: 'PMS-22',
    title: 'Payment Milestone Schedule',
    shortTitle: 'Payment Milestone Schedule',
    category: 'Billing',
    enterpriseCategory: 'commercial',
    summary: 'Tranche-by-tranche commercial disbursement schedule tied to kickoff, staging sign-off, and production launch.',
  },
  {
    pageNumber: 12,
    docCode: 'RNW-12',
    title: 'Domain & Hosting Renewal Notice',
    shortTitle: 'Renewal Advisory Notice',
    category: 'Billing',
    enterpriseCategory: 'commercial',
    summary: 'Formal renewal schedule for domain registrar, edge cloud hosting, and annual maintenance continuity.',
  },

  // Category 3: Infrastructure, Domain & Access
  {
    pageNumber: 3,
    docCode: 'DNS-03',
    title: 'Domain Registration & DNS Ownership Record',
    shortTitle: 'Domain & DNS Ownership',
    category: 'Technical',
    enterpriseCategory: 'infrastructure',
    summary: 'Authoritative record of registrar custody, WHOIS registrant ownership, registration term, and renewal expiry.',
  },
  {
    pageNumber: 5,
    docCode: 'CLD-05',
    title: 'Cloud Hosting & Architecture Specification',
    shortTitle: 'Cloud Architecture Spec',
    category: 'Technical',
    enterpriseCategory: 'infrastructure',
    summary: 'Production hosting topology, edge CDN routing, deployment pipeline, automated backups, and uptime parameters.',
  },
  {
    pageNumber: 23,
    docCode: 'SSL-23',
    title: 'SSL/TLS Security & Deployment Log',
    shortTitle: 'SSL/TLS Deployment Log',
    category: 'Technical',
    enterpriseCategory: 'infrastructure',
    summary: 'Cryptographic HTTPS configuration log, HSTS enforcement, certificate issuer verification, and production build audit.',
  },
  {
    pageNumber: 15,
    docCode: 'CRD-15',
    title: 'Credentials & Administrative Handover Protocol',
    shortTitle: 'Credentials Handover Protocol',
    category: 'Technical',
    enterpriseCategory: 'infrastructure',
    summary: 'Controlled transfer checklist for registrar, cloud console, DNS, analytics, and password rotation obligations.',
  },
  {
    pageNumber: 9,
    docCode: 'UAT-09',
    title: 'Website Acceptance & QA Sign-Off Checklist',
    shortTitle: 'QA & Acceptance Sign-Off',
    category: 'Technical',
    enterpriseCategory: 'infrastructure',
    summary: 'Production readiness inspection matrix covering responsiveness, forms, security headers, SEO, and client acceptance.',
  },

  // Category 4: Support, Maintenance & SLA
  {
    pageNumber: 8,
    docCode: 'WRN-08',
    title: 'Post-Launch Warranty & Defect Support Terms',
    shortTitle: 'Post-Launch Warranty Terms',
    category: 'Legal',
    enterpriseCategory: 'support_sla',
    summary: '30-day post-deployment defect remediation warranty, exclusions, and transition terms into managed maintenance.',
  },
  {
    pageNumber: 16,
    docCode: 'AMC-16',
    title: 'Annual Maintenance Contract (AMC)',
    shortTitle: 'Annual Maintenance Contract',
    category: 'Legal',
    enterpriseCategory: 'support_sla',
    summary: '12-month recurring preventive maintenance agreement covering patching, uptime monitoring, backups, and minor updates.',
  },
  {
    pageNumber: 24,
    docCode: 'SLA-24',
    title: 'Service Level Agreement (SLA) Matrix',
    shortTitle: 'Service Level Agreement (SLA)',
    category: 'Legal',
    enterpriseCategory: 'support_sla',
    summary: 'Tiered severity definitions (P1–P4), response and resolution targets, uptime commitments, and escalation paths.',
  },
  {
    pageNumber: 25,
    docCode: 'IRP-25',
    title: 'Incident & Emergency Support Policy',
    shortTitle: 'Incident Support Policy',
    category: 'Technical',
    enterpriseCategory: 'support_sla',
    summary: 'Rapid incident triage workflow, emergency hotfix protocol, rollback verification, and post-incident RCA reporting.',
  },

  // Category 5: Official Certificates & Attestations
  {
    pageNumber: 10,
    docCode: 'CRT-10',
    title: 'Certificate of Website Handover & Domain Ownership',
    shortTitle: 'Handover & Ownership Cert',
    category: 'Certificate',
    enterpriseCategory: 'certificates',
    summary: 'Official engraved attestation confirming production delivery and unencumbered domain ownership transfer.',
  },
  {
    pageNumber: 17,
    docCode: 'CRT-17',
    title: 'Certificate of Original Code & Licensing Compliance',
    shortTitle: 'Original Code Compliance Cert',
    category: 'Certificate',
    enterpriseCategory: 'certificates',
    summary: 'Formal warranty certifying clean-room engineering, open-source license compliance, and non-infringement.',
  },
  {
    pageNumber: 18,
    docCode: 'CRT-18',
    title: 'Certificate of SSL Security & Production Deployment',
    shortTitle: 'SSL & Production Security Cert',
    category: 'Certificate',
    enterpriseCategory: 'certificates',
    summary: 'Attestation verifying active HTTPS encryption, production cloud deployment, and security baseline verification.',
  },
  {
    pageNumber: 19,
    docCode: 'CRT-19',
    title: 'Certificate of Active Annual Maintenance (AMC)',
    shortTitle: 'Active AMC Coverage Cert',
    category: 'Certificate',
    enterpriseCategory: 'certificates',
    summary: 'Certificate confirming enrolled 12-month managed engineering coverage, monitoring, and priority technical support.',
  },
  {
    pageNumber: 20,
    docCode: 'CRT-20',
    title: 'Certificate of Official Technology Partnership',
    shortTitle: 'Technology Partnership Cert',
    category: 'Certificate',
    enterpriseCategory: 'certificates',
    summary: 'Executive recognition attesting formal digital engineering partnership between YouBeeForge and the commissioning enterprise.',
  },
];

export const DOCUMENT_PRESETS: DocumentPreset[] = [
  {
    id: 'starter',
    label: 'Core Executive Pack',
    description: 'Agreement, Invoice, Domain Record, Handover Cert',
    pages: [1, 2, 3, 10],
  },
  {
    id: 'legal_certs',
    label: 'Legal & Certificates Pack',
    description: 'Contracts, NDA, DPA, IP & All Certificates',
    pages: [1, 4, 7, 13, 21, 10, 17, 18],
  },
  {
    id: 'renewal',
    label: 'AMC & Renewal Pack',
    description: 'Invoice, Renewal Notice, AMC, SLA & Cert',
    pages: [2, 12, 16, 24, 19],
  },
  {
    id: 'all_20',
    label: 'Complete Master Dossier',
    description: 'All 25 Standard Enterprise Instruments',
    pages: [...ALL_PAGE_NUMBERS],
  },
];

export function enterpriseCategoryToLegacy(
  cat: EnterpriseDocCategory
): DocumentPageMeta['category'] {
  switch (cat) {
    case 'agreements':
    case 'support_sla':
      return 'Legal';
    case 'commercial':
      return 'Billing';
    case 'infrastructure':
      return 'Technical';
    case 'certificates':
      return 'Certificate';
  }
}

export function getMergedDocumentRegistry(
  customTemplates: CustomDocumentTemplate[] = []
): DocumentPageMeta[] {
  const customMetas: DocumentPageMeta[] = customTemplates
    .slice()
    .sort((a, b) => a.pageNumber - b.pageNumber)
    .map((tpl) => ({
      pageNumber: tpl.pageNumber,
      docCode: tpl.docCode,
      title: tpl.title,
      shortTitle: tpl.shortTitle,
      category: enterpriseCategoryToLegacy(tpl.enterpriseCategory),
      enterpriseCategory: tpl.enterpriseCategory,
      summary: tpl.summary || tpl.subtitle || 'Custom enterprise document template.',
      isCustom: true,
    }));

  return [...DOCUMENT_PAGES, ...customMetas];
}

export function getNextAvailableCustomDocNumber(
  customTemplates: CustomDocumentTemplate[]
): number | null {
  const used = new Set(customTemplates.map((t) => t.pageNumber));
  for (let n = 26; n <= MAX_ENTERPRISE_DOCUMENTS; n += 1) {
    if (!used.has(n)) return n;
  }
  return null;
}

export function interpolateDocumentText(
  raw: string,
  profile: StudioProfile,
  project: ProjectRecord
): string {
  const mc = calculateProjectMultiCurrencyBilling(project);
  const summary = calculateProjectBillingSummary(project);
  const formattedTotal =
    mc.currencyCode === 'INR'
      ? formatINR(summary.grandTotal)
      : `${formatMoney(mc.convertedGrandTotal, mc.currencyCode)} (${formatINR(summary.grandTotal)})`;

  const replacements: Record<string, string> = {
    '{{COMPANY_NAME}}': profile.companyName,
    '{{SIGNATORY}}': profile.authorizedSignatory,
    '{{JURISDICTION}}': profile.jurisdiction,
    '{{STUDIO_EMAIL}}': profile.email,
    '{{STUDIO_PHONE}}': profile.phone,
    '{{CLIENT_NAME}}': project.clientName || 'Client Authorized Signatory',
    '{{BUSINESS_NAME}}': project.businessName || 'Commissioning Organization',
    '{{PROJECT_ID}}': project.id,
    '{{WEBSITE_NAME}}': project.websiteName || project.businessName || 'Enterprise Web Platform',
    '{{DOMAIN}}': formatDomainDisplay(project.domainName),
    '{{HOSTING}}': project.hostingProvider || 'Vercel Edge Cloud',
    '{{REGISTRAR}}': project.registrar || 'Hostinger',
    '{{ISSUE_DATE}}': formatDateIN(project.invoiceDate),
    '{{DUE_DATE}}': formatDateIN(project.dueDate || project.invoiceDate),
    '{{EXPIRY_DATE}}': formatDateIN(project.expiryDate),
    '{{GRAND_TOTAL}}': formattedTotal,
    '{{BALANCE_DUE}}': formatINR(summary.balanceDue),
  };

  let out = raw;
  for (const [token, value] of Object.entries(replacements)) {
    out = out.split(token).join(value);
  }
  return out;
}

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
  const clean = pinInput.trim();
  if (!/^\d{4,6}$/.test(clean)) return false;
  if (customPinHash && /^[a-f0-9]{64}$/i.test(customPinHash)) {
    const computed = await hashPin(clean);
    return computed === customPinHash.toLowerCase();
  }
  return clean === getDefaultAdminPin();
}

export function getPresetPages(presetId: DocumentPreset['id']): DocumentPageNumber[] {
  const found = DOCUMENT_PRESETS.find((p) => p.id === presetId);
  return found ? [...found.pages] : [1, 2, 3, 10];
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

export function addDaysIso(isoDate: string, days: number): string {
  const base = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) {
    const fallback = new Date();
    fallback.setDate(fallback.getDate() + days);
    return fallback.toISOString().slice(0, 10);
  }
  base.setDate(base.getDate() + days);
  return base.toISOString().slice(0, 10);
}

export function estimateDomainRenewalFee(project: ProjectRecord): number {
  const domainLine = project.lineItems.find((item) =>
    /domain|dns|registrar/i.test(item.description)
  );
  if (domainLine && domainLine.rate > 0) {
    return Math.round(domainLine.rate);
  }
  return 1800;
}

export function estimateAnnualAmcFee(project: ProjectRecord): number {
  const amcLine = project.lineItems.find((item) =>
    /amc|annual maintenance|maintenance/i.test(item.description)
  );
  if (amcLine && amcLine.rate > 0) {
    return Math.round(amcLine.rate);
  }
  const summary = calculateProjectBillingSummary(project);
  if (summary.grandTotal > 0) {
    return Math.max(6000, Math.round((summary.grandTotal * 0.2) / 500) * 500);
  }
  return 12000;
}

export function buildInvoicePdfFilename(
  project: ProjectRecord,
  companyName: string
): string {
  const rawName = project.businessName.trim() || project.clientName.trim() || 'Client';
  const slug = rawName
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  const studioSlug = (companyName.trim() || 'YouBeeForge').replace(/[^a-zA-Z0-9]+/g, '-');
  return `${project.id || 'INV'}-${slug || 'Client'}-${studioSlug}-Invoice.pdf`;
}
