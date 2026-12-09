import type {
  CommercialDocumentType,
  CurrencyCode,
  PaymentTermsOption,
  ProjectRecord,
  ServicePreset,
  StudioProfile,
} from '../types/studio';

import { STUDIO_IDENTITY } from '../utils/documentHelpers';

export const DEFAULT_STUDIO_PROFILE: StudioProfile = {
  companyName: STUDIO_IDENTITY.companyName,
  authorizedSignatory: STUDIO_IDENTITY.authorizedSignatory,
  phone: STUDIO_IDENTITY.phone,
  email: STUDIO_IDENTITY.email,
  jurisdiction: STUDIO_IDENTITY.jurisdiction,
  upiId: STUDIO_IDENTITY.upiId,
  bankAccountNumber: STUDIO_IDENTITY.bankAccountNumber,
  bankIfsc: STUDIO_IDENTITY.bankIfsc,
  bankAccountHolder: STUDIO_IDENTITY.bankAccountHolder,
  bankName: STUDIO_IDENTITY.bankName,
  bankDetails: STUDIO_IDENTITY.bankDetails,
  logoDataUrl: null,
  signatureDataUrl: null,
  stampDataUrl: null,
  stampMultiplyBlend: true,
  paymentQrDataUrl: null,
};

export const COMMERCIAL_DOCUMENT_TYPES: ReadonlyArray<CommercialDocumentType> = [
  'Commercial Invoice',
  'Proforma Estimate',
  'Payment Receipt',
  'Retainer Statement',
  'Credit Note',
];

export const PAYMENT_TERMS_OPTIONS: ReadonlyArray<PaymentTermsOption> = [
  'Due on Receipt',
  'Net 7',
  'Net 15',
  '50/50 Milestone',
];

export const GST_RATE_PRESETS: ReadonlyArray<number> = [0, 5, 12, 18, 28];

export const DEFAULT_SERVICE_PRESETS: ServicePreset[] = [
  {
    id: 'srv-1',
    name: 'Enterprise Web Engineering',
    category: 'Web Engineering',
    defaultPriceInr: 18000,
    billingCycle: 'One-Time',
    sacCode: '998314',
    description:
      'Bespoke responsive architecture, production UI engineering, semantic SEO, and launch deployment.',
    archived: false,
  },
  {
    id: 'srv-2',
    name: 'Domain Provisioning & DNS Governance',
    category: 'Domain & DNS',
    defaultPriceInr: 1200,
    billingCycle: 'Annual AMC',
    sacCode: '998315',
    description:
      'Annual domain registration, authoritative DNS zone configuration, SPF/DKIM records, and ownership registration.',
    archived: false,
  },
  {
    id: 'srv-3',
    name: 'Cloud Hosting & SSL Infrastructure',
    category: 'Infrastructure',
    defaultPriceInr: 3500,
    billingCycle: 'Annual AMC',
    sacCode: '998315',
    description:
      'Edge CDN provisioning, automated TLS/SSL certificate renewal, deployment pipeline, and backup policies.',
    archived: false,
  },
  {
    id: 'srv-4',
    name: 'Monthly Managed Maintenance',
    category: 'Managed Services',
    defaultPriceInr: 2000,
    billingCycle: 'Monthly Retainer',
    sacCode: '998313',
    description:
      'Continuous uptime monitoring, dependency security patching, backup verification, and minor operational edits.',
    archived: false,
  },
  {
    id: 'srv-5',
    name: 'Annual Maintenance Contract (AMC)',
    category: 'Managed Services',
    defaultPriceInr: 18000,
    billingCycle: 'Annual AMC',
    sacCode: '998313',
    description:
      '12-month comprehensive SLA coverage including scheduled audits, security hardening, renewals, and priority response.',
    archived: false,
  },
  {
    id: 'srv-6',
    name: 'Minor UI / Content Revision',
    category: 'Enhancements',
    defaultPriceInr: 750,
    billingCycle: 'Hourly',
    sacCode: '998314',
    description:
      'Targeted copy updates, media replacements, pricing adjustments, and interface polish.',
    archived: false,
  },
  {
    id: 'srv-7',
    name: 'Major Feature Deployment',
    category: 'Web Engineering',
    defaultPriceInr: 4500,
    billingCycle: 'One-Time',
    sacCode: '998314',
    description:
      'New functional module, booking/inquiry workflow, custom calculator, or multi-section architecture addition.',
    archived: false,
  },
  {
    id: 'srv-8',
    name: 'Production Defect Resolution',
    category: 'Support & Incident',
    defaultPriceInr: 1200,
    billingCycle: 'Hourly',
    sacCode: '998313',
    description:
      'Priority root-cause diagnostics and verified remediation for runtime defects, API errors, or SSL/DNS faults.',
    archived: false,
  },
  {
    id: 'srv-9',
    name: 'Performance & SEO Audit',
    category: 'Optimization',
    defaultPriceInr: 3000,
    billingCycle: 'One-Time',
    sacCode: '998319',
    description:
      'Core Web Vitals optimization, asset compression, structured metadata, sitemap indexing, and technical SEO.',
    archived: false,
  },
  {
    id: 'srv-10',
    name: 'Payment Gateway & API Integration',
    category: 'Integrations',
    defaultPriceInr: 2500,
    billingCycle: 'One-Time',
    sacCode: '998314',
    description:
      'Secure payment gateway checkout wiring, webhook automation, or CRM/WhatsApp enterprise integration.',
    archived: false,
  },
];

