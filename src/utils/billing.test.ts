import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBillingSummary,
  calculateDashboardKPIs,
  calculateMonthlyRevenue,
  derivePaymentStatus,
  formatDateIN,
  formatINR,
  generateProjectId,
  normalizeWebsiteUrl,
  validateBackupPayload,
} from './billing';
import type { ProjectRecord } from '../types/studio';

import {
  ALL_PAGE_NUMBERS,
  DOCUMENT_PAGES,
  estimateDomainRenewalFee,
  getPresetPages,
  hashPin,
  togglePageSelection,
  verifyAdminPin,
  verifyAdminPinWithOverride,
} from './documents';
import { buildPrintDocumentTitle, isSafeImageDataUrl } from './billing';
import {
  calculateMultiCurrencyBilling,
  convertInrToCurrency,
  formatInrPerUnit,
  formatMoney,
} from './currency';

const sampleProjects: ProjectRecord[] = [
  {
    id: 'YBF-2026-001',
    invoiceDate: '2026-09-14',
    clientName: 'Raghavendra Kulkarni',
    businessName: 'Malnad Spice & Estate Co.',
    clientTaxId: '29AABCM1234F1Z5',
    clientAddress: 'Chikkamagaluru, Karnataka',
    clientCityCountry: 'Chikkamagaluru, India',
    clientPhone: '+91 9845011223',
    clientEmail: 'raghav@malnadestate.in',
    websiteName: 'Malnad Estate Storefront',
    liveUrl: 'https://malnadestate.in',
    domainName: 'malnadestate.in',
    registrar: 'GoDaddy',
    registrationDate: '2026-09-10',
    expiryDate: '2027-09-10',
    hostingProvider: 'Hostinger Cloud',
    sslStatus: 'Active (Auto-SSL / HTTPS)',
    projectCategory: 'E-Commerce Store',
    projectStatus: 'Completed',
    paymentStatus: 'Paid in Full',
    paymentMode: 'UPI',
    currencyCode: 'INR',
    exchangeRateToInr: 1,
    exchangeMarkupPercent: 0,
    manualRateOverride: false,
    lineItems: [
      { id: '1', description: 'Custom Website Design', quantity: 1, rate: 25000 },
      { id: '2', description: 'Domain Registration (1 Yr)', quantity: 1, rate: 1200 },
    ],
    discount: 1200,
    amountPaid: 25000,
    notes: '',
    updatedAt: '2026-09-14T10:00:00Z',
  },
  {
    id: 'YBF-2026-002',
    invoiceDate: '2026-10-22',
    clientName: 'Dr. Sneha Hegde',
    businessName: 'Prana Dental Studio',
    clientTaxId: '',
    clientAddress: 'Bengaluru, Karnataka',
    clientCityCountry: 'Bengaluru, India',
    clientPhone: '+91 9900123456',
    clientEmail: 'care@pranadental.in',
    websiteName: 'Prana Dental Booking Portal',
    liveUrl: 'https://pranadental.in',
    domainName: 'pranadental.in',
    registrar: 'Cloudflare',
    registrationDate: '2026-10-20',
    expiryDate: '2027-10-20',
    hostingProvider: 'Vercel Pro',
    sslStatus: 'Active (Cloudflare Full Strict)',
    projectCategory: 'Healthcare / Clinic',
    projectStatus: 'In Progress',
    paymentStatus: 'Partial / Advance Paid',
    paymentMode: 'Bank Transfer',
    currencyCode: 'INR',
    exchangeRateToInr: 1,
    exchangeMarkupPercent: 0,
    manualRateOverride: false,
    lineItems: [
      { id: '1', description: 'Clinic Web App', quantity: 1, rate: 40000 },
      { id: '2', description: 'SEO & Analytics Setup', quantity: 2, rate: 2500 },
    ],
    discount: 0,
    amountPaid: 20000,
    notes: '',
    updatedAt: '2026-10-22T10:00:00Z',
  },
];

test('calculateBillingSummary computes subtotal, clamped discount, grand total, and balance due', () => {
  const summary = calculateBillingSummary(
    [
      { id: 'a', description: 'Design', quantity: 1, rate: 30000 },
      { id: 'b', description: 'Pages', quantity: 4, rate: 2500 },
    ],
    5000,
    15000
  );
  assert.equal(summary.subtotal, 40000);
  assert.equal(summary.discount, 5000);
  assert.equal(summary.grandTotal, 35000);
  assert.equal(summary.amountPaid, 15000);
  assert.equal(summary.balanceDue, 20000);

  // Discount larger than subtotal clamps to subtotal, balance never negative
  const clamped = calculateBillingSummary(
    [{ id: 'a', description: 'Item', quantity: 1, rate: 1000 }],
    5000,
    2000
  );
  assert.equal(clamped.discount, 1000);
  assert.equal(clamped.grandTotal, 0);
  assert.equal(clamped.balanceDue, 0);
});

