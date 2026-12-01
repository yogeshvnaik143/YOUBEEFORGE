import type { ProjectRecord, StudioProfile } from '../types/studio';

export const DEFAULT_STUDIO_PROFILE: StudioProfile = {
  companyName: 'YouBeeForge',
  authorizedSignatory: 'YOGESH V NAIK',
  phone: '+91 8088577045',
  email: 'yogeshvnaik99@gmail.com',
  jurisdiction: 'Karnataka, India',
  upiId: 'yogeshvnaik99@okaxis',
  bankDetails: 'Bank: State Bank of India • A/C Name: YOGESH V NAIK • IFSC: SBIN0004120 (Edit in Studio Settings)',
  logoDataUrl: null,
  signatureDataUrl: null,
};

export const REGISTRAR_OPTIONS = [
  'GoDaddy',
  'Namecheap',
  'Hostinger',
  'Cloudflare',
  'BigRock',
  'Porkbun',
  'Squarespace Domains',
  'Other',
];

export const HOSTING_OPTIONS = [
  'Hostinger Cloud',
  'Vercel',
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

export function createBlankProject(id: string): ProjectRecord {
  const today = new Date();
  const isoToday = today.toISOString().slice(0, 10);
  const nextYear = new Date(today);
  nextYear.setFullYear(today.getFullYear() + 1);
  const isoNextYear = nextYear.toISOString().slice(0, 10);

  return {
    id,
    invoiceDate: isoToday,
    clientName: '',
    businessName: '',
    clientAddress: '',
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
    projectStatus: 'In Progress',
    paymentStatus: 'Unpaid',
    lineItems: [
      {
        id: 'li-1',
        description: 'Custom Responsive Website Design & Development',
        quantity: 1,
        rate: 25000,
      },
      {
        id: 'li-2',
        description: 'Domain Registration & DNS Configuration (1 Year)',
        quantity: 1,
        rate: 1200,
      },
    ],
    discount: 0,
    amountPaid: 0,
    notes: 'Includes 30 days of post-launch technical support and SSL setup.',
    updatedAt: new Date().toISOString(),
  };
}

export const DEMO_PROJECTS: ProjectRecord[] = [
  {
    id: 'YBF-2026-001',
    invoiceDate: '2026-09-18',
    clientName: 'Raghavendra Kulkarni',
    businessName: 'Malnad Coffee & Spice Estate',
    clientAddress: 'MG Road, Chikkamagaluru, Karnataka 577101',
    clientPhone: '+91 98452 71024',
    clientEmail: 'raghav@malnadestate.in',
    websiteName: 'Malnad Estate Direct Storefront',
    liveUrl: 'https://malnadestate.in',
    domainName: 'malnadestate.in',
    registrar: 'GoDaddy',
    registrationDate: '2026-09-12',
    expiryDate: '2027-09-12',
    hostingProvider: 'Hostinger Cloud',
    sslStatus: 'Active (Auto-SSL / HTTPS)',
    projectStatus: 'Completed',
    paymentStatus: 'Paid in Full',
    lineItems: [
      {
        id: 'demo-1-1',
        description: 'Custom E-Commerce Website Design & Product Catalogue',
        quantity: 1,
        rate: 32000,
      },
      {
        id: 'demo-1-2',
        description: 'Domain Registration (.in) & SSL Setup — 1 Yr',
        quantity: 1,
        rate: 1200,
      },
      {
        id: 'demo-1-3',
        description: 'Brand Identity & Packaging Logo Suite',
        quantity: 1,
        rate: 6500,
      },
      {
        id: 'demo-1-4',
        description: 'Razorpay & WhatsApp Order Integration',
        quantity: 1,
        rate: 4500,
      },
    ],
    discount: 2200,
    amountPaid: 42000,
    notes: 'Handed over complete registrar credentials and cloud deployment repository.',
    updatedAt: '2026-09-20T11:30:00.000Z',
  },
  {
    id: 'YBF-2026-002',
    invoiceDate: '2026-10-25',
    clientName: 'Dr. Ananya Deshpande',
    businessName: 'Arogya Dental & Implant Centre',
    clientAddress: '4th Block, Jayanagar, Bengaluru, Karnataka 560011',
    clientPhone: '+91 99004 38821',
    clientEmail: 'appointments@arogyadental.in',
    websiteName: 'Arogya Dental Appointment Portal',
    liveUrl: 'https://arogyadental.in',
    domainName: 'arogyadental.in',
    registrar: 'Cloudflare',
    registrationDate: '2026-10-20',
    expiryDate: '2027-10-20',
    hostingProvider: 'Vercel',
    sslStatus: 'Active (Cloudflare Full Strict)',
    projectStatus: 'Completed',
    paymentStatus: 'Partial / Advance Paid',
    lineItems: [
      {
        id: 'demo-2-1',
        description: 'Multi-Page Clinic Website & Doctor Profiles',
        quantity: 1,
        rate: 28000,
      },
      {
        id: 'demo-2-2',
        description: 'Online Appointment Slot Booking Module',
        quantity: 1,
        rate: 8500,
      },
      {
        id: 'demo-2-3',
        description: 'Google Business Profile & Local SEO Setup',
        quantity: 1,
        rate: 4000,
      },
    ],
    discount: 1500,
    amountPaid: 24000,
    notes: '50% advance received on kickoff; balance payable within 7 days of handover.',
    updatedAt: '2026-10-28T15:10:00.000Z',
  },
  {
    id: 'YBF-2026-003',
    invoiceDate: '2026-11-26',
    clientName: 'Vikram Shetty',
    businessName: 'Karavali Timber & Interior Studio',
    clientAddress: 'Bejai Main Road, Mangaluru, Karnataka 575004',
    clientPhone: '+91 97411 60952',
    clientEmail: 'studio@karavaliinteriors.com',
    websiteName: 'Karavali Architectural Portfolio',
    liveUrl: 'https://karavaliinteriors.com',
    domainName: 'karavaliinteriors.com',
    registrar: 'Namecheap',
    registrationDate: '2026-11-18',
    expiryDate: '2027-11-18',
    hostingProvider: 'Cloudflare Pages',
    sslStatus: 'Active (Cloudflare Full Strict)',
    projectStatus: 'In Progress',
    paymentStatus: 'Partial / Advance Paid',
    lineItems: [
      {
        id: 'demo-3-1',
        description: 'Architectural Showcase Website & Project Gallery',
        quantity: 1,
        rate: 38000,
      },
      {
        id: 'demo-3-2',
        description: 'Domain Registration (.com) & Email Routing — 1 Yr',
        quantity: 1,
        rate: 1500,
      },
      {
        id: 'demo-3-3',
        description: 'Interactive Cost Estimator Form',
        quantity: 1,
        rate: 7500,
      },
    ],
    discount: 0,
    amountPaid: 20000,
    notes: 'Staging link shared for client gallery review before final launch.',
    updatedAt: '2026-11-29T09:15:00.000Z',
  },
];
