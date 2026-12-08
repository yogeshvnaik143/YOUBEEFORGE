import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Ban,
  Building2,
  ChevronDown,
  ChevronUp,
  FileEdit,
  Globe,
  Home,
  ImagePlus,
  Loader2,
  Lock,
  PlusCircle,
  Search,
  Share2,
  Trash2,
  User,
} from 'lucide-react';
import { PREFERRED_CONTACT_OPTIONS } from '../../data/portalOptions';
import type {
  ClientRequestDraft,
  ClientRevisionSession,
  SubmittedClientRequest,
} from '../../types/portal';
import { lookupClientRequestForRevision } from '../../utils/cloudSync';
import {
  compressLogoFileToDataUrl,
  isValidEmailAddress,
  sanitizeIndianPhoneDigits,
  type Step1ValidationResult,
} from '../../utils/portalStorage';

interface Step1ClientDetailsProps {
  draft: ClientRequestDraft;
  errors: Step1ValidationResult['errors'];
  revisionSession: ClientRevisionSession | null;
  initialEntryMode?: 'new' | 'modify';
  onChange: (updater: (prev: ClientRequestDraft) => ClientRequestDraft) => void;
  onLoadRevision: (
    record: SubmittedClientRequest,
    credentials: { email: string; phone: string }
  ) => void;
  onExitRevision: () => void;
  onReturnHome?: () => void;
  onStartNewRequest?: () => void;
  onNext: () => void;
  onNotify: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

const INPUT_BASE =
  'w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-black text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 border border-slate-300 dark:border-white/[0.1] rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all';

interface IndianPhoneInputProps {
  id: string;
  testId: string;
  label: string;
  required?: boolean;
  value: string;
  error?: string;
  placeholder?: string;
  onChangeDigits: (digits: string) => void;
}

const IndianPhoneInput: React.FC<IndianPhoneInputProps> = ({
  id,
  testId,
  label,
  required,
  value,
  error,
  placeholder = '9876543210',
  onChangeDigits,
}) => {
  const digits = sanitizeIndianPhoneDigits(value);
  const [nonDigitAttempt, setNonDigitAttempt] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const hadNonDigit = /[^\d]/.test(raw);
    const cleaned = raw.replace(/\D/g, '').slice(0, 10);
    setNonDigitAttempt(hadNonDigit);
    onChangeDigits(cleaned);
  };

  const inlineIncomplete =
    digits.length > 0 && digits.length < 10
      ? `Enter all 10 digits (${digits.length}/10).`
      : undefined;
  const activeError = error || inlineIncomplete;

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
      >
        {label} {required && <span className="text-amber-500">*</span>}
      </label>
      <div
        className={`flex items-stretch rounded-xl border bg-slate-50 dark:bg-black transition-all overflow-hidden focus-within:ring-2 focus-within:ring-amber-500/20 ${
          activeError
            ? 'border-rose-500 focus-within:border-rose-500'
            : 'border-slate-300 dark:border-white/[0.1] focus-within:border-amber-500'
        }`}
      >
        <span
          aria-label="India country code +91"
          data-testid={`${testId}-prefix`}
          className="inline-flex items-center px-3 bg-slate-100 dark:bg-[#141418] border-r border-slate-300 dark:border-white/[0.1] font-mono text-xs font-bold text-slate-700 dark:text-amber-400 select-none shrink-0"
        >
          +91
        </span>
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          pattern="[0-9]{10}"
          maxLength={10}
          autoComplete="tel-national"
          value={digits}
          onChange={handleInputChange}
          placeholder={placeholder}
          data-testid={testId}
          aria-invalid={Boolean(activeError)}
          className="w-full min-h-[44px] px-3 py-2.5 text-sm font-mono tabular-nums bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none"
        />
        <span className="inline-flex items-center pr-3 font-mono text-[10px] tabular-nums text-slate-400 dark:text-zinc-500 select-none shrink-0">
          {digits.length}/10
        </span>
      </div>
      {activeError ? (
        <p className="mt-1 text-xs text-rose-500">{activeError}</p>
      ) : nonDigitAttempt ? (
        <p className="mt-1 text-[11px] text-amber-600 dark:text-amber-400">
          Numeric digits only (0–9).
        </p>
      ) : null}
    </div>
  );
};