export const SERVICE_CATEGORIES = [
  'Web Engineering',
  'Domain & DNS',
  'Infrastructure',
  'Managed Services',
  'Enhancements',
  'Support & Incident',
  'Optimization',
  'Integrations',
  'Advisory & Consulting',
];

export const PROJECT_CATEGORY_OPTIONS = [
  'Corporate Website',
  'E-Commerce Store',
  'Hospitality & Travel',
  'SaaS / Web Application',
  'Portfolio & Agency',
  'Healthcare / Clinic',
  'Education / Institute',
  'AMC & Maintenance',
];

export const REGISTRAR_OPTIONS = [
  'Hostinger',
  'GoDaddy',
  'Namecheap',
  'Cloudflare',
  'BigRock',
  'Porkbun',
  'Squarespace Domains',
  'Other',
];

export const HOSTING_OPTIONS = [
  'Vercel',
  'Hostinger Cloud',
  'Netlify',
  'Cloudflare Pages',
  'DigitalOcean',
  'AWS Lightsail',
  'cPanel Shared Hosting',
  'Other',
];

export const SSL_STATUS_OPTIONS = [
  'Active (Auto-SSL / HTTPS)',
  'Active (Cloudflare Full Strict)',
  'Active (Commercial SSL)',
  'Pending Configuration',
] as const;

export const PAYMENT_MODE_OPTIONS = [
  'UPI',
  'Bank Transfer',
  'International Card/Wire',
  'Cash',
] as const;

export const FALLBACK_RATES_FROM_INR: Record<CurrencyCode, number> = {
  INR: 1,
  USD: 0.0118,
  EUR: 0.0109,
  GBP: 0.0093,
  AED: 0.0434,
  SAR: 0.0443,
  CAD: 0.0164,
  AUD: 0.0181,
  SGD: 0.0158,
  JPY: 1.81,
  CHF: 0.0104,
  NZD: 0.0199,
};

export function computeDueDateFromTerms(
  issueDateIso: string,
  terms: PaymentTermsOption
): string {
  const base = issueDateIso ? new Date(`${issueDateIso}T00:00:00Z`) : new Date();
  if (Number.isNaN(base.getTime())) return issueDateIso;
  const daysToAdd =
    terms === 'Net 7' ? 7 : terms === 'Net 15' ? 15 : terms === '50/50 Milestone' ? 7 : 0;
  base.setUTCDate(base.getUTCDate() + daysToAdd);
  return base.toISOString().slice(0, 10);
}

