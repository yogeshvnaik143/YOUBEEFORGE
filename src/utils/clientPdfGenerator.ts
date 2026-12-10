import { jsPDF } from 'jspdf';
import {
  YOUBEEFORGE_EULA_CLAUSES,
  YOUBEEFORGE_EULA_HEADER,
} from '../data/clientEula';
import {
  DRIVE_ASSET_CATEGORY_OPTIONS,
  YOUBEEFORGE_INFO,
} from '../data/portalOptions';
import { DISCOVERY_COMPONENTS } from '../data/discoveryCatalog';
import {
  ADMIN_CAPABILITY_OPTIONS,
  AUTH_METHOD_OPTIONS,
  BACKUP_FREQUENCY_OPTIONS,
  HOSTING_ARRANGEMENT_OPTIONS,
  THIRD_PARTY_INTEGRATION_OPTIONS,
  PLATFORM_PREFERENCE_OPTIONS,
  REGULATORY_COMPLIANCE_OPTIONS,
  SECURITY_FEATURE_OPTIONS,
  SEO_SETUP_OPTIONS,
  UPTIME_SLA_OPTIONS,
  USER_ROLE_OPTIONS,
} from '../data/discoveryPass3Options';
import {
  getBudgetBandLabel,
  getConsultationMethodLabel,
  getDeliveryApproachLabel,
  getDeliveryUrgencyLabel,
  getMaintenancePreferenceLabel,
  LEGAL_CONSENT_DEFINITIONS,
  SUPPORT_COVERAGE_OPTIONS,
} from '../data/discoveryPass4Options';
import type {
  SubmittedClientRequest,
  SubmittedRequestStatus,
} from '../types/portal';
import { formatSubmissionDate } from './clientBrief';
import { STUDIO_IDENTITY } from './documentHelpers';
import {
  formatIndianPhoneDisplay,
  resolveIntakeMode,
} from './portalStorage';

type RgbTuple = [number, number, number];

const COLOR_NAVY_DEEP: RgbTuple = [15, 23, 42]; // #0F172A
const COLOR_ROYAL_NAVY: RgbTuple = [30, 58, 138]; // #1E3A8A
const COLOR_GOLD: RgbTuple = [217, 119, 6]; // #D97706
const COLOR_GOLD_LIGHT: RgbTuple = [252, 211, 77]; // #FCD34D
const COLOR_GOLD_BG: RgbTuple = [255, 251, 235]; // #FFFBEB
const COLOR_GOLD_BORDER: RgbTuple = [253, 230, 138]; // #FDE68A
const COLOR_EXEC_BLUE_BG: RgbTuple = [239, 246, 255]; // #EFF6FF
const COLOR_EXEC_BLUE_BORDER: RgbTuple = [191, 219, 254]; // #BFDBFE
const COLOR_SLATE_BG: RgbTuple = [248, 250, 252]; // #F8FAFC
const COLOR_SLATE_BORDER: RgbTuple = [203, 213, 225]; // #CBD5E1
const COLOR_BEVEL_LIGHT: RgbTuple = [226, 232, 240]; // #E2E8F0
const COLOR_BEVEL_SHADOW: RgbTuple = [148, 163, 184]; // #94A3B8
const COLOR_TEXT_BODY: RgbTuple = [51, 65, 85]; // #334155
const COLOR_TEXT_MUTED: RgbTuple = [100, 116, 139]; // #64748B
const COLOR_EMERALD: RgbTuple = [4, 120, 87]; // #047857
const COLOR_INDIGO: RgbTuple = [67, 56, 202]; // #4338CA

const PAGE_W = 210; // A4 mm
const PAGE_H = 297; // A4 mm
const CONTENT_X = 14.5;
const CONTENT_W = PAGE_W - CONTENT_X * 2; // 181mm
const MAX_CONTENT_Y = PAGE_H - 21.5; // Safe margin above footer colophon & 10mm 3D border

/**
 * Normalizes Unicode symbols so jsPDF's built-in vector Latin fonts render
 * razor-sharp text with zero garbled currency glyphs (*, 20) or missing boxes.
 */
