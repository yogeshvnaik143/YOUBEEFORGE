import React from 'react';
import type {
  CustomDocumentTemplate,
  DocumentPageNumber,
  PaperSizeId,
  PrintDpiSetting,
  PrintQualityMode,
  ProjectRecord,
  StudioProfile,
} from '../types/studio';
import { buildPrintDocumentTitle } from './billing';
import {
  computeSafeCanvasPixelRatio,
  getPaperSizeSpec,
  getPixelRatioForQuality,
  syncDocumentPageSizeRule,
  type DocumentVisualStyle,
  type PaperSizeSpec,
  type PrintOrientation,
} from './paperSizes';

export interface VectorPrintToPdfOptions {
  documentTitle: string;
  paperSize?: PaperSizeId;
  orientation?: PrintOrientation;
  docStyle?: DocumentVisualStyle;
  hideSeal?: boolean;
  marginMm?: number;
  dpi?: PrintDpiSetting;
  onBeforePrint?: () => void;
  onAfterPrint?: () => void;
}

export interface ExportPdfOptions {
  container: HTMLElement;
  filename: string;
  paperSize?: PaperSizeId;
  orientation?: PrintOrientation;
  quality?: PrintQualityMode;
  dpi?: PrintDpiSetting;
  onProgress?: (currentPage: number, totalPages: number) => void;
}

export interface ExportInvoicePdfOptions {
  project: ProjectRecord;
  profile: StudioProfile;
  stampMarginMm?: number;
  paperSize?: PaperSizeId;
  orientation?: PrintOrientation;
  quality?: PrintQualityMode;
  dpi?: PrintDpiSetting;
  container?: HTMLElement | null;
  onProgress?: (percent: number, stage: string) => void;
}

export interface ExportInvoicePdfResult {
  filename: string;
  pageCount: 1;
  paperSize: PaperSizeId;
}

export interface ExportSingleDocumentPdfOptions {
  pageNumber: DocumentPageNumber;
  docLabel: string;
  project: ProjectRecord;
  profile: StudioProfile;
  customTemplates?: CustomDocumentTemplate[];
  stampMarginMm?: number;
  paperSize?: PaperSizeId;
  orientation?: PrintOrientation;
  quality?: PrintQualityMode;
  dpi?: PrintDpiSetting;
  onProgress?: (percent: number, stage: string) => void;
}

export interface ExportFinancialStatementPdfOptions {
  element: HTMLElement;
  filename: string;
  paperSize?: PaperSizeId;
  orientation?: PrintOrientation;
  quality?: PrintQualityMode;
  dpi?: PrintDpiSetting;
  onProgress?: (percent: number, stage: string) => void;
}

const INVOICE_PAGE_SELECTOR = '.doc-sheet[data-page-number="2"]';

function buildPaperSizeFilenameSuffix(paperSize?: PaperSizeId): string {
  if (!paperSize || paperSize === 'iso') return '';
  if (paperSize === 'large') return '-Large';
  if (paperSize === 'legal') return '-Legal';
  return '-Letter';
}

async function waitForFonts(): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness cannot be queried
    }
  }
}

function waitForPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

/**
 * True Vector-First 1200 DPI Print-to-PDF Engine.
 * Locks physical @page mm geometry, waits for crisp font metrics and layout paint,
 * sets the exact target document title for native Save-as-PDF naming, and invokes
 * native browser vector printing (selectable text, pure SVG graphics, zero pixelation).
 */
export async function triggerVectorPrintToPdf({
  documentTitle,
  paperSize = 'iso',
  orientation = 'portrait',
  docStyle = 'executive',
  hideSeal = false,
  marginMm = 0,
  dpi = 1200,
  onBeforePrint,
  onAfterPrint,
}: VectorPrintToPdfOptions): Promise<void> {
  syncDocumentPageSizeRule(paperSize, orientation, {
    docStyle,
    hideSeal,
    marginMm,
    dpi,
  });

  onBeforePrint?.();
  await waitForFonts();
  await waitForPaint();

  const prevTitle = document.title;
  const cleanTitle = documentTitle.replace(/\.pdf$/i, '').trim();
  if (cleanTitle) {
    document.title = cleanTitle;
  }

  let restored = false;
  const restore = () => {
    if (restored) return;
    restored = true;
    document.title = prevTitle;
    onAfterPrint?.();
    window.removeEventListener('afterprint', restore);
  };

  window.addEventListener('afterprint', restore, { once: true });

  await new Promise<void>((resolve) => {
    window.setTimeout(() => {
      try {
        window.print();
      } finally {
        window.setTimeout(() => {
          restore();
          resolve();
        }, 500);
      }
    }, 90);
  });
}

