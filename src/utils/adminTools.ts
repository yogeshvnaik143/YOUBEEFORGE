import {
  DRIVE_ASSET_CATEGORY_OPTIONS,
  YOUBEEFORGE_INFO,
} from '../data/portalOptions';
import type { SubmittedClientRequest } from '../types/portal';
import { formatSubmissionDate } from './clientBrief';

export function normalizeIndianWhatsAppDigits(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) {
    return `91${digits.slice(1)}`;
  }
  return digits;
}

export function buildClientTelHref(rawPhone: string): string {
  const cleaned = rawPhone.replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : '#';
}

export function buildClientWhatsAppHref(
  rawPhone: string,
  businessName: string,
  requestId: string
): string {
  const digits = normalizeIndianWhatsAppDigits(rawPhone);
  if (!digits) return '#';
  const msg = [
    `Namaste! This is ${YOUBEEFORGE_INFO.ownerName} from ${YOUBEEFORGE_INFO.studioName}.`,
    `I have reviewed your website request (${requestId}) for ${businessName.trim() || 'your business'}.`,
    `Let's discuss the next steps and share your tailored plan.`,
  ].join(' ');
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
}

export function buildClientMailtoHref(
  email: string,
  businessName: string,
  requestId: string
): string {
  const cleanEmail = email.trim();
  if (!cleanEmail) return '#';
  const subject = encodeURIComponent(
    `Your Website Blueprint (${requestId}) — ${businessName.trim() || 'Website Project'} | ${YOUBEEFORGE_INFO.studioName}`
  );
  const body = encodeURIComponent(
    `Hello,\n\nThank you for submitting your website request (${requestId}) for ${businessName.trim() || 'your business'}.\n\nI have reviewed your requirements and would love to discuss the quote and timeline with you.\n\nWarm regards,\n${YOUBEEFORGE_INFO.ownerName}\n${YOUBEEFORGE_INFO.studioName}\n${YOUBEEFORGE_INFO.phone}`
  );
  return `mailto:${cleanEmail}?subject=${subject}&body=${body}`;
}

export type SocialPlatformKind =
  | 'whatsapp'
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'linkedin'
  | 'twitter'
  | 'generic';

/**
 * Safely converts a user-entered social handle or URL into an https:// href
 * while strictly blocking unsafe schemes like javascript: or data:.
 */
export function normalizeSocialOrExternalHref(
  rawValue: string,
  platform: SocialPlatformKind = 'generic'
): string | null {
  const value = rawValue.trim();
  if (!value) return null;

  const lower = value.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return null;
  }

  if (platform === 'whatsapp' && !/^https?:\/\//i.test(value)) {
    const digits = normalizeIndianWhatsAppDigits(value);
    return digits ? `https://wa.me/${digits}` : null;
  }

  if (/^https?:\/\//i.test(value)) {
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:'
        ? parsed.toString()
        : null;
    } catch {
      return null;
    }
  }

  if (value.startsWith('@')) {
    const handle = value.slice(1).trim();
    if (!handle) return null;
    switch (platform) {
      case 'instagram':
        return `https://instagram.com/${handle}`;
      case 'twitter':
        return `https://x.com/${handle}`;
      case 'youtube':
        return `https://youtube.com/@${handle}`;
      case 'facebook':
        return `https://facebook.com/${handle}`;
      case 'linkedin':
        return `https://linkedin.com/in/${handle}`;
      default:
        return null;
    }
  }

  // Domain or path without scheme (e.g. "instagram.com/myshop" or "g.page/r/...")
  if (value.includes('.')) {
    try {
      const parsed = new URL(`https://${value}`);
      return parsed.toString();
    } catch {
      return null;
    }
  }

  // Bare username
  switch (platform) {
    case 'instagram':
      return `https://instagram.com/${value}`;
    case 'facebook':
      return `https://facebook.com/${value}`;
    case 'twitter':
      return `https://x.com/${value}`;
    case 'youtube':
      return `https://youtube.com/@${value}`;
    case 'linkedin':
      return `https://linkedin.com/in/${value}`;
    default:
      return null;
  }
}

/**
 * Generates a structured, ready-to-paste Master Developer / AI Build Prompt
 * from all client answers (Steps 1–4) so YouBeeForge can start building immediately.
 */