export function createBlankProject(id: string): ProjectRecord {
  const today = new Date();
  const isoToday = today.toISOString().slice(0, 10);
  const nextYear = new Date(today);
  nextYear.setFullYear(today.getFullYear() + 1);
  const isoNextYear = nextYear.toISOString().slice(0, 10);

  return {
    id,
    documentType: 'Commercial Invoice',
    invoiceDate: isoToday,
    dueDate: computeDueDateFromTerms(isoToday, '50/50 Milestone'),
    paymentTerms: '50/50 Milestone',
    linkedRequestId: '',
    clientName: '',
    businessName: '',
    clientTaxId: '',
    clientAddress: '',
    clientCityCountry: '',
    clientPhone: '',
    clientEmail: '',
    websiteName: '',
    liveUrl: '',
    domainName: '',
    registrar: 'Hostinger',
    registrationDate: isoToday,
    expiryDate: isoNextYear,
    hostingProvider: 'Vercel',
    sslStatus: 'Active (Auto-SSL / HTTPS)',
    projectCategory: 'Corporate Website',
    projectStatus: 'In Progress',
    paymentStatus: 'Unpaid',
    paymentMode: 'UPI',
    transactionRef: '',
    currencyCode: 'INR',
    exchangeRateToInr: 1,
    exchangeMarkupPercent: 0,
    manualRateOverride: false,
    lineItems: [
      {
        id: 'li-1',
        description: 'Enterprise Web Engineering',
        sacCode: '998314',
        quantity: 1,
        rate: 18000,
      },
    ],
    discount: 0,
    discountType: 'amount',
    gstRatePercent: 0,
    gstMode: 'cgst_sgst',
    amountPaid: 0,
    notes: '',
    updatedAt: new Date().toISOString(),
  };
}

