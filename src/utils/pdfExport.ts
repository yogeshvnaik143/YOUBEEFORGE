import React from 'react';
import type {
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

const INVOICE_PAGE_SELECTOR = '.a4-sheet[data-page-number="2"]';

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
  const sizeSuffix = paperSize && paperSize !== 'a4' ? `-${paperSize.toUpperCase()}` : '';
  return `Invoice-${base}${sizeSuffix}.pdf`;
}

/**
 * Renders every `.a4-sheet` element inside the provided preview container
 * into an exact physical multi-page PDF matching the chosen paper size
 * (A4, A3, Legal, or Letter) at Ultra 300-DPI PNG or Standard 200-DPI JPEG quality.
 */
export async function exportA4SheetsToPdf({
  container,
  filename,
  paperSize = 'a4',
  quality = 'ultra',
  onProgress,
}: ExportPdfOptions): Promise<number> {
  const sheets = Array.from(
    container.querySelectorAll<HTMLElement>('.a4-sheet')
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

  const sizeSuffix = paperSize !== 'a4' ? `-${paperSize.toUpperCase()}` : '';
  const baseName = filename.toLowerCase().endsWith('.pdf')
    ? filename.slice(0, -4)
    : filename;
  pdf.save(`${baseName}${sizeSuffix}.pdf`);
  return sheets.length;
}

/**
 * Exports ONLY the current line-item invoice view (Page 2: Tax / Commercial Invoice)
 * to a single-page PDF matching the selected paper size (A4, A3, Legal, Letter).
 */
export async function exportCurrentInvoiceToPdf({
  project,
  profile,
  stampMarginMm = 0,
  paperSize = 'a4',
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
        })
      );
      unmountTemp = () => root.unmount();

      await waitForPaint();
      targetSheet = tempHost.querySelector<HTMLElement>(INVOICE_PAGE_SELECTOR);
    }

    if (!targetSheet) {
      throw new Error('Could not locate the line-item invoice sheet to export.');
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
