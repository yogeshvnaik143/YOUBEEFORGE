import React, { useMemo } from 'react';
import QRCode from 'qrcode';
import { normalizeUpiId, STUDIO_IDENTITY } from '../utils/documentHelpers';

interface UpiQrCodeProps {
  upiId: string;
  payeeName: string;
  uploadedQrDataUrl: string | null;
  amountInr?: number;
  transactionNote?: string;
  sizePx?: number;
}

export interface VectorQrMatrix {
  viewBoxSize: number;
  pathData: string;
  upiUri: string;
}

export function buildUpiPaymentUri(
  upiId: string,
  payeeName: string,
  amountInr?: number,
  transactionNote?: string
): string {
  const cleanUpi = normalizeUpiId(upiId);
  const cleanPayee = (payeeName || STUDIO_IDENTITY.authorizedSignatory).trim();
  const params = new URLSearchParams({
    pa: cleanUpi,
    pn: cleanPayee,
    cu: 'INR',
  });
  if (amountInr && Number.isFinite(amountInr) && amountInr > 0) {
    params.set('am', String(Math.round(amountInr)));
  }
  if (transactionNote && transactionNote.trim()) {
    params.set('tn', transactionNote.trim().slice(0, 40));
  }
  return `upi://pay?${params.toString()}`;
}

/**
 * Generates an infinite-resolution inline SVG path for a UPI QR code directly
 * from the QR module matrix (zero raster bitmap, 1200+ DPI razor-sharp print).
 */
export function buildVectorQrMatrix(
  upiUri: string,
  quietZoneModules = 1
): VectorQrMatrix | null {
  try {
    const qr = QRCode.create(upiUri, { errorCorrectionLevel: 'M' });
    const moduleCount = qr.modules.size;
    const data = qr.modules.data;
    const margin = Math.max(0, Math.floor(quietZoneModules));
    const viewBoxSize = moduleCount + margin * 2;

    // Run-length horizontal segments per row for compact, crisp vector geometry
    const segments: string[] = [];
    for (let y = 0; y < moduleCount; y += 1) {
      let x = 0;
      while (x < moduleCount) {
        const isDark = Boolean(data[y * moduleCount + x]);
        if (!isDark) {
          x += 1;
          continue;
        }
        const startX = x;
        while (x < moduleCount && Boolean(data[y * moduleCount + x])) {
          x += 1;
        }
        const runLen = x - startX;
        segments.push(`M${startX + margin} ${y + margin}h${runLen}v1h-${runLen}z`);
      }
    }

    return {
      viewBoxSize,
      pathData: segments.join(''),
      upiUri,
    };
  } catch {
    return null;
  }
}

export const UpiQrCode: React.FC<UpiQrCodeProps> = ({
  upiId,
  payeeName,
  uploadedQrDataUrl,
  amountInr,
  transactionNote,
  sizePx = 92,
}) => {
  const resolvedUpiId = normalizeUpiId(upiId);

  const vectorQr = useMemo(() => {
    if (uploadedQrDataUrl) return null;
    const uri = buildUpiPaymentUri(resolvedUpiId, payeeName, amountInr, transactionNote);
    return buildVectorQrMatrix(uri, 1);
  }, [resolvedUpiId, payeeName, uploadedQrDataUrl, amountInr, transactionNote]);

  return (
    <div
      className="flex flex-col items-center justify-center bg-white border border-slate-200 p-1.5 rounded"
      style={{ width: `${sizePx + 18}px` }}
    >
      <div
        className="bg-white flex items-center justify-center overflow-hidden"
        style={{ width: `${sizePx}px`, height: `${sizePx}px` }}
      >
        {uploadedQrDataUrl ? (
          <img
            src={uploadedQrDataUrl}
            alt={`UPI payment QR code for ${resolvedUpiId}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain ybf-hires-asset"
          />
        ) : vectorQr ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox={`0 0 ${vectorQr.viewBoxSize} ${vectorQr.viewBoxSize}`}
            width={sizePx}
            height={sizePx}
            shapeRendering="crispEdges"
            role="img"
            aria-label={`UPI vector QR code for ${resolvedUpiId}`}
            data-testid="upi-qr-vector-svg"
            className="w-full h-full block ybf-vector-qr"
          >
            <rect
              x={0}
              y={0}
              width={vectorQr.viewBoxSize}
              height={vectorQr.viewBoxSize}
              fill="#FFFFFF"
            />
            <path d={vectorQr.pathData} fill="#000000" />
          </svg>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-50 text-[8px] font-mono text-slate-400 text-center p-1">
            UPI QR
          </div>
        )}
      </div>
      <div className="mt-1 text-[8px] font-mono font-bold tracking-[0.02em] text-slate-950 text-center leading-tight whitespace-nowrap">
        {resolvedUpiId}
      </div>
      <div className="text-[7px] text-slate-600 text-center leading-tight">
        Scan &amp; Pay (BHIM UPI)
      </div>
    </div>
  );
};
