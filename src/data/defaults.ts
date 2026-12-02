import type { ProjectRecord, StudioProfile } from '../types/studio';

export const DEFAULT_STUDIO_PROFILE: StudioProfile = {
  companyName: 'YouBeeForge',
  authorizedSignatory: 'YOGESH V NAIK',
  phone: '+91 8088577045',
  email: 'yogeshvnaik99@gmail.com',
  jurisdiction: 'Karnataka, India',
  upiId: '',
  bankDetails: '',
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
        description: '',
        quantity: 1,
        rate: 0,
      },
    ],
    discount: 0,
    amountPaid: 0,
    notes: '',
    updatedAt: new Date().toISOString(),
  };
}
