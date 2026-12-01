import React, { useRef } from 'react';
import { RotateCcw, Trash2, Upload, X } from 'lucide-react';
import { DEFAULT_STUDIO_PROFILE } from '../data/defaults';
import type { StudioProfile } from '../types/studio';
import { StudioLogo } from './StudioLogo';

interface StudioSettingsModalProps {
  open: boolean;
  profile: StudioProfile;
  onClose: () => void;
  onSave: (nextProfile: StudioProfile) => void;
}

export const StudioSettingsModal: React.FC<StudioSettingsModalProps> = ({
  open,
  profile,
  onClose,
  onSave,
}) => {
  const logoInputRef = useRef<HTMLInputElement>(null);
  const sigInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const updateField = <K extends keyof StudioProfile>(
    key: K,
    value: StudioProfile[K]
  ) => {
    onSave({ ...profile, [key]: value });
  };

  const handleImageUpload = (
    event: React.ChangeEvent<HTMLInputElement>,
    field: 'logoDataUrl' | 'signatureDataUrl'
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField(field, reader.result);
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-settings-title"
    >
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2
              id="studio-settings-title"
              className="text-base font-semibold text-slate-900"
            >
              Studio Profile &amp; Branding Defaults
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Saved automatically in your browser and printed across all A4 agreements, certificates, and invoices.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close studio settings"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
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
                  {profile.logoDataUrl ? 'Custom logo active' : 'Geometric SVG fallback active'}
                </span>
              </div>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'logoDataUrl')}
                className="hidden"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-100 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Logo
                </button>
                {profile.logoDataUrl && (
                  <button
                    type="button"
                    onClick={() => updateField('logoDataUrl', null)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 rounded-md transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Reset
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
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'signatureDataUrl')}
                className="hidden"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => sigInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-100 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Signature
                </button>
                {profile.signatureDataUrl && (
                  <button
                    type="button"
                    onClick={() => updateField('signatureDataUrl', null)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 rounded-md transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear
                  </button>
                )}
              </div>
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
