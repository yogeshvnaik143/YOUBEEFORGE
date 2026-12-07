import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Building2,
  Check,
  Database,
  Download,
  KeyRound,
  Landmark,
  Link2,
  Loader2,
  Lock,
  QrCode,
  RefreshCw,
  RotateCcw,
  Stamp,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { DEFAULT_STUDIO_PROFILE } from '../../data/defaults';
import type { StudioProfile } from '../../types/studio';
import {
  changeAdminPinOnServer,
  checkApiLatencyDiagnostics,
  resetAdminPinOnServer,
  type CloudSyncStatus,
} from '../../utils/cloudSync';
import { compressImageFileToDataUrl } from '../../utils/storage';
import { StudioLogo } from '../StudioLogo';
import { UpiQrCode } from '../UpiQrCode';

interface AdminSystemDrawerProps {
  open: boolean;
  profile: StudioProfile;
  adminPin: string;
  hasCustomPin: boolean;
  cloudSync: CloudSyncStatus;
  webhookUrl: string;
  requestCount: number;
  projectCount: number;
  onClose: () => void;
  onSaveProfile: (nextProfile: StudioProfile) => void;
  onForceManualSync: () => Promise<void>;
  onPinUpdated: (newPin: string, hasCustom: boolean) => void;
  onSaveWebhookUrl: (url: string) => void;
  onExportJsonSnapshot: () => void;
  onTriggerImportBackup: () => void;
  onLockSession: () => void;
}

