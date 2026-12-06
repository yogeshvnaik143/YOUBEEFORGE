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
  /** Inner layout sheet dimensions in mm */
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
    id: 'iso',
    label: 'A4',
    shortLabel: 'A4',
    widthMm: 210,
    heightMm: 297,
    cssPageSize: 'A4',
    widthPx: 794,
    heightPx: 1123,
    layoutWidthMm: 210,
    layoutHeightMm: 297,
    layoutWidthPx: 794,
    layoutHeightPx: 1123,
    innerScale: 1,
    dimensionsLabel: '210mm × 297mm',
    inchesLabel: '8.27 × 11.69 in',
    pdfFormatMm: [210, 297],
    compactVertical: false,
  },
  {
    id: 'large',
    label: 'A3',
    shortLabel: 'A3',
    widthMm: 297,
    heightMm: 420,
    cssPageSize: 'A3',
    widthPx: 1123,
    heightPx: 1587,
    layoutWidthMm: 210,
    layoutHeightMm: 297,
    layoutWidthPx: 794,
    layoutHeightPx: 1123,
    innerScale: 1.4142,
    dimensionsLabel: '297mm × 420mm',
    inchesLabel: '11.69 × 16.54 in',
    pdfFormatMm: [297, 420],
    compactVertical: false,
  },
  {
    id: 'legal',
    label: 'Legal',
    shortLabel: 'Legal',
    widthMm: 215.9,
    heightMm: 355.6,
    cssPageSize: 'legal',
    widthPx: 816,
    heightPx: 1344,
    layoutWidthMm: 215.9,
    layoutHeightMm: 355.6,
    layoutWidthPx: 816,
    layoutHeightPx: 1344,
    innerScale: 1,
    dimensionsLabel: '8.5in × 14in',
    inchesLabel: '8.5 × 14 in',
    pdfFormatMm: [215.9, 355.6],
    compactVertical: false,
  },
  {
    id: 'letter',
    label: 'Letter',
    shortLabel: 'Letter',
    widthMm: 215.9,
    heightMm: 279.4,
    cssPageSize: 'letter',
    widthPx: 816,
    heightPx: 1056,
    layoutWidthMm: 215.9,
    layoutHeightMm: 279.4,
    layoutWidthPx: 816,
    layoutHeightPx: 1056,
    innerScale: 1,
    dimensionsLabel: '8.5in × 11in',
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
  return value === 'iso' || value === 'large' || value === 'legal' || value === 'letter';
}

export function getPaperSizeSpec(id: PaperSizeId): PaperSizeSpec {
  return PAPER_SIZE_MAP[id] || PAPER_SIZE_MAP.iso;
}

export function getPixelRatioForQuality(
  quality: PrintQualityMode,
  paperSize: PaperSizeId
): number {
  if (quality === 'standard') {
    return paperSize === 'large' ? 2.5 : 2;
  }
  return paperSize === 'large' ? 3.5 : 3;
}

export type PrintOrientation = 'portrait' | 'landscape';
export type DocumentVisualStyle = 'executive' | 'minimal' | 'compact';

const DYNAMIC_PAGE_STYLE_ID = 'ybf-dynamic-page-size-style';

/**
 * Injects an exact @page CSS rule matching the active print sheet format & orientation
 * so browser print preview and physical printers default to the chosen sheet dimensions.
 */
export function syncDocumentPageSizeRule(
  paperSize: PaperSizeId,
  orientation: PrintOrientation = 'portrait',
  options?: {
    docStyle?: DocumentVisualStyle;
    hideSeal?: boolean;
    marginMm?: number;
  }
): void {
  if (typeof document === 'undefined') return;
  const spec = getPaperSizeSpec(paperSize);
  const wMm = orientation === 'landscape' ? spec.heightMm : spec.widthMm;
  const hMm = orientation === 'landscape' ? spec.widthMm : spec.heightMm;
  const layoutWMm = orientation === 'landscape' ? spec.layoutHeightMm : spec.layoutWidthMm;
  const layoutHMm = orientation === 'landscape' ? spec.layoutWidthMm : spec.layoutHeightMm;

  document.documentElement.setAttribute('data-paper-size', spec.id);
  document.documentElement.setAttribute('data-paper-orientation', orientation);
  if (options?.docStyle) {
    document.documentElement.setAttribute('data-doc-style', options.docStyle);
  }
  if (typeof options?.hideSeal === 'boolean') {
    document.documentElement.setAttribute(
      'data-print-hide-seal',
      options.hideSeal ? 'true' : 'false'
    );
  }

  document.documentElement.style.setProperty('--paper-width-mm', `${wMm}mm`);
  document.documentElement.style.setProperty('--paper-height-mm', `${hMm}mm`);
  document.documentElement.style.setProperty('--sheet-width-mm', `${layoutWMm}mm`);
  document.documentElement.style.setProperty('--sheet-height-mm', `${layoutHMm}mm`);
  document.documentElement.style.setProperty('--sheet-inner-scale', String(spec.innerScale));

  let styleEl = document.getElementById(DYNAMIC_PAGE_STYLE_ID) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = DYNAMIC_PAGE_STYLE_ID;
    document.head.appendChild(styleEl);
  }
  const marginValue =
    typeof options?.marginMm === 'number' && options.marginMm >= 0
      ? `${options.marginMm}mm`
      : '0';
  styleEl.textContent = `@page { size: ${spec.cssPageSize} ${orientation}; margin: ${marginValue}; }`;
}