export function generateDeveloperBuildPrompt(
  record: SubmittedClientRequest
): string {
  const { payload, brief, requestId, submittedAt } = record;
  const q = brief.quickGlance;

  const swatchLines = q.swatches
    .map((s) => `  - ${s.label}: ${s.hex}`)
    .join('\n');

  const layoutLines = q.layoutSequence
    .map(
      (b) =>
        `  ${b.order}. ${b.label}${b.variantLabel ? ` [Style: ${b.variantLabel}]` : ''}`
    )
    .join('\n');

  const featureLines =
    q.mustHaveFeatures.length > 0
      ? q.mustHaveFeatures.map((f) => `  - ${f}`).join('\n')
      : '  - Standard responsive business showcase & direct contact CTA';

  const socialEntries = [
    { label: 'WhatsApp Business', value: payload.socialLinks.whatsappBusiness },
    { label: 'Instagram', value: payload.socialLinks.instagram },
    { label: 'Facebook', value: payload.socialLinks.facebook },
    { label: 'YouTube', value: payload.socialLinks.youtube },
    { label: 'LinkedIn', value: payload.socialLinks.linkedin },
    { label: 'X / Twitter', value: payload.socialLinks.twitterX },
    {
      label: 'Google Business Profile',
      value: payload.socialLinks.googleBusinessProfile,
    },
    {
      label: 'Existing Website / Catalog',
      value: payload.socialLinks.existingWebsiteOrCatalog,
    },
  ].filter((entry) => entry.value.trim().length > 0);

  const socialLines =
    socialEntries.length > 0
      ? socialEntries.map((s) => `  - ${s.label}: ${s.value.trim()}`).join('\n')
      : '  - None provided yet';

  const activeReferenceEntries = (
    q.referenceEntries || payload.referenceEntries || []
  ).filter((r) => r.url.trim() || r.adoptNotes.trim());
  const referenceLines =
    activeReferenceEntries.length > 0
      ? activeReferenceEntries
          .map(
            (r, idx) =>
              `  ${idx + 1}. ${r.url.trim() || 'Reference Note'}${r.adoptNotes.trim() ? ` — Adopt: ${r.adoptNotes.trim()}` : ''}`
          )
          .join('\n')
      : payload.referenceLinks.trim()
      ? `  - ${payload.referenceLinks.trim()}`
      : '  - None provided';

  const activeDriveLinks = (
    q.driveAssetLinks || payload.driveAssetLinks || []
  ).filter((d) => d.url.trim());
  const driveAssetLines =
    activeDriveLinks.length > 0
      ? activeDriveLinks
          .map((d, idx) => {
            const catLabel =
              DRIVE_ASSET_CATEGORY_OPTIONS.find((c) => c.id === d.category)
                ?.label || d.category;
            return `  ${idx + 1}. [${catLabel}] ${d.url.trim()}${d.note.trim() ? ` (${d.note.trim()})` : ''}`;
          })
          .join('\n')
      : '  - None linked yet';

  const subModeParts = [
    q.darkSubModeLabel ? `Dark: ${q.darkSubModeLabel}` : null,
    q.lightSubModeLabel ? `Light: ${q.lightSubModeLabel}` : null,
  ].filter(Boolean);

  const lines = [
    `# MASTER WEBSITE BUILD BRIEF — ${payload.businessName.trim() || 'Client Website'}`,
    `Request ID: ${requestId} | Date: ${formatSubmissionDate(submittedAt)} | Studio: ${YOUBEEFORGE_INFO.studioName} (${YOUBEEFORGE_INFO.ownerName})`,
    '',
    '## 1. PROJECT OBJECTIVE & EXECUTIVE SUMMARY',
    brief.executiveSummary,
    '',
    '## 2. BUSINESS & CLIENT IDENTITY',
    `- Business / Brand Name: ${payload.businessName.trim() || 'N/A'}`,
    `- Tagline: ${payload.businessTagline.trim() || 'Create a concise, trustworthy tagline matching the business'}`,
    `- Website Category: ${q.projectType}`,
    `- Client Contact Person: ${payload.fullName.trim()} (+91 ${payload.mobileWhatsapp.replace(/^\+?91\s*/, '').trim()}${payload.alternatePhone.trim() ? ` / Alt: +91 ${payload.alternatePhone.replace(/^\+?91\s*/, '').trim()}` : ''})`,
    `- Business Contact Number: ${payload.businessPhone?.trim() ? `+91 ${payload.businessPhone.replace(/^\+?91\s*/, '').trim()}` : 'Same as primary contact'}`,
    `- Email: ${payload.email.trim() || 'Not provided'}`,
    `- Location / Full Address: ${payload.cityVillageAddress.trim() || 'Not provided'}`,
    `- Google Maps Link: ${payload.googleMapsLink.trim() || 'Not provided'}`,
    `- Working Days & Timings: ${payload.workingDaysTimings.trim() || 'Not provided'}`,
    `- Target Customers: ${q.targetCustomersLabel}`,
    `- Languages Required: ${q.languagesList.join(', ')}`,
    `- Domain Status: ${payload.hasDomain === 'yes' ? payload.domainName.trim() || 'Client owns a domain' : 'Needs domain suggestion & setup'}`,
    `- Logo Status: ${payload.hasLogo === 'yes' ? (payload.logoDataUrl ? 'Client uploaded logo' : 'Client has logo') : 'Design a clean custom SVG wordmark/logo'}`,
    '',
    '## 3. CLIENT STORY, VISION, REFERENCES & SHARED ASSETS',
    `- Business Story: ${payload.businessStory.trim() || 'Write clear, authentic local-business copy based on category.'}`,
    `- Design Vision Notes: ${payload.designVisionNotes.trim() || 'Clean, fast-loading, mobile-first Indian SMB layout.'}`,
    '- Reference Websites & Elements to Adopt:',
    referenceLines,
    '- Google Drive Shared Assets:',
    driveAssetLines,
    '',
    '## 4. VISUAL SYSTEM, THEME & COLOR TOKENS',
    `- Theme Mode: ${q.themeLabel}${subModeParts.length > 0 ? ` [${subModeParts.join(' · ')}]` : ''}`,
    `- Color Palette (${q.colorPaletteName}):`,
    swatchLines,
    `- Typography / Font Vibe: ${q.fontStyleLabel}`,
    `- Button & Card Corner Style: ${q.cornerStyleLabel}`,
    `- Graphic & Visual Direction: ${q.visualStyles.length > 0 ? q.visualStyles.join(', ') : 'Real business photos + clean modern icons'}`,
    '',
    '## 5. SITE ARCHITECTURE & PAGES TO BUILD',
    `- Total Pages (${q.pagesList.length}): ${q.pagesList.join(', ')}`,
    `- Header Style: ${q.headerStyleLabel}`,
    `- Hero Style: ${q.heroStyleLabel}`,
    `- Footer Style: ${q.footerStyleLabel}`,
    '',
    '## 6. EXACT HOME PAGE SECTION ORDER (TOP → BOTTOM)',
    layoutLines,
    '',
    '## 7. MUST-HAVE FEATURES & INTERACTIONS',
    featureLines,
    '',
    '## 8. ANIMATIONS & PERFORMANCE TARGET',
    `- Motion Tier: ${q.animationLevel} (${q.complexity} Build)`,
    `- Selected Effects: ${q.selectedAnimations.length > 0 ? q.selectedAnimations.join(', ') : 'Minimal crisp transitions (ultra-fast mobile loading)'}`,
    '',
    '## 9. SOCIAL MEDIA & ONLINE LINKS TO WIRE',
    socialLines,
    '',
    '## 10. DELIVERY & ENGINEERING CONSTRAINTS',
    `- Target Timeline: ${q.timelineLabel}${q.targetLaunchDate ? ` (Target Launch Date: ${q.targetLaunchDate})` : ''}`,
    `- Client Budget Comfort: ${q.budgetLabel}`,
    `- Build Standards: Mobile-first responsive React + TypeScript + Tailwind CSS, zero horizontal overflow on 375px phones, accessible 44px+ touch targets, fast page load, semantic HTML5, local SEO metadata, and real working Call/WhatsApp links (${payload.mobileWhatsapp.trim()}).`,
  ];

  if (record.adminNotes && record.adminNotes.trim()) {
    lines.push('', '## 11. STUDIO INTERNAL NOTES', record.adminNotes.trim());
  }

  return lines.join('\n');
}

export function formatQuotedINR(rawValue?: string): string {
  if (!rawValue) return '';
  const digits = rawValue.replace(/[^\d.]/g, '');
  const num = Number(digits);
  if (!digits || !Number.isFinite(num) || num <= 0) return rawValue.trim();
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}