export const Step1ClientDetails: React.FC<Step1ClientDetailsProps> = ({
  draft,
  errors,
  revisionSession,
  initialEntryMode = 'new',
  onChange,
  onLoadRevision,
  onExitRevision,
  onReturnHome,
  onStartNewRequest,
  onNext,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [entryMode, setEntryMode] = useState<'new' | 'modify'>(initialEntryMode);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [showSocialLinks, setShowSocialLinks] = useState(() =>
    Object.values(draft.socialLinks).some((v) => v.trim().length > 0)
  );

  // Self-service revision lookup state
  const [lookupRefId, setLookupRefId] = useState('');
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [completedLockNotice, setCompletedLockNotice] = useState<{
    requestId: string;
    businessName: string;
    message: string;
  } | null>(null);
  const [declinedNotice, setDeclinedNotice] = useState<{
    requestId: string;
    businessName: string;
    declineReason: string;
    message: string;
  } | null>(null);

  const handleLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setCompletedLockNotice(null);
    setDeclinedNotice(null);

    const cleanId = lookupRefId.trim();
    const cleanEmail = lookupEmail.trim();
    const cleanPhone = sanitizeIndianPhoneDigits(lookupPhone);

    if (!cleanId || cleanId.length < 4) {
      setLookupError('Enter a valid Reference Number (e.g., YBF-REQ-2026-XXXX).');
      return;
    }
    if (!isValidEmailAddress(cleanEmail)) {
      setLookupError('Enter the registered email address.');
      return;
    }
    if (cleanPhone.length !== 10) {
      setLookupError('Enter the 10-digit registered mobile number.');
      return;
    }

    setLookupLoading(true);
    try {
      const result = await lookupClientRequestForRevision({
        requestId: cleanId,
        email: cleanEmail,
        phone: cleanPhone,
      });

      if (!result.ok) {
        setLookupError(result.error);
        return;
      }

      if (result.locked) {
        if (result.status === 'Declined') {
          setDeclinedNotice({
            requestId: result.requestId,
            businessName: result.businessName,
            declineReason:
              result.declineReason ||
              'This project request could not be approved under current studio parameters.',
            message: result.message,
          });
        } else {
          setCompletedLockNotice({
            requestId: result.requestId,
            businessName: result.businessName,
            message: result.message,
          });
        }
        return;
      }

      onLoadRevision(result.request, {
        email: cleanEmail,
        phone: cleanPhone,
      });
      setEntryMode('new');
    } finally {
      setLookupLoading(false);
    }
  };

  const handleLogoFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const { dataUrl, fileName } = await compressLogoFileToDataUrl(file);
      onChange((prev) => ({
        ...prev,
        hasLogo: 'yes',
        logoDataUrl: dataUrl,
        logoFileName: fileName,
      }));
      onNotify(`Brand asset "${fileName}" attached.`, 'success');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to process image asset.';
      onNotify(message, 'error');
    } finally {
      setUploadingLogo(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const updateSocial = (
    key: keyof ClientRequestDraft['socialLinks'],
    value: string
  ) => {
    onChange((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [key]: value,
      },
    }));
  };

  const socialCount = Object.values(draft.socialLinks).filter(
    (v) => v.trim().length > 0
  ).length;

  return (
    <div className="space-y-6">
      {/* Top Portal Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-600 dark:text-amber-400">
            Step 01 · Client &amp; Organization Profile
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
            {revisionSession
              ? `Revise Specification · ${revisionSession.requestId}`
              : 'Project Intake Specification'}
          </h1>
        </div>

        {/* Segmented Control */}
        <div
          role="tablist"
          aria-label="Portal entry mode"
          data-testid="entry-mode-switcher"
          className="inline-grid grid-cols-2 p-1 rounded-xl bg-slate-200/80 dark:bg-[#0D0D10] border border-slate-300/80 dark:border-white/[0.08] shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={entryMode === 'new'}
            data-testid="mode-tab-new"
            onClick={() => {
              setEntryMode('new');
              setLookupError(null);
              setCompletedLockNotice(null);
              setDeclinedNotice(null);
            }}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
              entryMode === 'new'
                ? 'bg-amber-500 text-black shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Initiate New Request</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={entryMode === 'modify'}
            data-testid="mode-tab-modify"
            onClick={() => setEntryMode('modify')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
              entryMode === 'modify'
                ? 'bg-amber-500 text-black shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileEdit className="w-3.5 h-3.5 shrink-0" />
            <span>Modify Existing Request</span>
          </button>
        </div>
      </div>

      {/* MODIFY EXISTING REQUEST PANEL */}
      {entryMode === 'modify' ? (
        <section
          aria-label="Verify existing specification credentials"
          data-testid="modify-request-panel"
          className="oled-card rounded-2xl p-6 sm:p-7 space-y-5"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
                <Search className="w-4 h-4" />
              </div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Specification Credential Verification
              </h2>
            </div>
            {revisionSession && (
              <button
                type="button"
                onClick={onExitRevision}
                className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline whitespace-nowrap"
              >
                Switch to New Draft
              </button>
            )}
          </div>

          <form onSubmit={handleLookupSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="lookup-ref-id"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                >
                  Reference Number <span className="text-amber-500">*</span>
                </label>
                <input
                  id="lookup-ref-id"
                  type="text"
                  value={lookupRefId}
                  onChange={(e) => setLookupRefId(e.target.value.toUpperCase())}
                  placeholder="YBF-REQ-2026-XXXX"
                  data-testid="lookup-ref-input"
                  className={`${INPUT_BASE} font-mono uppercase`}
                />
              </div>

              <div>
                <label
                  htmlFor="lookup-email"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                >
                  Registered Email Address <span className="text-amber-500">*</span>
                </label>
                <input
                  id="lookup-email"
                  type="email"
                  value={lookupEmail}
                  onChange={(e) => setLookupEmail(e.target.value)}
                  placeholder="name@company.in"
                  data-testid="lookup-email-input"
                  className={INPUT_BASE}
                />
              </div>

              <IndianPhoneInput
                id="lookup-phone"
                testId="lookup-phone-input"
                label="Registered Mobile Number"
                required
                value={lookupPhone}
                onChangeDigits={setLookupPhone}
              />
            </div>

            {lookupError && (
              <div
                role="alert"
                data-testid="lookup-error-alert"
                className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-400"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{lookupError}</span>
              </div>
            )}

            {completedLockNotice && (
              <div
                role="status"
                data-testid="completed-lock-notice"
                className="flex items-start gap-3 px-4 py-4 rounded-xl bg-slate-100 dark:bg-[#121216] border border-amber-500/40"
              >
                <div className="w-9 h-9 rounded-lg bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                    Read-Only · {completedLockNotice.requestId}
                    {completedLockNotice.businessName
                      ? ` · ${completedLockNotice.businessName}`
                      : ''}
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {completedLockNotice.message}
                  </p>
                </div>
              </div>
            )}

            {declinedNotice && (
              <div
                role="status"
                data-testid="declined-status-card"
                className="rounded-2xl bg-rose-50/90 dark:bg-[#160B0E] border border-rose-500/40 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                      <Ban className="w-5 h-5" />
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider bg-rose-600 text-white">
                          Request Declined
                        </span>
                        <span className="font-mono text-xs font-bold text-slate-700 dark:text-zinc-300">
                          {declinedNotice.requestId}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {declinedNotice.businessName || 'Submitted Specification'}
                      </h3>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 dark:bg-black/60 border border-rose-500/30 text-[11px] font-mono text-rose-700 dark:text-rose-300">
                    <Lock className="w-3 h-3" />
                    Editing Locked
                  </span>
                </div>

                <div className="rounded-xl bg-white/90 dark:bg-black/70 border border-rose-500/25 p-3.5 space-y-1">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    Official Engineering Review Reason
                  </div>
                  <p
                    data-testid="declined-reason-text"
                    className="text-sm text-slate-800 dark:text-zinc-100 leading-relaxed whitespace-pre-line"
                  >
                    {declinedNotice.declineReason}
                  </p>
                </div>

                <p className="text-xs text-slate-600 dark:text-zinc-400">
                  {declinedNotice.message} You may return to the Welcome Homepage
                  or initiate a fresh specification request with updated scope.
                </p>

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                  {onReturnHome && (
                    <button
                      type="button"
                      onClick={onReturnHome}
                      data-testid="declined-return-home-btn"
                      className="min-h-[40px] px-4 py-2 inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-zinc-200 bg-white dark:bg-[#141418] border border-slate-300 dark:border-white/[0.12] hover:border-amber-500/60 rounded-xl transition-colors"
                    >
                      <Home className="w-3.5 h-3.5" />
                      <span>Return to Welcome Homepage</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setDeclinedNotice(null);
                      if (onStartNewRequest) {
                        onStartNewRequest();
                      } else {
                        setEntryMode('new');
                      }
                    }}
                    data-testid="declined-start-new-btn"
                    className="min-h-[40px] px-4 py-2 inline-flex items-center gap-2 text-xs font-bold text-black bg-amber-500 hover:bg-amber-400 rounded-xl transition-colors"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Initiate New Request</span>
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={lookupLoading}
                data-testid="lookup-submit-btn"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-black bg-amber-500 hover:bg-amber-400 disabled:opacity-60 rounded-xl transition-all whitespace-nowrap"
              >
                {lookupLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <span>Verify &amp; Load Specification</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      ) : (
        /* INITIATE NEW REQUEST (OR ACTIVE LOADED REVISION) FORM */
        <>
          {/* CARD 1: Primary Contact */}
          <section className="oled-card rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
                <User className="w-4 h-4" />
              </div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Primary Contact
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="client-full-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                >
                  Full Name <span className="text-amber-500">*</span>
                </label>
                <input
                  id="client-full-name"
                  type="text"
                  value={draft.fullName}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, fullName: e.target.value }))
                  }
                  placeholder="e.g., Rajesh Kulkarni"
                  data-testid="input-full-name"
                  aria-invalid={Boolean(errors.fullName)}
                  className={`${INPUT_BASE} ${
                    errors.fullName ? 'border-rose-500 focus:border-rose-500' : ''
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-rose-500">{errors.fullName}</p>
                )}
              </div>

              <IndianPhoneInput
                id="client-mobile"
                testId="input-mobile"
                label="Primary Contact Number"
                required
                value={draft.mobileWhatsapp}
                error={errors.mobileWhatsapp}
                onChangeDigits={(digits) =>
                  onChange((prev) => ({ ...prev, mobileWhatsapp: digits }))
                }
              />

              <IndianPhoneInput
                id="client-alt-phone"
                testId="input-alt-phone"
                label="Alternate Contact Number"
                value={draft.alternatePhone}
                error={errors.alternatePhone}
                placeholder="Optional 10-digit number"
                onChangeDigits={(digits) =>
                  onChange((prev) => ({ ...prev, alternatePhone: digits }))
                }
              />

              <div>
                <label
                  htmlFor="client-email"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                >
                  Registered Email Address <span className="text-amber-500">*</span>
                </label>
                <input
                  id="client-email"
                  type="email"
                  value={draft.email}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="name@company.in"
                  data-testid="input-email"
                  aria-invalid={Boolean(errors.email)}
                  className={`${INPUT_BASE} ${
                    errors.email ? 'border-rose-500 focus:border-rose-500' : ''
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-500">{errors.email}</p>
                )}
              </div>
            </div>

            {/* Preferred Communication Channel */}
            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-2">
                Preferred Channel
              </span>
              <div className="flex flex-wrap gap-2">
                {PREFERRED_CONTACT_OPTIONS.map((option) => {
                  const selected = draft.preferredContact === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          preferredContact: option.id,
                        }))
                      }
                      aria-pressed={selected}
                      className={`min-h-[40px] px-4 py-2 text-xs font-semibold rounded-xl border transition-all whitespace-nowrap ${
                        selected
                          ? 'bg-amber-500 text-black border-amber-500'
                          : 'bg-slate-50 dark:bg-black text-slate-700 dark:text-zinc-300 border-slate-300 dark:border-white/[0.1] hover:border-amber-500/50'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* CARD 2: Organization Profile */}
          <section className="oled-card rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Organization Profile
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="business-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                >
                  Organization / Brand Name{' '}
                  <span className="text-amber-500">*</span>
                </label>
                <input
                  id="business-name"
                  type="text"
                  value={draft.businessName}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, businessName: e.target.value }))
                  }
                  placeholder="e.g., Atmabala Gokarna Enterprises"
                  data-testid="input-business-name"
                  aria-invalid={Boolean(errors.businessName)}
                  className={`${INPUT_BASE} ${
                    errors.businessName
                      ? 'border-rose-500 focus:border-rose-500'
                      : ''
                  }`}
                />
                {errors.businessName && (
                  <p className="mt-1 text-xs text-rose-500">
                    {errors.businessName}
                  </p>
                )}
              </div>

              <IndianPhoneInput
                id="business-phone"
                testId="input-business-phone"
                label="Business Contact Number"
                value={draft.businessPhone}
                error={errors.businessPhone}
                placeholder="Official desk / support line"
                onChangeDigits={(digits) =>
                  onChange((prev) => ({ ...prev, businessPhone: digits }))
                }
              />

              <div>
                <label
                  htmlFor="business-tagline"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                >
                  Brand Tagline
                </label>
                <input
                  id="business-tagline"
                  type="text"
                  value={draft.businessTagline}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      businessTagline: e.target.value,
                    }))
                  }
                  placeholder="Concise positioning statement"
                  className={INPUT_BASE}
                />
              </div>

              <div>
                <label
                  htmlFor="business-timings"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                >
                  Operating Hours
                </label>
                <input
                  id="business-timings"
                  type="text"
                  value={draft.workingDaysTimings}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      workingDaysTimings: e.target.value,
                    }))
                  }
                  placeholder="Mon–Sat, 09:00–19:00 IST"
                  className={INPUT_BASE}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="business-address"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                >
                  Registered Address / City
                </label>
                <input
                  id="business-address"
                  type="text"
                  value={draft.cityVillageAddress}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      cityVillageAddress: e.target.value,
                    }))
                  }
                  placeholder="Street, City, State, PIN"
                  className={INPUT_BASE}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="google-maps-link"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                >
                  Google Maps Location URL
                </label>
                <input
                  id="google-maps-link"
                  type="url"
                  value={draft.googleMapsLink}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      googleMapsLink: e.target.value,
                    }))
                  }
                  placeholder="https://maps.app.goo.gl/..."
                  className={INPUT_BASE}
                />
              </div>
            </div>

            {/* Domain & Brand Asset Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-white/[0.06]">
              {/* Domain Provisioning */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-black/70 border border-slate-200 dark:border-white/[0.08] space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-zinc-200">
                  <Globe className="w-4 h-4 text-amber-500" />
                  <span>Domain Ownership</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, hasDomain: 'yes' }))
                    }
                    aria-pressed={draft.hasDomain === 'yes'}
                    className={`flex-1 min-h-[40px] text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                      draft.hasDomain === 'yes'
                        ? 'bg-amber-500 text-black border-amber-500'
                        : 'bg-white dark:bg-[#0D0D10] text-slate-700 dark:text-zinc-300 border-slate-300 dark:border-white/[0.1]'
                    }`}
                  >
                    Domain Owned
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        hasDomain: 'no',
                        domainName: '',
                      }))
                    }
                    aria-pressed={draft.hasDomain === 'no'}
                    className={`flex-1 min-h-[40px] text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                      draft.hasDomain === 'no'
                        ? 'bg-amber-500 text-black border-amber-500'
                        : 'bg-white dark:bg-[#0D0D10] text-slate-700 dark:text-zinc-300 border-slate-300 dark:border-white/[0.1]'
                    }`}
                  >
                    Provision New
                  </button>
                </div>

                {draft.hasDomain === 'yes' && (
                  <input
                    type="text"
                    value={draft.domainName}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        domainName: e.target.value,
                      }))
                    }
                    placeholder="example.in"
                    data-testid="input-domain-name"
                    className={INPUT_BASE}
                  />
                )}
              </div>

              {/* Brand Mark / Logo */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-black/70 border border-slate-200 dark:border-white/[0.08] space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-zinc-200">
                  <ImagePlus className="w-4 h-4 text-amber-500" />
                  <span>Brand Mark / Logo</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, hasLogo: 'yes' }))
                    }
                    aria-pressed={draft.hasLogo === 'yes'}
                    className={`flex-1 min-h-[40px] text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                      draft.hasLogo === 'yes'
                        ? 'bg-amber-500 text-black border-amber-500'
                        : 'bg-white dark:bg-[#0D0D10] text-slate-700 dark:text-zinc-300 border-slate-300 dark:border-white/[0.1]'
                    }`}
                  >
                    Upload Asset
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        hasLogo: 'no',
                        logoDataUrl: null,
                        logoFileName: '',
                      }))
                    }
                    aria-pressed={draft.hasLogo === 'no'}
                    className={`flex-1 min-h-[40px] text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                      draft.hasLogo === 'no'
                        ? 'bg-amber-500 text-black border-amber-500'
                        : 'bg-white dark:bg-[#0D0D10] text-slate-700 dark:text-zinc-300 border-slate-300 dark:border-white/[0.1]'
                    }`}
                  >
                    Design Required
                  </button>
                </div>

                {draft.hasLogo === 'yes' && (
                  <div className="flex items-center gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={handleLogoFileChange}
                      className="hidden"
                      data-testid="input-logo-file"
                    />
                    {draft.logoDataUrl ? (
                      <div className="flex items-center gap-3 w-full">
                        <img
                          src={draft.logoDataUrl}
                          alt="Uploaded brand mark"
                          className="w-11 h-11 rounded-lg object-contain bg-white border border-slate-200 dark:border-zinc-700 p-1 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-medium text-slate-800 dark:text-zinc-200 truncate">
                            {draft.logoFileName || 'brand-mark.png'}
                          </div>
                          <div className="flex items-center gap-3 mt-1">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="text-xs font-medium text-amber-500 hover:underline"
                            >
                              Replace
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onChange((prev) => ({
                                  ...prev,
                                  logoDataUrl: null,
                                  logoFileName: '',
                                }))
                              }
                              className="inline-flex items-center gap-1 text-xs text-rose-500 hover:underline"
                            >
                              <Trash2 className="w-3 h-3" />
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={uploadingLogo}
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full min-h-[42px] px-3 py-2 text-xs font-semibold rounded-lg border border-dashed border-slate-400 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:border-amber-500 hover:text-amber-500 transition-colors"
                      >
                        {uploadingLogo
                          ? 'Processing asset...'
                          : 'Select Logo (PNG / SVG / WebP)'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* CARD 3: Digital Channels (Collapsible) */}
          <section className="oled-card rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowSocialLinks((prev) => !prev)}
              aria-expanded={showSocialLinks}
              className="w-full p-5 sm:p-6 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
                  <Share2 className="w-4 h-4" />
                </div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Digital Channels &amp; Profiles
                  </h2>
                  <span className="text-xs font-mono text-slate-500 dark:text-zinc-500 tabular-nums">
                    {socialCount > 0 ? `(${socialCount} linked)` : 'Optional'}
                  </span>
                </div>
              </div>
              {showSocialLinks ? (
                <ChevronUp className="w-4 h-4 text-slate-500 dark:text-zinc-400 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500 dark:text-zinc-400 shrink-0" />
              )}
            </button>

            {showSocialLinks && (
              <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-200 dark:border-white/[0.06] grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    WhatsApp Business Link
                  </label>
                  <input
                    type="text"
                    value={draft.socialLinks.whatsappBusiness}
                    onChange={(e) =>
                      updateSocial('whatsappBusiness', e.target.value)
                    }
                    placeholder="wa.me/91XXXXXXXXXX"
                    className={INPUT_BASE}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    Instagram
                  </label>
                  <input
                    type="text"
                    value={draft.socialLinks.instagram}
                    onChange={(e) => updateSocial('instagram', e.target.value)}
                    placeholder="@brandhandle"
                    className={INPUT_BASE}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    Facebook Page
                  </label>
                  <input
                    type="text"
                    value={draft.socialLinks.facebook}
                    onChange={(e) => updateSocial('facebook', e.target.value)}
                    placeholder="facebook.com/company"
                    className={INPUT_BASE}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    YouTube Channel
                  </label>
                  <input
                    type="text"
                    value={draft.socialLinks.youtube}
                    onChange={(e) => updateSocial('youtube', e.target.value)}
                    placeholder="youtube.com/@channel"
                    className={INPUT_BASE}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    LinkedIn
                  </label>
                  <input
                    type="text"
                    value={draft.socialLinks.linkedin}
                    onChange={(e) => updateSocial('linkedin', e.target.value)}
                    placeholder="linkedin.com/company/..."
                    className={INPUT_BASE}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    X (Twitter)
                  </label>
                  <input
                    type="text"
                    value={draft.socialLinks.twitterX}
                    onChange={(e) => updateSocial('twitterX', e.target.value)}
                    placeholder="@handle"
                    className={INPUT_BASE}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    Google Business Profile
                  </label>
                  <input
                    type="text"
                    value={draft.socialLinks.googleBusinessProfile}
                    onChange={(e) =>
                      updateSocial('googleBusinessProfile', e.target.value)
                    }
                    placeholder="g.page/r/..."
                    className={INPUT_BASE}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    Existing Website / Catalog URL
                  </label>
                  <input
                    type="text"
                    value={draft.socialLinks.existingWebsiteOrCatalog}
                    onChange={(e) =>
                      updateSocial('existingWebsiteOrCatalog', e.target.value)
                    }
                    placeholder="https://..."
                    className={INPUT_BASE}
                  />
                </div>
              </div>
            )}
          </section>

          {/* Footer Action (Icon-Only) */}
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onNext}
              data-testid="step1-next-btn"
              aria-label="Continue to Scope"
              title="Continue to Scope (Step 02)"
              className="ybf-icon-btn h-11 w-11 rounded-xl text-black bg-amber-500 hover:bg-amber-400 shadow-lg shadow-amber-500/25"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </>
      )}
    </div>
  );
};
