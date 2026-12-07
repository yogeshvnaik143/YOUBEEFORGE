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

test('25-page enterprise document presets and toggling behave deterministically', () => {
  assert.equal(DOCUMENT_PAGES.length, 25);
  assert.deepEqual(getPresetPages('starter'), [1, 2, 3, 10]);
  assert.deepEqual(getPresetPages('legal_certs'), [1, 4, 7, 13, 21, 10, 17, 18]);
  assert.deepEqual(getPresetPages('renewal'), [2, 12, 16, 24, 19]);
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

test('paperSizes exposes exact physical geometry, standard paper labels (A4/A3/Legal/Letter), and DPI ratios', async () => {
  const { PAPER_SIZES, getPaperSizeSpec, getPixelRatioForQuality, isPaperSizeId } =
    await import('./paperSizes');
  const { buildInvoicePdfFilename } = await import('./pdfExport');

  assert.equal(PAPER_SIZES.length, 4);
  assert.deepEqual(
    PAPER_SIZES.map((spec) => spec.shortLabel),
    ['A4', 'A3', 'Legal', 'Letter']
  );
  assert.equal(getPaperSizeSpec('iso').label, 'A4');
  assert.equal(getPaperSizeSpec('iso').dimensionsLabel, '210mm × 297mm');
  assert.equal(getPaperSizeSpec('large').label, 'A3');
  assert.equal(getPaperSizeSpec('large').dimensionsLabel, '297mm × 420mm');
  assert.equal(getPaperSizeSpec('legal').label, 'Legal');
  assert.equal(getPaperSizeSpec('legal').dimensionsLabel, '8.5in × 14in');
  assert.equal(getPaperSizeSpec('letter').label, 'Letter');
  assert.equal(getPaperSizeSpec('letter').dimensionsLabel, '8.5in × 11in');
  assert.equal(isPaperSizeId('iso'), true);
  assert.equal(isPaperSizeId('large'), true);
  assert.equal(isPaperSizeId('legal'), true);
  assert.equal(isPaperSizeId('letter'), true);
  assert.equal(isPaperSizeId('tabloid'), false);

  assert.deepEqual(getPaperSizeSpec('iso').pdfFormatMm, [210, 297]);
  assert.deepEqual(getPaperSizeSpec('large').pdfFormatMm, [297, 420]);
  assert.deepEqual(getPaperSizeSpec('legal').pdfFormatMm, [215.9, 355.6]);
  assert.deepEqual(getPaperSizeSpec('letter').pdfFormatMm, [215.9, 279.4]);

  assert.equal(getPixelRatioForQuality('ultra', 'iso'), 3);
  assert.equal(getPixelRatioForQuality('ultra', 'large'), 3.5);
  assert.equal(getPixelRatioForQuality('standard', 'legal'), 2);

  assert.equal(
    buildInvoicePdfFilename(sampleProjects[0], 'YouBeeForge', 'legal'),
    'Invoice-YBF-2026-001-Malnad-Spice-Estate-Co-YouBeeForge-Legal.pdf'
  );
  assert.equal(
    buildInvoicePdfFilename(sampleProjects[0], 'YouBeeForge', 'iso'),
    'Invoice-YBF-2026-001-Malnad-Spice-Estate-Co-YouBeeForge.pdf'
  );
});

test('enterprise GST splits (CGST+SGST & IGST), percentage discounts, and amountToWords compute accurately', async () => {
  const { calculateBillingSummary, amountToWords } = await import('./billing');

  // 10% discount on 20,000 -> taxable 18,000 + 18% CGST/SGST (9% + 9% = 1,620 + 1,620 = 3,240) -> 21,240
  const intra = calculateBillingSummary(
    [{ id: '1', description: 'Enterprise Web Engineering', quantity: 1, rate: 20000 }],
    10,
    5000,
    { discountType: 'percent', gstRatePercent: 18, gstMode: 'cgst_sgst' }
  );
  assert.equal(intra.subtotal, 20000);
  assert.equal(intra.discount, 2000);
  assert.equal(intra.taxableAmount, 18000);
  assert.equal(intra.gstAmount, 3240);
  assert.equal(intra.cgstAmount, 1620);
  assert.equal(intra.sgstAmount, 1620);
  assert.equal(intra.igstAmount, 0);
  assert.equal(intra.grandTotal, 21240);
  assert.equal(intra.balanceDue, 16240);

  // Inter-state IGST 18%
  const inter = calculateBillingSummary(
    [{ id: '1', description: 'Cloud Engineering', quantity: 1, rate: 10000 }],
    0,
    0,
    { discountType: 'amount', gstRatePercent: 18, gstMode: 'igst' }
  );
  assert.equal(inter.igstAmount, 1800);
  assert.equal(inter.cgstAmount, 0);
  assert.equal(inter.sgstAmount, 0);
  assert.equal(inter.grandTotal, 11800);

  assert.equal(
    amountToWords(125450, 'INR'),
    'Indian Rupees One Lakh Twenty Five Thousand Four Hundred Fifty Only'
  );
  assert.equal(
    amountToWords(250.5, 'USD'),
    'US Dollars Two Hundred Fifty and Fifty Cents Only'
  );
});

test('scalable enterprise document registry supports 25 built-in + custom templates up to 100 with token interpolation', async () => {
  const {
    DOCUMENT_PAGES,
    MAX_ENTERPRISE_DOCUMENTS,
    getMergedDocumentRegistry,
    getNextAvailableCustomDocNumber,
    interpolateDocumentText,
  } = await import('./documents');
  const { DEFAULT_STUDIO_PROFILE, createBlankProject } = await import('../data/defaults');

  assert.equal(DOCUMENT_PAGES.length, 25);
  assert.equal(MAX_ENTERPRISE_DOCUMENTS, 100);
  assert.equal(getNextAvailableCustomDocNumber([]), 26);

  const customTpl = {
    id: 'tpl-escrow-26',
    pageNumber: 26,
    docCode: 'ESC-026',
    title: 'Source Code Escrow Addendum',
    shortTitle: 'Escrow Addendum',
    enterpriseCategory: 'agreements' as const,
    subtitle: 'For {{BUSINESS_NAME}}',
    summary: 'Escrow terms for {{DOMAIN}}',
    layoutStyle: 'standard_contract' as const,
    includeDualSignature: true,
    sections: [
      {
        id: 'sec-1',
        heading: 'Escrow Scope',
        body: 'Provider {{COMPANY_NAME}} delivers {{DOMAIN}} for {{CLIENT_NAME}}.',
      },
    ],
    createdAt: '2026-06-01T00:00:00.000Z',
    updatedAt: '2026-06-01T00:00:00.000Z',
  };

  const merged = getMergedDocumentRegistry([customTpl]);
  assert.equal(merged.length, 26);
  assert.equal(merged[25].pageNumber, 26);
  assert.equal(merged[25].isCustom, true);
  assert.equal(getNextAvailableCustomDocNumber([customTpl]), 27);

  const proj = {
    ...createBlankProject('YBF-2026-101'),
    clientName: 'Rohan Shetty',
    businessName: 'Coastal Logistics Pvt Ltd',
    domainName: 'coastallogistics.in',
  };
  const rendered = interpolateDocumentText(
    'Provider {{COMPANY_NAME}} delivers {{DOMAIN}} for {{BUSINESS_NAME}} ({{CLIENT_NAME}}).',
    DEFAULT_STUDIO_PROFILE,
    proj
  );
  assert.equal(
    rendered,
    'Provider YouBeeForge delivers coastallogistics.in for Coastal Logistics Pvt Ltd (Rohan Shetty).'
  );
});

test('analytics engine computes portfolio metrics, Indian FY ranges, service/payment breakdowns, and safe CSV/JSON exports', async () => {
  const {
    computePortfolioMetrics,
    computeIndustryDistribution,
    computeLifecycleDistribution,
    computeDeploymentTimeline,
    resolvePeriodDateRange,
    filterProjectsByDateRange,
    computeServiceCategoryBreakdown,
    computePaymentModeBreakdown,
    computeTopClientsAndAging,
    escapeCsvCell,
    buildRevenueCsv,
    buildRevenueJsonArchive,
  } = await import('./analytics');
  const { DEFAULT_STUDIO_PROFILE } = await import('../data/defaults');

  const refDate = new Date('2026-11-15T12:00:00Z');
  const enriched: ProjectRecord[] = [
    {
      ...sampleProjects[0],
      launchDate: '2026-09-14',
      deliveryDays: 12,
      expiryDate: '2026-12-01', // 16 days from refDate -> upcoming renewal
    },
    {
      ...sampleProjects[1],
      launchDate: '2026-10-22',
      deliveryDays: 18,
      dueDate: '2026-10-25', // 21 days overdue from refDate
    },
  ];

  const portfolioMetrics = computePortfolioMetrics(enriched, refDate);
  assert.equal(portfolioMetrics.totalLiveDeployments, 2);
  assert.equal(portfolioMetrics.activeManagedDomains, 2);
  assert.equal(portfolioMetrics.upcomingRenewalsCount, 1);
  assert.equal(portfolioMetrics.avgDeliveryCycleDays, 15);

  const industries = computeIndustryDistribution(enriched);
  assert.equal(industries.length, 2);
  const lifecycles = computeLifecycleDistribution(enriched);
  assert.ok(lifecycles.some((s) => s.label === 'Live / Deployed' && s.value === 1));
  assert.ok(lifecycles.some((s) => s.label === 'In Development' && s.value === 1));

  const monthlyTimeline = computeDeploymentTimeline(enriched, 'monthly');
  assert.equal(monthlyTimeline.length, 2);
  const quarterlyTimeline = computeDeploymentTimeline(enriched, 'quarterly');
  assert.equal(quarterlyTimeline.length, 2);

  // Indian Financial Year (Apr 1 - Mar 31)
  const fyRange = resolvePeriodDateRange('indian_fy', '', '', refDate);
  assert.equal(fyRange.startIso, '2026-04-01');
  assert.equal(fyRange.endIso, '2027-03-31');
  assert.equal(
    filterProjectsByDateRange(enriched, fyRange.startIso, fyRange.endIso).length,
    2
  );

  // Jan 2027 belongs to FY 2026-27
  const janFy = resolvePeriodDateRange('indian_fy', '', '', new Date('2027-01-20T12:00:00Z'));
  assert.equal(janFy.startIso, '2026-04-01');
  assert.equal(janFy.endIso, '2027-03-31');

  const serviceBreakdown = computeServiceCategoryBreakdown(enriched);
  assert.ok(serviceBreakdown.some((s) => s.label === 'Web Engineering'));
  assert.ok(serviceBreakdown.some((s) => s.label === 'Domains & Hosting'));

  const paymentBreakdown = computePaymentModeBreakdown(enriched);
  assert.ok(paymentBreakdown.some((s) => s.label === 'UPI' && s.value === 25000));
  assert.ok(paymentBreakdown.some((s) => s.label === 'Bank Transfer' && s.value === 20000));

  const { topClients, agingBuckets } = computeTopClientsAndAging(enriched, refDate);
  assert.equal(topClients[0].businessName, 'Prana Dental Studio');
  assert.equal(agingBuckets.find((b) => b.id === '16_30')?.amountInr, 25000);

  // CSV formula injection defense
  assert.equal(escapeCsvCell('=CMD|calc'), `"'=CMD|calc"`);
  assert.equal(escapeCsvCell('+SUM(A1:A2)'), `"'+SUM(A1:A2)"`);
  assert.equal(escapeCsvCell('Normal Text'), '"Normal Text"');

  const csv = buildRevenueCsv(enriched);
  assert.ok(
    csv.startsWith(
      '\uFEFF"Invoice ID","Date","Client","Business","Category","Currency","Base INR Total","Tax","Paid INR","Pending INR","Payment Mode","Status"'
    )
  );
  assert.ok(csv.includes('YBF-2026-001'));
  assert.ok(csv.includes('YBF-2026-002'));

  const jsonArchive = JSON.parse(
    buildRevenueJsonArchive(enriched, DEFAULT_STUDIO_PROFILE, fyRange.label)
  );
  assert.equal(jsonArchive.schemaVersion, 2);
  assert.equal(jsonArchive.summary.grossBilledInr, 70000);
  assert.equal(jsonArchive.summary.collectedInr, 45000);
  assert.equal(jsonArchive.summary.pendingReceivablesInr, 25000);
  assert.equal(jsonArchive.ledger.length, 2);
});

test('documentExport safely escapes HTML, neutralizes Excel formula injection, and builds Word/Excel outputs', async () => {
  const {
    escapeHtml,
    sanitizeSpreadsheetCell,
    buildWordDocumentHtml,
    buildExcelSpreadsheetHtml,
  } = await import('./documentExport');

  assert.equal(
    escapeHtml('<script>alert("x")</script> & \'test\''),
    '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;test&#39;'
  );

  // Formula injection defense
  assert.equal(sanitizeSpreadsheetCell('=SUM(A1:A5)'), "'=SUM(A1:A5)");
  assert.equal(sanitizeSpreadsheetCell('+cmd|\' /C calc\'!A0'), "'+cmd|' /C calc'!A0");
  assert.equal(sanitizeSpreadsheetCell('-1+1'), "'-1+1");
  assert.equal(sanitizeSpreadsheetCell('@HYPERLINK("http://evil")'), '\'@HYPERLINK("http://evil")');
  assert.equal(sanitizeSpreadsheetCell('Enterprise Web Engineering'), 'Enterprise Web Engineering');
  assert.equal(sanitizeSpreadsheetCell(25000), '25000');

  const wordHtml = buildWordDocumentHtml({
    title: 'Invoice <YBF-2026-001>',
    subtitle: 'Malnad Spice & Estate Co.',
    filename: 'Invoice-YBF-2026-001.doc',
    paperSize: 'iso',
    orientation: 'landscape',
    docStyle: 'minimal',
    sections: [
      {
        heading: 'Client Profile',
        rows: [['Organization', 'Malnad <Spice> & Co.']],
        table: {
          headers: ['Description', 'Amount'],
          rows: [['Web Engineering', '₹25,000']],
        },
      },
    ],
  });
  assert.ok(wordHtml.includes('size: 297mm 210mm;'));
  assert.ok(wordHtml.includes('Invoice &lt;YBF-2026-001&gt;'));
  assert.ok(wordHtml.includes('Malnad &lt;Spice&gt; &amp; Co.'));

  const excelHtml = buildExcelSpreadsheetHtml({
    sheetName: 'Billing Ledger',
    filename: 'Ledger.xls',
    headers: ['Client', 'Formula Test'],
    rows: [['Acme Corp', '=1+1']],
  });
  assert.ok(excelHtml.includes('<x:Name>Billing Ledger</x:Name>'));
  assert.ok(excelHtml.includes('&#39;=1+1'));
});

test('requestToBilling converts client intake requests into structured billing line items matching quoted INR', async () => {
  const {
    formatIndianPhoneDisplay,
    buildStructuredLineItemsFromRequest,
    buildProjectFromIntakeRequest,
  } = await import('./requestToBilling');
  const { createEmptyClientDraft } = await import('../data/portalOptions');
  const { generateClientBrief } = await import('./clientBrief');

  assert.equal(formatIndianPhoneDisplay('9876543210'), '+91 9876543210');
  assert.equal(formatIndianPhoneDisplay('+91 98765-43210'), '+91 9876543210');

  const emptyDraft = createEmptyClientDraft();
  const payload = {
    ...emptyDraft,
    fullName: 'Ananya Rao',
    businessName: 'Coastal Horizon Resorts',
    mobileWhatsapp: '9845012345',
    businessPhone: '9845099887',
    email: 'ananya@coastalhorizon.in',
    cityVillageAddress: 'Gokarna, Karnataka',
    websiteCategory: 'travel_hotel' as const,
    hasDomain: 'no' as const,
    hasLogo: 'no' as const,
    selectedFeatures: [
      'whatsapp_chat_order' as const,
      'appointment_booking' as const,
      'photo_video_gallery' as const,
    ],
    layoutConfig: {
      ...emptyDraft.layoutConfig,
      selectedPages: [
        'home' as const,
        'about' as const,
        'services_products' as const,
        'contact_map' as const,
      ],
    },
  };

  const baseReq = {
    requestId: 'YBF-2026-7777',
    submittedAt: '2026-11-01T10:00:00.000Z',
    status: 'New' as const,
    adminNotes: '',
    quotedAmountInr: '42500',
    payload,
    brief: generateClientBrief(payload),
  };

  const quotedItems = buildStructuredLineItemsFromRequest(baseReq);
  assert.ok(quotedItems.length >= 5); // Core + 3 features + Domain + Logo
  const exactTotal = quotedItems.reduce((sum, item) => sum + item.quantity * item.rate, 0);
  assert.equal(exactTotal, 42500);

  const unquotedItems = buildStructuredLineItemsFromRequest({
    ...baseReq,
    quotedAmountInr: '',
  });
  assert.ok(unquotedItems.length >= 5);
  assert.ok(unquotedItems.some((item) => item.description.includes('Domain Registration')));
  assert.ok(unquotedItems.some((item) => item.description.includes('Vector Logo Design')));

  const billedProject = buildProjectFromIntakeRequest(baseReq, sampleProjects);
  assert.equal(billedProject.id, 'YBF-2026-003');
  assert.equal(billedProject.linkedRequestId, 'YBF-2026-7777');
  assert.equal(billedProject.businessName, 'Coastal Horizon Resorts');
  assert.equal(billedProject.clientPhone, '+91 9845099887');
  assert.equal(billedProject.clientEmail, 'ananya@coastalhorizon.in');
  assert.equal(
    billedProject.lineItems.reduce((sum, item) => sum + item.quantity * item.rate, 0),
    42500
  );
});

test('1200 DPI resolution engine provides 300/600/1200 options and clamps GPU-safe canvas pixel ratios per device', async () => {
  const {
    PRINT_DPI_OPTIONS,
    isPrintDpiSetting,
    getPrintDpiSpec,
    computeSafeCanvasPixelRatio,
  } = await import('./paperSizes');

  assert.deepEqual(
    PRINT_DPI_OPTIONS.map((o) => o.dpi),
    [300, 600, 1200]
  );
  assert.equal(getPrintDpiSpec(1200).engineLabel, '1200 DPI Vector');
  assert.equal(getPrintDpiSpec(1200).isVectorMaster, true);
  assert.equal(isPrintDpiSetting(300), true);
  assert.equal(isPrintDpiSetting(600), true);
  assert.equal(isPrintDpiSetting(1200), true);
  assert.equal(isPrintDpiSetting(150), false);

  // A4 at 96 DPI is 794 x 1123 px
  const desktop300 = computeSafeCanvasPixelRatio(300, 794, 1123, { isMobile: false });
  assert.ok(desktop300 >= 3.1 && desktop300 <= 3.15);

  // 1200 DPI desktop & mobile must strictly clamp inside safe GPU memory bounds
  const desktop1200 = computeSafeCanvasPixelRatio(1200, 794, 1123, { isMobile: false });
  assert.ok(794 * desktop1200 <= 6144);
  assert.ok(1123 * desktop1200 <= 6144);
  assert.ok(794 * desktop1200 * (1123 * desktop1200) <= 28_000_000 + 50_000);

  const mobile1200 = computeSafeCanvasPixelRatio(1200, 794, 1123, { isMobile: true });
  assert.ok(mobile1200 < desktop1200);
  assert.ok(794 * mobile1200 <= 3840);
  assert.ok(1123 * mobile1200 <= 3840);
  assert.ok(794 * mobile1200 * (1123 * mobile1200) <= 14_000_000 + 50_000);
});

test('UPI QR code builds deterministic pure SVG vector path matrix for Q369086822@yb', async () => {
  const { buildUpiPaymentUri, buildVectorQrMatrix } = await import(
    '../components/UpiQrCode'
  );

  const uri = buildUpiPaymentUri('Q369086822@yb', 'YOGESH V NAIK', 25000, 'YBF-2026-001');
  assert.ok(uri.startsWith('upi://pay?'));
  assert.ok(uri.includes('pa=Q369086822%40yb'));
  assert.ok(uri.includes('am=25000'));

  const matrix = buildVectorQrMatrix(uri, 1);
  assert.ok(matrix !== null);
  assert.ok(matrix.viewBoxSize >= 23);
  assert.ok(matrix.pathData.startsWith('M'));
  assert.ok(matrix.pathData.includes('h') && matrix.pathData.includes('v1h-'));
});




