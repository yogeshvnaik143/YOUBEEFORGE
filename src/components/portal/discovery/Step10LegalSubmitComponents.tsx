import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  FileCheck2,
  Loader2,
  Lock,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  YOUBEEFORGE_EULA_CLAUSES,
  YOUBEEFORGE_EULA_HEADER,
} from '../../../data/clientEula';
import {
  buildStructuredDiscoveryCloudPayload,
  getBudgetBandLabel,
  getConsultationMethodLabel,
  getDeliveryUrgencyLabel,
  getMaintenancePreferenceLabel,
  LEGAL_CONSENT_DEFINITIONS,
} from '../../../data/discoveryPass4Options';
import { SOLUTION_CATEGORY_OPTIONS } from '../../../data/discoveryPass2Options';
import { YOUBEEFORGE_INFO } from '../../../data/portalOptions';
import type {
  DiscoveryIntakeData,
  LegalConsentKey,
} from '../../../types/discovery';
import type {
  ClientRequestDraft,
  ClientRevisionSession,
  SubmittedClientRequest,
} from '../../../types/portal';
import {
  buildAutoExecutiveSummary,
  generateClientBrief,
  generateRequestId,
} from '../../../utils/clientBrief';
import { downloadClientSpecificationPdf } from '../../../utils/clientPdfGenerator';
import {
  enqueuePendingCloudSubmission,
  submitClientRevisionToCloud,
  submitRequestToCloud,
} from '../../../utils/cloudSync';
import {
  formatIndianPhoneDisplay,
  loadWebhookUrl,
  saveSubmittedRequest,
} from '../../../utils/portalStorage';
import { InlineFieldError } from './DiscoveryFieldPrimitives';