export const AdminSystemDrawer: React.FC<AdminSystemDrawerProps> = ({
  open,
  profile,
  adminPin,
  hasCustomPin,
  cloudSync,
  webhookUrl,
  requestCount,
  projectCount,
  onClose,
  onSaveProfile,
  onForceManualSync,
  onPinUpdated,
  onSaveWebhookUrl,
  onExportJsonSnapshot,
  onTriggerImportBackup,
  onLockSession,
}) => {
  const logoInputRef = useRef<HTMLInputElement>(null);
  const sigInputRef = useRef<HTMLInputElement>(null);
  const stampInputRef = useRef<HTMLInputElement>(null);
  const qrInputRef = useRef<HTMLInputElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [syncingNow, setSyncingNow] = useState(false);

  // Security PIN Change State
  const [currentPinInput, setCurrentPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [pinBusy, setPinBusy] = useState(false);
  const [pinMessage, setPinMessage] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  // Webhook & Latency Diagnostics State
  const [webhookDraft, setWebhookDraft] = useState(webhookUrl);
  const [webhookSaved, setWebhookSaved] = useState(false);
  const [diagBusy, setDiagBusy] = useState(false);
  const [diagResult, setDiagResult] = useState<{
    ok: boolean;
    latencyMs: number;
    storage?: string;
    checkedAt: string;
    error?: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setUploadError(null);
    setPinMessage(null);
    setCurrentPinInput('');
    setNewPinInput('');
    setConfirmPinInput('');
    setWebhookDraft(webhookUrl);
    setWebhookSaved(false);
    closeBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, webhookUrl]);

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
    onSaveProfile(next);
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
        err instanceof Error ? err.message : 'Unable to process uploaded image.'
      );
    }
  };

  const handleManualSyncClick = async () => {
    setSyncingNow(true);
    try {
      await onForceManualSync();
    } finally {
      setSyncingNow(false);
    }
  };

  const handleUpdateSecurityPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinMessage(null);
    const cur = currentPinInput.trim();
    const next = newPinInput.trim();
    const confirm = confirmPinInput.trim();

    if (!/^\d{4,6}$/.test(cur)) {
      setPinMessage({ type: 'err', text: 'Enter current security PIN.' });
      return;
    }
    if (!/^\d{4,6}$/.test(next)) {
      setPinMessage({
        type: 'err',
        text: 'New security PIN must be 4 to 6 numeric digits.',
      });
      return;
    }
    if (next !== confirm) {
      setPinMessage({ type: 'err', text: 'PIN confirmation does not match.' });
      return;
    }

    setPinBusy(true);
    const res = await changeAdminPinOnServer(cur, next);
    setPinBusy(false);

    if (!res.ok) {
      setPinMessage({
        type: 'err',
        text: res.error || 'Security PIN update failed.',
      });
      return;
    }

    onPinUpdated(next, true);
    setCurrentPinInput('');
    setNewPinInput('');
    setConfirmPinInput('');
    setPinMessage({
      type: 'ok',
      text: 'Security PIN updated and synchronized across devices.',
    });
  };

  const handleResetDefaultPin = async () => {
    setPinMessage(null);
    setPinBusy(true);
    const res = await resetAdminPinOnServer(adminPin);
    setPinBusy(false);
    if (!res.ok) {
      setPinMessage({
        type: 'err',
        text: res.error || 'Unable to reset security PIN.',
      });
      return;
    }
    onPinUpdated('1334', false);
    setPinMessage({
      type: 'ok',
      text: 'Default security PIN restored across devices.',
    });
  };

  const handleRunDiagnostics = async () => {
    setDiagBusy(true);
    const res = await checkApiLatencyDiagnostics(adminPin);
    setDiagBusy(false);
    setDiagResult(res);
  };

  const handleSaveWebhook = () => {
    onSaveWebhookUrl(webhookDraft.trim());
    setWebhookSaved(true);
    window.setTimeout(() => setWebhookSaved(false), 1800);
  };

  const inputClass =
    'w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#111114] text-slate-900 dark:text-zinc-100 border border-slate-200 dark:border-white/[0.1] rounded-lg focus:outline-none focus:border-amber-500 transition-colors';

  const labelClass =
    'block text-[11px] font-medium text-slate-600 dark:text-zinc-400 mb-1';

  const syncStateLabel =
    cloudSync.mode === 'synced'
      ? 'Synchronized'
      : cloudSync.mode === 'syncing'
      ? 'Synchronizing'
      : cloudSync.mode === 'degraded'
      ? 'Degraded / Retry Queued'
      : 'Connection Failure';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-[2px] no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="system-drawer-title"
      data-testid="admin-system-drawer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="w-full max-w-lg h-full bg-white dark:bg-[#08080A] border-l border-slate-200 dark:border-white/[0.1] shadow-2xl flex flex-col overflow-hidden">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2
              id="system-drawer-title"
              className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white"
            >
              System Command Menu
            </h2>
            <div className="mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400 font-mono truncate">
              {profile.companyName} · {profile.authorizedSignatory}
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            data-testid="system-drawer-close-btn"
            aria-label="Close system menu"
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#141418] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* 1. Force Manual Sync */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                <Database className="w-3.5 h-3.5 text-amber-500" />
                <span>Cloud Synchronization</span>
              </div>
              <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
                {syncStateLabel}
                {cloudSync.latencyMs ? ` · ${cloudSync.latencyMs} ms` : ''}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08]">
              <div className="text-[11px] text-slate-600 dark:text-zinc-400 space-y-0.5">
                <div className="font-medium text-slate-900 dark:text-zinc-100">
                  Bi-Directional Database Refresh
                </div>
                <div className="font-mono tabular-nums">
                  {cloudSync.lastSyncedAt
                    ? `Last synced ${new Date(
                        cloudSync.lastSyncedAt
                      ).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}`
                    : 'Awaiting initial sync'}
                  {cloudSync.pendingCount > 0
                    ? ` · ${cloudSync.pendingCount} queued`
                    : ''}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleManualSyncClick()}
                disabled={syncingNow || cloudSync.mode === 'syncing'}
                data-testid="drawer-force-sync-btn"
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    syncingNow || cloudSync.mode === 'syncing'
                      ? 'animate-spin'
                      : ''
                  }`}
                />
                <span>Force Manual Sync</span>
              </button>
            </div>
          </section>

          {/* 2. Organization & Signatory Profile */}
          <section className="pt-5 border-t border-slate-200 dark:border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                <Building2 className="w-3.5 h-3.5 text-amber-500" />
                <span>Organization &amp; Signatory Profile</span>
              </div>
              <button
                type="button"
                onClick={() => onSaveProfile(DEFAULT_STUDIO_PROFILE)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-zinc-400 hover:text-amber-500 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Defaults</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="drawer-company" className={labelClass}>
                  Organization Name
                </label>
                <input
                  id="drawer-company"
                  type="text"
                  value={profile.companyName}
                  onChange={(e) => updateField('companyName', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="drawer-signatory" className={labelClass}>
                  Authorized Signatory
                </label>
                <input
                  id="drawer-signatory"
                  type="text"
                  value={profile.authorizedSignatory}
                  onChange={(e) =>
                    updateField('authorizedSignatory', e.target.value)
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="drawer-phone" className={labelClass}>
                  Primary Contact
                </label>
                <input
                  id="drawer-phone"
                  type="text"
                  value={profile.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label htmlFor="drawer-email" className={labelClass}>
                  Official Email
                </label>
                <input
                  id="drawer-email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="drawer-jurisdiction" className={labelClass}>
                  Jurisdiction
                </label>
                <input
                  id="drawer-jurisdiction"
                  type="text"
                  value={profile.jurisdiction}
                  onChange={(e) => updateField('jurisdiction', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* 3. Banking & UPI QR Settlement Config */}
          <section className="pt-5 border-t border-slate-200 dark:border-white/[0.08] space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
              <Landmark className="w-3.5 h-3.5 text-amber-500" />
              <span>Banking &amp; UPI QR Settlement</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="drawer-bank-holder" className={labelClass}>
                  Account Holder
                </label>
                <input
                  id="drawer-bank-holder"
                  type="text"
                  value={profile.bankAccountHolder}
                  onChange={(e) =>
                    updateField('bankAccountHolder', e.target.value)
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="drawer-bank-name" className={labelClass}>
                  Bank Name
                </label>
                <input
                  id="drawer-bank-name"
                  type="text"
                  value={profile.bankName}
                  onChange={(e) => updateField('bankName', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="drawer-bank-acct" className={labelClass}>
                  Account Number
                </label>
                <input
                  id="drawer-bank-acct"
                  type="text"
                  value={profile.bankAccountNumber}
                  onChange={(e) =>
                    updateField('bankAccountNumber', e.target.value)
                  }
                  className={`${inputClass} font-mono tabular-nums`}
                />
              </div>
              <div>
                <label htmlFor="drawer-bank-ifsc" className={labelClass}>
                  IFSC Code
                </label>
                <input
                  id="drawer-bank-ifsc"
                  type="text"
                  value={profile.bankIfsc}
                  onChange={(e) =>
                    updateField('bankIfsc', e.target.value.toUpperCase())
                  }
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="drawer-upi" className={labelClass}>
                  UPI Settlement ID
                </label>
                <input
                  id="drawer-upi"
                  type="text"
                  value={profile.upiId}
                  onChange={(e) => updateField('upiId', e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>

            {uploadError && (
              <div
                role="alert"
                className="px-3 py-2 text-xs text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg"
              >
                {uploadError}
              </div>
            )}

            {/* Payment QR + Brand Assets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] space-y-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-800 dark:text-zinc-200">
                  <QrCode className="w-3.5 h-3.5 text-amber-500" />
                  <span>Payment QR Image</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <UpiQrCode
                    upiId={profile.upiId}
                    payeeName={
                      profile.bankAccountHolder || profile.authorizedSignatory
                    }
                    uploadedQrDataUrl={profile.paymentQrDataUrl}
                    sizePx={56}
                  />
                  <div className="flex flex-col gap-1.5">
                    <input
                      ref={qrInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) =>
                        void handleImageUpload(e, 'paymentQrDataUrl')
                      }
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => qrInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-slate-800 dark:text-zinc-200 bg-white dark:bg-[#08080A] border border-slate-200 dark:border-white/[0.1] hover:border-amber-500/50 rounded-lg transition-colors"
                    >
                      <Upload className="w-3 h-3" />
                      <span>Upload QR</span>
                    </button>
                    {profile.paymentQrDataUrl && (
                      <button
                        type="button"
                        onClick={() => updateField('paymentQrDataUrl', null)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] text-rose-500 hover:bg-rose-500/10 rounded-md transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] space-y-2.5">
                <div className="text-[11px] font-semibold text-slate-800 dark:text-zinc-200">
                  Organization Emblem
                </div>
                <div className="flex items-center gap-2.5">
                  <StudioLogo
                    logoDataUrl={profile.logoDataUrl}
                    companyName={profile.companyName}
                    size="md"
                  />
                  <div className="flex flex-col gap-1.5">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => void handleImageUpload(e, 'logoDataUrl')}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-slate-800 dark:text-zinc-200 bg-white dark:bg-[#08080A] border border-slate-200 dark:border-white/[0.1] hover:border-amber-500/50 rounded-lg transition-colors"
                    >
                      <Upload className="w-3 h-3" />
                      <span>Upload Logo</span>
                    </button>
                    {profile.logoDataUrl && (
                      <button
                        type="button"
                        onClick={() => updateField('logoDataUrl', null)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] text-rose-500 hover:bg-rose-500/10 rounded-md transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-800 dark:text-zinc-200">
                  <Stamp className="w-3.5 h-3.5 text-amber-500" />
                  <span>Official Seal</span>
                </div>
                <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-zinc-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profile.stampMultiplyBlend}
                    onChange={(e) =>
                      updateField('stampMultiplyBlend', e.target.checked)
                    }
                    className="w-3.5 h-3.5 rounded accent-amber-500"
                  />
                  <span>Transparent seal blend on documents</span>
                </label>
                <input
                  ref={stampInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => void handleImageUpload(e, 'stampDataUrl')}
                  className="hidden"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stampInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-slate-800 dark:text-zinc-200 bg-white dark:bg-[#08080A] border border-slate-200 dark:border-white/[0.1] hover:border-amber-500/50 rounded-lg transition-colors"
                  >
                    <Upload className="w-3 h-3" />
                    <span>Upload Seal</span>
                  </button>
                  {profile.stampDataUrl && (
                    <button
                      type="button"
                      onClick={() => updateField('stampDataUrl', null)}
                      className="text-[11px] text-rose-500 hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] space-y-2">
                <div className="text-[11px] font-semibold text-slate-800 dark:text-zinc-200">
                  Signatory Image
                </div>
                <input
                  ref={sigInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) =>
                    void handleImageUpload(e, 'signatureDataUrl')
                  }
                  className="hidden"
                />
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => sigInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-slate-800 dark:text-zinc-200 bg-white dark:bg-[#08080A] border border-slate-200 dark:border-white/[0.1] hover:border-amber-500/50 rounded-lg transition-colors"
                  >
                    <Upload className="w-3 h-3" />
                    <span>Upload Signature</span>
                  </button>
                  {profile.signatureDataUrl && (
                    <button
                      type="button"
                      onClick={() => updateField('signatureDataUrl', null)}
                      className="text-[11px] text-rose-500 hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* 4. Change Security PIN (Cloud-Synced 4–6 Digits) */}
          <section className="pt-5 border-t border-slate-200 dark:border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                <span>Change Security PIN</span>
              </div>
              <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">
                {hasCustomPin ? 'Cloud Custom PIN' : 'Default PIN'}
              </span>
            </div>

            <form
              onSubmit={(e) => void handleUpdateSecurityPin(e)}
              className="space-y-2.5"
              noValidate
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label htmlFor="drawer-current-pin" className={labelClass}>
                    Current PIN
                  </label>
                  <input
                    id="drawer-current-pin"
                    data-testid="drawer-current-pin-input"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={currentPinInput}
                    onChange={(e) =>
                      setCurrentPinInput(
                        e.target.value.replace(/\D/g, '').slice(0, 6)
                      )
                    }
                    placeholder="Current"
                    className={`${inputClass} font-mono tracking-widest`}
                  />
                </div>
                <div>
                  <label htmlFor="drawer-new-pin" className={labelClass}>
                    New PIN (4–6)
                  </label>
                  <input
                    id="drawer-new-pin"
                    data-testid="drawer-new-pin-input"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={newPinInput}
                    onChange={(e) =>
                      setNewPinInput(
                        e.target.value.replace(/\D/g, '').slice(0, 6)
                      )
                    }
                    placeholder="4–6 digits"
                    className={`${inputClass} font-mono tracking-widest`}
                  />
                </div>
                <div>
                  <label htmlFor="drawer-confirm-pin" className={labelClass}>
                    Confirm PIN
                  </label>
                  <input
                    id="drawer-confirm-pin"
                    data-testid="drawer-confirm-pin-input"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={confirmPinInput}
                    onChange={(e) =>
                      setConfirmPinInput(
                        e.target.value.replace(/\D/g, '').slice(0, 6)
                      )
                    }
                    placeholder="Confirm"
                    className={`${inputClass} font-mono tracking-widest`}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  disabled={pinBusy}
                  data-testid="drawer-update-pin-btn"
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black text-xs font-semibold transition-colors"
                >
                  {pinBusy ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <KeyRound className="w-3.5 h-3.5" />
                  )}
                  <span>Save Cloud PIN</span>
                </button>
                {hasCustomPin && (
                  <button
                    type="button"
                    disabled={pinBusy}
                    onClick={() => void handleResetDefaultPin()}
                    data-testid="drawer-reset-pin-btn"
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.1] text-xs font-medium text-slate-700 dark:text-zinc-300 hover:border-amber-500/40 transition-colors"
                  >
                    Restore Default PIN
                  </button>
                )}
              </div>

              {pinMessage && (
                <p
                  role="status"
                  data-testid="drawer-pin-status"
                  className={`text-xs font-medium ${
                    pinMessage.type === 'ok'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {pinMessage.text}
                </p>
              )}
            </form>
          </section>

          {/* 5. Data Operations (Export, Import, Webhook, Latency Diagnostics) */}
          <section className="pt-5 border-t border-slate-200 dark:border-white/[0.08] space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                <Activity className="w-3.5 h-3.5 text-amber-500" />
                <span>Data Operations</span>
              </div>
              <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
                {requestCount} intake · {projectCount} billing
              </span>
            </div>

            {/* Backup Snapshot Controls */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onExportJsonSnapshot}
                data-testid="drawer-export-json-btn"
                className="min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.1] hover:border-amber-500/50 text-xs font-medium text-slate-800 dark:text-zinc-200 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-amber-500" />
                <span>Export JSON Snapshot</span>
              </button>
              <button
                type="button"
                onClick={onTriggerImportBackup}
                data-testid="drawer-import-json-btn"
                className="min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.1] hover:border-amber-500/50 text-xs font-medium text-slate-800 dark:text-zinc-200 transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-amber-500" />
                <span>Import Backup</span>
              </button>
            </div>

            {/* Webhook Endpoint Config */}
            <div className="space-y-1.5">
              <label htmlFor="drawer-webhook-url" className={labelClass}>
                Webhook Endpoint URL (HTTPS)
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Link2 className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="drawer-webhook-url"
                    type="url"
                    value={webhookDraft}
                    onChange={(e) => setWebhookDraft(e.target.value)}
                    placeholder="https://hooks.example.com/intake"
                    className={`${inputClass} pl-8 font-mono`}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSaveWebhook}
                  className="min-h-[34px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.1] hover:border-amber-500/50 text-xs font-medium text-slate-800 dark:text-zinc-200 whitespace-nowrap transition-colors"
                >
                  {webhookSaved ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <span>Save</span>
                  )}
                </button>
              </div>
            </div>

            {/* API Latency Diagnostics */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-medium text-slate-900 dark:text-zinc-100">
                  API Latency Diagnostics
                </div>
                <button
                  type="button"
                  disabled={diagBusy}
                  onClick={() => void handleRunDiagnostics()}
                  data-testid="drawer-latency-diag-btn"
                  className="min-h-[32px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-[#08080A] border border-slate-200 dark:border-white/[0.1] hover:border-amber-500/50 text-[11px] font-semibold text-slate-800 dark:text-zinc-200 transition-colors"
                >
                  {diagBusy ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Activity className="w-3 h-3 text-emerald-500" />
                  )}
                  <span>Run Probe</span>
                </button>
              </div>

              {diagResult && (
                <div
                  data-testid="drawer-latency-result"
                  className="pt-2 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between text-[11px] font-mono tabular-nums"
                >
                  <span
                    className={
                      diagResult.ok
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-500'
                    }
                  >
                    {diagResult.ok
                      ? `Healthy · ${diagResult.storage || 'cloud'}`
                      : diagResult.error || 'Degraded'}
                  </span>
                  <span className="text-slate-600 dark:text-zinc-300 font-semibold">
                    {diagResult.latencyMs} ms
                  </span>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Drawer Footer — Lock Admin Session */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0A0A0C] flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              onLockSession();
            }}
            data-testid="drawer-lock-session-btn"
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock Admin Session</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-black text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            Close
          </button>
        </div>
      </aside>
    </div>
  );
};
