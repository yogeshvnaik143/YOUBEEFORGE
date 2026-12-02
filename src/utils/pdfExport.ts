import React from 'react';
import type { ProjectRecord, StudioProfile } from '../types/studio';
import { buildPrintDocumentTitle } from './billing';

export interface ExportPdfOptions {
  container: HTMLElement;
  filename: string;
  onProgress?: (currentPage: number, totalPages: number) => void;
}

export interface ExportInvoicePdfOptions {
  project: ProjectRecord;
  profile: StudioProfile;
  stampMarginMm?: number;
  container?: HTMLElement | null;
}

export interface ExportInvoicePdfResult {
  filename: string;
  pageCount: 1;
}

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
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

async function captureSheetToJpeg(sheet: HTMLElement): Promise<string> {
  const { toJpeg } = await import('html-to-image');
  const captureOptions = {
    quality: 0.94,
    pixelRatio: 2,
    width: A4_WIDTH_PX,
    height: A4_HEIGHT_PX,
    backgroundColor: '#ffffff',
    cacheBust: true,
    style: {
      margin: '0',
      border: 'none',
      boxShadow: 'none',
      transform: 'none',
      width: `${A4_WIDTH_PX}px`,
      height: `${A4_HEIGHT_PX}px`,
    },
  };

  try {
    return await toJpeg(sheet, captureOptions);
  } catch {
    // Fallback if cross-origin stylesheet font rules cannot be serialized
    return await toJpeg(sheet, {
      ...captureOptions,
      skipFonts: true,
    });
  }
}

export function buildInvoicePdfFilename(
  project: ProjectRecord,
  companyName: string
): string {
  const base = buildPrintDocumentTitle(project, companyName);
  return `Invoice-${base}.pdf`;
}

/**
 * Renders every `.a4-sheet` element inside the provided preview container
 * into an exact 210mm x 297mm multi-page A4 PDF using jsPDF + html-to-image
 * (compatible with Tailwind CSS v4 oklch colors).
 */
export async function exportA4SheetsToPdf({
  container,
  filename,
  onProgress,
}: ExportPdfOptions): Promise<number> {
  const sheets = Array.from(
    container.querySelectorAll<HTMLElement>('.a4-sheet')
  );

  if (sheets.length === 0) {
    throw new Error('No A4 document pages are currently selected to export.');
  }

  await waitForFonts();
  const { jsPDF } = await import('jspdf');

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  for (let idx = 0; idx < sheets.length; idx += 1) {
    const sheet = sheets[idx];
    onProgress?.(idx + 1, sheets.length);

    const dataUrl = await captureSheetToJpeg(sheet);

    if (idx > 0) {
      pdf.addPage('a4', 'portrait');
    }
    pdf.addImage(
      dataUrl,
      'JPEG',
      0,
      0,
      A4_WIDTH_MM,
      A4_HEIGHT_MM,
      undefined,
      'FAST'
    );
  }

  const safeName = filename.toLowerCase().endsWith('.pdf')
    ? filename
    : `${filename}.pdf`;
  pdf.save(safeName);
  return sheets.length;
}

/**
 * Exports ONLY the current line-item invoice view (Page 2: Tax / Commercial Invoice)
 * to a single-page A4 PDF using jsPDF.
 *
 * If Page 2 is already mounted in `container`, it captures that exact DOM sheet.
 * Otherwise, it renders `Page2Invoice` into a temporary off-screen host, exports it,
 * and cleans up cleanly so users can export the invoice even when Page 2 is unchecked.
 */
export async function exportCurrentInvoiceToPdf({
  project,
  profile,
  stampMarginMm = 0,
  container,
}: ExportInvoicePdfOptions): Promise<ExportInvoicePdfResult> {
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
      tempHost.style.width = `${A4_WIDTH_PX}px`;
      tempHost.style.height = `${A4_HEIGHT_PX}px`;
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

    const [{ jsPDF }, dataUrl] = await Promise.all([
      import('jspdf'),
      captureSheetToJpeg(targetSheet),
    ]);

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    pdf.addImage(
      dataUrl,
      'JPEG',
      0,
      0,
      A4_WIDTH_MM,
      A4_HEIGHT_MM,
      undefined,
      'FAST'
    );

    const filename = buildInvoicePdfFilename(project, profile.companyName);
    pdf.save(filename);
    return { filename, pageCount: 1 };
  } finally {
    if (unmountTemp) {
      unmountTemp();
    }
    if (tempHost && tempHost.parentNode) {
      tempHost.parentNode.removeChild(tempHost);
    }
  }
}
