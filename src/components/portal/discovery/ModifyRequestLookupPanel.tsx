import React, { useState } from 'react';
import {
  AlertCircle,
  Ban,
  FileEdit,
  Loader2,
  Lock,
  PlusCircle,
  Search,
} from 'lucide-react';
import type { SubmittedClientRequest } from '../../../types/portal';
import { lookupClientRequestForRevision } from '../../../utils/cloudSync';
import {
  isValidEmailAddress,
  sanitizeIndianPhoneDigits,
} from '../../../utils/portalStorage';
import { FIELD_INPUT_CLASS, FieldLabel } from './DiscoveryFieldPrimitives';

interface ModifyRequestLookupPanelProps {
  onLoadRevision: (
    record: SubmittedClientRequest,
    credentials: { email: string; phone: string }
  ) => void;
  onStartNewRequest: () => void;
  onReturnHome: () => void;
}

export const ModifyRequestLookupPanel: React.FC<
  ModifyRequestLookupPanelProps
> = ({ onLoadRevision, onStartNewRequest, onReturnHome }) => {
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
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div
      data-testid="modify-request-lookup-panel"
      className="ybf-slide-next max-w-2xl mx-auto rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#09090B] p-6 sm:p-8 shadow-sm space-y-6"
    >
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 font-mono text-[10.5px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
          <FileEdit className="w-3.5 h-3.5" />
          <span>3-Credential Self-Service Verification</span>
        </div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          Modify Existing Project Specification
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
          Enter your Reference ID, registered email, and 10-digit mobile number to securely load your synced specification into the 10-step intake engine.
        </p>
      </div>

      <form onSubmit={handleLookupSubmit} className="space-y-4">
        <div>
          <FieldLabel
            htmlFor="lookup-ref-id"
            label="Reference ID"
            required
          />
          <input
            id="lookup-ref-id"
            data-testid="lookup-ref-id"
            type="text"
            value={lookupRefId}
            onChange={(e) => setLookupRefId(e.target.value.toUpperCase())}
            placeholder="YBF-REQ-2026-XXXX"
            className={`${FIELD_INPUT_CLASS} font-mono uppercase`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel
              htmlFor="lookup-email"
              label="Registered Email"
              required
            />
            <input
              id="lookup-email"
              data-testid="lookup-email"
              type="email"
              value={lookupEmail}
              onChange={(e) => setLookupEmail(e.target.value)}
              placeholder="name@organization.com"
              className={FIELD_INPUT_CLASS}
            />
          </div>

          <div>
            <FieldLabel
              htmlFor="lookup-phone"
              label="Registered +91 Mobile"
              required
            />
            <div className="flex items-stretch rounded-xl border border-slate-300 dark:border-white/[0.11] bg-slate-50 dark:bg-black overflow-hidden focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20">
              <span className="inline-flex items-center px-3 bg-slate-100 dark:bg-[#141418] border-r border-slate-300 dark:border-white/[0.1] font-mono text-xs font-bold text-slate-700 dark:text-amber-400 select-none">
                +91
              </span>
              <input
                id="lookup-phone"
                data-testid="lookup-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={lookupPhone}
                onChange={(e) =>
                  setLookupPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                }
                placeholder="9876543210"
                className="w-full min-h-[44px] px-3 py-2.5 text-sm font-mono tabular-nums bg-transparent text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {lookupError && (
          <div
            role="alert"
            data-testid="lookup-error-banner"
            className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{lookupError}</span>
          </div>
        )}

        {completedLockNotice && (
          <div
            data-testid="completed-lock-notice"
            className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 space-y-2 text-xs"
          >
            <div className="flex items-center gap-2 font-semibold text-amber-800 dark:text-amber-300">
              <Lock className="w-4 h-4 shrink-0" />
              <span>
                Specification {completedLockNotice.requestId} is Completed & Locked
              </span>
            </div>
            <p className="text-slate-700 dark:text-zinc-300 leading-relaxed">
              {completedLockNotice.message}
            </p>
          </div>
        )}

        {declinedNotice && (
          <div
            data-testid="declined-request-notice"
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 space-y-2 text-xs"
          >
            <div className="flex items-center gap-2 font-semibold text-rose-700 dark:text-rose-300">
              <Ban className="w-4 h-4 shrink-0" />
              <span>
                Specification {declinedNotice.requestId} Was Declined
              </span>
            </div>
            <p className="text-slate-700 dark:text-zinc-200 leading-relaxed">
              {declinedNotice.declineReason}
            </p>
            <p className="text-slate-500 dark:text-zinc-400">
              {declinedNotice.message}
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onReturnHome}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 dark:border-white/[0.12] text-xs font-medium text-slate-700 dark:text-zinc-300 hover:border-amber-500/50"
            >
              Launchpad
            </button>
            <button
              type="button"
              onClick={onStartNewRequest}
              data-testid="lookup-switch-new-btn"
              className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 dark:border-white/[0.12] text-xs font-medium text-slate-700 dark:text-zinc-300 hover:border-amber-500/50 inline-flex items-center gap-1.5"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Start New Request</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={lookupLoading}
            data-testid="lookup-submit-btn"
            className="ybf-btn-tactile min-h-[42px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-black text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
          >
            {lookupLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            <span>{lookupLoading ? 'Verifying…' : 'Verify & Load Specification'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