export const DEMO_PROJECTS: ProjectRecord[] = [
  {
    id: 'YBF-2026-001',
    documentType: 'Commercial Invoice',
    invoiceDate: '2026-10-12',
    dueDate: '2026-10-19',
    paymentTerms: 'Net 7',
    clientName: 'Raghavendra Kulkarni',
    businessName: 'Coastal Crest Resorts Pvt. Ltd.',
    clientTaxId: '29AABCC4521M1Z8',
    clientAddress: 'Beach Road, Kudle Hill, Gokarna',
    clientCityCountry: 'Karnataka, India',
    clientPhone: '+91 98450 22190',
    clientEmail: 'reservations@coastalcrest.in',
    websiteName: 'Coastal Crest Boutique Resort',
    liveUrl: 'https://coastalcrest.in',
    domainName: 'coastalcrest.in',
    registrar: 'Hostinger',
    registrationDate: '2026-10-12',
    expiryDate: '2027-10-12',
    hostingProvider: 'Vercel',
    sslStatus: 'Active (Auto-SSL / HTTPS)',
    projectCategory: 'Hospitality & Travel',
    projectStatus: 'Completed',
    paymentStatus: 'Paid in Full',
    paymentMode: 'UPI',
    transactionRef: 'UPI-628510944812',
    currencyCode: 'INR',
    exchangeRateToInr: 1,
    exchangeMarkupPercent: 0,
    manualRateOverride: false,
    lineItems: [
      { id: 'd1-1', description: 'Enterprise Web Engineering', sacCode: '998314', quantity: 1, rate: 18500 },
      { id: 'd1-2', description: 'Domain Provisioning & DNS Governance', sacCode: '998315', quantity: 1, rate: 1200 },
      { id: 'd1-3', description: 'Cloud Hosting & SSL Infrastructure', sacCode: '998315', quantity: 1, rate: 2500 },
      { id: 'd1-4', description: 'Payment Gateway & API Integration', sacCode: '998314', quantity: 1, rate: 1800 },
    ],
    discount: 1000,
    discountType: 'amount',
    gstRatePercent: 0,
    gstMode: 'cgst_sgst',
    amountPaid: 23000,
    notes: 'Direct room availability inquiry integrated with resort reservation desk.',
    updatedAt: '2026-10-18T09:15:00.000Z',
  },
  {
    id: 'YBF-2026-002',
    documentType: 'Commercial Invoice',
    invoiceDate: '2026-11-04',
    dueDate: '2026-11-19',
    paymentTerms: '50/50 Milestone',
    clientName: 'Daniel Mercer',
    businessName: 'Northstar Precision Logistics LLC',
    clientTaxId: 'US-EIN-84-2910442',
    clientAddress: '410 Congress Ave, Suite 900',
    clientCityCountry: 'Austin, TX, USA',
    clientPhone: '+1 512 555 0194',
    clientEmail: 'd.mercer@northstarfreight.com',
    websiteName: 'Northstar Freight Portal',
    liveUrl: 'https://northstarfreight.com',
    domainName: 'northstarfreight.com',
    registrar: 'Cloudflare',
    registrationDate: '2026-11-04',
    expiryDate: '2027-11-04',
    hostingProvider: 'Cloudflare Pages',
    sslStatus: 'Active (Cloudflare Full Strict)',
    projectCategory: 'SaaS / Web Application',
    projectStatus: 'In Progress',
    paymentStatus: 'Partial / Advance Paid',
    paymentMode: 'International Card/Wire',
    transactionRef: 'SWIFT-US9921048',
    currencyCode: 'USD',
    exchangeRateToInr: 0.0118,
    exchangeMarkupPercent: 3.0,
    manualRateOverride: false,
    lineItems: [
      { id: 'd2-1', description: 'Enterprise Web Engineering', sacCode: '998314', quantity: 1, rate: 42000 },
      { id: 'd2-2', description: 'Performance & SEO Audit', sacCode: '998319', quantity: 1, rate: 4500 },
      { id: 'd2-3', description: 'Annual Maintenance Contract (AMC)', sacCode: '998313', quantity: 1, rate: 12000 },
    ],
    discount: 0,
    discountType: 'amount',
    gstRatePercent: 0,
    gstMode: 'igst',
    amountPaid: 29250,
    notes: '50% mobilization advance cleared via international wire. Balance due prior to DNS handover.',
    updatedAt: '2026-11-15T14:20:00.000Z',
  },
  {
    id: 'YBF-2026-003',
    documentType: 'Proforma Estimate',
    invoiceDate: '2026-11-26',
    dueDate: '2026-12-11',
    paymentTerms: 'Net 15',
    clientName: 'Dr. Meenakshi Hegde',
    businessName: 'Prana Dental & Implant Center',
    clientTaxId: '29ADMPH8812K1Z4',
    clientAddress: 'MG Road, Opposite City Center, Karwar',
    clientCityCountry: 'Karnataka, India',
    clientPhone: '+91 94482 77312',
    clientEmail: 'care@pranadental.in',
    websiteName: 'Prana Dental Clinic',
    liveUrl: 'https://pranadental.in',
    domainName: 'pranadental.in',
    registrar: 'GoDaddy',
    registrationDate: '2026-11-26',
    expiryDate: '2027-11-26',
    hostingProvider: 'Hostinger Cloud',
    sslStatus: 'Active (Auto-SSL / HTTPS)',
    projectCategory: 'Healthcare / Clinic',
    projectStatus: 'Maintenance',
    paymentStatus: 'Unpaid',
    paymentMode: 'Bank Transfer',
    transactionRef: '',
    currencyCode: 'INR',
    exchangeRateToInr: 1,
    exchangeMarkupPercent: 0,
    manualRateOverride: false,
    lineItems: [
      { id: 'd3-1', description: 'Annual Maintenance Contract (AMC)', sacCode: '998313', quantity: 1, rate: 12000 },
      { id: 'd3-2', description: 'Major Feature Deployment', sacCode: '998314', quantity: 1, rate: 3000 },
      { id: 'd3-3', description: 'Performance & SEO Audit', sacCode: '998319', quantity: 1, rate: 2000 },
    ],
    discount: 500,
    discountType: 'amount',
    gstRatePercent: 18,
    gstMode: 'cgst_sgst',
    amountPaid: 0,
    notes: 'Annual renewal and clinical appointment scheduling enhancement.',
    updatedAt: '2026-11-27T11:05:00.000Z',
  },
];
