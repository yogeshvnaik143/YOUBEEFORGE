import type { PaperSizeId } from '../types/studio';
import {
  getPaperSizeSpec,
  type DocumentVisualStyle,
  type PrintOrientation,
} from './paperSizes';

export function escapeHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Neutralize Excel/Sheets formula injection characters (=, +, -, @, tab, CR)
 */
export function sanitizeSpreadsheetCell(raw: unknown): string {
  const text = String(raw ?? '').replace(/\r?\n/g, ' ').trim();
  if (/^[=+\-@\t\r]/.test(text)) {
    return `'${text}`;
  }
  return text;
}

export interface WordSectionBlock {
  heading: string;
  rows?: Array<[string, string]>;
  paragraphs?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface WordExportOptions {
  title: string;
  subtitle?: string;
  filename: string;
  paperSize: PaperSizeId;
  orientation: PrintOrientation;
  docStyle: DocumentVisualStyle;
  sections: WordSectionBlock[];
  footerNote?: string;
}

export function buildWordDocumentHtml(options: WordExportOptions): string {
  const spec = getPaperSizeSpec(options.paperSize);
  const pageWidth =
    options.orientation === 'landscape' ? spec.heightMm : spec.widthMm;
  const pageHeight =
    options.orientation === 'landscape' ? spec.widthMm : spec.heightMm;

  const accentColor =
    options.docStyle === 'minimal'
      ? '#0f172a'
      : options.docStyle === 'compact'
      ? '#334155'
      : '#b45309';
  const baseFontSize = options.docStyle === 'compact' ? '9.5pt' : '10.5pt';
  const headerBorder =
    options.docStyle === 'minimal' ? '1px solid #cbd5e1' : `2px solid ${accentColor}`;

  const renderedSections = options.sections
    .map((sec) => {
      const parts: string[] = [
        `<h2 style="font-size:12pt;color:${accentColor};border-bottom:1px solid #e2e8f0;padding-bottom:4px;margin:16px 0 8px 0;">${escapeHtml(
          sec.heading
        )}</h2>`,
      ];

      if (sec.paragraphs && sec.paragraphs.length > 0) {
        for (const p of sec.paragraphs) {
          parts.push(
            `<p style="margin:0 0 6px 0;line-height:1.5;color:#1e293b;">${escapeHtml(p)}</p>`
          );
        }
      }

      if (sec.rows && sec.rows.length > 0) {
        const kvRows = sec.rows
          .map(
            ([k, v]) =>
              `<tr><td style="width:34%;padding:5px 8px;border:1px solid #e2e8f0;background:#f8fafc;font-weight:bold;color:#334155;">${escapeHtml(
                k
              )}</td><td style="padding:5px 8px;border:1px solid #e2e8f0;color:#0f172a;">${escapeHtml(
                v || '—'
              )}</td></tr>`
          )
          .join('');
        parts.push(
          `<table style="width:100%;border-collapse:collapse;margin:6px 0 10px 0;font-size:${baseFontSize};">${kvRows}</table>`
        );
      }

      if (sec.table && sec.table.headers.length > 0) {
        const ths = sec.table.headers
          .map(
            (h) =>
              `<th style="padding:6px 8px;border:1px solid #cbd5e1;background:#0f172a;color:#ffffff;text-align:left;font-size:9pt;">${escapeHtml(
                h
              )}</th>`
          )
          .join('');
        const trs = sec.table.rows
          .map(
            (r, idx) =>
              `<tr style="background:${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">${r
                .map(
                  (cell) =>
                    `<td style="padding:5px 8px;border:1px solid #e2e8f0;color:#0f172a;">${escapeHtml(
                      cell
                    )}</td>`
                )
                .join('')}</tr>`
          )
          .join('');
        parts.push(
          `<table style="width:100%;border-collapse:collapse;margin:6px 0 12px 0;font-size:9.5pt;"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>`
        );
      }

      return parts.join('\n');
    })
    .join('\n');

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(options.title)}</title>
<style>
  @page WordSection1 {
    size: ${pageWidth}mm ${pageHeight}mm;
    margin: 14mm 14mm 14mm 14mm;
  }
  div.WordSection1 { page: WordSection1; }
  body { font-family: Calibri, "Segoe UI", Arial, sans-serif; font-size: ${baseFontSize}; color: #0f172a; }
</style>
</head>
<body>
<div class="WordSection1">
  <div style="border-bottom:${headerBorder};padding-bottom:10px;margin-bottom:14px;">
    <div style="font-size:9pt;color:${accentColor};font-weight:bold;letter-spacing:1px;text-transform:uppercase;">YouBeeForge Enterprise Document</div>
    <h1 style="margin:4px 0 2px 0;font-size:18pt;color:#0f172a;">${escapeHtml(options.title)}</h1>
    ${
      options.subtitle
        ? `<div style="font-size:9.5pt;color:#475569;">${escapeHtml(options.subtitle)}</div>`
        : ''
    }
  </div>
  ${renderedSections}
  ${
    options.footerNote
      ? `<div style="margin-top:20px;padding-top:8px;border-top:1px solid #cbd5e1;font-size:8.5pt;color:#64748b;">${escapeHtml(
          options.footerNote
        )}</div>`
      : ''
  }
</div>
</body>
</html>`;
}

export function buildRawWordHtmlDocument(
  title: string,
  bodyHtml: string,
  paperSize: PaperSizeId = 'iso',
  orientation: PrintOrientation = 'portrait'
): string {
  const spec = getPaperSizeSpec(paperSize);
  const pageWidth = orientation === 'landscape' ? spec.heightMm : spec.widthMm;
  const pageHeight = orientation === 'landscape' ? spec.widthMm : spec.heightMm;

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
  @page WordSection1 {
    size: ${pageWidth}mm ${pageHeight}mm;
    margin: 14mm 14mm 14mm 14mm;
  }
  div.WordSection1 { page: WordSection1; }
  body { font-family: Calibri, "Segoe UI", Arial, sans-serif; font-size: 10.5pt; color: #0f172a; line-height: 1.5; }
  h1 { font-size: 17pt; margin: 0 0 6px 0; color: #0f172a; border-bottom: 2px solid #b45309; padding-bottom: 6px; }
  h2 { font-size: 12pt; margin: 16px 0 6px 0; color: #b45309; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; }
  p.meta { font-size: 9pt; color: #475569; margin: 0 0 12px 0; }
  table { width: 100%; border-collapse: collapse; margin: 8px 0 12px 0; font-size: 9.5pt; }
  th { background: #0f172a; color: #ffffff; text-align: left; padding: 6px 8px; border: 1px solid #cbd5e1; }
  td { padding: 5px 8px; border: 1px solid #e2e8f0; color: #0f172a; }
</style>
</head>
<body>
<div class="WordSection1">
${bodyHtml}
</div>
</body>
</html>`;
}

export function downloadWordDocument(options: WordExportOptions): void;
export function downloadWordDocument(
  filename: string,
  title: string,
  bodyHtml: string,
  paperSize?: PaperSizeId,
  orientation?: PrintOrientation
): void;
export function downloadWordDocument(
  optionsOrFilename: WordExportOptions | string,
  title?: string,
  bodyHtml?: string,
  paperSize: PaperSizeId = 'iso',
  orientation: PrintOrientation = 'portrait'
): void {
  const isOptions = typeof optionsOrFilename !== 'string';
  const html = isOptions
    ? buildWordDocumentHtml(optionsOrFilename)
    : buildRawWordHtmlDocument(
        title || optionsOrFilename,
        bodyHtml || '',
        paperSize,
        orientation
      );
  const rawName = isOptions ? optionsOrFilename.filename : optionsOrFilename;
  const blob = new Blob(['\ufeff', html], {
    type: 'application/msword;charset=utf-8',
  });
  const safeName = rawName.endsWith('.doc') ? rawName : `${rawName}.doc`;
  triggerBlobDownload(blob, safeName);
}

export interface ExcelTableExportOptions {
  sheetName: string;
  filename: string;
  headers: string[];
  rows: Array<Array<string | number | null | undefined>>;
}

export function buildExcelSpreadsheetHtml(options: ExcelTableExportOptions): string {
  const cleanSheet = escapeHtml(options.sheetName.slice(0, 31) || 'Ledger');
  const headerHtml = options.headers
    .map(
      (h) =>
        `<th style="background:#0f172a;color:#ffffff;font-weight:bold;border:1px solid #cbd5e1;padding:6px 10px;text-align:left;">${escapeHtml(
          sanitizeSpreadsheetCell(h)
        )}</th>`
    )
    .join('');

  const bodyHtml = options.rows
    .map(
      (row, idx) =>
        `<tr style="background:${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">${row
          .map((cell) => {
            const safe = sanitizeSpreadsheetCell(cell);
            return `<td style="border:1px solid #e2e8f0;padding:5px 10px;mso-number-format:'\\@';">${escapeHtml(
              safe
            )}</td>`;
          })
          .join('')}</tr>`
    )
    .join('');

  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8" />
<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>${cleanSheet}</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
</head>
<body>
<table>
  <thead><tr>${headerHtml}</tr></thead>
  <tbody>${bodyHtml}</tbody>
</table>
</body>
</html>`;
}

export function downloadExcelSpreadsheet(options: ExcelTableExportOptions): void;
export function downloadExcelSpreadsheet(
  filename: string,
  sheetName: string,
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>
): void;
export function downloadExcelSpreadsheet(
  optionsOrFilename: ExcelTableExportOptions | string,
  sheetName?: string,
  headers?: string[],
  rows?: Array<Array<string | number | null | undefined>>
): void {
  const resolved: ExcelTableExportOptions =
    typeof optionsOrFilename === 'string'
      ? {
          filename: optionsOrFilename,
          sheetName: sheetName || 'Ledger',
          headers: headers || [],
          rows: rows || [],
        }
      : optionsOrFilename;
  const html = buildExcelSpreadsheetHtml(resolved);
  const blob = new Blob(['\ufeff', html], {
    type: 'application/vnd.ms-excel;charset=utf-8',
  });
  const safeName = resolved.filename.endsWith('.xls')
    ? resolved.filename
    : `${resolved.filename}.xls`;
  triggerBlobDownload(blob, safeName);
}

export function downloadJsonFile(filename: string, payload: unknown): void;
export function downloadJsonFile(payload: unknown, filename: string): void;
export function downloadJsonFile(first: unknown, second: unknown): void {
  const firstIsFilename =
    typeof first === 'string' && typeof second !== 'string';
  const filename = firstIsFilename
    ? (first as string)
    : typeof second === 'string'
    ? second
    : 'export.json';
  const payload = firstIsFilename ? second : first;
  const text =
    typeof payload === 'string' ? payload : JSON.stringify(payload, null, 2);
  const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
  const safeName = filename.endsWith('.json') ? filename : `${filename}.json`;
  triggerBlobDownload(blob, safeName);
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