function resolveSafeCaptureRatio(
  spec: PaperSizeSpec,
  quality: PrintQualityMode,
  dpi?: PrintDpiSetting
): number {
  if (dpi) {
    return computeSafeCanvasPixelRatio(dpi, spec.layoutWidthPx, spec.layoutHeightPx);
  }
  const legacyRatio = getPixelRatioForQuality(quality, spec.id);
  const safeCeiling = computeSafeCanvasPixelRatio(
    quality === 'ultra' ? 600 : 300,
    spec.layoutWidthPx,
    spec.layoutHeightPx
  );
  return Math.min(legacyRatio, safeCeiling);
}

async function captureSheetImage(
  sheet: HTMLElement,
  spec: PaperSizeSpec,
  quality: PrintQualityMode,
  dpi?: PrintDpiSetting
): Promise<{ dataUrl: string; format: 'PNG' | 'JPEG' }> {
  const { toPng, toJpeg } = await import('html-to-image');
  const pixelRatio = resolveSafeCaptureRatio(spec, quality, dpi);
  const preferLossless = dpi ? dpi >= 600 : quality === 'ultra';

  const captureOptions = {
    quality: 0.96,
    pixelRatio,
    width: spec.layoutWidthPx,
    height: spec.layoutHeightPx,
    backgroundColor: '#ffffff',
    cacheBust: true,
    style: {
      margin: '0',
      border: 'none',
      boxShadow: 'none',
      transform: 'none',
      width: `${spec.layoutWidthPx}px`,
      height: `${spec.layoutHeightPx}px`,
    },
  };

  if (preferLossless) {
    try {
      const dataUrl = await toPng(sheet, captureOptions);
      return { dataUrl, format: 'PNG' };
    } catch {
      const dataUrl = await toPng(sheet, { ...captureOptions, skipFonts: true });
      return { dataUrl, format: 'PNG' };
    }
  }

  try {
    const dataUrl = await toJpeg(sheet, captureOptions);
    return { dataUrl, format: 'JPEG' };
  } catch {
    const dataUrl = await toJpeg(sheet, { ...captureOptions, skipFonts: true });
    return { dataUrl, format: 'JPEG' };
  }
}