export function sanitizePdfText(raw: unknown): string {
  return String(raw ?? '')
    .replace(/\u20B9\s*/g, 'INR ')
    .replace(/\u00B7/g, ' | ')
    .replace(/[\u2014\u2013]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, '-')
    .replace(/\u2192/g, '->')
    .replace(/\u2264/g, '<=')
    .replace(/\u2713/g, 'OK')
    .replace(/[\u2610\u2611\u25A1\u25A0]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildClientSpecificationPdfFilename(requestId: string): string {
  const safeId =
    String(requestId || 'Specification')
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || 'Specification';
  return `YouBeeForge_${safeId}.pdf`;
}

function parseHexToRgb(hex: string): RgbTuple {
  const cleaned = String(hex || '').replace('#', '').trim();
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return [
      parseInt(cleaned.slice(0, 2), 16),
      parseInt(cleaned.slice(2, 4), 16),
      parseInt(cleaned.slice(4, 6), 16),
    ];
  }
  return COLOR_ROYAL_NAVY;
}

function getStatusBadgeStyle(status: SubmittedRequestStatus | undefined): {
  bg: RgbTuple;
  text: RgbTuple;
  border: RgbTuple;
  label: string;
} {
  switch (status) {
    case 'Completed':
      return {
        bg: [236, 253, 245],
        text: [4, 120, 87],
        border: [167, 243, 208],
        label: 'COMPLETED',
      };
    case 'Declined':
      return {
        bg: [254, 242, 242],
        text: [185, 28, 28],
        border: [254, 202, 202],
        label: 'DECLINED',
      };
    case 'In Progress':
      return {
        bg: [238, 242, 255],
        text: [67, 56, 202],
        border: [199, 210, 254],
        label: 'IN PROGRESS',
      };
    case 'Quoted':
      return {
        bg: [255, 251, 235],
        text: [180, 83, 9],
        border: [253, 230, 138],
        label: 'QUOTED',
      };
    case 'Reviewed':
      return {
        bg: [239, 246, 255],
        text: [29, 78, 216],
        border: [191, 219, 254],
        label: 'REVIEWED',
      };
    case 'Awaiting Review':
      return {
        bg: [255, 251, 235],
        text: [180, 83, 9],
        border: [253, 230, 138],
        label: 'AWAITING REVIEW',
      };
    default:
      return {
        bg: [236, 253, 245],
        text: [4, 120, 87],
        border: [167, 243, 208],
        label: 'ACKNOWLEDGED',
      };
  }
}

/**
 * Draws the exact 10mm (1cm) uniform inset 3D architectural multi-layered fine-line border
 * on the current PDF page (outer 1pt Royal Navy, beveled slate shadow offset, inner 0.5pt Metallic Gold,
 * plus four precision vector corner brackets).
 */
function draw3DVectorBorder(doc: jsPDF): void {
  const inset = 10;
  const w = PAGE_W - inset * 2;
  const h = PAGE_H - inset * 2;

  doc.setDrawColor(...COLOR_ROYAL_NAVY);
  doc.setLineWidth(0.35);
  doc.rect(inset, inset, w, h, 'S');

  const b = inset + 0.7;
  const bw = PAGE_W - b * 2;
  const bh = PAGE_H - b * 2;
  doc.setLineWidth(0.25);
  doc.setDrawColor(...COLOR_BEVEL_LIGHT);
  doc.line(b, b, b + bw, b);
  doc.line(b, b, b, b + bh);
  doc.setDrawColor(...COLOR_BEVEL_SHADOW);
  doc.line(b, b + bh, b + bw, b + bh);
  doc.line(b + bw, b, b + bw, b + bh);

  const inner = inset + 1.6;
  doc.setDrawColor(...COLOR_GOLD);
  doc.setLineWidth(0.18);
  doc.rect(inner, inner, PAGE_W - inner * 2, PAGE_H - inner * 2, 'S');

  const arm = 5.5;
  doc.setDrawColor(...COLOR_ROYAL_NAVY);
  doc.setLineWidth(0.5);
  doc.line(inset, inset + arm, inset, inset);
  doc.line(inset, inset, inset + arm, inset);
  doc.line(PAGE_W - inset - arm, inset, PAGE_W - inset, inset);
  doc.line(PAGE_W - inset, inset, PAGE_W - inset, inset + arm);
  doc.line(inset, PAGE_H - inset - arm, inset, PAGE_H - inset);
  doc.line(inset, PAGE_H - inset, inset + arm, PAGE_H - inset);
  doc.line(PAGE_W - inset - arm, PAGE_H - inset, PAGE_W - inset, PAGE_H - inset);
  doc.line(PAGE_W - inset, PAGE_H - inset - arm, PAGE_W - inset, PAGE_H - inset);

  doc.setFillColor(...COLOR_GOLD);
  const sq = 1.1;
  doc.rect(inner - 0.55, inner - 0.55, sq, sq, 'F');
  doc.rect(PAGE_W - inner - 0.55, inner - 0.55, sq, sq, 'F');
  doc.rect(inner - 0.55, PAGE_H - inner - 0.55, sq, sq, 'F');
  doc.rect(PAGE_W - inner - 0.55, PAGE_H - inner - 0.55, sq, sq, 'F');
}

function drawContinuationHeader(
  doc: jsPDF,
  requestId: string,
  formattedDate: string,
  sectionLabel = 'PROJECT SPECIFICATION BLUEPRINT (CONTINUED)'
): number {
  const y = 14.5;
  doc.setFillColor(...COLOR_NAVY_DEEP);
  doc.roundedRect(CONTENT_X, y, CONTENT_W, 9.5, 1.5, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text(sanitizePdfText(STUDIO_IDENTITY.companyName), CONTENT_X + 3.5, y + 6.1);

  doc.setFont('courier', 'bold');
  doc.setFontSize(6.6);
  doc.setTextColor(...COLOR_GOLD_LIGHT);
  doc.text(sanitizePdfText(sectionLabel), CONTENT_X + 32, y + 6.1);

  doc.setFont('courier', 'normal');
  doc.setFontSize(6.6);
  doc.setTextColor(219, 234, 254);
  doc.text(
    sanitizePdfText(`REF: ${requestId} | ${formattedDate}`),
    CONTENT_X + CONTENT_W - 3.5,
    y + 6.1,
    { align: 'right' }
  );

  doc.setFillColor(...COLOR_GOLD);
  doc.rect(CONTENT_X, y + 10.3, CONTENT_W, 0.55, 'F');
  return y + 13.5;
}

function drawSectionHeaderBar(doc: jsPDF, title: string, y: number): number {
  doc.setFillColor(...COLOR_EXEC_BLUE_BG);
  doc.rect(CONTENT_X, y, CONTENT_W, 5.6, 'F');
  doc.setFillColor(...COLOR_ROYAL_NAVY);
  doc.rect(CONTENT_X, y, 1.3, 5.6, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLOR_ROYAL_NAVY);
  doc.text(sanitizePdfText(title).toUpperCase(), CONTENT_X + 3.2, y + 3.9);
  return y + 7.2;
}

function drawColophon(doc: jsPDF, leftText: string, rightText: string): void {
  const y = PAGE_H - 15.8;
  doc.setDrawColor(...COLOR_SLATE_BORDER);
  doc.setLineWidth(0.25);
  doc.line(CONTENT_X, y - 2.6, CONTENT_X + CONTENT_W, y - 2.6);

  doc.setFont('courier', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(...COLOR_ROYAL_NAVY);
  doc.text(sanitizePdfText(leftText), CONTENT_X, y);

  doc.setFont('courier', 'normal');
  doc.setTextColor(...COLOR_TEXT_MUTED);
  doc.text(sanitizePdfText(rightText), CONTENT_X + CONTENT_W, y, {
    align: 'right',
  });
}

function drawVerificationSealVector(doc: jsPDF, cx: number, cy: number): void {
  // Generously padded concentric vector emblem seal (zero text clipping)
  doc.setFillColor(...COLOR_GOLD_BG);
  doc.setDrawColor(...COLOR_GOLD);
  doc.setLineWidth(0.55);
  doc.circle(cx, cy, 12.2, 'FD');

  doc.setDrawColor(...COLOR_ROYAL_NAVY);
  doc.setLineWidth(0.35);
  doc.circle(cx, cy, 10.5, 'S');

  doc.setDrawColor(...COLOR_GOLD);
  doc.setLineWidth(0.22);
  doc.circle(cx, cy, 8.9, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(4.5);
  doc.setTextColor(...COLOR_GOLD);
  doc.text('AUTHORIZED', cx, cy - 3.9, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.8);
  doc.setTextColor(...COLOR_ROYAL_NAVY);
  doc.text('YOUBEEFORGE', cx, cy + 0.3, { align: 'center' });

  doc.setFont('courier', 'bold');
  doc.setFontSize(4.2);
  doc.setTextColor(...COLOR_NAVY_DEEP);
  doc.text('KARNATAKA | IN', cx, cy + 3.4, { align: 'center' });

  doc.setTextColor(...COLOR_EMERALD);
  doc.text('VERIFIED', cx, cy + 6.2, { align: 'center' });
}

/**
 * Generates a pure vector-native (1200 DPI crisp) PDF document for the Client Portal:
 *  - Page 1+ : Submission Acknowledgement & Complete Project Blueprint (auto-paginates if heavy, ZERO clipping!)
 *  - Final Page(s): End-User License Agreement (EULA) & Client Legal Terms + Verification Stamp
 */
export function generateClientSpecificationPdfDoc(
  record: SubmittedClientRequest
): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const { payload: draft, brief, requestId, submittedAt, status } = record;
  const trackMode = resolveIntakeMode(record);
  const isEnterprise = trackMode === 'enterprise';
  const { quickGlance } = brief;
  const formattedDate = sanitizePdfText(formatSubmissionDate(submittedAt));
  const statusStyle = getStatusBadgeStyle(status);

  // Track colophon labels per page so we stamp accurate PAGE X OF N across all pages at the end
  const pageLeftColophons: string[] = [];

  const registerPage = (leftColophon: string) => {
    pageLeftColophons.push(leftColophon);
  };

  const addBlueprintContinuationPage = (): number => {
    doc.addPage('a4', 'portrait');
    draw3DVectorBorder(doc);
    registerPage(
      `${STUDIO_IDENTITY.companyName.toUpperCase()} | OFFICIAL CLIENT ACKNOWLEDGEMENT`
    );
    return drawContinuationHeader(doc, requestId, formattedDate);
  };

  const ensureSpace = (currentY: number, neededMm: number): number => {
    if (currentY + neededMm > MAX_CONTENT_Y) {
      return addBlueprintContinuationPage();
    }
    return currentY;
  };

  doc.setProperties({
    title: `YouBeeForge Project Specification & EULA - ${requestId}`,
    subject: 'Official Client Project Specification Blueprint and Legal Terms',
    author: `${STUDIO_IDENTITY.companyName} (${STUDIO_IDENTITY.authorizedSignatory})`,
    creator: 'YouBeeForge Enterprise Client Portal (1200 DPI Vector Engine)',
  });

  // ==========================================================================
  // PAGE 1 — SUBMISSION ACKNOWLEDGEMENT & PROJECT BLUEPRINT
  // ==========================================================================
  draw3DVectorBorder(doc);
  registerPage(
    `${STUDIO_IDENTITY.companyName.toUpperCase()} | OFFICIAL CLIENT ACKNOWLEDGEMENT`
  );

  let y = 14.5;

  // Royal Navy Header Banner
  const headerH = 19;
  doc.setFillColor(...COLOR_NAVY_DEEP);
  doc.roundedRect(CONTENT_X, y, CONTENT_W, headerH, 2, 2, 'F');
  doc.setFillColor(...COLOR_ROYAL_NAVY);
  doc.roundedRect(CONTENT_X + 52, y, CONTENT_W - 52, headerH, 2, 2, 'F');
  doc.rect(CONTENT_X + 48, y, 8, headerH, 'F');

  // Brand Title Left
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(255, 255, 255);
  doc.text(sanitizePdfText(YOUBEEFORGE_INFO.studioName), CONTENT_X + 4.5, y + 7.5);

  doc.setFont('courier', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(...COLOR_GOLD_LIGHT);
  doc.text(
    isEnterprise
      ? 'ENTERPRISE CUSTOM | ACKNOWLEDGEMENT & BLUEPRINT'
      : 'EXPRESS DISCOVERY | ACKNOWLEDGEMENT & BLUEPRINT',
    CONTENT_X + 4.5,
    y + 12.2
  );

  doc.setFont('courier', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(191, 219, 254);
  doc.text(
    sanitizePdfText(`${STUDIO_IDENTITY.phone} | ${STUDIO_IDENTITY.email}`),
    CONTENT_X + 4.5,
    y + 16.3
  );

  // Reference + Status Pill Right (auto-sized so AWAITING REVIEW never clips)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.2);
  const badgeW = Math.max(24, doc.getTextWidth(statusStyle.label) + 6);
  const badgeX = CONTENT_X + CONTENT_W - badgeW - 3.8;
  const badgeY = y + 3.2;
  doc.setFillColor(...statusStyle.bg);
  doc.setDrawColor(...statusStyle.border);
  doc.setLineWidth(0.25);
  doc.roundedRect(badgeX, badgeY, badgeW, 4.6, 1, 1, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.2);
  doc.setTextColor(...statusStyle.text);
  doc.text(statusStyle.label, badgeX + badgeW / 2, badgeY + 3.2, {
    align: 'center',
  });

  doc.setFont('courier', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(255, 255, 255);
  doc.text(
    sanitizePdfText(`REF: ${requestId}`),
    CONTENT_X + CONTENT_W - 3.8,
    y + 12,
    { align: 'right' }
  );

  doc.setFont('courier', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(219, 234, 254);
  doc.text(
    `Submitted: ${formattedDate}`,
    CONTENT_X + CONTENT_W - 3.8,
    y + 16.2,
    { align: 'right' }
  );

  y += headerH + 1.2;
  doc.setFillColor(...COLOR_GOLD);
  doc.rect(CONTENT_X, y, CONTENT_W, 0.7, 'F');
  y += 2.6;

  // Preliminary Draft Ribbon for 10-Step Discovery submissions
  const hasDiscoveryDossier = Boolean(
    draft.discovery || draft.structuredDiscovery
  );
  if (hasDiscoveryDossier) {
    doc.setFillColor(...COLOR_GOLD_BG);
    doc.setDrawColor(...COLOR_GOLD_BORDER);
    doc.setLineWidth(0.22);
    doc.roundedRect(CONTENT_X, y, CONTENT_W, 5.4, 0.9, 0.9, 'FD');
    doc.setFont('courier', 'bold');
    doc.setFontSize(6.6);
    doc.setTextColor(180, 83, 9);
    doc.text(
      'PRELIMINARY DRAFT - SUBJECT TO ENGINEERING REVIEW',
      CONTENT_X + 3,
      y + 3.7
    );
    doc.setFont('courier', 'normal');
    doc.setFontSize(6.2);
    doc.setTextColor(...COLOR_TEXT_MUTED);
    doc.text(
      sanitizePdfText(`UPI: ${STUDIO_IDENTITY.upiId} | ${STUDIO_IDENTITY.email}`),
      CONTENT_X + CONTENT_W - 3,
      y + 3.7,
      { align: 'right' }
    );
    y += 7.2;
  } else {
    y += 1.0;
  }

  // Client & Organization Profile + Commercial Parameters (2-column strip)
  const leftColW = 109;
  const rightColX = CONTENT_X + leftColW + 3.5;
  const rightColW = CONTENT_W - leftColW - 3.5; // 68.5mm generous width for full labels

  // Vertical & Tier tags (full text, never clipped)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.1);
  const vertLabel = sanitizePdfText(quickGlance.projectType).toUpperCase();
  const vertW = Math.min(64, doc.getTextWidth(vertLabel) + 4.5);
  doc.setFillColor(238, 242, 255);
  doc.setDrawColor(199, 210, 254);
  doc.setLineWidth(0.2);
  doc.roundedRect(CONTENT_X, y, vertW, 4.4, 0.8, 0.8, 'FD');
  doc.setTextColor(...COLOR_INDIGO);
  doc.text(vertLabel, CONTENT_X + 2.2, y + 3.1);

  const tierLabel = sanitizePdfText(
    `${quickGlance.complexity} | ${quickGlance.pagesList.length} PAGES`
  ).toUpperCase();
  const tierW = Math.min(43, doc.getTextWidth(tierLabel) + 4.5);
  doc.setFillColor(...COLOR_GOLD_BG);
  doc.setDrawColor(...COLOR_GOLD_BORDER);
  doc.roundedRect(CONTENT_X + vertW + 2, y, tierW, 4.4, 0.8, 0.8, 'FD');
  doc.setTextColor(180, 83, 9);
  doc.text(tierLabel, CONTENT_X + vertW + 4.2, y + 3.1);

  // Organization Name (wrapped cleanly if long)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...COLOR_NAVY_DEEP);
  const orgLines = doc.splitTextToSize(
    sanitizePdfText(draft.businessName || 'Untitled Organization'),
    leftColW
  ) as string[];
  let profileY = y + 9.5;
  orgLines.forEach((line) => {
    doc.text(line, CONTENT_X, profileY);
    profileY += 4.6;
  });

  if (draft.businessTagline.trim()) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(...COLOR_TEXT_MUTED);
    const tagLines = doc.splitTextToSize(
      sanitizePdfText(draft.businessTagline),
      leftColW
    ) as string[];
    tagLines.forEach((line) => {
      doc.text(line, CONTENT_X, profileY);
      profileY += 3.6;
    });
  }

  const primaryPhone =
    formatIndianPhoneDisplay(draft.mobileWhatsapp) || 'Not specified';
  const altPhone = formatIndianPhoneDisplay(draft.alternatePhone);
  const contactLine1 = sanitizePdfText(
    `Contact: ${draft.fullName || '-'} | Primary: ${primaryPhone}`
  );
  const contactLine2 = sanitizePdfText(
    `Email: ${draft.email || '-'}${altPhone ? ` | Alt: ${altPhone}` : ''}`
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(...COLOR_TEXT_BODY);
  (doc.splitTextToSize(contactLine1, leftColW) as string[]).forEach((line) => {
    doc.text(line, CONTENT_X, profileY);
    profileY += 3.6;
  });
  (doc.splitTextToSize(contactLine2, leftColW) as string[]).forEach((line) => {
    doc.text(line, CONTENT_X, profileY);
    profileY += 3.6;
  });

  // Right Box: Commercial Parameters (dynamic height, zero truncation on Budget/Delivery/Launch/Motion!)
  const commRows: Array<[string, string, RgbTuple]> = [
    ['Delivery', sanitizePdfText(quickGlance.timelineLabel), COLOR_NAVY_DEEP],
    ...(quickGlance.targetLaunchDate
      ? ([
          [
            'Target Launch',
            sanitizePdfText(quickGlance.targetLaunchDate),
            COLOR_ROYAL_NAVY,
          ],
        ] as Array<[string, string, RgbTuple]>)
      : []),
    ['Budget', sanitizePdfText(quickGlance.budgetLabel), COLOR_EMERALD],
    ['Motion', sanitizePdfText(quickGlance.animationLevel), COLOR_INDIGO],
  ];
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.0);
  const commValMaxW = rightColW - 21;
  const wrappedCommRows = commRows.map(([k, v, col]) => ({
    k,
    lines: doc.splitTextToSize(v, commValMaxW) as string[],
    col,
  }));
  const commContentH = wrappedCommRows.reduce(
    (sum, r) => sum + Math.max(4.4, r.lines.length * 3.3 + 1.2),
    0
  );
  const commBoxH = Math.max(22.5, 7.6 + commContentH);

  doc.setFillColor(...COLOR_EXEC_BLUE_BG);
  doc.setDrawColor(...COLOR_EXEC_BLUE_BORDER);
  doc.setLineWidth(0.25);
  doc.roundedRect(rightColX, y, rightColW, commBoxH, 1.5, 1.5, 'FD');

  doc.setFont('courier', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(...COLOR_ROYAL_NAVY);
  doc.text('COMMERCIAL PARAMETERS', rightColX + 3, y + 4.3);
  doc.setDrawColor(...COLOR_EXEC_BLUE_BORDER);
  doc.line(rightColX + 3, y + 5.6, rightColX + rightColW - 3, y + 5.6);

  let commY = y + 9.4;
  wrappedCommRows.forEach(({ k, lines, col }) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.0);
    doc.setTextColor(...COLOR_TEXT_MUTED);
    doc.text(k, rightColX + 3, commY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.0);
    doc.setTextColor(...col);
    lines.forEach((line, lIdx) => {
      doc.text(line, rightColX + rightColW - 3, commY + lIdx * 3.3, {
        align: 'right',
      });
    });
    commY += Math.max(4.4, lines.length * 3.3 + 1.2);
  });

  y = Math.max(profileY + 1.5, y + commBoxH + 3.2);

  // Executive Scope Summary Callout (COMPLETE — zero truncation!)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  const summaryLines = doc.splitTextToSize(
    sanitizePdfText(brief.executiveSummary),
    CONTENT_W - 7
  ) as string[];
  const summaryBoxH = 7.4 + summaryLines.length * 3.6;
  y = ensureSpace(y, summaryBoxH + 3);

  doc.setFillColor(...COLOR_GOLD_BG);
  doc.setDrawColor(...COLOR_GOLD_BORDER);
  doc.setLineWidth(0.25);
  doc.roundedRect(CONTENT_X, y, CONTENT_W, summaryBoxH, 1.2, 1.2, 'FD');
  doc.setFillColor(...COLOR_GOLD);
  doc.rect(CONTENT_X, y, 1.2, summaryBoxH, 'F');

  doc.setFont('courier', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(180, 83, 9);
  doc.text('EXECUTIVE SCOPE SUMMARY', CONTENT_X + 3.5, y + 4.3);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(...COLOR_TEXT_BODY);
  summaryLines.forEach((line, idx) => {
    doc.text(line, CONTENT_X + 3.5, y + 8.3 + idx * 3.6);
  });

  y += summaryBoxH + 3.5;

  // ==========================================================================
  // SECTION 01: Visual Identity & Dual-Theme Color Specification
  // ==========================================================================
  const colGap = 3.5;
  const halfW = (CONTENT_W - colGap) / 2;
  const rx = CONTENT_X + halfW + colGap;

  // Pre-calculate Left Card (Theme + Sub-Variant Calibration + Wrapped Palette Name + Swatches) height
  const subModeDisplay = [
    quickGlance.darkSubModeLabel,
    quickGlance.lightSubModeLabel,
  ]
    .filter(Boolean)
    .join(' + ');
  const subModeOffset = subModeDisplay ? 4.2 : 0;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.1);
  const paletteWrapped = doc.splitTextToSize(
    sanitizePdfText(quickGlance.colorPaletteName),
    halfW - 22
  ) as string[];
  const isDualSwatches = Boolean(
    quickGlance.darkSwatches && quickGlance.lightSwatches
  );
  const swatchesBlockH = isDualSwatches ? 19.8 : 10.5;
  const leftCardH =
    10.5 + subModeOffset + paletteWrapped.length * 3.4 + swatchesBlockH;

  // Pre-calculate Right Card (Typography & Technical Specs — zero truncation!)
  const specPairs: Array<[string, string]> = [
    ['Typography', sanitizePdfText(quickGlance.fontStyleLabel)],
    ['Corner Geometry', sanitizePdfText(quickGlance.cornerStyleLabel)],
    ['Languages', sanitizePdfText(quickGlance.languagesList.join(', '))],
    ['Target Market', sanitizePdfText(quickGlance.targetCustomersLabel)],
    [
      'Surface System',
      sanitizePdfText(
        quickGlance.visualStyles.length > 0
          ? quickGlance.visualStyles.join(', ')
          : 'Standard Enterprise UI'
      ),
    ],
  ];
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.0);
  const specValW = halfW - 29;
  const wrappedSpecs = specPairs.map(([label, val]) => ({
    label,
    lines: doc.splitTextToSize(val, specValW) as string[],
  }));
  const rightCardH =
    5.4 +
    wrappedSpecs.reduce(
      (sum, row) => sum + Math.max(4.4, row.lines.length * 3.3 + 1.1),
      0
    );

  const visBoxH = Math.max(leftCardH, rightCardH, 26);
  y = ensureSpace(y, 7.2 + visBoxH + 4);

  y = drawSectionHeaderBar(
    doc,
    '01 | Visual Identity & Dual-Theme Color Specification',
    y
  );

  // Left card: Theme & Swatches
  doc.setFillColor(...COLOR_SLATE_BG);
  doc.setDrawColor(...COLOR_SLATE_BORDER);
  doc.setLineWidth(0.22);
  doc.roundedRect(CONTENT_X, y, halfW, visBoxH, 1.2, 1.2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(...COLOR_NAVY_DEEP);
  doc.text('Theme Mode:', CONTENT_X + 2.8, y + 4.5);
  doc.setTextColor(...COLOR_ROYAL_NAVY);
  doc.text(
    sanitizePdfText(quickGlance.themeLabel),
    CONTENT_X + halfW - 2.8,
    y + 4.5,
    { align: 'right' }
  );

  if (subModeDisplay) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.0);
    doc.setTextColor(...COLOR_NAVY_DEEP);
    doc.text('Calibration:', CONTENT_X + 2.8, y + 8.7);
    doc.setFont('courier', 'bold');
    doc.setFontSize(6.6);
    doc.setTextColor(...COLOR_INDIGO);
    doc.text(
      sanitizePdfText(subModeDisplay),
      CONTENT_X + halfW - 2.8,
      y + 8.7,
      { align: 'right' }
    );
  }

  const paletteY = y + 8.8 + subModeOffset;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(...COLOR_NAVY_DEEP);
  doc.text('Palette:', CONTENT_X + 2.8, paletteY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.1);
  doc.setTextColor(...COLOR_TEXT_BODY);
  paletteWrapped.forEach((line, lIdx) => {
    doc.text(line, CONTENT_X + halfW - 2.8, paletteY + lIdx * 3.4, {
      align: 'right',
    });
  });

  const drawSwatchRow = (
    swatches: Array<{ label: string; hex: string }>,
    sy: number,
    caption?: string
  ) => {
    let sx = CONTENT_X + 2.8;
    if (caption) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.0);
      doc.setTextColor(...COLOR_TEXT_MUTED);
      doc.text(caption.toUpperCase(), sx, sy);
      sy += 1.5;
    }
    const maxPerRow = 3;
    const chipW = (halfW - 5.6 - (maxPerRow - 1) * 1.6) / maxPerRow;
    swatches.slice(0, maxPerRow).forEach((sw) => {
      const rgb = parseHexToRgb(sw.hex);
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(...COLOR_SLATE_BORDER);
      doc.setLineWidth(0.2);
      doc.roundedRect(sx, sy, chipW, 5.4, 0.7, 0.7, 'FD');

      // Solid vector circle swatch with crisp outer stroke (visible even on white lightBg)
      doc.setFillColor(...rgb);
      doc.setDrawColor(100, 116, 139);
      doc.setLineWidth(0.2);
      doc.circle(sx + 3.0, sy + 2.7, 1.55, 'FD');

      doc.setFont('courier', 'bold');
      doc.setFontSize(6.2);
      doc.setTextColor(...COLOR_NAVY_DEEP);
      doc.text(sanitizePdfText(sw.hex).toUpperCase().slice(0, 7), sx + 5.8, sy + 3.6);
      sx += chipW + 1.6;
    });
  };

  const swatchStartY = y + 9.2 + subModeOffset + paletteWrapped.length * 3.4;
  if (quickGlance.darkSwatches && quickGlance.lightSwatches) {
    drawSwatchRow(quickGlance.darkSwatches, swatchStartY, 'Dark Mode Swatches');
    drawSwatchRow(
      quickGlance.lightSwatches,
      swatchStartY + 9.4,
      'Light Mode Swatches'
    );
  } else {
    drawSwatchRow(quickGlance.swatches, swatchStartY + 0.5, 'Active Brand Swatches');
  }

  // Right card: Typography & Technical Specs (complete multi-line, zero clipping)
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...COLOR_SLATE_BORDER);
  doc.setLineWidth(0.22);
  doc.roundedRect(rx, y, halfW, visBoxH, 1.2, 1.2, 'FD');

  let specY = y + 4.8;
  wrappedSpecs.forEach(({ label, lines }) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.0);
    doc.setTextColor(...COLOR_ROYAL_NAVY);
    doc.text(label, rx + 2.8, specY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.0);
    doc.setTextColor(...COLOR_TEXT_BODY);
    lines.forEach((line, lIdx) => {
      doc.text(line, rx + halfW - 2.8, specY + lIdx * 3.3, { align: 'right' });
    });
    specY += Math.max(4.4, lines.length * 3.3 + 1.1);
  });

  y += visBoxH + 3.8;

  // ==========================================================================
  // SECTION 02: Selected Pages, Ordered Layout Blueprint & Motion Choreography
  // (ALL layout blocks, ALL sitemap pages, ALL modules, ALL animations — ZERO clipping!)
  // ==========================================================================
  y = ensureSpace(y, 26);
  y = drawSectionHeaderBar(
    doc,
    '02 | Selected Pages, Ordered Layout Blueprint & Motion Choreography',
    y
  );

  // 2A. Ordered Landing Layout Blueprint Table (renders ALL items across pages cleanly!)
  const layoutSeq = quickGlance.layoutSequence;
  const rowH = 4.6;
  const drawLayoutTableHeader = (ty: number, continued = false): number => {
    doc.setFillColor(...COLOR_EXEC_BLUE_BG);
    doc.setDrawColor(...COLOR_SLATE_BORDER);
    doc.setLineWidth(0.22);
    doc.rect(CONTENT_X, ty, CONTENT_W, 5.8, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...COLOR_ROYAL_NAVY);
    doc.text(
      `ORDERED LANDING LAYOUT BLUEPRINT (${layoutSeq.length} SECTIONS${continued ? ' - CONT.' : ''})`,
      CONTENT_X + 2.6,
      ty + 3.9
    );
    doc.text('VARIANT / SPECIFICATION', CONTENT_X + CONTENT_W - 2.6, ty + 3.9, {
      align: 'right',
    });
    return ty + 5.8;
  };

  // Render layout blocks in a crisp 2-column grid when <= 14 items (compact & readable),
  // or cleanly split rows across pages if tall!
  y = drawLayoutTableHeader(y, false);
  const layoutPairs: Array<[typeof layoutSeq[number], typeof layoutSeq[number] | null]> = [];
  for (let i = 0; i < layoutSeq.length; i += 2) {
    layoutPairs.push([layoutSeq[i], layoutSeq[i + 1] ?? null]);
  }

  layoutPairs.forEach(([leftBlock, rightBlock], rowIdx) => {
    if (y + rowH > MAX_CONTENT_Y) {
      y = addBlueprintContinuationPage();
      y = drawLayoutTableHeader(y, true);
    }

    if (rowIdx % 2 === 1) {
      doc.setFillColor(...COLOR_SLATE_BG);
      doc.rect(CONTENT_X, y, CONTENT_W, rowH, 'F');
    }
    doc.setDrawColor(...COLOR_SLATE_BORDER);
    doc.setLineWidth(0.18);
    doc.rect(CONTENT_X, y, CONTENT_W, rowH, 'S');
    // Center vertical divider
    doc.line(CONTENT_X + CONTENT_W / 2, y, CONTENT_X + CONTENT_W / 2, y + rowH);

    const drawCell = (block: typeof layoutSeq[number], cellX: number, cellW: number) => {
      doc.setFont('courier', 'bold');
      doc.setFontSize(6.9);
      doc.setTextColor(...COLOR_GOLD);
      doc.text(`${String(block.order).padStart(2, '0')}.`, cellX + 2.2, y + 3.3);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.1);
      doc.setTextColor(...COLOR_NAVY_DEEP);
      const labelText = sanitizePdfText(block.label);
      doc.text(labelText, cellX + 8.5, y + 3.3);

      if (block.variantLabel) {
        doc.setFont('courier', 'normal');
        doc.setFontSize(6.2);
        doc.setTextColor(...COLOR_INDIGO);
        doc.text(
          sanitizePdfText(block.variantLabel),
          cellX + cellW - 2.2,
          y + 3.3,
          { align: 'right' }
        );
      }
    };

    drawCell(leftBlock, CONTENT_X, CONTENT_W / 2);
    if (rightBlock) {
      drawCell(rightBlock, CONTENT_X + CONTENT_W / 2, CONTENT_W / 2);
    }

    y += rowH;
  });

  y += 3.2;

  // 2B. Full-width dynamic cards for Sitemap Pages, Functional Modules, and Motion Choreography
  // (NEVER sliced — every selected page, module & animation is printed completely!)
  const drawFullWidthInfoCard = (
    heading: string,
    body: string,
    headingColor: RgbTuple,
    tinted: boolean
  ) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    const wrapped = doc.splitTextToSize(
      sanitizePdfText(body),
      CONTENT_W - 6
    ) as string[];
    const cardH = 6.6 + wrapped.length * 3.5;

    y = ensureSpace(y, cardH + 2.4);

    doc.setFillColor(...(tinted ? COLOR_SLATE_BG : ([255, 255, 255] as RgbTuple)));
    doc.setDrawColor(...COLOR_SLATE_BORDER);
    doc.setLineWidth(0.22);
    doc.roundedRect(CONTENT_X, y, CONTENT_W, cardH, 1.2, 1.2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    doc.setTextColor(...headingColor);
    doc.text(sanitizePdfText(heading).toUpperCase(), CONTENT_X + 3, y + 4.1);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(...COLOR_TEXT_BODY);
    wrapped.forEach((line, idx) => {
      doc.text(line, CONTENT_X + 3, y + 7.9 + idx * 3.5);
    });

    y += cardH + 2.2;
  };

  drawFullWidthInfoCard(
    `Selected Sitemap Pages (${quickGlance.pagesList.length})`,
    quickGlance.pagesList.join(' | ') || 'Home',
    COLOR_ROYAL_NAVY,
    false
  );
  drawFullWidthInfoCard(
    `Functional Modules (${quickGlance.mustHaveFeatures.length})`,
    quickGlance.mustHaveFeatures.length > 0
      ? quickGlance.mustHaveFeatures.join(' | ')
      : 'Standard responsive architecture & contact routing',
    COLOR_EMERALD,
    true
  );
  drawFullWidthInfoCard(
    `Motion Choreography (${quickGlance.animationLevel})`,
    quickGlance.selectedAnimations.length > 0
      ? quickGlance.selectedAnimations.join(' | ')
      : 'Zero-Motion Performance Mode',
    COLOR_INDIGO,
    false
  );

  y += 1.6;

  // ==========================================================================
  // SECTION 03: Location, Infrastructure & Digital Presence
  // (Always rendered in full — flows cleanly to Page 2 if Page 1 is full!)
  // ==========================================================================
  const infraPairs: Array<[string, string]> = [
    ['Location', draft.cityVillageAddress.trim() || 'Not specified'],
    ['Hours', draft.workingDaysTimings.trim() || 'Not specified'],
    [
      'Domain',
      draft.hasDomain === 'yes'
        ? draft.domainName.trim() || 'Client-owned domain'
        : 'New domain provisioning required',
    ],
    [
      'Brand Mark',
      draft.hasLogo === 'yes'
        ? draft.logoFileName || 'Asset attached'
        : 'Custom brand mark required',
    ],
  ];

  const socialEntries = [
    { label: 'WhatsApp', value: draft.socialLinks.whatsappBusiness },
    { label: 'Instagram', value: draft.socialLinks.instagram },
    { label: 'Facebook', value: draft.socialLinks.facebook },
    { label: 'YouTube', value: draft.socialLinks.youtube },
    { label: 'LinkedIn', value: draft.socialLinks.linkedin },
    { label: 'X / Twitter', value: draft.socialLinks.twitterX },
    { label: 'Google Profile', value: draft.socialLinks.googleBusinessProfile },
    { label: 'Website', value: draft.socialLinks.existingWebsiteOrCatalog },
  ].filter((s) => s.value.trim().length > 0);

  const rightNotes = [
    draft.businessStory.trim() ? `Brief: ${draft.businessStory.trim()}` : null,
    draft.designVisionNotes.trim()
      ? `Directives: ${draft.designVisionNotes.trim()}`
      : null,
    socialEntries.length > 0
      ? `Channels: ${socialEntries
          .map((s) => `${s.label}: ${s.value.trim()}`)
          .join(' | ')}`
      : 'Channels: None linked during intake',
  ]
    .filter(Boolean)
    .join('   ');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.1);
  const wrappedInfra = infraPairs.map(([k, v]) => ({
    k,
    lines: doc.splitTextToSize(sanitizePdfText(v), halfW - 24) as string[],
  }));
  const infraLeftH =
    5.4 +
    wrappedInfra.reduce(
      (sum, row) => sum + Math.max(4.4, row.lines.length * 3.4 + 1.0),
      0
    );
  const noteLines = doc.splitTextToSize(
    sanitizePdfText(rightNotes),
    halfW - 5.6
  ) as string[];
  const infraRightH = 5.4 + noteLines.length * 3.6;
  const infraH = Math.max(infraLeftH, infraRightH, 21);

  y = ensureSpace(y, 7.2 + infraH + 3);
  y = drawSectionHeaderBar(
    doc,
    '03 | Location, Infrastructure & Digital Presence',
    y
  );

  // Left Infrastructure box
  doc.setFillColor(...COLOR_SLATE_BG);
  doc.setDrawColor(...COLOR_SLATE_BORDER);
  doc.setLineWidth(0.22);
  doc.roundedRect(CONTENT_X, y, halfW, infraH, 1.2, 1.2, 'FD');

  let ly = y + 4.7;
  wrappedInfra.forEach(({ k, lines }) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.1);
    doc.setTextColor(...COLOR_ROYAL_NAVY);
    doc.text(`${k}:`, CONTENT_X + 2.8, ly);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLOR_TEXT_BODY);
    lines.forEach((line, lIdx) => {
      doc.text(line, CONTENT_X + 21.5, ly + lIdx * 3.4);
    });
    ly += Math.max(4.4, lines.length * 3.4 + 1.0);
  });

  // Right Brief / Directives / Channels box
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...COLOR_SLATE_BORDER);
  doc.roundedRect(rx, y, halfW, infraH, 1.2, 1.2, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.1);
  doc.setTextColor(...COLOR_TEXT_BODY);
  noteLines.forEach((line, idx) => {
    doc.text(line, rx + 2.8, y + 4.7 + idx * 3.6);
  });

  y += infraH + 2.4;

  // Optional dynamic full-width cards for Website Reference Entries & Google Drive Shared Assets
  const refEntries = (
    quickGlance.referenceEntries ||
    draft.referenceEntries ||
    []
  ).filter((r) => r.url.trim() || r.adoptNotes.trim());
  if (refEntries.length > 0) {
    const refSummary = refEntries
      .map(
        (r, idx) =>
          `${idx + 1}. ${r.url.trim() || 'Reference'}${r.adoptNotes.trim() ? ` - Adopt: ${r.adoptNotes.trim()}` : ''}`
      )
      .join('   |   ');
    drawFullWidthInfoCard(
      `Website Reference Links & Notes (${refEntries.length})`,
      refSummary,
      COLOR_ROYAL_NAVY,
      false
    );
  }

  const driveAssets = (
    quickGlance.driveAssetLinks ||
    draft.driveAssetLinks ||
    []
  ).filter((d) => d.url.trim());
  if (driveAssets.length > 0) {
    const driveSummary = driveAssets
      .map((d, idx) => {
        const catLabel =
          DRIVE_ASSET_CATEGORY_OPTIONS.find((c) => c.id === d.category)?.label ||
          d.category;
        return `${idx + 1}. [${catLabel}] ${d.url.trim()}${d.note.trim() ? ` (${d.note.trim()})` : ''}`;
      })
      .join('   |   ');
    drawFullWidthInfoCard(
      `Google Drive Shared Assets (${driveAssets.length})`,
      driveSummary,
      COLOR_EMERALD,
      true
    );
  }

  // ==========================================================================
  // SECTION 04 (10-Step Discovery Dossiers Only):
  // Technical Architecture, Security, Hosting, Maintenance & Skipped Components
  // ==========================================================================
  if (isEnterprise && draft.discovery) {
    const disc = draft.discovery;
    y = ensureSpace(y, 28);
    y = drawSectionHeaderBar(
      doc,
      '04 | Technical Architecture, Security, Infrastructure & Handover',
      y
    );

    const platLabel =
      PLATFORM_PREFERENCE_OPTIONS.find(
        (p) => p.id === disc.c31.platformPreference
      )?.label || 'Recommended Stack';
    const hostLabel =
      HOSTING_ARRANGEMENT_OPTIONS.find(
        (h) => h.id === disc.c38.hostingArrangement
      )?.label || 'Recommended Cloud';
    const bkpLabel =
      BACKUP_FREQUENCY_OPTIONS.find((b) => b.id === disc.c41.backupFrequency)
        ?.label || disc.c41.backupFrequency;
    const slaLabel =
      UPTIME_SLA_OPTIONS.find((u) => u.id === disc.c41.uptimeSlaTarget)
        ?.label || disc.c41.uptimeSlaTarget;

    const authSummary =
      disc.c33.loginRequired === 'yes'
        ? `Login Required (${disc.c33.authMethods
            .map(
              (id) => AUTH_METHOD_OPTIONS.find((a) => a.id === id)?.label || id
            )
            .join(', ') || 'Standard'} | Roles: ${
            disc.c33.userRoles
              .map(
                (id) => USER_ROLE_OPTIONS.find((r) => r.id === id)?.label || id
              )
              .join(', ') || 'Admin'
          })`
        : 'Public Site (No end-user login)';

    const adminCaps =
      disc.c34.adminCapabilities
        .map(
          (id) => ADMIN_CAPABILITY_OPTIONS.find((a) => a.id === id)?.label || id
        )
        .join(', ') || 'Standard admin controls';

    const integrationsText =
      disc.c35.selectedIntegrations
        .map((id) => THIRD_PARTY_INTEGRATION_OPTIONS.find((i) => i.id === id)?.label || id)
        .join(', ') || 'None specified';

    drawFullWidthInfoCard(
      'Platform, CMS, Authentication & Admin Panel',
      `Stack: ${platLabel} | CMS: ${disc.c31.cmsRequired || 'TBD'} (Owner: ${
        disc.c31.contentManager || 'TBD'
      }) | ${authSummary} | Admin Capabilities: ${adminCaps}`,
      COLOR_ROYAL_NAVY,
      false
    );

    drawFullWidthInfoCard(
      'Third-Party Integrations, APIs, Domain & Hosting',
      `Gateways/Tools: ${integrationsText} | External APIs: ${
        disc.c36.externalApiRequired || 'No'
      } | Hosting: ${hostLabel} (${disc.c39.environmentTier.replace(
        /_/g,
        ' '
      )}) | Ownership: ${disc.c39.accountOwnership || 'TBD'}${
        disc.c37.existingEmailProtectionNote.trim()
          ? ` | Email DNS Protection: ${disc.c37.existingEmailProtectionNote.trim()}`
          : ''
      }`,
      COLOR_INDIGO,
      true
    );

    const securityItems = [
      ...disc.c40.securityFeatures.map(
        (id) => SECURITY_FEATURE_OPTIONS.find((s) => s.id === id)?.label || id
      ),
      ...disc.c40.regulatoryCompliance.map(
        (id) =>
          REGULATORY_COMPLIANCE_OPTIONS.find((r) => r.id === id)?.label || id
      ),
    ];
    const seoItems = disc.c42.seoSetupFeatures.map(
      (id) => SEO_SETUP_OPTIONS.find((s) => s.id === id)?.label || id
    );

    drawFullWidthInfoCard(
      'Security, Compliance, Backups & SEO Monitoring',
      `Security/Compliance: ${
        securityItems.join(', ') || 'SSL/HTTPS Baseline'
      } | Backups & SLA: ${bkpLabel} / ${slaLabel} | SEO: ${
        seoItems.join(', ') || 'Core technical SEO'
      }${disc.c42.needsGoogleAnalyticsGsc ? ' + GA/GSC' : ''}`,
      COLOR_EMERALD,
      false
    );

    const supportList = disc.c45.supportCoverage
      .map(
        (id) => SUPPORT_COVERAGE_OPTIONS.find((s) => s.id === id)?.label || id
      )
      .join(', ');

    drawFullWidthInfoCard(
      'Commercial Scope, Maintenance, Handover & Consultation',
      `Budget Band: ${getBudgetBandLabel(
        disc.c43.estimatedBudgetBand
      )} | Delivery: ${getDeliveryUrgencyLabel(
        disc.c44.deliveryUrgency
      )} (${getDeliveryApproachLabel(
        disc.c44.deliveryApproach
      )}) | Maintenance: ${getMaintenancePreferenceLabel(
        disc.c45.maintenancePreference
      )}${supportList ? ` [${supportList}]` : ''} | Staff Training: ${
        disc.c45.needsStaffTraining ? 'Yes' : 'No'
      }${
        disc.c46.preferredMethod
          ? ` | Consultation: ${getConsultationMethodLabel(
              disc.c46.preferredMethod
            )}${
              disc.c46.preferredDateTimeWindow.trim()
                ? ` (${disc.c46.preferredDateTimeWindow.trim()})`
                : ''
            }`
          : ''
      }`,
      COLOR_GOLD,
      true
    );

    const skippedList = DISCOVERY_COMPONENTS.filter(
      (c) => disc.skippedComponents[c.id]?.skipped
    );
    drawFullWidthInfoCard(
      `Skipped Optional Components (${skippedList.length})`,
      skippedList.length > 0
        ? skippedList
            .map((c) => `#${String(c.id).padStart(2, '0')} ${c.title}`)
            .join(' | ')
        : 'None skipped - all optional discovery screens reviewed.',
      COLOR_TEXT_MUTED,
      false
    );
  }

  // ==========================================================================
  // DEDICATED LEGAL PAGE — END-USER LICENSE AGREEMENT (EULA) & CLIENT TERMS
  // ==========================================================================
  doc.addPage('a4', 'portrait');
  draw3DVectorBorder(doc);
  registerPage(
    `${YOUBEEFORGE_EULA_HEADER.providerEntity.toUpperCase()} | ${YOUBEEFORGE_EULA_HEADER.proprietor} | ${YOUBEEFORGE_EULA_HEADER.jurisdiction.toUpperCase()}`
  );

  let y2 = 14.5;

  // Royal Navy Legal Header Banner
  const legalHeaderH = 18;
  doc.setFillColor(...COLOR_NAVY_DEEP);
  doc.roundedRect(CONTENT_X, y2, CONTENT_W, legalHeaderH, 2, 2, 'F');
  doc.setFillColor(...COLOR_ROYAL_NAVY);
  doc.roundedRect(CONTENT_X + 54, y2, CONTENT_W - 54, legalHeaderH, 2, 2, 'F');
  doc.rect(CONTENT_X + 50, y2, 8, legalHeaderH, 'F');

  doc.setFont('courier', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(...COLOR_GOLD_LIGHT);
  doc.text(
    sanitizePdfText(
      `${YOUBEEFORGE_EULA_HEADER.providerEntity.toUpperCase()} | PROPRIETOR: ${YOUBEEFORGE_EULA_HEADER.proprietor} | ${YOUBEEFORGE_EULA_HEADER.jurisdiction.toUpperCase()}`
    ),
    CONTENT_X + 4.5,
    y2 + 6
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(255, 255, 255);
  doc.text(
    sanitizePdfText(YOUBEEFORGE_EULA_HEADER.documentTitle),
    CONTENT_X + 4.5,
    y2 + 12.6
  );

  doc.setFont('courier', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(255, 255, 255);
  doc.text(
    sanitizePdfText(`REF: ${requestId}`),
    CONTENT_X + CONTENT_W - 4,
    y2 + 7.2,
    { align: 'right' }
  );
  doc.setFont('courier', 'normal');
  doc.setFontSize(6.6);
  doc.setTextColor(219, 234, 254);
  doc.text(
    `Effective: ${formattedDate}`,
    CONTENT_X + CONTENT_W - 4,
    y2 + 12.6,
    { align: 'right' }
  );

  y2 += legalHeaderH + 1.2;
  doc.setFillColor(...COLOR_GOLD);
  doc.rect(CONTENT_X, y2, CONTENT_W, 0.7, 'F');
  y2 += 3.5;

  // Preamble Box
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  const preambleLines = doc.splitTextToSize(
    sanitizePdfText(YOUBEEFORGE_EULA_HEADER.preamble),
    CONTENT_W - 6
  ) as string[];
  const preambleH = 3.8 + preambleLines.length * 3.5;

  doc.setFillColor(...COLOR_EXEC_BLUE_BG);
  doc.setDrawColor(...COLOR_EXEC_BLUE_BORDER);
  doc.setLineWidth(0.22);
  doc.roundedRect(CONTENT_X, y2, CONTENT_W, preambleH, 1.2, 1.2, 'FD');
  doc.setTextColor(...COLOR_TEXT_BODY);
  preambleLines.forEach((line, idx) => {
    doc.text(line, CONTENT_X + 3, y2 + 4 + idx * 3.5);
  });

  y2 += preambleH + 3.2;

  // All 7 Numbered Legal Clauses (with automatic overflow protection)
  YOUBEEFORGE_EULA_CLAUSES.forEach((clause, idx) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    const bodyLines = doc.splitTextToSize(
      sanitizePdfText(clause.body),
      CONTENT_W - 12.5
    ) as string[];
    const cardH = 6.8 + bodyLines.length * 3.35;

    if (y2 + cardH > MAX_CONTENT_Y) {
      doc.addPage('a4', 'portrait');
      draw3DVectorBorder(doc);
      registerPage(
        `${YOUBEEFORGE_EULA_HEADER.providerEntity.toUpperCase()} | ${YOUBEEFORGE_EULA_HEADER.proprietor} | ${YOUBEEFORGE_EULA_HEADER.jurisdiction.toUpperCase()}`
      );
      y2 = drawContinuationHeader(
        doc,
        requestId,
        formattedDate,
        'END-USER LICENSE AGREEMENT (CONTINUED)'
      );
    }

    doc.setFillColor(
      ...(idx % 2 === 1 ? COLOR_SLATE_BG : ([255, 255, 255] as RgbTuple))
    );
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.roundedRect(CONTENT_X, y2, CONTENT_W, cardH, 1.1, 1.1, 'FD');

    // Clause Number Pill
    doc.setFillColor(...COLOR_ROYAL_NAVY);
    doc.roundedRect(CONTENT_X + 2.4, y2 + 2, 6.2, 4, 0.7, 0.7, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(6.6);
    doc.setTextColor(255, 255, 255);
    doc.text(clause.number, CONTENT_X + 5.5, y2 + 4.8, { align: 'center' });

    // Clause Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...COLOR_NAVY_DEEP);
    doc.text(sanitizePdfText(clause.title), CONTENT_X + 10.2, y2 + 4.9);

    // Clause Body
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...COLOR_TEXT_BODY);
    bodyLines.forEach((line, bIdx) => {
      doc.text(line, CONTENT_X + 10.2, y2 + 8.7 + bIdx * 3.35);
    });

    y2 += cardH + 2.1;
  });

  // Recorded Legal Consent Audit Log (Enterprise 10-Step Discovery submissions)
  const consentEntries = isEnterprise
    ? draft.structuredDiscovery?.consentLogs ||
      (draft.discovery
        ? LEGAL_CONSENT_DEFINITIONS.map((def) => {
            const existing = draft.discovery?.c49.consentLogs[def.key];
            const accepted = Boolean(draft.discovery?.c49[def.key]);
            return {
              key: def.key,
              mandatory: def.mandatory,
              accepted,
              wording: existing?.wording || def.wording,
              acceptedAt: accepted ? existing?.acceptedAt || null : null,
            };
          })
        : [])
    : [];

  if (consentEntries.length > 0) {
    const auditBlockH = 8 + consentEntries.length * 5.2;
    if (y2 + auditBlockH + 2 > MAX_CONTENT_Y) {
      doc.addPage('a4', 'portrait');
      draw3DVectorBorder(doc);
      registerPage(
        `${YOUBEEFORGE_EULA_HEADER.providerEntity.toUpperCase()} | ${YOUBEEFORGE_EULA_HEADER.proprietor} | ${YOUBEEFORGE_EULA_HEADER.jurisdiction.toUpperCase()}`
      );
      y2 = drawContinuationHeader(
        doc,
        requestId,
        formattedDate,
        'LEGAL CONSENT AUDIT LOG & VERIFICATION'
      );
    }

    doc.setFillColor(...COLOR_EXEC_BLUE_BG);
    doc.setDrawColor(...COLOR_EXEC_BLUE_BORDER);
    doc.setLineWidth(0.22);
    doc.roundedRect(CONTENT_X, y2, CONTENT_W, auditBlockH, 1.2, 1.2, 'FD');

    doc.setFont('courier', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...COLOR_ROYAL_NAVY);
    doc.text(
      'RECORDED LEGAL CONSENT AUDIT LOG (ISO-8601 TIMESTAMPS)',
      CONTENT_X + 3,
      y2 + 4.3
    );

    let cy = y2 + 8.6;
    consentEntries.forEach((entry, idx) => {
      const defMeta = LEGAL_CONSENT_DEFINITIONS.find(
        (d) => d.key === entry.key
      );
      const label = defMeta
        ? `${defMeta.number}. ${defMeta.title} (${
            entry.mandatory ? 'Mandatory' : 'Optional'
          })`
        : `${idx + 1}. ${entry.key}`;
      const statusTxt = entry.accepted
        ? `ACCEPTED | ${entry.acceptedAt || submittedAt}`
        : 'NOT SELECTED';

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.6);
      doc.setTextColor(...COLOR_NAVY_DEEP);
      doc.text(sanitizePdfText(label), CONTENT_X + 3, cy);

      doc.setFont('courier', 'bold');
      doc.setFontSize(6.2);
      doc.setTextColor(
        ...(entry.accepted ? COLOR_EMERALD : COLOR_TEXT_MUTED)
      );
      doc.text(sanitizePdfText(statusTxt), CONTENT_X + CONTENT_W - 3, cy, {
        align: 'right',
      });
      cy += 5.0;
    });

    y2 += auditBlockH + 2.6;
  }

  // Electronic Acceptance & Verification Stamp Block
  const stampH = 29.5;
  if (y2 + stampH + 2 > MAX_CONTENT_Y) {
    doc.addPage('a4', 'portrait');
    draw3DVectorBorder(doc);
    registerPage(
      `${YOUBEEFORGE_EULA_HEADER.providerEntity.toUpperCase()} | ${YOUBEEFORGE_EULA_HEADER.proprietor} | ${YOUBEEFORGE_EULA_HEADER.jurisdiction.toUpperCase()}`
    );
    y2 = drawContinuationHeader(
      doc,
      requestId,
      formattedDate,
      'ELECTRONIC ACCEPTANCE & VERIFICATION'
    );
  }
  const stampY = Math.min(y2 + 1.5, PAGE_H - 49);

  doc.setFillColor(...COLOR_SLATE_BG);
  doc.setDrawColor(...COLOR_SLATE_BORDER);
  doc.setLineWidth(0.25);
  doc.roundedRect(CONTENT_X, stampY, CONTENT_W, stampH, 1.5, 1.5, 'FD');
  doc.setFillColor(...COLOR_ROYAL_NAVY);
  doc.rect(CONTENT_X, stampY, CONTENT_W, 1.1, 'F');

  doc.setFont('courier', 'bold');
  doc.setFontSize(7.1);
  doc.setTextColor(...COLOR_ROYAL_NAVY);
  doc.text(
    'ELECTRONIC ACCEPTANCE & VERIFICATION RECORD',
    CONTENT_X + 3.5,
    stampY + 5.8
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.3);
  doc.setTextColor(...COLOR_NAVY_DEEP);
  doc.text('Reference ID:', CONTENT_X + 3.5, stampY + 11);
  doc.setFont('courier', 'bold');
  doc.setTextColor(...COLOR_ROYAL_NAVY);
  doc.text(sanitizePdfText(requestId), CONTENT_X + 24, stampY + 11);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLOR_NAVY_DEEP);
  doc.text('Submission Date:', CONTENT_X + 74, stampY + 11);
  doc.setFont('courier', 'normal');
  doc.setTextColor(...COLOR_TEXT_BODY);
  doc.text(formattedDate, CONTENT_X + 100, stampY + 11);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLOR_NAVY_DEEP);
  doc.text('Client / Org:', CONTENT_X + 3.5, stampY + 16);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLOR_TEXT_BODY);
  doc.text(
    sanitizePdfText(draft.businessName || draft.fullName || 'Recorded').slice(0, 32),
    CONTENT_X + 24,
    stampY + 16
  );

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLOR_NAVY_DEEP);
  doc.text('Proprietor:', CONTENT_X + 74, stampY + 16);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLOR_TEXT_BODY);
  doc.text(YOUBEEFORGE_EULA_HEADER.proprietor, CONTENT_X + 100, stampY + 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(...COLOR_TEXT_MUTED);
  doc.text(
    'Electronically generated & verified via the YouBeeForge Enterprise Client Portal.',
    CONTENT_X + 3.5,
    stampY + 21.8
  );
  doc.text(
    'Valid without physical ink signature under the Information Technology Act, 2000 (India).',
    CONTENT_X + 3.5,
    stampY + 25.4
  );

  // Vector Authorized Verification Seal on right side of stamp block
  drawVerificationSealVector(doc, CONTENT_X + CONTENT_W - 16, stampY + 15.2);

  // Stamp dynamic accurate "PAGE X OF N" colophons across all generated pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    drawColophon(
      doc,
      pageLeftColophons[p - 1] ||
        `${STUDIO_IDENTITY.companyName.toUpperCase()} | OFFICIAL RECORD`,
      `REF ${requestId} | PAGE ${p} OF ${totalPages}`
    );
  }

  return doc;
}

/**
 * Triggers an immediate silent automatic download of the client's
 * 1200 DPI vector-native Project Specification & EULA PDF without opening any dialog.
 */
export function downloadClientSpecificationPdf(
  record: SubmittedClientRequest
): string {
  const filename = buildClientSpecificationPdfFilename(record.requestId);
  const doc = generateClientSpecificationPdfDoc(record);
  doc.save(filename);
  return filename;
}
