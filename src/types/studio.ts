export type ActiveTab = 'home' | 'studio' | 'catalog' | 'portfolio' | 'ledger';

export type ThemeMode = 'dark' | 'light';

export type PaperSizeId = 'iso' | 'large' | 'legal' | 'letter';

export type PrintQualityMode = 'ultra' | 'standard';

export type PrintDpiSetting = 300 | 600 | 1200;

export type ProjectStatus = 'In Progress' | 'Completed' | 'Maintenance';

export type PaymentStatus = 'Unpaid' | 'Partial / Advance Paid' | 'Paid in Full';

export type PaymentMode = 'UPI' | 'Bank Transfer' | 'International Card/Wire' | 'Cash';

export type CommercialDocumentType =
  | 'Commercial Invoice'
  | 'Proforma Estimate'
  | 'Payment Receipt'
  | 'Retainer Statement'
  | 'Credit Note';

export type PaymentTermsOption =
  | 'Due on Receipt'
  | 'Net 7'
  | 'Net 15'
  | '50/50 Milestone';

export type DiscountType = 'amount' | 'percent';

export type GstMode = 'cgst_sgst' | 'igst';

export type CurrencyCode =
  | 'INR'
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'AED'
  | 'SAR'
  | 'CAD'
  | 'AUD'
  | 'SGD'
  | 'JPY'
  | 'CHF'
  | 'NZD';

export type SslStatus =
  | 'Active (Auto-SSL / HTTPS)'
  | 'Active (Cloudflare Full Strict)'
  | 'Active (Commercial SSL)'
  | 'Pending Configuration';

export type DocumentPageNumber = number;

export type EnterpriseDocCategory =
  | 'agreements'
  | 'commercial'
  | 'infrastructure'
  | 'support_sla'
  | 'certificates';

export type DocumentFilterCategory = 'all' | EnterpriseDocCategory;

export interface DocumentPageMeta {
  pageNumber: DocumentPageNumber;
  docCode: string;
  title: string;
  shortTitle: string;
  category: 'Legal' | 'Billing' | 'Technical' | 'Certificate';
  enterpriseCategory: EnterpriseDocCategory;
  summary: string;
  isCustom?: boolean;
}

export interface CustomDocumentSection {
  heading: string;
  body: string;
}

export interface CustomDocumentTemplate {
  id: string;
  pageNumber: number; // 26..100
  docCode: string;
  title: string;
  shortTitle: string;
  enterpriseCategory: EnterpriseDocCategory;
  subtitle: string;
  summary: string;
  layoutStyle: 'standard_contract' | 'certificate';
  sections: CustomDocumentSection[];
  includeDualSignature: boolean;
  updatedAt: string;
}

export interface DocumentPreset {
  id: 'starter' | 'legal_certs' | 'renewal' | 'all_20';
  label: string;
  description: string;
  pages: DocumentPageNumber[];
}

export type ServiceBillingCycle =
  | 'One-Time'
  | 'Monthly Retainer'
  | 'Annual AMC'
  | 'Hourly'
  | 'Monthly'
  | 'Yearly'
  | 'Per Task';

export interface ServicePreset {
  id: string;
  name: string;
  category: string;
  defaultPriceInr: number;
  billingCycle: ServiceBillingCycle;
  sacCode?: string;
  description: string;
  archived?: boolean;
}

export interface StudioProfile {
  companyName: string;
  authorizedSignatory: string;
  phone: string;
  email: string;
  jurisdiction: string;
  upiId: string;
  bankAccountNumber: string;
  bankIfsc: string;
  bankAccountHolder: string;
  bankName: string;
  bankDetails: string;
  logoDataUrl: string | null;
  signatureDataUrl: string | null;
  stampDataUrl: string | null;
  stampMultiplyBlend: boolean;
  paymentQrDataUrl: string | null;
}

export interface BillingLineItem {
  id: string;
  description: string;
  sacCode?: string;
  quantity: number;
  rate: number; // Always stored in Base INR (₹)
}

export interface ProjectRecord {
  id: string;
  documentType?: CommercialDocumentType;
  invoiceDate: string; // YYYY-MM-DD
  dueDate?: string; // YYYY-MM-DD
  paymentTerms?: PaymentTermsOption;
  linkedRequestId?: string;
  clientName: string;
  businessName: string;
  clientTaxId: string;
  clientAddress: string;
  clientCityCountry: string;
  clientPhone: string;
  clientEmail: string;
  websiteName: string;
  liveUrl: string;
  domainName: string;
  registrar: string;
  registrationDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  hostingProvider: string;
  sslStatus: SslStatus;
  projectCategory: string;
  projectStatus: ProjectStatus;
  paymentStatus: PaymentStatus;
  paymentMode: PaymentMode;
  transactionRef?: string;
  currencyCode: CurrencyCode;
  exchangeRateToInr: number; // 1 INR = X target currency (e.g. 0.0119 USD)
  exchangeMarkupPercent: number; // e.g. 2.5% international conversion fee
  manualRateOverride: boolean;
  lineItems: BillingLineItem[];
  discount: number; // Base INR amount OR percent (0-100) depending on discountType
  discountType?: DiscountType;
  gstRatePercent?: number; // 0, 5, 12, 18, 28, or custom %
  gstMode?: GstMode; // 'cgst_sgst' or 'igst'
  amountPaid: number; // Base INR
  notes: string;
  launchDate?: string; // YYYY-MM-DD production launch date
  deliveryDays?: number; // Turnaround cycle in days
  stackTags?: string[]; // Technology stack tags (e.g., React, Tailwind, Neon Postgres)
  thumbnailDataUrl?: string | null; // Optional safe image data URL or HTTPS preview
  updatedAt: string;
}

export interface BillingCalculationOptions {
  discountType?: DiscountType;
  gstRatePercent?: number;
  gstMode?: GstMode;
}

export interface BillingSummary {
  subtotal: number;
  discount: number; // Resolved INR discount amount
  discountType: DiscountType;
  taxableAmount: number;
  gstRatePercent: number;
  gstMode: GstMode;
  gstAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  grandTotal: number;
  amountPaid: number;
  balanceDue: number;
}

export interface MultiCurrencyBillingSummary extends BillingSummary {
  currencyCode: CurrencyCode;
  baseRate: number;
  markupPercent: number;
  effectiveRate: number; // baseRate * (1 + markupPercent / 100) for foreign currency billing
  convertedSubtotal: number;
  convertedDiscount: number;
  convertedTaxableAmount: number;
  convertedGstAmount: number;
  convertedCgstAmount: number;
  convertedSgstAmount: number;
  convertedIgstAmount: number;
  convertedGrandTotal: number;
  convertedAmountPaid: number;
  convertedBalanceDue: number;
  conversionFeeInTarget: number;
  conversionFeeInInr: number;
}

export interface ExchangeRatesSnapshot {
  base: 'INR';
  rates: Record<CurrencyCode, number>;
  source: 'live' | 'cached' | 'fallback';
  fetchedAt: string;
}

export interface DashboardKPIs {
  totalGrossRevenue: number;
  totalCollected: number;
  totalPendingBalance: number;
  totalProjects: number;
  completedCount: number;
  inProgressCount: number;
  maintenanceCount: number;
  activeDomainsCount: number;
}

export interface MonthlyRevenuePoint {
  monthKey: string; // YYYY-MM
  label: string; // e.g. "Oct 26"
  billed: number;
  collected: number;
  projectCount: number;
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  studioProfile: StudioProfile;
  projects: ProjectRecord[];
  servicePresets?: ServicePreset[];
  customTemplates?: CustomDocumentTemplate[];
}