test('derivePaymentStatus classifies Unpaid, Partial, and Paid in Full', () => {
  assert.equal(derivePaymentStatus(25000, 0), 'Unpaid');
  assert.equal(derivePaymentStatus(25000, 10000), 'Partial / Advance Paid');
  assert.equal(derivePaymentStatus(25000, 25000), 'Paid in Full');
  assert.equal(derivePaymentStatus(25000, 30000), 'Paid in Full');
});

test('formatINR formats Indian currency grouping cleanly', () => {
  assert.equal(formatINR(125000), '₹1,25,000');
  assert.equal(formatINR(0), '₹0');
});

test('formatDateIN formats ISO date strings accurately', () => {
  assert.equal(formatDateIN('2026-12-01'), '01 Dec 2026');
  assert.equal(formatDateIN(''), '—');
});

test('normalizeWebsiteUrl prepends https when missing', () => {
  assert.equal(normalizeWebsiteUrl('youbeeforge.in'), 'https://youbeeforge.in');
  assert.equal(normalizeWebsiteUrl('https://malnadestate.in'), 'https://malnadestate.in');
});

test('calculateDashboardKPIs aggregates revenue, collected, pending, and unique domains', () => {
  const kpis = calculateDashboardKPIs(sampleProjects);
  assert.equal(kpis.totalGrossRevenue, 70000);
  assert.equal(kpis.totalCollected, 45000);
  assert.equal(kpis.totalPendingBalance, 25000);
  assert.equal(kpis.totalProjects, 2);
  assert.equal(kpis.completedCount, 1);
  assert.equal(kpis.inProgressCount, 1);
  assert.equal(kpis.activeDomainsCount, 2);
});

test('calculateMonthlyRevenue buckets projects chronologically by YYYY-MM', () => {
  const series = calculateMonthlyRevenue(sampleProjects);
  assert.equal(series.length, 2);
  assert.equal(series[0].monthKey, '2026-09');
  assert.equal(series[0].collected, 25000);
  assert.equal(series[1].monthKey, '2026-10');
  assert.equal(series[1].billed, 45000);
  assert.equal(series[1].collected, 20000);
});

test('generateProjectId increments next sequence cleanly', () => {
  assert.equal(generateProjectId(sampleProjects, 2026), 'YBF-2026-003');
  assert.equal(generateProjectId([], 2026), 'YBF-2026-001');
});

test('validateBackupPayload accepts valid backup and rejects malformed payloads', () => {
  const valid = validateBackupPayload({
    version: 1,
    exportedAt: '2026-12-01T00:00:00Z',
    studioProfile: {
      companyName: 'YouBeeForge',
      authorizedSignatory: 'YOGESH V NAIK',
      phone: '+91 8088577045',
      email: 'yogeshvnaik99@gmail.com',
      jurisdiction: 'Karnataka, India',
      upiId: 'yogesh@upi',
      bankDetails: '',
      logoDataUrl: null,
      signatureDataUrl: null,
    },
    projects: sampleProjects,
  });
  assert.equal(valid.valid, true);

  const invalid = validateBackupPayload({ projects: 'bad' });
  assert.equal(invalid.valid, false);
});

test('verifyAdminPin validates PIN 1334 strictly', () => {
  assert.equal(verifyAdminPin('1334'), true);
  assert.equal(verifyAdminPin('0000'), false);
  assert.equal(verifyAdminPin('133'), false);
  assert.equal(verifyAdminPin('13345'), false);
});

test('20-page document presets and toggling behave deterministically', () => {
  assert.equal(DOCUMENT_PAGES.length, 20);
  assert.deepEqual(getPresetPages('starter'), [1, 2, 3, 10]);
  assert.deepEqual(getPresetPages('legal_certs'), [1, 2, 3, 4, 6, 10, 17, 18]);
  assert.deepEqual(getPresetPages('renewal'), [2, 12, 19]);
  assert.deepEqual(getPresetPages('all_20'), ALL_PAGE_NUMBERS);

  assert.deepEqual(togglePageSelection([1, 10], 3), [1, 3, 10]);
  assert.deepEqual(togglePageSelection([1, 3, 10], 3), [1, 10]);
  assert.equal(estimateDomainRenewalFee(sampleProjects[0]), 1200);
});

