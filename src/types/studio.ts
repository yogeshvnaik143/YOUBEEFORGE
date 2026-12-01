export type ActiveTab = 'studio' | 'portfolio' | 'ledger';

export type ProjectStatus = 'In Progress' | 'Completed' | 'Maintenance';

export type PaymentStatus = 'Unpaid' | 'Partial / Advance Paid' | 'Paid in Full';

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

export interface StudioProfile {
  companyName: string;
  authorizedSignatory: string;
  phone: string;
  email: string;
  jurisdiction: string;
  upiId: string;
  bankDetails: string;
  logoDataUrl: string | null;
  signatureDataUrl: string | null;
}

export interface BillingLineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface ProjectRecord {
  id: string;
  invoiceDate: string; // YYYY-MM-DD
  clientName: string;
  businessName: string;
  clientAddress: string;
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
  projectStatus: ProjectStatus;
  paymentStatus: PaymentStatus;
  lineItems: BillingLineItem[];
  discount: number;
  amountPaid: number;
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
}