interface Step10LegalSubmitProps {
  componentId: 49 | 50;
  data: DiscoveryIntakeData;
  draft: ClientRequestDraft;
  revisionSession: ClientRevisionSession | null;
  previewRefId: string;
  errors: Record<string, string>;
  onUpdate: (updater: (prev: DiscoveryIntakeData) => DiscoveryIntakeData) => void;
  onJumpToComponent: (targetId: number) => void;
  onSubmitSuccessAndRedirect: (
    requestId: string,
    isRevision: boolean,
    consultationNote?: string
  ) => void;
  onNotify: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

export const Step10LegalSubmitComponents: React.FC<Step10LegalSubmitProps> = ({
  componentId,
  data,
  draft,
  revisionSession,
  previewRefId,
  errors,
  onUpdate,
  onJumpToComponent,
  onSubmitSuccessAndRedirect,
  onNotify,
}) => {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const redirectTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const isRevisionMode = Boolean(revisionSession);

  const mandatoryConsentsAcceptedCount = useMemo(
    () =>
      LEGAL_CONSENT_DEFINITIONS.filter(
        (def) => def.mandatory && Boolean(data.c49[def.key])
      ).length,
    [data.c49]
  );

  const toggleConsent = (key: LegalConsentKey, wording: string, mandatory: boolean) => {
    onUpdate((prev) => {
      const nextChecked = !prev.c49[key];
      const nowIso = nextChecked ? new Date().toISOString() : null;
      return {
        ...prev,
        c49: {
          ...prev.c49,
          [key]: nextChecked,
          consentLogs: {
            ...prev.c49.consentLogs,
            [key]: {
              key,
              mandatory,
              accepted: nextChecked,
              wording,
              acceptedAt: nowIso,
            },
          },
        },
      };
    });
  };

  // ==========================================================================
  // COMPONENT 49 — Explicit Legal Consent, Agreements & EULA
  // ==========================================================================
  if (componentId === 49) {
    return (
      <div className="space-y-6">
        {/* Readable EULA & Intake Legal Terms */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.1] bg-slate-50/70 dark:bg-[#09090B] overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-white/[0.08] bg-slate-100/80 dark:bg-[#111115] flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-400">
                Governing Legal Terms · {YOUBEEFORGE_INFO.studioName}
              </div>
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                {YOUBEEFORGE_EULA_HEADER.documentTitle}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
              <span className="px-2 py-0.5 rounded bg-white dark:bg-black border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-300">
                MSA / SOW
              </span>
              <span className="px-2 py-0.5 rounded bg-white dark:bg-black border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-300">
                Privacy / DPA
              </span>
              {data.c03.ndaRequired && (
                <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-800 dark:text-amber-300 font-semibold">
                  NDA Flagged
                </span>
              )}
            </div>
          </div>

          <div className="max-h-[260px] overflow-y-auto px-4 py-3.5 space-y-3 text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
            <p className="text-slate-700 dark:text-zinc-300 font-medium">
              {YOUBEEFORGE_EULA_HEADER.preamble}
            </p>
            <p className="text-[11.5px] bg-white dark:bg-black border border-slate-200 dark:border-white/[0.08] rounded-xl p-3">
              <strong className="text-slate-900 dark:text-white">
                Commercial & Privacy Governance:
              </strong>{' '}
              Upon formal proposal sign-off, engineering engagements are governed
              by YouBeeForge&apos;s Master Services Agreement (MSA), project-specific
              Statement of Work (SOW), and India DPDP-aligned Privacy &amp; Data
              Processing terms.
              {data.c03.ndaRequired
                ? ' Because you requested confidentiality in Component 03, a mutual Non-Disclosure Agreement (NDA) will be prioritized before proprietary handoff.'
                : ' Mutual NDAs are executed upon request prior to confidential exchange.'}
            </p>
            <div className="space-y-2.5">
              {YOUBEEFORGE_EULA_CLAUSES.map((clause) => (
                <div key={clause.number} className="space-y-0.5">
                  <div className="font-bold text-slate-900 dark:text-zinc-100">
                    Clause {clause.number} — {clause.title}
                  </div>
                  <p className="text-[11.5px] leading-relaxed">{clause.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 5 Separate Explicit Consent Checkboxes */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white">
              Explicit Legal Declarations & Consent Audit Log
            </div>
            <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">
              {mandatoryConsentsAcceptedCount}/4 Mandatory Confirmed
            </span>
          </div>

          {LEGAL_CONSENT_DEFINITIONS.map((def) => {
            const checked = Boolean(data.c49[def.key]);
            const log = data.c49.consentLogs[def.key];
            const errMsg = !checked ? errors[def.key] : undefined;

            return (
              <div
                key={def.key}
                className={`rounded-xl border p-3.5 sm:p-4 transition-all ${
                  checked
                    ? 'border-emerald-500/45 bg-emerald-50/40 dark:bg-emerald-950/15'
                    : errMsg
                    ? 'border-rose-500/70 bg-rose-50/40 dark:bg-rose-950/20'
                    : 'border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0B0B0E]'
                }`}
              >
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      toggleConsent(def.key, def.wording, def.mandatory)
                    }
                    data-testid={`c49-consent-${def.key}`}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500 cursor-pointer shrink-0 accent-amber-500"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-slate-400 dark:text-zinc-500">
                        {def.number}
                      </span>
                      <span className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-white">
                        {def.title}
                      </span>
                      {def.mandatory ? (
                        <span className="px-1.5 py-0.5 rounded text-[9.5px] font-mono font-bold uppercase bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                          Mandatory
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded text-[9.5px] font-mono font-semibold uppercase bg-slate-100 dark:bg-zinc-900 text-slate-500 dark:text-zinc-400 border border-slate-200 dark:border-white/10">
                          Optional · Unchecked by default
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] text-slate-600 dark:text-zinc-400 leading-relaxed">
                      {def.wording}
                    </p>
                    {checked && log?.acceptedAt && (
                      <div
                        data-testid={`c49-timestamp-${def.key}`}
                        className="inline-flex items-center gap-1.5 text-[10.5px] font-mono text-emerald-700 dark:text-emerald-400 pt-0.5"
                      >
                        <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>Recorded: {log.acceptedAt}</span>
                      </div>
                    )}
                  </div>
                </label>
                <InlineFieldError message={errMsg} />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ==========================================================================
  // COMPONENT 50 — Submit Project Request & Enquiry ID Generation
  // ==========================================================================
  const hasValidationBlockers = Object.keys(errors).length > 0;
  const solutionLabel =
    data.c11.solutionCategory === 'other'
      ? data.c11.solutionCategoryOther || 'Custom Web Application'
      : SOLUTION_CATEGORY_OPTIONS.find((s) => s.id === data.c11.solutionCategory)
          ?.label || draft.websiteCategory.replace(/_/g, ' ');

  const skippedCount = Object.values(data.skippedComponents).filter(
    (entry) => entry?.skipped
  ).length;

  const handleConfirmSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    const requestId = revisionSession?.requestId || previewRefId || generateRequestId();
    const submittedAt = new Date().toISOString();

    const finalizedDiscovery: DiscoveryIntakeData = {
      ...data,
      c50: {
        generatedEnquiryId: requestId,
        submittedAtIso: submittedAt,
        submissionConfirmed: true,
      },
    };
    const structuredDiscovery =
      buildStructuredDiscoveryCloudPayload(finalizedDiscovery);

    const effectiveSummary = data.c47.executiveSummaryOverride.trim()
      ? data.c47.executiveSummaryOverride.trim()
      : draft.executiveScopeSummary.trim() || buildAutoExecutiveSummary(draft);

    const finalizedDraft: ClientRequestDraft = {
      ...draft,
      intakeMode: 'enterprise',
      executiveScopeSummary: effectiveSummary,
      discovery: finalizedDiscovery,
      structuredDiscovery,
    };

    const brief = generateClientBrief(finalizedDraft);

    const record: SubmittedClientRequest = {
      requestId,
      submittedAt,
      status: revisionSession?.status || 'Awaiting Review',
      payload: finalizedDraft,
      brief,
      adminNotes: '',
      quotedAmountInr: '',
    };

    try {
      if (isRevisionMode && revisionSession) {
        const revResult = await submitClientRevisionToCloud(record, {
          email: revisionSession.email,
          phone: revisionSession.phone,
        });
        if (!revResult.ok) {
          setSubmitError(
            revResult.error ||
              'Unable to save specification revision right now. Please try again.'
          );
          setIsSubmitting(false);
          return;
        }
        saveSubmittedRequest(record);
      } else {
        saveSubmittedRequest(record);
        const cloudResult = await submitRequestToCloud(record);
        if (!cloudResult.ok) {
          if (cloudResult.offline) {
            enqueuePendingCloudSubmission(record);
            onNotify(
              'Saved locally and queued for automatic cloud sync when connection restores.',
              'info'
            );
          } else {
            const errMsg =
              cloudResult.error ||
              'Submission validation failed. Please review your contact details and try again.';
            setSubmitError(errMsg);
            onNotify(errMsg, 'error');
            setIsSubmitting(false);
            return;
          }
        }
      }

      // Non-blocking optional webhook notification
      const webhookUrl = loadWebhookUrl();
      if (webhookUrl) {
        try {
          await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(record),
          });
        } catch {
          // ignore webhook network errors
        }
      }

      // Silent automatic 1200 DPI PDF download (NO Export/Print options dialog)
      try {
        await downloadClientSpecificationPdf(record);
      } catch {
        // Proceed with redirect even if browser blocks headless download
      }

      const consultationNote = data.c46.preferredMethod
        ? `Preferred consultation: ${getConsultationMethodLabel(
            data.c46.preferredMethod
          )}${
            data.c46.preferredDateTimeWindow.trim()
              ? ` (${data.c46.preferredDateTimeWindow.trim()})`
              : ''
          }.`
        : 'Our engineering team will reach out via your primary contact channel with a formal commercial quotation.';

      setShowConfirmModal(false);

      // Safe handoff delay (~900ms) so mobile & desktop browsers complete download cleanly
      redirectTimerRef.current = window.setTimeout(() => {
        setIsSubmitting(false);
        onSubmitSuccessAndRedirect(requestId, isRevisionMode, consultationNote);
      }, 900);
    } catch {
      setSubmitError(
        'Unexpected network error while transmitting your project request. Please retry.'
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Final Verification Banner */}
      <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-amber-500/[0.08] via-transparent to-emerald-500/[0.06] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-400">
              <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
              Final Verification · Enquiry ID Allocation
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
              {isRevisionMode
                ? 'Ready to Update Your Project Specification'
                : 'Ready to Submit Your Project Request'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-zinc-400 max-w-2xl">
              Confirming submission records your complete 10-step dossier under status{' '}
              <strong className="text-slate-900 dark:text-white">
                {revisionSession?.status || 'Awaiting Review'}
              </strong>{' '}
              and automatically downloads your{' '}
              <strong className="text-slate-900 dark:text-white">
                1200 DPI Preliminary Blueprint &amp; EULA PDF
              </strong>
              .
            </p>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-black border border-slate-200 dark:border-white/[0.12] text-right">
            <div className="font-mono text-[9.5px] uppercase tracking-wider text-slate-400 dark:text-zinc-500">
              Assigned Enquiry ID
            </div>
            <div
              data-testid="c50-enquiry-id-preview"
              className="font-mono text-sm font-extrabold text-amber-600 dark:text-amber-400"
            >
              {previewRefId}
            </div>
          </div>
        </div>

        {/* Summary Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl border border-slate-200 dark:border-white/[0.09] bg-white/80 dark:bg-black/60 p-3">
            <div className="text-[10px] font-mono uppercase text-slate-400 dark:text-zinc-500">
              Organization & Project
            </div>
            <div className="font-bold text-slate-900 dark:text-white mt-0.5 truncate">
              {draft.businessName || data.c01.projectName || 'Pending'}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
              {solutionLabel}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-white/[0.09] bg-white/80 dark:bg-black/60 p-3">
            <div className="text-[10px] font-mono uppercase text-slate-400 dark:text-zinc-500">
              Primary Contact
            </div>
            <div className="font-bold text-slate-900 dark:text-white mt-0.5 truncate">
              {draft.fullName || 'Pending'}
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 truncate">
              {draft.email || '—'} ·{' '}
              {formatIndianPhoneDisplay(draft.mobileWhatsapp) || '—'}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-white/[0.09] bg-white/80 dark:bg-black/60 p-3">
            <div className="text-[10px] font-mono uppercase text-slate-400 dark:text-zinc-500">
              Budget & Urgency
            </div>
            <div className="font-bold text-slate-900 dark:text-white mt-0.5">
              {getBudgetBandLabel(data.c43.estimatedBudgetBand)}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400">
              {getDeliveryUrgencyLabel(data.c44.deliveryUrgency)} ·{' '}
              {getMaintenancePreferenceLabel(data.c45.maintenancePreference)}
            </div>
          </div>
        </div>

        {/* Consent & Readiness Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium border ${
              mandatoryConsentsAcceptedCount === 4
                ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-700 dark:text-emerald-400'
                : 'bg-rose-500/10 border-rose-500/35 text-rose-700 dark:text-rose-400'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Legal Consents: {mandatoryConsentsAcceptedCount}/4 Mandatory
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
            Optional Skipped: {skippedCount}
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-300">
            <Lock className="w-3.5 h-3.5 text-sky-500" aria-hidden="true" />
            1200 DPI Silent Auto-PDF
          </span>
        </div>
      </div>

      {/* Blockers Warning if any */}
      {hasValidationBlockers && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-50/70 dark:bg-rose-950/20 p-4 space-y-2"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-400">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            Complete these required items before submitting:
          </div>
          <ul className="list-disc pl-5 text-xs text-rose-700 dark:text-rose-300 space-y-1">
            {Object.entries(errors).map(([key, msg]) => (
              <li key={key}>{msg}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2 pt-1">
            {errors.legalConsents && (
              <button
                type="button"
                onClick={() => onJumpToComponent(49)}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500"
              >
                Go to Legal Consents (Component 49)
              </button>
            )}
            {(errors.fullName ||
              errors.businessEmail ||
              errors.primaryPhoneNumber) && (
              <button
                type="button"
                onClick={() => onJumpToComponent(2)}
                className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-black text-xs font-semibold"
              >
                Go to Contact Details (Component 02)
              </button>
            )}
          </div>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 p-3.5 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Primary Submit CTA */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        <p className="text-[11.5px] text-slate-500 dark:text-zinc-400">
          Direct support: <span className="font-mono">{YOUBEEFORGE_INFO.email}</span>{' '}
          · <span className="font-mono">{YOUBEEFORGE_INFO.phone}</span>
        </p>

        <button
          type="button"
          disabled={hasValidationBlockers || isSubmitting}
          data-testid="submit-project-request-btn"
          onClick={() => {
            setSubmitError(null);
            setShowConfirmModal(true);
          }}
          className={`min-h-[48px] px-7 py-3 rounded-xl text-xs sm:text-sm font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-all ${
            hasValidationBlockers || isSubmitting
              ? 'bg-slate-200 dark:bg-zinc-900 text-slate-400 dark:text-zinc-600 cursor-not-allowed'
              : 'bg-amber-500 hover:bg-amber-400 text-black shadow-lg shadow-amber-500/25 cursor-pointer'
          }`}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              Submitting & Generating 1200 DPI PDF…
            </>
          ) : (
            <>
              <Send className="w-4 h-4" aria-hidden="true" />
              {isRevisionMode
                ? 'UPDATE PROJECT REQUEST'
                : 'SUBMIT PROJECT REQUEST'}
            </>
          )}
        </button>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-confirm-title"
          data-testid="submit-confirm-modal"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0D0D11] border border-slate-200 dark:border-white/[0.12] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-2">
              <h4
                id="submit-confirm-title"
                className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-amber-500" />
                Confirm Project Submission
              </h4>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setShowConfirmModal(false)}
                aria-label="Close confirmation modal"
                className="w-8 h-8 rounded-lg border border-slate-200 dark:border-white/10 inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
              <p>
                You are about to submit specification{' '}
                <strong className="font-mono text-amber-600 dark:text-amber-400">
                  {previewRefId}
                </strong>{' '}
                for <strong className="text-slate-900 dark:text-white">{draft.businessName || data.c01.projectName}</strong>.
              </p>
              <ul className="space-y-1.5 text-[11.5px] text-slate-600 dark:text-zinc-400">
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    Synced to YouBeeForge Engineering with status{' '}
                    <strong className="text-slate-800 dark:text-zinc-200">
                      {revisionSession?.status || 'Awaiting Review'}
                    </strong>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    Your 1200 DPI Preliminary Blueprint &amp; EULA PDF will download
                    automatically without pop-up dialogs.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    Form draft clears securely and returns you to the Welcome
                    Homepage with your Enquiry ID.
                  </span>
                </li>
              </ul>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-black/50 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-white/[0.05]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                data-testid="confirm-submit-modal-btn"
                onClick={handleConfirmSubmit}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Submitting…
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    Confirm & Submit
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
