import { jsPDF } from 'jspdf';
import {
  YOUBEEFORGE_EULA_CLAUSES,
  YOUBEEFORGE_EULA_HEADER,
} from '../data/clientEula';
import { YOUBEEFORGE_INFO } from '../data/portalOptions';
import type {
  SubmittedClientRequest,
  SubmittedRequestStatus,
} from '../types/portal';
import { formatSubmissionDate } from './clientBrief';
import { formatIndianPhoneDisplay } from './portalStorage';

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

/**
 * Normalizes Unicode symbols so jsPDF's built-in vector Latin fonts render
 * razor-sharp text with zero missing-glyph boxes at 1200 DPI vector precision.
 */
export function sanitizePdfText(raw: unknown): string {
  return String(raw ?? '')
    .replace(/\u20B9/g, 'INR ')
    .replace(/\u00B7/g, ' | ')
    .replace(/[\u2014\u2013]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, '-')
    .replace(/\u2192/g, '->')
    .replace(/\u2264/g, '<=')
    .replace(/\u2713/g, 'OK')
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

  // 1. Outer fine hairline (1pt = 0.353mm) Deep Royal Navy
  doc.setDrawColor(...COLOR_ROYAL_NAVY);
  doc.setLineWidth(0.35);
  doc.rect(inset, inset, w, h, 'S');

  // 2. Architectural 3D beveled shadow layer at 10.7mm inset
  const b = inset + 0.7;
  const bw = PAGE_W - b * 2;
  const bh = PAGE_H - b * 2;
  doc.setLineWidth(0.25);
  // Top + Left light highlight
  doc.setDrawColor(...COLOR_BEVEL_LIGHT);
  doc.line(b, b, b + bw, b);
  doc.line(b, b, b, b + bh);
  // Bottom + Right subtle recessed shadow
  doc.setDrawColor(...COLOR_BEVEL_SHADOW);
  doc.line(b, b + bh, b + bw, b + bh);
  doc.line(b + bw, b, b + bw, b + bh);

  // 3. Inner fine accent frame (0.5pt = 0.18mm) Metallic Gold at 11.6mm inset
  const inner = inset + 1.6;
  doc.setDrawColor(...COLOR_GOLD);
  doc.setLineWidth(0.18);
  doc.rect(inner, inner, PAGE_W - inner * 2, PAGE_H - inner * 2, 'S');

  // 4. Precision vector corner L-brackets
  const arm = 5.5;
  doc.setDrawColor(...COLOR_ROYAL_NAVY);
  doc.setLineWidth(0.5);
  // Top-Left
  doc.line(inset, inset + arm, inset, inset);
  doc.line(inset, inset, inset + arm, inset);
  // Top-Right
  doc.line(PAGE_W - inset - arm, inset, PAGE_W - inset, inset);
  doc.line(PAGE_W - inset, inset, PAGE_W - inset, inset + arm);
  // Bottom-Left
  doc.line(inset, PAGE_H - inset - arm, inset, PAGE_H - inset);
  doc.line(inset, PAGE_H - inset, inset + arm, PAGE_H - inset);
  // Bottom-Right
  doc.line(PAGE_W - inset - arm, PAGE_H - inset, PAGE_W - inset, PAGE_H - inset);
  doc.line(PAGE_W - inset, PAGE_H - inset - arm, PAGE_W - inset, PAGE_H - inset);

  // Subtle gold corner pin squares
  doc.setFillColor(...COLOR_GOLD);
  const sq = 1.1;
  doc.rect(inner - 0.55, inner - 0.55, sq, sq, 'F');
  doc.rect(PAGE_W - inner - 0.55, inner - 0.55, sq, sq, 'F');
  doc.rect(inner - 0.55, PAGE_H - inner - 0.55, sq, sq, 'F');
  doc.rect(PAGE_W - inner - 0.55, PAGE_H - inner - 0.55, sq, sq, 'F');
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
  // Concentric vector emblem seal
  doc.setFillColor(...COLOR_GOLD_BG);
  doc.setDrawColor(...COLOR_GOLD);
  doc.setLineWidth(0.55);
  doc.circle(cx, cy, 11.5, 'FD');

  doc.setDrawColor(...COLOR_ROYAL_NAVY);
  doc.setLineWidth(0.35);
  doc.circle(cx, cy, 9.8, 'S');

  doc.setDrawColor(...COLOR_GOLD);
  doc.setLineWidth(0.22);
  doc.circle(cx, cy, 8.3, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(4.7);
  doc.setTextColor(...COLOR_GOLD);
  doc.text('AUTHORIZED', cx, cy - 3.6, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.2);
  doc.setTextColor(...COLOR_ROYAL_NAVY);
  doc.text('YOUBEEFORGE', cx, cy + 0.4, { align: 'center' });

  doc.setFont('courier', 'bold');
  doc.setFontSize(4.4);
  doc.setTextColor(...COLOR_NAVY_DEEP);
  doc.text('KARNATAKA | IN', cx, cy + 3.4, { align: 'center' });

  doc.setTextColor(...COLOR_EMERALD);
  doc.text('VERIFIED', cx, cy + 6.1, { align: 'center' });
}

/**
 * Generates a pure vector-native (1200 DPI crisp) 2-page PDF document for the Client Portal:
 *  - Page 1: Submission Acknowledgement & Project Blueprint
 *  - Page 2: End-User License Agreement (EULA) & Client Legal Terms + Verification Stamp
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
  const { quickGlance } = brief;
  const formattedDate = sanitizePdfText(formatSubmissionDate(submittedAt));
  const statusStyle = getStatusBadgeStyle(status);

  doc.setProperties({
    title: `YouBeeForge Project Specification & EULA - ${requestId}`,
    subject: 'Official Client Project Specification Blueprint and Legal Terms',
    author: `${YOUBEEFORGE_INFO.studioName} (${YOUBEEFORGE_EULA_HEADER.proprietor})`,
    creator: 'YouBeeForge Enterprise Client Portal (1200 DPI Vector Engine)',
  });

  // ==========================================================================
  // PAGE 1 — SUBMISSION ACKNOWLEDGEMENT & PROJECT BLUEPRINT
  // ==========================================================================
  draw3DVectorBorder(doc);

  let y = 14.5;

  // Royal Navy Header Banner
  const headerH = 19;
  doc.setFillColor(...COLOR_NAVY_DEEP);
  doc.roundedRect(CONTENT_X, y, CONTENT_W, headerH, 2, 2, 'F');
  doc.setFillColor(...COLOR_ROYAL_NAVY);
  doc.roundedRect(CONTENT_X + 52, y, CONTENT_W - 52, headerH, 2, 2, 'F');
  // Cover inner rounded seam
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
    'SUBMISSION ACKNOWLEDGEMENT & PROJECT BLUEPRINT',
    CONTENT_X + 4.5,
    y + 12.2
  );

  doc.setFont('courier', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(191, 219, 254);
  doc.text(
    sanitizePdfText(`${YOUBEEFORGE_INFO.phone} | ${YOUBEEFORGE_INFO.email}`),
    CONTENT_X + 4.5,
    y + 16.3
  );

  // Reference + Status Pill Right
  const badgeW = 24;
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
  // Metallic Gold Divider Rule
  doc.setFillColor(...COLOR_GOLD);
  doc.rect(CONTENT_X, y, CONTENT_W, 0.7, 'F');
  y += 3.6;

  // Client & Organization Profile + Commercial Parameters (2-column strip)
  const leftColW = 117;
  const rightColX = CONTENT_X + leftColW + 3.5;
  const rightColW = CONTENT_W - leftColW - 3.5;

  // Vertical & Tier tags
  doc.setFillColor(238, 242, 255);
  doc.setDrawColor(199, 210, 254);
  doc.setLineWidth(0.2);
  const vertLabel = sanitizePdfText(quickGlance.projectType).toUpperCase().slice(0, 34);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.2);
  const vertW = Math.min(62, doc.getTextWidth(vertLabel) + 4.5);
  doc.roundedRect(CONTENT_X, y, vertW, 4.4, 0.8, 0.8, 'FD');
  doc.setTextColor(...COLOR_INDIGO);
  doc.text(vertLabel, CONTENT_X + 2.2, y + 3.1);

  const tierLabel = sanitizePdfText(
    `${quickGlance.complexity} | ${quickGlance.pagesList.length} PAGES`
  ).toUpperCase();
  const tierW = Math.min(48, doc.getTextWidth(tierLabel) + 4.5);
  doc.setFillColor(...COLOR_GOLD_BG);
  doc.setDrawColor(...COLOR_GOLD_BORDER);
  doc.roundedRect(CONTENT_X + vertW + 2, y, tierW, 4.4, 0.8, 0.8, 'FD');
  doc.setTextColor(180, 83, 9);
  doc.text(tierLabel, CONTENT_X + vertW + 4.2, y + 3.1);

  // Organization Name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(...COLOR_NAVY_DEEP);
  doc.text(
    sanitizePdfText(draft.businessName || 'Untitled Organization').slice(0, 56),
    CONTENT_X,
    y + 10
  );

  // Tagline
  let profileY = y + 13.8;
  if (draft.businessTagline.trim()) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...COLOR_TEXT_MUTED);
    doc.text(
      sanitizePdfText(draft.businessTagline).slice(0, 82),
      CONTENT_X,
      profileY
    );
    profileY += 4;
  }

  const primaryPhone =
    formatIndianPhoneDisplay(draft.mobileWhatsapp) || 'Not specified';
  const altPhone = formatIndianPhoneDisplay(draft.alternatePhone);
  const contactLine1 = sanitizePdfText(
    `Contact: ${draft.fullName || '-'}   |   Primary: ${primaryPhone}`
  );
  const contactLine2 = sanitizePdfText(
    `Email: ${draft.email || '-'}${altPhone ? `   |   Alt: ${altPhone}` : ''}`
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(...COLOR_TEXT_BODY);
  doc.text(contactLine1.slice(0, 88), CONTENT_X, profileY);
  doc.text(contactLine2.slice(0, 88), CONTENT_X, profileY + 3.8);

  // Right Box: Commercial Parameters
  const commBoxH = 22.5;
  doc.setFillColor(...COLOR_EXEC_BLUE_BG);
  doc.setDrawColor(...COLOR_EXEC_BLUE_BORDER);
  doc.setLineWidth(0.25);
  doc.roundedRect(rightColX, y, rightColW, commBoxH, 1.5, 1.5, 'FD');

  doc.setFont('courier', 'bold');
  doc.setFontSize(6.6);
  doc.setTextColor(...COLOR_ROYAL_NAVY);
  doc.text('COMMERCIAL PARAMETERS', rightColX + 3, y + 4.3);
  doc.setDrawColor(...COLOR_EXEC_BLUE_BORDER);
  doc.line(rightColX + 3, y + 5.6, rightColX + rightColW - 3, y + 5.6);

  const commRows: Array<[string, string, RgbTuple]> = [
    ['Delivery', sanitizePdfText(quickGlance.timelineLabel).slice(0, 22), COLOR_NAVY_DEEP],
    ['Budget', sanitizePdfText(quickGlance.budgetLabel).slice(0, 22), COLOR_EMERALD],
    ['Motion', sanitizePdfText(quickGlance.animationLevel).slice(0, 22), COLOR_INDIGO],
  ];
  commRows.forEach(([k, v, col], idx) => {
    const ry = y + 9.8 + idx * 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...COLOR_TEXT_MUTED);
    doc.text(k, rightColX + 3, ry);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...col);
    doc.text(v, rightColX + rightColW - 3, ry, { align: 'right' });
  });

  y = Math.max(profileY + 7, y + commBoxH + 3.2);

  // Executive Scope Summary Callout
  const summaryLines = doc.splitTextToSize(
    sanitizePdfText(brief.executiveSummary),
    CONTENT_W - 7
  ) as string[];
  const clippedSummary = summaryLines.slice(0, 4);
  const summaryBoxH = 7.2 + clippedSummary.length * 3.7;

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
  doc.setFontSize(7.8);
  doc.setTextColor(...COLOR_TEXT_BODY);
  clippedSummary.forEach((line, idx) => {
    doc.text(line, CONTENT_X + 3.5, y + 8.3 + idx * 3.7);
  });

  y += summaryBoxH + 3.5;

  // SECTION 01: Visual Identity & Dual-Theme Color Specification
  y = drawSectionHeaderBar(
    doc,
    '01 | Visual Identity & Dual-Theme Color Specification',
    y
  );

  const colGap = 3.5;
  const halfW = (CONTENT_W - colGap) / 2;
  const visBoxH = quickGlance.darkSwatches && quickGlance.lightSwatches ? 31 : 24;

  // Left card: Theme & Swatches
  doc.setFillColor(...COLOR_SLATE_BG);
  doc.setDrawColor(...COLOR_SLATE_BORDER);
  doc.setLineWidth(0.22);
  doc.roundedRect(CONTENT_X, y, halfW, visBoxH, 1.2, 1.2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  doc.setTextColor(...COLOR_NAVY_DEEP);
  doc.text('Theme Mode:', CONTENT_X + 2.8, y + 4.6);
  doc.setTextColor(...COLOR_ROYAL_NAVY);
  doc.text(
    sanitizePdfText(quickGlance.themeLabel).slice(0, 32),
    CONTENT_X + halfW - 2.8,
    y + 4.6,
    { align: 'right' }
  );

  doc.setTextColor(...COLOR_NAVY_DEEP);
  doc.text('Palette:', CONTENT_X + 2.8, y + 9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLOR_TEXT_BODY);
  doc.text(
    sanitizePdfText(quickGlance.colorPaletteName).slice(0, 36),
    CONTENT_X + halfW - 2.8,
    y + 9,
    { align: 'right' }
  );

  const drawSwatchRow = (
    swatches: Array<{ label: string; hex: string }>,
    sy: number,
    caption?: string
  ) => {
    let sx = CONTENT_X + 2.8;
    if (caption) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.1);
      doc.setTextColor(...COLOR_TEXT_MUTED);
      doc.text(caption.toUpperCase(), sx, sy);
      sy += 1.4;
    }
    swatches.slice(0, 4).forEach((sw) => {
      const rgb = parseHexToRgb(sw.hex);
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(...COLOR_SLATE_BORDER);
      doc.setLineWidth(0.18);
      doc.roundedRect(sx, sy, 20.2, 5.2, 0.6, 0.6, 'FD');

      doc.setFillColor(...rgb);
      doc.setDrawColor(148, 163, 184);
      doc.rect(sx + 1, sy + 1, 3.2, 3.2, 'FD');

      doc.setFont('courier', 'bold');
      doc.setFontSize(6.1);
      doc.setTextColor(...COLOR_NAVY_DEEP);
      doc.text(sanitizePdfText(sw.hex).slice(0, 7), sx + 5.1, sy + 3.5);
      sx += 21.1;
    });
  };

  if (quickGlance.darkSwatches && quickGlance.lightSwatches) {
    drawSwatchRow(quickGlance.darkSwatches, y + 13.4, 'Dark Mode Swatches');
    drawSwatchRow(quickGlance.lightSwatches, y + 22.8, 'Light Mode Swatches');
  } else {
    drawSwatchRow(quickGlance.swatches, y + 14.2, 'Active Brand Swatches');
  }

  // Right card: Typography & Technical Specs
  const rx = CONTENT_X + halfW + colGap;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...COLOR_SLATE_BORDER);
  doc.setLineWidth(0.22);
  doc.roundedRect(rx, y, halfW, visBoxH, 1.2, 1.2, 'FD');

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
  specPairs.forEach(([label, val], idx) => {
    const sy = y + 4.8 + idx * 4.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(...COLOR_ROYAL_NAVY);
    doc.text(label, rx + 2.8, sy);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLOR_TEXT_BODY);
    doc.text(val.slice(0, 34), rx + halfW - 2.8, sy, { align: 'right' });
  });

  y += visBoxH + 3.8;

  // SECTION 02: Selected Pages, Ordered Layout Blueprint & Motion Choreography
  y = drawSectionHeaderBar(
    doc,
    '02 | Selected Pages, Ordered Layout Blueprint & Motion Choreography',
    y
  );

  const layoutSeq = quickGlance.layoutSequence.slice(0, 10);
  const rowH = 4.6;
  const tableH = 6.2 + Math.max(layoutSeq.length, 4) * rowH;

  // Left: Ordered Landing Layout Table
  doc.setDrawColor(...COLOR_SLATE_BORDER);
  doc.setLineWidth(0.22);
  doc.roundedRect(CONTENT_X, y, halfW, tableH, 1.2, 1.2, 'S');
  doc.setFillColor(...COLOR_EXEC_BLUE_BG);
  doc.rect(CONTENT_X, y, halfW, 5.8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(...COLOR_ROYAL_NAVY);
  doc.text(
    `ORDERED LANDING LAYOUT (${quickGlance.layoutSequence.length})`,
    CONTENT_X + 2.5,
    y + 4
  );

  layoutSeq.forEach((block, i) => {
    const ry = y + 5.8 + i * rowH;
    if (i % 2 === 1) {
      doc.setFillColor(...COLOR_SLATE_BG);
      doc.rect(CONTENT_X + 0.2, ry, halfW - 0.4, rowH, 'F');
    }
    doc.setFont('courier', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...COLOR_GOLD);
    doc.text(`${String(block.order).padStart(2, '0')}.`, CONTENT_X + 2.5, ry + 3.3);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLOR_NAVY_DEEP);
    doc.text(sanitizePdfText(block.label).slice(0, 32), CONTENT_X + 9, ry + 3.3);

    if (block.variantLabel) {
      doc.setFont('courier', 'normal');
      doc.setFontSize(6.3);
      doc.setTextColor(...COLOR_INDIGO);
      doc.text(
        sanitizePdfText(block.variantLabel).slice(0, 18),
        CONTENT_X + halfW - 2.4,
        ry + 3.3,
        { align: 'right' }
      );
    }
  });

  // Right: 3 stacked cards (Sitemap Pages, Functional Modules, Motion Choreography)
  const rightCardGap = 2.4;
  const rightCardH = (tableH - rightCardGap * 2) / 3;

  const drawInfoCard = (
    cy: number,
    heading: string,
    body: string,
    headingColor: RgbTuple,
    tinted: boolean
  ) => {
    doc.setFillColor(...(tinted ? COLOR_SLATE_BG : ([255, 255, 255] as RgbTuple)));
    doc.setDrawColor(...COLOR_SLATE_BORDER);
    doc.setLineWidth(0.22);
    doc.roundedRect(rx, cy, halfW, rightCardH, 1.2, 1.2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...headingColor);
    doc.text(sanitizePdfText(heading).toUpperCase(), rx + 2.6, cy + 4.1);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.1);
    doc.setTextColor(...COLOR_TEXT_BODY);
    const wrapped = (doc.splitTextToSize(sanitizePdfText(body), halfW - 5.2) as string[]).slice(
      0,
      3
    );
    wrapped.forEach((line, idx) => {
      doc.text(line, rx + 2.6, cy + 7.7 + idx * 3.4);
    });
  };

  drawInfoCard(
    y,
    `Selected Sitemap Pages (${quickGlance.pagesList.length})`,
    quickGlance.pagesList.join(' | ') || 'Home',
    COLOR_ROYAL_NAVY,
    false
  );
  drawInfoCard(
    y + rightCardH + rightCardGap,
    `Functional Modules (${quickGlance.mustHaveFeatures.length})`,
    quickGlance.mustHaveFeatures.length > 0
      ? quickGlance.mustHaveFeatures.join(' | ')
      : 'Standard responsive architecture & contact routing',
    COLOR_EMERALD,
    true
  );
  drawInfoCard(
    y + (rightCardH + rightCardGap) * 2,
    `Motion Choreography (${quickGlance.animationLevel})`,
    quickGlance.selectedAnimations.length > 0
      ? quickGlance.selectedAnimations.join(' | ')
      : 'Zero-Motion Performance Mode',
    COLOR_INDIGO,
    false
  );

  y += tableH + 3.8;

  // SECTION 03: Location, Infrastructure & Digital Presence
  const remainingH = PAGE_H - 22 - y;
  if (remainingH >= 24) {
    y = drawSectionHeaderBar(
      doc,
      '03 | Location, Infrastructure & Digital Presence',
      y
    );
    const infraH = Math.min(30, Math.max(21, PAGE_H - 21 - y));

    // Left Infrastructure box
    doc.setFillColor(...COLOR_SLATE_BG);
    doc.setDrawColor(...COLOR_SLATE_BORDER);
    doc.setLineWidth(0.22);
    doc.roundedRect(CONTENT_X, y, halfW, infraH, 1.2, 1.2, 'FD');

    const infraLines: Array<[string, string]> = [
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
    infraLines.forEach(([k, v], idx) => {
      const ly = y + 4.7 + idx * 4.5;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.1);
      doc.setTextColor(...COLOR_ROYAL_NAVY);
      doc.text(`${k}:`, CONTENT_X + 2.8, ly);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...COLOR_TEXT_BODY);
      doc.text(sanitizePdfText(v).slice(0, 46), CONTENT_X + 21, ly);
    });

    // Right Brief / Directives / Channels box
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...COLOR_SLATE_BORDER);
    doc.roundedRect(rx, y, halfW, infraH, 1.2, 1.2, 'FD');

    const socialEntries = [
      { label: 'WhatsApp', value: draft.socialLinks.whatsappBusiness },
      { label: 'Instagram', value: draft.socialLinks.instagram },
      { label: 'Facebook', value: draft.socialLinks.facebook },
      { label: 'LinkedIn', value: draft.socialLinks.linkedin },
      { label: 'Google Profile', value: draft.socialLinks.googleBusinessProfile },
      { label: 'Website', value: draft.socialLinks.existingWebsiteOrCatalog },
    ].filter((s) => s.value.trim().length > 0);

    const rightNotes = [
      draft.businessStory.trim()
        ? `Brief: ${draft.businessStory.trim()}`
        : null,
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
    doc.setTextColor(...COLOR_TEXT_BODY);
    const noteLines = (
      doc.splitTextToSize(sanitizePdfText(rightNotes), halfW - 5.2) as string[]
    ).slice(0, 5);
    noteLines.forEach((line, idx) => {
      doc.text(line, rx + 2.8, y + 4.7 + idx * 3.8);
    });
  }

  drawColophon(
    doc,
    `${YOUBEEFORGE_INFO.studioName.toUpperCase()} | OFFICIAL CLIENT ACKNOWLEDGEMENT`,
    `REF ${requestId} | PAGE 1 OF 2`
  );

  // ==========================================================================
  // PAGE 2 — END-USER LICENSE AGREEMENT (EULA) & CLIENT LEGAL TERMS
  // ==========================================================================
  doc.addPage('a4', 'portrait');
  draw3DVectorBorder(doc);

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

  // All 7 Numbered Legal Clauses
  YOUBEEFORGE_EULA_CLAUSES.forEach((clause, idx) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    const bodyLines = doc.splitTextToSize(
      sanitizePdfText(clause.body),
      CONTENT_W - 12.5
    ) as string[];
    const cardH = 6.8 + bodyLines.length * 3.35;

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

  // Electronic Acceptance & Verification Stamp Block
  const stampY = Math.min(y2 + 1.5, PAGE_H - 48.5);
  const stampH = 29;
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
  doc.text('Submission Date:', CONTENT_X + 76, stampY + 11);
  doc.setFont('courier', 'normal');
  doc.setTextColor(...COLOR_TEXT_BODY);
  doc.text(formattedDate, CONTENT_X + 102, stampY + 11);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLOR_NAVY_DEEP);
  doc.text('Client / Org:', CONTENT_X + 3.5, stampY + 16);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLOR_TEXT_BODY);
  doc.text(
    sanitizePdfText(draft.businessName || draft.fullName || 'Recorded').slice(0, 34),
    CONTENT_X + 24,
    stampY + 16
  );

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLOR_NAVY_DEEP);
  doc.text('Proprietor:', CONTENT_X + 76, stampY + 16);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLOR_TEXT_BODY);
  doc.text(YOUBEEFORGE_EULA_HEADER.proprietor, CONTENT_X + 102, stampY + 16);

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
  drawVerificationSealVector(doc, CONTENT_X + CONTENT_W - 15.5, stampY + 15);

  drawColophon(
    doc,
    `${YOUBEEFORGE_EULA_HEADER.providerEntity.toUpperCase()} | ${YOUBEEFORGE_EULA_HEADER.proprietor} | ${YOUBEEFORGE_EULA_HEADER.jurisdiction.toUpperCase()}`,
    `REF ${requestId} | PAGE 2 OF 2`
  );

  return doc;
}

/**
 * Triggers an immediate silent automatic download of the client's 2-page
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
