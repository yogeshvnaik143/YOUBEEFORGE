import React, { useEffect, useRef, useState } from 'react';
import { KeyRound, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import { DEFAULT_STUDIO_PROFILE } from '../data/defaults';
import type { StudioProfile } from '../types/studio';
import { hashPin } from '../utils/documents';
import { compressImageFileToDataUrl } from '../utils/storage';
import { StudioLogo } from './StudioLogo';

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
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [newPin, setNewPin] = useState('');
  const [pinStatus, setPinStatus] = useState<string | null>(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  // Move focus into dialog when opened and support Escape key dismissal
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
    onSave({ ...profile, [key]: value });
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    field: 'logoDataUrl' | 'signatureDataUrl'
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploadError(null);
    try {
      const compressed = await compressImageFileToDataUrl(
        file,
        field === 'logoDataUrl' ? 320 : 480,
        field === 'logoDataUrl' ? 320 : 180
      );
      updateField(field, compressed);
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
    setPinStatus('Reset to default studio PIN.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-settings-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2
              id="studio-settings-title"
              className="text-base font-semibold text-slate-900"
            >
              Preferences
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Studio profile, payment details, branding, and access PIN.
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close preferences"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Core Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="studio-company-name"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Company / Studio Name
              </label>
              <input
                id="studio-company-name"
                type="text"
                value={profile.companyName}
                onChange={(e) => updateField('companyName', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="studio-signatory"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Authorized Signatory
              </label>
              <input
                id="studio-signatory"
                type="text"
                value={profile.authorizedSignatory}
                onChange={(e) => updateField('authorizedSignatory', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="studio-phone"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Phone Number
              </label>
              <input
                id="studio-phone"
                type="text"
                value={profile.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="studio-email"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Email Address
              </label>
              <input
                id="studio-email"
                type="email"
                value={profile.email}
                onChange={(e) => updateField('email', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="studio-jurisdiction"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Jurisdiction / Location
              </label>
              <input
                id="studio-jurisdiction"
                type="text"
                value={profile.jurisdiction}
                onChange={(e) => updateField('jurisdiction', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="studio-upi"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                UPI ID (Printed on Invoices)
              </label>
              <input
                id="studio-upi"
                type="text"
                value={profile.upiId}
                onChange={(e) => updateField('upiId', e.target.value)}
                placeholder="yourname@upi"
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="studio-bank-details"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Bank Transfer / Payment Details (Printed on Invoices)
            </label>
            <textarea
              id="studio-bank-details"
              rows={2}
              value={profile.bankDetails}
              onChange={(e) => updateField('bankDetails', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
            />
          </div>

          {/* Branding Uploaders */}
          <div className="space-y-3 pt-2 border-t border-slate-200">
            {uploadError && (
              <div
                role="alert"
                className="px-3 py-2 text-xs font-medium text-rose-800 bg-rose-50 border border-rose-200 rounded-lg"
              >
                {uploadError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 border border-slate-200 rounded-lg bg-slate-50/70">
                <div className="text-xs font-semibold text-slate-800 mb-2">
                  Studio Logo
                </div>
                <div className="flex items-center gap-3 mb-3">
                  <StudioLogo
                    logoDataUrl={profile.logoDataUrl}
                    companyName={profile.companyName}
                    size="lg"
                  />
                  <span className="text-xs text-slate-500">
                    {profile.logoDataUrl
                      ? 'Custom logo active'
                      : 'Geometric SVG fallback active'}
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
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-100 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload Logo
                  </button>
                  {profile.logoDataUrl && (
                    <button
                      type="button"
                      onClick={() => updateField('logoDataUrl', null)}
                      className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 rounded-md transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete Logo
                    </button>
                  )}
                </div>
              </div>

              <div className="p-4 border border-slate-200 rounded-lg bg-slate-50/70">
                <div className="text-xs font-semibold text-slate-800 mb-2">
                  Digital Signature Image
                </div>
                <div className="h-12 flex items-center mb-3 bg-white border border-dashed border-slate-300 rounded px-3">
                  {profile.signatureDataUrl ? (
                    <img
                      src={profile.signatureDataUrl}
                      alt="Uploaded digital signature"
                      referrerPolicy="no-referrer"
                      className="max-h-10 object-contain"
                    />
                  ) : (
                    <span className="font-serif italic text-base text-slate-600">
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
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-100 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload Signature
                  </button>
                  {profile.signatureDataUrl && (
                    <button
                      type="button"
                      onClick={() => updateField('signatureDataUrl', null)}
                      className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 rounded-md transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete Signature
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Custom Admin PIN Section */}
          <div className="pt-4 border-t border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                Admin Lock Screen PIN
              </div>
              <span className="text-[11px] text-slate-500">
                {hasCustomPin ? 'Custom PIN active' : 'Using default PIN'}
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
                className="w-40 px-3 py-2 text-xs font-mono tracking-widest border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
              />
              <button
                type="button"
                onClick={() => void handleSaveCustomPin()}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
              >
                Update PIN
              </button>
              {hasCustomPin && (
                <button
                  type="button"
                  onClick={handleResetPin}
                  className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors"
                >
                  Reset to Default
                </button>
              )}
            </div>
            {pinStatus && (
              <p className="text-[11px] text-slate-600">{pinStatus}</p>
            )}
          </div>

          {/* Danger Zone: Reset All Data */}
          <div className="pt-4 border-t border-slate-200">
            <div className="p-4 border border-rose-200 bg-rose-50/50 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-rose-900">
                  Reset All Studio Data
                </div>
                <p className="text-[11px] text-rose-800/80 mt-0.5">
                  Permanently deletes all {projectCount}{' '}
                  {projectCount === 1 ? 'saved project' : 'saved projects'}, uploaded branding, custom PIN, and clears browser storage.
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
                    className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Confirm Wipe All
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetAll(false)}
                    className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(true)}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-white border border-rose-300 hover:bg-rose-100 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Reset All Data
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => onSave(DEFAULT_STUDIO_PROFILE)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restore YouBeeForge Defaults
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