export function buildInvoicePdfFilename(
  project: ProjectRecord,
  companyName: string,
  paperSize?: PaperSizeId
): string {
  const base = buildPrintDocumentTitle(project, companyName);
  const sizeSuffix = buildPaperSizeFilenameSuffix(paperSize);
  const docPrefix = (project.documentType || 'Invoice')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${docPrefix || 'Invoice'}-${base}${sizeSuffix}.pdf`;
}

/**
 * Renders every document sheet inside the provided preview container
 * into an exact physical multi-page PDF matching the selected sheet format
 * with dynamic GPU-clamped DPI scaling and live page progress updates.
 */
export async function exportDocumentSheetsToPdf({
  container,
  filename,
  paperSize = 'iso',
  orientation = 'portrait',
  quality = 'ultra',
  dpi,
  onProgress,
}: ExportPdfOptions): Promise<number> {
  const sheets = Array.from(
    container.querySelectorAll<HTMLElement>('.doc-sheet')
  );

  if (sheets.length === 0) {
    throw new Error('No document pages are currently selected to export.');
  }

  const spec = getPaperSizeSpec(paperSize);
  const pageW = orientation === 'landscape' ? spec.heightMm : spec.widthMm;
  const pageH = orientation === 'landscape' ? spec.widthMm : spec.heightMm;

  await waitForFonts();
  const { jsPDF } = await import('jspdf');

  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: [pageW, pageH],
    compress: true,
  });

  for (let idx = 0; idx < sheets.length; idx += 1) {
    const sheet = sheets[idx];
    onProgress?.(idx + 1, sheets.length);

    const { dataUrl, format } = await captureSheetImage(sheet, spec, quality, dpi);

    if (idx > 0) {
      pdf.addPage([pageW, pageH], orientation);
    }
    pdf.addImage(
      dataUrl,
      format,
      0,
      0,
      pageW,
      pageH,
      undefined,
      format === 'PNG' ? 'MEDIUM' : 'FAST'
    );
  }

  const sizeSuffix = buildPaperSizeFilenameSuffix(paperSize);
  const baseName = filename.toLowerCase().endsWith('.pdf')
    ? filename.slice(0, -4)
    : filename;
  pdf.save(`${baseName}${sizeSuffix}.pdf`);
  return sheets.length;
}

/**
 * Exports ONLY the current commercial billing document (Page 2)
 * to a single-page PDF matching the selected sheet format & safe DPI scale.
 */
export async function exportCurrentInvoiceToPdf({
  project,
  profile,
  stampMarginMm = 0,
  paperSize = 'iso',
  orientation = 'portrait',
  quality = 'ultra',
  dpi,
  container,
  onProgress,
}: ExportInvoicePdfOptions): Promise<ExportInvoicePdfResult> {
  const spec = getPaperSizeSpec(paperSize);
  const pageW = orientation === 'landscape' ? spec.heightMm : spec.widthMm;
  const pageH = orientation === 'landscape' ? spec.widthMm : spec.heightMm;

  onProgress?.(15, 'Preparing typography & vector layout…');
  await waitForFonts();

  let targetSheet =
    container?.querySelector<HTMLElement>(INVOICE_PAGE_SELECTOR) ?? null;
  let tempHost: HTMLDivElement | null = null;
  let unmountTemp: (() => void) | null = null;

  try {
    if (!targetSheet) {
      const [{ createRoot }, { Page2Invoice }] = await Promise.all([
        import('react-dom/client'),
        import('../components/A4DocumentsPages1To10'),
      ]);

      tempHost = document.createElement('div');
      tempHost.setAttribute('aria-hidden', 'true');
      tempHost.style.position = 'fixed';
      tempHost.style.left = '-10000px';
      tempHost.style.top = '0';
      tempHost.style.width = `${spec.layoutWidthPx}px`;
      tempHost.style.height = `${spec.layoutHeightPx}px`;
      tempHost.style.pointerEvents = 'none';
      tempHost.style.opacity = '0';
      document.body.appendChild(tempHost);

      const root = createRoot(tempHost);
      root.render(
        React.createElement(Page2Invoice, {
          profile,
          project,
          stampMarginMm,
          binderPageIndex: 1,
          binderTotalPages: 1,
        })
      );
      unmountTemp = () => root.unmount();

      await waitForPaint();
      targetSheet = tempHost.querySelector<HTMLElement>(INVOICE_PAGE_SELECTOR);
    }

    if (!targetSheet) {
      throw new Error('Could not locate the commercial invoice sheet to export.');
    }

    onProgress?.(55, `Rendering ${dpi ?? 600} DPI press sheet…`);
    const [{ jsPDF }, captured] = await Promise.all([
      import('jspdf'),
      captureSheetImage(targetSheet, spec, quality, dpi),
    ]);

    onProgress?.(88, 'Compiling PDF container…');
    const pdf = new jsPDF({
      orientation,
      unit: 'mm',
      format: [pageW, pageH],
      compress: true,
    });

    pdf.addImage(
      captured.dataUrl,
      captured.format,
      0,
      0,
      pageW,
      pageH,
      undefined,
      captured.format === 'PNG' ? 'MEDIUM' : 'FAST'
    );

    const filename = buildInvoicePdfFilename(
      project,
      profile.companyName,
      paperSize
    );
    pdf.save(filename);
    onProgress?.(100, 'Complete');
    return { filename, pageCount: 1, paperSize };
  } finally {
    if (unmountTemp) {
      unmountTemp();
    }
    if (tempHost && tempHost.parentNode) {
      tempHost.parentNode.removeChild(tempHost);
    }
  }
}

/**
 * Exports any single enterprise instrument (built-in 1-25 or custom 26-100)
 * directly to a clean 1-page PDF with GPU-safe high-DPI scaling.
 */
export async function exportSingleDocumentToPdf({
  pageNumber,
  docLabel,
  project,
  profile,
  customTemplates = [],
  stampMarginMm = 0,
  paperSize = 'iso',
  orientation = 'portrait',
  quality = 'ultra',
  dpi,
  onProgress,
}: ExportSingleDocumentPdfOptions): Promise<ExportInvoicePdfResult> {
  const spec = getPaperSizeSpec(paperSize);
  const pageW = orientation === 'landscape' ? spec.heightMm : spec.widthMm;
  const pageH = orientation === 'landscape' ? spec.widthMm : spec.heightMm;

  onProgress?.(15, 'Preparing document sheet…');
  await waitForFonts();

  let tempHost: HTMLDivElement | null = null;
  let unmountTemp: (() => void) | null = null;

  try {
    const [{ createRoot }, { A4DocumentRenderer }] = await Promise.all([
      import('react-dom/client'),
      import('../components/A4Documents'),
    ]);

    tempHost = document.createElement('div');
    tempHost.setAttribute('aria-hidden', 'true');
    tempHost.style.position = 'fixed';
    tempHost.style.left = '-10000px';
    tempHost.style.top = '0';
    tempHost.style.width = `${spec.layoutWidthPx}px`;
    tempHost.style.height = `${spec.layoutHeightPx}px`;
    tempHost.style.pointerEvents = 'none';
    tempHost.style.opacity = '0';
    document.body.appendChild(tempHost);

    const root = createRoot(tempHost);
    root.render(
      React.createElement(A4DocumentRenderer, {
        selectedPages: [pageNumber],
        profile,
        project,
        stampMarginMm,
        paperSize,
        customTemplates,
      })
    );
    unmountTemp = () => root.unmount();

    await waitForPaint();
    const sheet = tempHost.querySelector<HTMLElement>('.doc-sheet');
    if (!sheet) {
      throw new Error('Could not render document sheet for PDF export.');
    }

    onProgress?.(55, `Rendering ${dpi ?? 600} DPI master…`);
    const [{ jsPDF }, captured] = await Promise.all([
      import('jspdf'),
      captureSheetImage(sheet, spec, quality, dpi),
    ]);

    onProgress?.(88, 'Compiling PDF container…');
    const pdf = new jsPDF({
      orientation,
      unit: 'mm',
      format: [pageW, pageH],
      compress: true,
    });

    pdf.addImage(
      captured.dataUrl,
      captured.format,
      0,
      0,
      pageW,
      pageH,
      undefined,
      captured.format === 'PNG' ? 'MEDIUM' : 'FAST'
    );

    const cleanDoc = docLabel
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 42);
    const base = buildPrintDocumentTitle(project, profile.companyName);
    const sizeSuffix = buildPaperSizeFilenameSuffix(paperSize);
    const filename = `${cleanDoc || `Instrument-${pageNumber}`}-${base}${sizeSuffix}.pdf`;
    pdf.save(filename);
    onProgress?.(100, 'Complete');
    return { filename, pageCount: 1, paperSize };
  } finally {
    if (unmountTemp) {
      unmountTemp();
    }
    if (tempHost && tempHost.parentNode) {
      tempHost.parentNode.removeChild(tempHost);
    }
  }
}

/**
 * Captures the crisp white Executive Revenue & Receivables Report element
 * and outputs a clean multi-page or fitted PDF report with GPU-clamped DPI scaling.
 */
export async function exportFinancialStatementToPdf({
  element,
  filename,
  paperSize = 'iso',
  orientation = 'portrait',
  quality = 'standard',
  dpi,
  onProgress,
}: ExportFinancialStatementPdfOptions): Promise<string> {
  const spec = getPaperSizeSpec(paperSize);
  const pageW = orientation === 'landscape' ? spec.heightMm : spec.widthMm;
  const pageH = orientation === 'landscape' ? spec.widthMm : spec.heightMm;

  onProgress?.(15, 'Preparing financial statement…');
  await waitForFonts();
  const [{ jsPDF }, { toPng }] = await Promise.all([
    import('jspdf'),
    import('html-to-image'),
  ]);

  const targetWidth = Math.max(760, element.scrollWidth || 794);
  const targetHeight = Math.max(400, element.scrollHeight || 1050);
  const effectiveDpi: PrintDpiSetting = dpi ?? (quality === 'ultra' ? 600 : 300);
  const safePixelRatio = computeSafeCanvasPixelRatio(
    effectiveDpi,
    targetWidth,
    targetHeight
  );

  onProgress?.(50, `Rendering ${effectiveDpi} DPI statement…`);
  let dataUrl: string;
  try {
    dataUrl = await toPng(element, {
      pixelRatio: safePixelRatio,
      width: targetWidth,
      height: targetHeight,
      backgroundColor: '#ffffff',
      cacheBust: true,
    });
  } catch {
    dataUrl = await toPng(element, {
      pixelRatio: Math.min(safePixelRatio, 1.75),
      width: targetWidth,
      height: targetHeight,
      backgroundColor: '#ffffff',
      skipFonts: true,
    });
  }

  onProgress?.(85, 'Paginating PDF…');
  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: [pageW, pageH],
    compress: true,
  });

  const marginMm = 6;
  const usableW = pageW - marginMm * 2;
  const usableH = pageH - marginMm * 2;
  const renderedH = (targetHeight / targetWidth) * usableW;

  if (renderedH <= usableH) {
    pdf.addImage(dataUrl, 'PNG', marginMm, marginMm, usableW, renderedH);
  } else {
    let remainingHeight = renderedH;
    let offsetY = marginMm;
    let pageIdx = 0;
    while (remainingHeight > 0.5 && pageIdx < 12) {
      if (pageIdx > 0) {
        pdf.addPage([pageW, pageH], orientation);
      }
      pdf.addImage(dataUrl, 'PNG', marginMm, offsetY, usableW, renderedH);
      remainingHeight -= usableH;
      offsetY -= usableH;
      pageIdx += 1;
    }
  }

  const finalName = filename.toLowerCase().endsWith('.pdf')
    ? filename
    : `${filename}.pdf`;
  pdf.save(finalName);
  onProgress?.(100, 'Complete');
  return finalName;
}
