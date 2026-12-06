import React from 'react';
import type {
  CustomDocumentTemplate,
  DocumentPageNumber,
  PaperSizeId,
  PrintQualityMode,
  ProjectRecord,
  StudioProfile,
} from '../types/studio';
import { buildPrintDocumentTitle } from './billing';
import {
  getPaperSizeSpec,
  getPixelRatioForQuality,
  type PaperSizeSpec,
} from './paperSizes';

export interface ExportPdfOptions {
  container: HTMLElement;
  filename: string;
  paperSize?: PaperSizeId;
  quality?: PrintQualityMode;
  onProgress?: (currentPage: number, totalPages: number) => void;
}

export interface ExportInvoicePdfOptions {
  project: ProjectRecord;
  profile: StudioProfile;
  stampMarginMm?: number;
  paperSize?: PaperSizeId;
  quality?: PrintQualityMode;
  container?: HTMLElement | null;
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
  quality?: PrintQualityMode;
}

export interface ExportFinancialStatementPdfOptions {
  element: HTMLElement;
  filename: string;
  paperSize?: PaperSizeId;
  quality?: PrintQualityMode;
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

async function captureSheetImage(
  sheet: HTMLElement,
  spec: PaperSizeSpec,
  quality: PrintQualityMode
): Promise<{ dataUrl: string; format: 'PNG' | 'JPEG' }> {
  const { toPng, toJpeg } = await import('html-to-image');
  const pixelRatio = getPixelRatioForQuality(quality, spec.id);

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

  if (quality === 'ultra') {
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
 * at Ultra 300-DPI PNG or Standard 200-DPI JPEG quality.
 */
export async function exportDocumentSheetsToPdf({
  container,
  filename,
  paperSize = 'iso',
  quality = 'ultra',
  onProgress,
}: ExportPdfOptions): Promise<number> {
  const sheets = Array.from(
    container.querySelectorAll<HTMLElement>('.doc-sheet')
  );

  if (sheets.length === 0) {
    throw new Error('No document pages are currently selected to export.');
  }

  const spec = getPaperSizeSpec(paperSize);
  await waitForFonts();
  const { jsPDF } = await import('jspdf');

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: spec.pdfFormatMm,
    compress: true,
  });

  for (let idx = 0; idx < sheets.length; idx += 1) {
    const sheet = sheets[idx];
    onProgress?.(idx + 1, sheets.length);

    const { dataUrl, format } = await captureSheetImage(sheet, spec, quality);

    if (idx > 0) {
      pdf.addPage(spec.pdfFormatMm, 'portrait');
    }
    pdf.addImage(
      dataUrl,
      format,
      0,
      0,
      spec.widthMm,
      spec.heightMm,
      undefined,
      quality === 'ultra' ? 'MEDIUM' : 'FAST'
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
 * to a single-page PDF matching the selected sheet format.
 */
export async function exportCurrentInvoiceToPdf({
  project,
  profile,
  stampMarginMm = 0,
  paperSize = 'iso',
  quality = 'ultra',
  container,
}: ExportInvoicePdfOptions): Promise<ExportInvoicePdfResult> {
  const spec = getPaperSizeSpec(paperSize);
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

    const [{ jsPDF }, captured] = await Promise.all([
      import('jspdf'),
      captureSheetImage(targetSheet, spec, quality),
    ]);

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: spec.pdfFormatMm,
      compress: true,
    });

    pdf.addImage(
      captured.dataUrl,
      captured.format,
      0,
      0,
      spec.widthMm,
      spec.heightMm,
      undefined,
      quality === 'ultra' ? 'MEDIUM' : 'FAST'
    );

    const filename = buildInvoicePdfFilename(
      project,
      profile.companyName,
      paperSize
    );
    pdf.save(filename);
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
 * directly to a clean 1-page PDF without requiring it to be active in the preview DOM.
 */
export async function exportSingleDocumentToPdf({
  pageNumber,
  docLabel,
  project,
  profile,
  customTemplates = [],
  stampMarginMm = 0,
  paperSize = 'iso',
  quality = 'ultra',
}: ExportSingleDocumentPdfOptions): Promise<ExportInvoicePdfResult> {
  const spec = getPaperSizeSpec(paperSize);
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

    const [{ jsPDF }, captured] = await Promise.all([
      import('jspdf'),
      captureSheetImage(sheet, spec, quality),
    ]);

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: spec.pdfFormatMm,
      compress: true,
    });

    pdf.addImage(
      captured.dataUrl,
      captured.format,
      0,
      0,
      spec.widthMm,
      spec.heightMm,
      undefined,
      quality === 'ultra' ? 'MEDIUM' : 'FAST'
    );

    const cleanDoc = docLabel
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 42);
    const base = buildPrintDocumentTitle(project, profile.companyName);
    const sizeSuffix = buildPaperSizeFilenameSuffix(paperSize);
    const filename = `${cleanDoc || `Instrument-${pageNumber}`}-${base}${sizeSuffix}.pdf`;
    pdf.save(filename);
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
 * and outputs a clean multi-page or fitted PDF report.
 */
export async function exportFinancialStatementToPdf({
  element,
  filename,
  paperSize = 'iso',
  quality = 'standard',
}: ExportFinancialStatementPdfOptions): Promise<string> {
  const spec = getPaperSizeSpec(paperSize);
  await waitForFonts();
  const [{ jsPDF }, { toPng }] = await Promise.all([
    import('jspdf'),
    import('html-to-image'),
  ]);

  const targetWidth = Math.max(760, element.scrollWidth || 794);
  const targetHeight = Math.max(400, element.scrollHeight || 1050);

  let dataUrl: string;
  try {
    dataUrl = await toPng(element, {
      pixelRatio: quality === 'ultra' ? 2.2 : 1.75,
      width: targetWidth,
      height: targetHeight,
      backgroundColor: '#ffffff',
      cacheBust: true,
    });
  } catch {
    dataUrl = await toPng(element, {
      pixelRatio: 1.75,
      width: targetWidth,
      height: targetHeight,
      backgroundColor: '#ffffff',
      skipFonts: true,
    });
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: spec.pdfFormatMm,
    compress: true,
  });

  const marginMm = 6;
  const usableW = spec.widthMm - marginMm * 2;
  const usableH = spec.heightMm - marginMm * 2;
  const renderedH = (targetHeight / targetWidth) * usableW;

  if (renderedH <= usableH) {
    pdf.addImage(dataUrl, 'PNG', marginMm, marginMm, usableW, renderedH);
  } else {
    // Fit cleanly or paginate vertically across sheets
    let remainingHeight = renderedH;
    let offsetY = marginMm;
    let pageIdx = 0;
    while (remainingHeight > 0.5 && pageIdx < 12) {
      if (pageIdx > 0) {
        pdf.addPage(spec.pdfFormatMm, 'portrait');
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
  return finalName;
}