test('normalizeWebsiteUrl rejects unsafe protocols and malformed hosts', () => {
  assert.equal(normalizeWebsiteUrl('javascript:alert(1)'), '');
  assert.equal(normalizeWebsiteUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(normalizeWebsiteUrl('vbscript:msgbox(1)'), '');
  assert.equal(normalizeWebsiteUrl('not a domain'), '');
  assert.equal(normalizeWebsiteUrl('https://malnadestate.in/'), 'https://malnadestate.in');
});

test('validateBackupPayload blocks unsafe image URLs and normalizes missing project fields', () => {
  assert.equal(isSafeImageDataUrl('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isSafeImageDataUrl('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isSafeImageDataUrl('javascript:alert(1)'), false);

  const rejected = validateBackupPayload({
    version: 1,
    exportedAt: '2026-12-01T00:00:00Z',
    studioProfile: {
      companyName: 'YouBeeForge',
      authorizedSignatory: 'YOGESH V NAIK',
      logoDataUrl: 'data:image/svg+xml;base64,PHN2Zz4=',
    },
    projects: [],
  });
  assert.equal(rejected.valid, false);

  const partial = validateBackupPayload({
    version: 1,
    studioProfile: {
      companyName: 'YouBeeForge',
      authorizedSignatory: 'YOGESH V NAIK',
    },
    projects: [{ id: 'YBF-2026-099', lineItems: [{ description: 'Site', quantity: 1, rate: 5000 }] }],
  });
  assert.equal(partial.valid, true);
  assert.equal(partial.payload?.projects[0].clientName, '');
  assert.equal(partial.payload?.projects[0].sslStatus, 'Active (Auto-SSL / HTTPS)');
});

test('SHA-256 custom PIN override verification works accurately', async () => {
  const customHash = await hashPin('4821');
  assert.equal(await verifyAdminPinWithOverride('4821', customHash), true);
  assert.equal(await verifyAdminPinWithOverride('1334', customHash), false);
  assert.equal(await verifyAdminPinWithOverride('1334', null), true);
});

test('buildPrintDocumentTitle creates clean client-specific PDF filename', () => {
  assert.equal(
    buildPrintDocumentTitle(sampleProjects[0], 'YouBeeForge'),
    'YBF-2026-001-Malnad-Spice-Estate-Co-YouBeeForge'
  );
});

test('buildInvoicePdfFilename creates clean invoice-specific PDF filename', async () => {
  const { buildInvoicePdfFilename } = await import('./pdfExport');
  assert.equal(
    buildInvoicePdfFilename(sampleProjects[0], 'YouBeeForge'),
    'Invoice-YBF-2026-001-Malnad-Spice-Estate-Co-YouBeeForge.pdf'
  );
});

test('calculateMultiCurrencyBilling applies exchange rate and custom markup percentage accurately', () => {
  const summary = calculateMultiCurrencyBilling(
    [{ id: '1', description: 'Website Build', quantity: 1, rate: 10000 }],
    0,
    5000,
    'USD',
    0.012,
    3.5
  );
  assert.equal(summary.grandTotal, 10000);
  assert.equal(summary.currencyCode, 'USD');
  assert.equal(summary.markupPercent, 3.5);
  assert.ok(Math.abs(summary.convertedGrandTotal - 124.2) < 0.01);
  assert.ok(Math.abs(summary.convertedAmountPaid - 62.1) < 0.01);
  assert.ok(Math.abs(summary.convertedBalanceDue - 62.1) < 0.01);
  assert.ok(Math.abs(summary.conversionFeeInTarget - 4.2) < 0.01);
  assert.ok(Math.abs(summary.conversionFeeInInr - 350) < 0.01);

  assert.equal(convertInrToCurrency(10000, 'INR', 1, 5), 10000);
  assert.equal(formatInrPerUnit('USD', 0.012), '₹83.33');
  assert.equal(formatMoney(124.2, 'USD'), '$124.20');
});

test('paperSizes exposes exact physical geometry for A4, A3, Legal, and Letter plus DPI ratios', async () => {
  const { PAPER_SIZES, getPaperSizeSpec, getPixelRatioForQuality, isPaperSizeId } =
    await import('./paperSizes');
  const { buildInvoicePdfFilename } = await import('./pdfExport');

  assert.equal(PAPER_SIZES.length, 4);
  assert.equal(isPaperSizeId('a4'), true);
  assert.equal(isPaperSizeId('a3'), true);
  assert.equal(isPaperSizeId('legal'), true);
  assert.equal(isPaperSizeId('letter'), true);
  assert.equal(isPaperSizeId('tabloid'), false);

  assert.deepEqual(getPaperSizeSpec('a4').pdfFormatMm, [210, 297]);
  assert.deepEqual(getPaperSizeSpec('a3').pdfFormatMm, [297, 420]);
  assert.deepEqual(getPaperSizeSpec('legal').pdfFormatMm, [215.9, 355.6]);
  assert.deepEqual(getPaperSizeSpec('letter').pdfFormatMm, [215.9, 279.4]);

  assert.equal(getPixelRatioForQuality('ultra', 'a4'), 3);
  assert.equal(getPixelRatioForQuality('ultra', 'a3'), 3.5);
  assert.equal(getPixelRatioForQuality('standard', 'legal'), 2);

  assert.equal(
    buildInvoicePdfFilename(sampleProjects[0], 'YouBeeForge', 'legal'),
    'Invoice-YBF-2026-001-Malnad-Spice-Estate-Co-YouBeeForge-LEGAL.pdf'
  );
  assert.equal(
    buildInvoicePdfFilename(sampleProjects[0], 'YouBeeForge', 'a4'),
    'Invoice-YBF-2026-001-Malnad-Spice-Estate-Co-YouBeeForge.pdf'
  );
});
