import type { PaperSizeId, PrintQualityMode } from '../types/studio';

export interface PaperSizeSpec {
  id: PaperSizeId;
  label: string;
  shortLabel: string;
  widthMm: number;
  heightMm: number;
  /** CSS @page size keyword or explicit mm dimensions */
  cssPageSize: string;
  /** Physical width in CSS px at 96 DPI (1 mm = 3.7795275591 px) */
  widthPx: number;
  /** Physical height in CSS px at 96 DPI */
  heightPx: number;
  /** Inner layout sheet dimensions in mm (A3 scales A4 cleanly by sqrt(2)) */
  layoutWidthMm: number;
  layoutHeightMm: number;
  layoutWidthPx: number;
  layoutHeightPx: number;
  /** Scale multiplier applied to the inner layout sheet inside the physical paper frame */
  innerScale: number;
  /** Formatted physical dimensions for display */
  dimensionsLabel: string;
  /** Inches label for North American / press clarity */
  inchesLabel: string;
  /** jsPDF format tuple [widthMm, heightMm] */
  pdfFormatMm: [number, number];
  /** Compact vertical padding adjustment for shorter sheets like Letter */
  compactVertical: boolean;
}

export const PAPER_SIZES: ReadonlyArray<PaperSizeSpec> = [
  {
    id: 'a4',
    label: 'A4 Standard',
    shortLabel: 'A4',
    widthMm: 210,
    heightMm: 297,
    cssPageSize: 'A4 portrait',
    widthPx: 794,
    heightPx: 1123,
    layoutWidthMm: 210,
    layoutHeightMm: 297,
    layoutWidthPx: 794,
    layoutHeightPx: 1123,
    innerScale: 1,
    dimensionsLabel: '210 × 297 mm',
    inchesLabel: '8.27 × 11.69 in',
    pdfFormatMm: [210, 297],
    compactVertical: false,
  },
  {
    id: 'a3',
    label: 'A3 Large Format',
    shortLabel: 'A3',
    widthMm: 297,
    heightMm: 420,
    cssPageSize: 'A3 portrait',
    widthPx: 1123,
    heightPx: 1587,
    layoutWidthMm: 210,
    layoutHeightMm: 297,
    layoutWidthPx: 794,
    layoutHeightPx: 1123,
    innerScale: 1.4142,
    dimensionsLabel: '297 × 420 mm',
    inchesLabel: '11.69 × 16.54 in',
    pdfFormatMm: [297, 420],
    compactVertical: false,
  },
  {
    id: 'legal',
    label: 'Legal (Stamp / Contract)',
    shortLabel: 'Legal',
    widthMm: 215.9,
    heightMm: 355.6,
    cssPageSize: 'legal portrait',
    widthPx: 816,
    heightPx: 1344,
    layoutWidthMm: 215.9,
    layoutHeightMm: 355.6,
    layoutWidthPx: 816,
    layoutHeightPx: 1344,
    innerScale: 1,
    dimensionsLabel: '216 × 356 mm',
    inchesLabel: '8.5 × 14 in',
    pdfFormatMm: [215.9, 355.6],
    compactVertical: false,
  },
  {
    id: 'letter',
    label: 'US Letter',
    shortLabel: 'Letter',
    widthMm: 215.9,
    heightMm: 279.4,
    cssPageSize: 'letter portrait',
    widthPx: 816,
    heightPx: 1056,
    layoutWidthMm: 215.9,
    layoutHeightMm: 279.4,
    layoutWidthPx: 816,
    layoutHeightPx: 1056,
    innerScale: 1,
    dimensionsLabel: '216 × 279 mm',
    inchesLabel: '8.5 × 11 in',
    pdfFormatMm: [215.9, 279.4],
    compactVertical: true,
  },
];

export const PAPER_SIZE_MAP: Record<PaperSizeId, PaperSizeSpec> = PAPER_SIZES.reduce(
  (acc, spec) => {
    acc[spec.id] = spec;
    return acc;
  },
  {} as Record<PaperSizeId, PaperSizeSpec>
);

export function isPaperSizeId(value: unknown): value is PaperSizeId {
  return value === 'a4' || value === 'a3' || value === 'legal' || value === 'letter';
}

export function getPaperSizeSpec(id: PaperSizeId): PaperSizeSpec {
  return PAPER_SIZE_MAP[id] || PAPER_SIZE_MAP.a4;
}

export function getPixelRatioForQuality(
  quality: PrintQualityMode,
  paperSize: PaperSizeId
): number {
  if (quality === 'standard') {
    return paperSize === 'a3' ? 2.5 : 2;
  }
  // Ultra Print (300 DPI equivalent — A3 scales 210mm->297mm so capture at 3.5x for laser clarity)
  return paperSize === 'a3' ? 3.5 : 3;
}

const DYNAMIC_PAGE_STYLE_ID = 'ybf-dynamic-page-size-style';

/**
 * Injects an exact @page CSS rule matching the active paper size (A4, A3, Legal, Letter)
 * so browser print preview and physical printers default to the chosen sheet dimensions.
 */
export function syncDocumentPageSizeRule(paperSize: PaperSizeId): void {
  if (typeof document === 'undefined') return;
  const spec = getPaperSizeSpec(paperSize);

  document.documentElement.setAttribute('data-paper-size', spec.id);
  document.documentElement.style.setProperty('--paper-width-mm', `${spec.widthMm}mm`);
  document.documentElement.style.setProperty('--paper-height-mm', `${spec.heightMm}mm`);
  document.documentElement.style.setProperty('--sheet-width-mm', `${spec.layoutWidthMm}mm`);
  document.documentElement.style.setProperty('--sheet-height-mm', `${spec.layoutHeightMm}mm`);
  document.documentElement.style.setProperty('--sheet-inner-scale', String(spec.innerScale));

  let styleEl = document.getElementById(DYNAMIC_PAGE_STYLE_ID) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = DYNAMIC_PAGE_STYLE_ID;
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = `@page { size: ${spec.cssPageSize}; margin: 0; }`;
}
