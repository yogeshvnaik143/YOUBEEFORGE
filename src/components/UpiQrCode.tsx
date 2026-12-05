import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface UpiQrCodeProps {
  upiId: string;
  payeeName: string;
  uploadedQrDataUrl: string | null;
  amountInr?: number;
  transactionNote?: string;
  sizePx?: number;
}

export const UpiQrCode: React.FC<UpiQrCodeProps> = ({
  upiId,
  payeeName,
  uploadedQrDataUrl,
  amountInr,
  transactionNote,
  sizePx = 92,
}) => {
  const [generatedDataUrl, setGeneratedDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (uploadedQrDataUrl) {
      setGeneratedDataUrl(null);
      return;
    }

    let cancelled = false;
    const cleanUpi = (upiId || 'Q369086822@yb').trim();
    const cleanPayee = (payeeName || 'YOGESH V NAIK').trim();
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

    const upiUri = `upi://pay?${params.toString()}`;

    QRCode.toDataURL(upiUri, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: Math.max(160, sizePx * 2),
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (!cancelled) setGeneratedDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setGeneratedDataUrl(null);
      });

    return () => {
      cancelled = true;
    };
  }, [upiId, payeeName, uploadedQrDataUrl, amountInr, transactionNote, sizePx]);

  const imgSrc = uploadedQrDataUrl || generatedDataUrl;

  return (
    <div
      className="flex flex-col items-center justify-center bg-white border border-slate-200 p-1.5 rounded"
      style={{ width: `${sizePx + 14}px` }}
    >
      <div
        className="bg-white flex items-center justify-center overflow-hidden"
        style={{ width: `${sizePx}px`, height: `${sizePx}px` }}
      >
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={`UPI payment QR code for ${upiId || 'YouBeeForge'}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-50 text-[8px] font-mono text-slate-400 text-center p-1">
            UPI QR
          </div>
        )}
      </div>
      <div className="mt-1 text-[7.5px] font-mono font-semibold text-slate-700 text-center leading-tight truncate max-w-full">
        {upiId || 'Q369086822@yb'}
      </div>
      <div className="text-[7px] text-slate-500 text-center leading-tight">
        Scan &amp; Pay (BHIM UPI)
      </div>
    </div>
  );
};
