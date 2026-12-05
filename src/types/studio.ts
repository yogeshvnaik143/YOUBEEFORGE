export type ActiveTab = 'home' | 'studio' | 'catalog' | 'portfolio' | 'ledger';

export type ThemeMode = 'dark' | 'light';

export type PaperSizeId = 'a4' | 'a3' | 'legal' | 'letter';

export type PrintQualityMode = 'ultra' | 'standard';

export type ProjectStatus = 'In Progress' | 'Completed' | 'Maintenance';

export type PaymentStatus = 'Unpaid' | 'Partial / Advance Paid' | 'Paid in Full';

export type PaymentMode = 'UPI' | 'Bank Transfer' | 'International Card/Wire' | 'Cash';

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

export type DocumentPageNumber =
  | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10
  | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20;

export interface DocumentPageMeta {
  pageNumber: DocumentPageNumber;
  title: string;
  shortTitle: string;
  category: 'Legal' | 'Billing' | 'Technical' | 'Certificate';
}

export interface DocumentPreset {
  id: 'starter' | 'legal_certs' | 'renewal' | 'all_20';
  label: string;
  description: string;
  pages: DocumentPageNumber[];
}

export type ServiceBillingCycle = 'One-Time' | 'Monthly' | 'Yearly' | 'Per Task';

export interface ServicePreset {
  id: string;
  name: string;
  category: string;
  defaultPriceInr: number;
  billingCycle: ServiceBillingCycle;
  description: string;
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
  quantity: number;
  rate: number; // Always stored in Base INR (₹)
}

export interface ProjectRecord {
  id: string;
  invoiceDate: string; // YYYY-MM-DD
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
  currencyCode: CurrencyCode;
  exchangeRateToInr: number; // 1 INR = X target currency (e.g. 0.0119 USD)
  exchangeMarkupPercent: number; // e.g. 2.5% international conversion fee
  manualRateOverride: boolean;
  lineItems: BillingLineItem[];
  discount: number; // Base INR
  amountPaid: number; // Base INR
  notes: string;
  updatedAt: string;
}

export interface BillingSummary {
  subtotal: number;
  discount: number;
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
}
