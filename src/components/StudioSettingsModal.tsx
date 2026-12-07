import React, { useEffect, useRef, useState } from 'react';
import { KeyRound, QrCode, RotateCcw, Stamp, Trash2, Upload, X } from 'lucide-react';
import { DEFAULT_STUDIO_PROFILE } from '../data/defaults';
import type { StudioProfile } from '../types/studio';
import { hashPin } from '../utils/documents';
import { compressImageFileToDataUrl } from '../utils/storage';
import { StudioLogo } from './StudioLogo';
import { UpiQrCode } from './UpiQrCode';

interface StudioSettingsModalProps {
  open: boolean;
  profile: StudioProfile;
  hasCustomPin: boolean;
  projectCount: number;
  onClose: () => void;
  onSave: (nextProfile: StudioProfile) => void;
  onUpdateCustomPin: (pinHash: string | null) => void;
  onResetAllData: () => void;
}

export const StudioSettingsModal: React.FC<StudioSettingsModalProps> = ({
  open,
  profile,
  hasCustomPin,
  projectCount,
  onClose,
  onSave,
  onUpdateCustomPin,
  onResetAllData,
}) => {
  const logoInputRef = useRef<HTMLInputElement>(null);
  const sigInputRef = useRef<HTMLInputElement>(null);
  const stampInputRef = useRef<HTMLInputElement>(null);
  const qrInputRef = useRef<HTMLInputElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [newPin, setNewPin] = useState('');
  const [pinStatus, setPinStatus] = useState<string | null>(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  useEffect(() => {
    if (!open) return;
    setUploadError(null);
    setPinStatus(null);
    setNewPin('');
    setConfirmResetAll(false);
    closeBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const updateField = <K extends keyof StudioProfile>(
    key: K,
    value: StudioProfile[K]
  ) => {
    const next = { ...profile, [key]: value };
    if (
      key === 'bankAccountHolder' ||
      key === 'bankName' ||
      key === 'bankAccountNumber' ||
      key === 'bankIfsc'
    ) {
      next.bankDetails = `Account Holder: ${next.bankAccountHolder} · Bank: ${next.bankName}\nAccount No: ${next.bankAccountNumber} · IFSC: ${next.bankIfsc}`;
    }
    onSave(next);
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    field: 'logoDataUrl' | 'signatureDataUrl' | 'stampDataUrl' | 'paymentQrDataUrl'
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploadError(null);
    try {
      const dims =
        field === 'signatureDataUrl'
          ? { w: 2200, h: 900 }
          : field === 'paymentQrDataUrl'
          ? { w: 2000, h: 2400 }
          : { w: 2000, h: 2000 };
      const preserved = await compressImageFileToDataUrl(file, dims.w, dims.h);
      updateField(field, preserved);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Could not process image file.'
      );
    }
  };

  const handleSaveCustomPin = async () => {
    const trimmed = newPin.trim();
    if (!/^\d{4}$/.test(trimmed)) {
      setPinStatus('Please enter exactly 4 numeric digits.');
      return;
    }
    const hashed = await hashPin(trimmed);
    onUpdateCustomPin(hashed);
    setNewPin('');
    setPinStatus('Custom 4-digit PIN saved securely as a SHA-256 hash.');
  };

  const handleResetPin = () => {
    onUpdateCustomPin(null);
    setNewPin('');
    setPinStatus('Restored default studio PIN (1334).');
  };

  const inputClass =
    'w-full px-3 py-2 text-sm bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 border border-slate-300 dark:border-[#1F1F1F] rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/25 focus:border-amber-500 transition-colors';

  const labelClass =
    'block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-settings-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-[#1F1F1F]">
          <div>
            <h2
              id="studio-settings-title"
              className="text-base font-semibold text-slate-900 dark:text-white"
            >
              Studio Profile, Bank, UPI QR &amp; Branding
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              Saved permanently in localStorage and printed on all Invoices, Quotations, and Receipts.
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close studio settings"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-[#121212] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Core Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="studio-company-name" className={labelClass}>
                Company / Studio Name
              </label>
              <input
                id="studio-company-name"
                type="text"
                value={profile.companyName}
                onChange={(e) => updateField('companyName', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="studio-signatory" className={labelClass}>
                Authorized Signatory
              </label>
              <input
                id="studio-signatory"
                type="text"
                value={profile.authorizedSignatory}
                onChange={(e) => updateField('authorizedSignatory', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="studio-phone" className={labelClass}>
                Phone / WhatsApp
              </label>
              <input
                id="studio-phone"
                type="text"
                value={profile.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                className={`${inputClass} font-mono`}
              />
            </div>

            <div>
              <label htmlFor="studio-email" className={labelClass}>
                Email Address
              </label>
              <input
                id="studio-email"
                type="email"
                value={profile.email}
                onChange={(e) => updateField('email', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="studio-jurisdiction" className={labelClass}>
                Location / Jurisdiction
              </label>
              <input
                id="studio-jurisdiction"
                type="text"
                value={profile.jurisdiction}
                onChange={(e) => updateField('jurisdiction', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="studio-upi" className={labelClass}>
                UPI ID (Printed on Invoices &amp; QR Fallback)
              </label>
              <input
                id="studio-upi"
                type="text"
                value={profile.upiId}
                onChange={(e) => updateField('upiId', e.target.value)}
                placeholder="Q369086822@yb"
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>

          {/* Bank Payment Details */}
          <div className="pt-4 border-t border-slate-200 dark:border-[#1F1F1F] space-y-3">
            <div className="text-xs font-semibold text-slate-900 dark:text-white">
              Bank Transfer Details (Printed on Invoices, Quotations &amp; Receipts)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="studio-bank-holder" className={labelClass}>
                  Account Holder Name
                </label>
                <input
                  id="studio-bank-holder"
                  type="text"
                  value={profile.bankAccountHolder}
                  onChange={(e) => updateField('bankAccountHolder', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="studio-bank-name" className={labelClass}>
                  Bank Name
                </label>
                <input
                  id="studio-bank-name"
                  type="text"
                  value={profile.bankName}
                  onChange={(e) => updateField('bankName', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="studio-bank-acct" className={labelClass}>
                  Account Number
                </label>
                <input
                  id="studio-bank-acct"
                  type="text"
                  value={profile.bankAccountNumber}
                  onChange={(e) => updateField('bankAccountNumber', e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label htmlFor="studio-bank-ifsc" className={labelClass}>
                  IFSC Code
                </label>
                <input
                  id="studio-bank-ifsc"
                  type="text"
                  value={profile.bankIfsc}
                  onChange={(e) => updateField('bankIfsc', e.target.value.toUpperCase())}
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>
          </div>

          {/* Branding, Payment QR, Stamp & Signature Uploaders */}
          <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-[#1F1F1F]">
            <div className="text-xs font-semibold text-slate-900 dark:text-white">
              Branding, Payment QR &amp; Digital Seal Uploaders
            </div>

            {uploadError && (
              <div
                role="alert"
                className="px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-lg"
              >
                {uploadError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Payment QR Uploader */}
              <div className="p-4 border border-slate-200 dark:border-[#1F1F1F] rounded-xl bg-slate-50/70 dark:bg-[#121212]">
                <div className="text-xs font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5 mb-2.5">
                  <QrCode className="w-3.5 h-3.5 text-amber-500" />
                  Payment QR Code Image
                </div>
                <div className="flex items-center gap-3 mb-3">
                  <UpiQrCode
                    upiId={profile.upiId}
                    payeeName={profile.bankAccountHolder || profile.authorizedSignatory}
                    uploadedQrDataUrl={profile.paymentQrDataUrl}
                    sizePx={68}
                  />
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed">
                    {profile.paymentQrDataUrl
                      ? 'Uploaded PhonePe / UPI QR image active on invoices & receipts.'
                      : `Auto-generated scannable UPI QR active for ${profile.upiId}. Upload your PhonePe QR image anytime.`}
                  </div>
                </div>
                <input
                  ref={qrInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => void handleImageUpload(e, 'paymentQrDataUrl')}
                  className="hidden"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => qrInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-zinc-200 bg-white dark:bg-[#0A0A0A] border border-slate-300 dark:border-[#2A2A2A] rounded-lg hover:border-amber-500/60 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload QR
                  </button>
                  {profile.paymentQrDataUrl && (
                    <button
                      type="button"
                      onClick={() => updateField('paymentQrDataUrl', null)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Use Auto QR
                    </button>
                  )}
                </div>
              </div>

              {/* Studio Logo Uploader */}
              <div className="p-4 border border-slate-200 dark:border-[#1F1F1F] rounded-xl bg-slate-50/70 dark:bg-[#121212]">
                <div className="text-xs font-semibold text-slate-800 dark:text-zinc-200 mb-2.5">
                  Studio Logo
                </div>
                <div className="flex items-center gap-3 mb-3">
                  <StudioLogo
                    logoDataUrl={profile.logoDataUrl}
                    companyName={profile.companyName}
                    size="lg"
                  />
                  <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                    {profile.logoDataUrl
                      ? 'Custom studio logo active.'
                      : 'Default geometric hexagonal crest active.'}
                  </span>
                </div>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => void handleImageUpload(e, 'logoDataUrl')}
                  className="hidden"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-zinc-200 bg-white dark:bg-[#0A0A0A] border border-slate-300 dark:border-[#2A2A2A] rounded-lg hover:border-amber-500/60 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload Logo
                  </button>
                  {profile.logoDataUrl && (
                    <button
                      type="button"
                      onClick={() => updateField('logoDataUrl', null)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}
                </div>
              </div>

              {/* Rubber Stamp / Digital Seal Uploader */}
              <div className="p-4 border border-slate-200 dark:border-[#1F1F1F] rounded-xl bg-slate-50/70 dark:bg-[#121212]">
                <div className="text-xs font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5 mb-2.5">
                  <Stamp className="w-3.5 h-3.5 text-amber-500" />
                  Rubber Stamp / Digital Seal
                </div>
                <div className="h-14 flex items-center justify-center mb-2.5 bg-white border border-dashed border-slate-300 rounded-lg px-3">
                  {profile.stampDataUrl ? (
                    <img
                      src={profile.stampDataUrl}
                      alt="Uploaded rubber stamp seal"
                      referrerPolicy="no-referrer"
                      className={`max-h-12 object-contain ${
                        profile.stampMultiplyBlend ? 'mix-blend-multiply' : ''
                      }`}
                    />
                  ) : (
                    <span className="text-[11px] text-slate-400">
                      No custom seal uploaded
                    </span>
                  )}
                </div>
                <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-zinc-400 mb-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profile.stampMultiplyBlend}
                    onChange={(e) =>
                      updateField('stampMultiplyBlend', e.target.checked)
                    }
                    className="w-3.5 h-3.5 rounded accent-amber-500"
                  />
                  <span>Apply multiply blend mode (transparent white ink on print sheets)</span>
                </label>
                <input
                  ref={stampInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => void handleImageUpload(e, 'stampDataUrl')}
                  className="hidden"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stampInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-zinc-200 bg-white dark:bg-[#0A0A0A] border border-slate-300 dark:border-[#2A2A2A] rounded-lg hover:border-amber-500/60 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload Seal
                  </button>
                  {profile.stampDataUrl && (
                    <button
                      type="button"
                      onClick={() => updateField('stampDataUrl', null)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}
                </div>
              </div>

              {/* Digital Signature Image */}
              <div className="p-4 border border-slate-200 dark:border-[#1F1F1F] rounded-xl bg-slate-50/70 dark:bg-[#121212]">
                <div className="text-xs font-semibold text-slate-800 dark:text-zinc-200 mb-2.5">
                  Digital Signature Image
                </div>
                <div className="h-14 flex items-center justify-center mb-3 bg-white border border-dashed border-slate-300 rounded-lg px-3">
                  {profile.signatureDataUrl ? (
                    <img
                      src={profile.signatureDataUrl}
                      alt="Uploaded digital signature"
                      referrerPolicy="no-referrer"
                      className="max-h-11 object-contain mix-blend-multiply"
                    />
                  ) : (
                    <span className="font-serif italic text-base text-slate-700">
                      {profile.authorizedSignatory}
                    </span>
                  )}
                </div>
                <input
                  ref={sigInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => void handleImageUpload(e, 'signatureDataUrl')}
                  className="hidden"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => sigInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-zinc-200 bg-white dark:bg-[#0A0A0A] border border-slate-300 dark:border-[#2A2A2A] rounded-lg hover:border-amber-500/60 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload Signature
                  </button>
                  {profile.signatureDataUrl && (
                    <button
                      type="button"
                      onClick={() => updateField('signatureDataUrl', null)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Custom Admin PIN Section */}
          <div className="pt-4 border-t border-slate-200 dark:border-[#1F1F1F] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                Admin Lock Screen PIN
              </div>
              <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                {hasCustomPin ? 'Custom PIN active' : 'Default PIN active (1334)'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="custom-admin-pin" className="sr-only">
                New 4-digit Admin PIN
              </label>
              <input
                id="custom-admin-pin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={newPin}
                onChange={(e) =>
                  setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))
                }
                placeholder="New 4-digit PIN"
                className="w-40 px-3 py-2 text-xs font-mono tracking-widest bg-white dark:bg-[#121212] text-slate-900 dark:text-white border border-slate-300 dark:border-[#1F1F1F] rounded-lg focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => void handleSaveCustomPin()}
                className="px-3.5 py-2 text-xs font-semibold text-black bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors"
              >
                Update PIN
              </button>
              {hasCustomPin && (
                <button
                  type="button"
                  onClick={handleResetPin}
                  className="px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-300 bg-slate-100 dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] rounded-lg hover:border-slate-300 dark:hover:border-zinc-700 transition-colors"
                >
                  Reset to Default
                </button>
              )}
            </div>
            {pinStatus && (
              <p className="text-[11px] text-amber-600 dark:text-amber-400">{pinStatus}</p>
            )}
          </div>

          {/* Danger Zone: Reset All Data */}
          <div className="pt-4 border-t border-slate-200 dark:border-[#1F1F1F]">
            <div className="p-4 border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-rose-800 dark:text-rose-300">
                  Reset All Studio Data
                </div>
                <p className="text-[11px] text-rose-700/80 dark:text-rose-300/70 mt-0.5">
                  Permanently clears all {projectCount}{' '}
                  {projectCount === 1 ? 'saved project' : 'saved projects'}, uploaded branding, custom presets, and custom PIN.
                </p>
              </div>
              {confirmResetAll ? (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmResetAll(false);
                      onResetAllData();
                    }}
                    className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Confirm Wipe All
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetAll(false)}
                    className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-zinc-300 bg-white dark:bg-[#121212] border border-slate-300 dark:border-[#1F1F1F] rounded-lg transition-colors whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(true)}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400 bg-white dark:bg-[#0A0A0A] border border-rose-300 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Reset All Data
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-200 dark:border-[#1F1F1F] bg-slate-50 dark:bg-[#0A0A0A]">
          <button
            type="button"
            onClick={() => onSave(DEFAULT_STUDIO_PROFILE)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-200/60 dark:hover:bg-[#121212] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restore YouBeeForge Defaults
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-black bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
