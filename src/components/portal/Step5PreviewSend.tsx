import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CloudCheck,
  CloudOff,
  FileText,
  Loader2,
  MessageCircle,
  PlusCircle,
  Printer,
  Send,
} from 'lucide-react';
import { YOUBEEFORGE_INFO } from '../../data/portalOptions';
import type {
  ClientRequestDraft,
  SubmittedClientRequest,
} from '../../types/portal';
import {
  buildWhatsAppConfirmationUrl,
  formatSubmissionDateTime,
  generateClientBrief,
  generateRequestId,
} from '../../utils/clientBrief';
import {
  enqueuePendingCloudSubmission,
  submitRequestToCloud,
} from '../../utils/cloudSync';
import {
  postRequestToWebhookSilently,
  saveSubmittedRequest,
  validateStep1,
} from '../../utils/portalStorage';
import { BlueprintA4Document } from './BlueprintA4Document';

interface Step5PreviewSendProps {
  draft: ClientRequestDraft;
  onJumpToStep: (step: 1 | 2 | 3 | 4) => void;
  onStartNewRequest: () => void;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

export const Step5PreviewSend: React.FC<Step5PreviewSendProps> = ({
  draft,
  onJumpToStep,
  onStartNewRequest,
  onNotify,
}) => {
  const [previewRequestId, setPreviewRequestId] = useState<string>(() =>
    generateRequestId()
  );
  const [submittedRecord, setSubmittedRecord] =
    useState<SubmittedClientRequest | null>(null);
  const [cloudSyncedOnSubmit, setCloudSyncedOnSubmit] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showValidationAlert, setShowValidationAlert] = useState(false);
  const validationBoxRef = useRef<HTMLDivElement | null>(null);

  const brief = useMemo(() => generateClientBrief(draft), [draft]);
  const validation = useMemo(() => validateStep1(draft), [draft]);

  const missingFields = useMemo(() => {
    const items: Array<{ key: string; label: string; message: string }> = [];
    if (validation.errors.fullName) {
      items.push({
        key: 'fullName',
        label: 'Full Name',
        message: validation.errors.fullName,
      });
    }
    if (validation.errors.mobileWhatsapp) {
      items.push({
        key: 'mobileWhatsapp',
        label: 'Mobile / WhatsApp',
        message: validation.errors.mobileWhatsapp,
      });
    }
    if (validation.errors.businessName) {
      items.push({
        key: 'businessName',
        label: 'Business Name',
        message: validation.errors.businessName,
      });
    }
    return items;
  }, [validation.errors]);

  const handlePrintBlueprint = (activeRequestId: string) => {
    const prevTitle = document.title;
    const safeBusiness = (
      submittedRecord?.payload.businessName ||
      draft.businessName ||
      'Client'
    )
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .slice(0, 36);
    document.title = `${activeRequestId}_${safeBusiness}_YouBeeForge_Blueprint`;
    window.print();
    window.setTimeout(() => {
      document.title = prevTitle;
    }, 600);
  };

  const handleSubmitRequest = async () => {
    if (!validation.valid) {
      setShowValidationAlert(true);
      onNotify('Complete Name, Mobile, and Business Name first.', 'error');
      validationBoxRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      return;
    }

    setIsSubmitting(true);
    const requestId = previewRequestId || generateRequestId();
    const submittedAt = new Date().toISOString();
    const finalBrief = generateClientBrief(draft);

    const record: SubmittedClientRequest = {
      requestId,
      submittedAt,
      status: 'New',
      payload: {
        ...draft,
        lastSavedAt: submittedAt,
      },
      brief: finalBrief,
      webhookDelivered: false,
    };

    const saved = saveSubmittedRequest(record);
    if (!saved.ok) {
      onNotify(saved.error || 'Download your A4 PDF and confirm on WhatsApp.', 'error');
    }

    // Submit to cloud PostgreSQL via /api/requests; queue for auto-retry if network/cloud unavailable
    const cloudResult = await submitRequestToCloud(record);
    if (cloudResult.ok) {
      setCloudSyncedOnSubmit(true);
      onNotify(`Request ${requestId} sent to YouBeeForge Cloud.`);
    } else {
      setCloudSyncedOnSubmit(false);
      if (cloudResult.offline) {
        enqueuePendingCloudSubmission(record);
        onNotify(
          `Request ${requestId} saved offline & queued to auto-sync when online.`
        );
      } else {
        onNotify(
          cloudResult.error || `Request ${requestId} saved locally.`,
          'error'
        );
      }
    }

    setSubmittedRecord(record);
    setIsSubmitting(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const delivered = await postRequestToWebhookSilently(record);
    if (delivered) {
      const updatedRecord: SubmittedClientRequest = {
        ...record,
        webhookDelivered: true,
      };
      saveSubmittedRequest(updatedRecord);
      setSubmittedRecord(updatedRecord);
    }
  };

  const handleResetForAnother = () => {
    setSubmittedRecord(null);
    setShowValidationAlert(false);
    setPreviewRequestId(generateRequestId());
    onStartNewRequest();
  };

  // SUBMITTED CONFIRMATION STATE
  if (submittedRecord) {
    const whatsappUrl = buildWhatsAppConfirmationUrl(submittedRecord);
    const q = submittedRecord.brief.quickGlance;

    return (
      <div className="space-y-6">
        <section
          aria-labelledby="submission-success-heading"
          data-testid="step5-success-screen"
          className="no-print oled-card border-emerald-500/40 rounded-2xl p-5 sm:p-8"
        >
          <div className="max-w-xl mx-auto text-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <h1
              id="submission-success-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight"
            >
              Request Confirmed
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1.5">
              Blueprint saved for{' '}
              <strong className="text-slate-900 dark:text-white">
                {submittedRecord.payload.businessName.trim()}
              </strong>
            </p>

            {/* Request ID Display */}
            <div className="mt-5 inline-flex flex-col sm:flex-row items-center gap-2 sm:gap-4 px-5 py-3 rounded-xl oled-surface-2">
              <div className="text-center sm:text-left">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-500">
                  Request ID
                </div>
                <div
                  data-testid="confirmed-request-id"
                  className="text-lg sm:text-xl font-bold font-mono text-amber-600 dark:text-amber-400 tabular-nums"
                >
                  {submittedRecord.requestId}
                </div>
              </div>
              <div className="hidden sm:block h-8 w-px bg-slate-200 dark:bg-white/[0.08]" />
              <div className="text-center sm:text-left text-xs text-slate-600 dark:text-zinc-400">
                <div className="font-mono text-[11px]">
                  {formatSubmissionDateTime(submittedRecord.submittedAt)}
                </div>
                <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {q.pagesList.length} Pages · {q.layoutSequence.length} Blocks
                </div>
                <div
                  data-testid="submit-cloud-status"
                  className={`mt-0.5 inline-flex items-center gap-1 font-mono text-[10px] ${
                    cloudSyncedOnSubmit
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {cloudSyncedOnSubmit ? (
                    <>
                      <CloudCheck className="w-3 h-3 shrink-0" />
                      <span>Synced to YouBeeForge</span>
                    </>
                  ) : (
                    <>
                      <CloudOff className="w-3 h-3 shrink-0" />
                      <span>Queued for auto-sync</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Primary Actions */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="whatsapp-confirm-link"
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-black bg-emerald-500 hover:bg-emerald-400 rounded-xl transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Confirm on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => handlePrintBlueprint(submittedRecord.requestId)}
                data-testid="success-download-pdf-btn"
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-black bg-amber-500 hover:bg-amber-400 rounded-xl transition-colors"
              >
                <Printer className="w-4 h-4 shrink-0" />
                <span>Download A4 PDF</span>
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500 dark:text-zinc-400">
              <span className="font-mono text-slate-700 dark:text-zinc-300">
                {YOUBEEFORGE_INFO.phone}
              </span>
              <button
                type="button"
                onClick={handleResetForAnother}
                data-testid="submit-another-request-btn"
                className="h-9 inline-flex items-center gap-1.5 px-3 text-xs font-semibold text-slate-700 dark:text-zinc-300 bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 rounded-xl transition-colors"
              >
                <PlusCircle className="w-3.5 h-3.5 text-amber-500" />
                <span>New Request</span>
              </button>
            </div>
          </div>
        </section>

        <div className="blueprint-print-root space-y-3">
          <div className="no-print flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 px-1">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-zinc-300">
              <FileText className="w-4 h-4 text-amber-500" />
              A4 Project Blueprint
            </span>
            <span className="font-mono">{submittedRecord.requestId}</span>
          </div>
          <BlueprintA4Document
            requestId={submittedRecord.requestId}
            submittedAt={submittedRecord.submittedAt}
            status={submittedRecord.status}
            draft={submittedRecord.payload}
            brief={submittedRecord.brief}
          />
        </div>
      </div>
    );
  }

  // PRE-SUBMISSION STEP 5
  const q = brief.quickGlance;

  return (
    <div className="space-y-5">
      <section
        aria-labelledby="step5-heading"
        data-testid="step5-preview-send"
        className="no-print oled-card rounded-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1
              id="step5-heading"
              className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white"
            >
              Review &amp; Submit Blueprint
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              Download your white-paper A4 PDF or send directly to{' '}
              {YOUBEEFORGE_INFO.studioName}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handlePrintBlueprint(previewRequestId)}
              data-testid="download-a4-pdf-btn"
              className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-zinc-100 bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.1] hover:border-amber-500/60 rounded-xl transition-colors whitespace-nowrap"
            >
              <Printer className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Download A4 PDF</span>
            </button>

            <button
              type="button"
              onClick={handleSubmitRequest}
              disabled={isSubmitting}
              data-testid="submit-request-top-btn"
              className="min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2 text-xs font-bold text-black bg-amber-500 hover:bg-amber-400 disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
              ) : (
                <Send className="w-4 h-4 shrink-0" />
              )}
              <span>{isSubmitting ? 'Submitting...' : 'Submit Request'}</span>
            </button>
          </div>
        </div>

        {/* Missing Required Step 1 Alert */}
        {!validation.valid && (
          <div
            ref={validationBoxRef}
            role="alert"
            data-testid="step5-validation-alert"
            className={`rounded-xl p-4 border transition-colors ${
              showValidationAlert
                ? 'bg-rose-500/15 border-rose-500 text-rose-900 dark:text-rose-200'
                : 'bg-rose-500/10 border-rose-500/40 text-rose-900 dark:text-rose-200'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs sm:text-sm font-bold text-rose-700 dark:text-rose-300">
                    Missing Required Contact Details
                  </div>
                  <ul className="mt-1 space-y-0.5 text-xs">
                    {missingFields.map((field) => (
                      <li
                        key={field.key}
                        className="text-rose-700 dark:text-rose-300"
                      >
                        • <strong>{field.label}:</strong> {field.message}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onJumpToStep(1)}
                data-testid="fix-step1-btn"
                className="h-10 inline-flex items-center justify-center gap-1.5 px-4 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl transition-colors shrink-0 whitespace-nowrap"
              >
                <span>Fix in Step 1</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Executive Summary & Quick Spec */}
        <div
          data-testid="quick-glance-brief-panel"
          className="oled-surface-2 rounded-2xl p-4 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Project Summary
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              {([1, 2, 3, 4] as const).map((stepNum) => (
                <button
                  key={stepNum}
                  type="button"
                  onClick={() => onJumpToStep(stepNum)}
                  className="h-7 px-2.5 text-[11px] font-mono font-medium text-slate-700 dark:text-zinc-300 bg-white dark:bg-black border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/60 rounded-lg transition-colors"
                >
                  Edit 0{stepNum}
                </button>
              ))}
            </div>
          </div>

          <div
            data-testid="executive-summary-box"
            className="rounded-xl bg-white dark:bg-black border border-amber-500/30 p-3.5"
          >
            <p className="text-xs sm:text-sm text-slate-700 dark:text-zinc-200 leading-relaxed">
              {brief.executiveSummary}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-xl bg-white dark:bg-black border border-slate-200 dark:border-white/[0.08] p-3">
              <div className="text-[11px] text-slate-500 dark:text-zinc-500">
                Type &amp; Reach
              </div>
              <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                {q.projectType}
              </div>
              <div className="text-slate-600 dark:text-zinc-400 mt-0.5">
                {q.targetCustomersLabel} · {q.languagesList.join(', ')}
              </div>
            </div>

            <div className="rounded-xl bg-white dark:bg-black border border-slate-200 dark:border-white/[0.08] p-3">
              <div className="text-[11px] text-slate-500 dark:text-zinc-500">
                Theme &amp; Colors
              </div>
              <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                {q.colorPaletteName}
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                {q.swatches.slice(0, 3).map((s) => (
                  <span
                    key={`${s.label}-${s.hex}`}
                    className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-700 dark:text-zinc-300"
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-slate-300 dark:border-white/20 shrink-0"
                      style={{ backgroundColor: s.hex }}
                    />
                    {s.hex}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-white dark:bg-black border border-slate-200 dark:border-white/[0.08] p-3">
              <div className="text-[11px] text-slate-500 dark:text-zinc-500">
                Scope &amp; Timeline
              </div>
              <div className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {q.pagesList.length} Pages · {q.layoutSequence.length} Blocks
              </div>
              <div className="text-emerald-600 dark:text-emerald-400 font-medium mt-0.5 truncate">
                {q.timelineLabel}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE WHITE-PAPER A4 BLUEPRINT */}
      <div className="blueprint-print-root space-y-2.5">
        <div className="no-print flex items-center justify-between gap-2 px-1 text-xs">
          <div className="inline-flex items-center gap-2 font-display font-bold text-slate-800 dark:text-zinc-200">
            <FileText className="w-4 h-4 text-amber-500" />
            <span>A4 Project Blueprint</span>
          </div>
          <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">
            210mm × 297mm
          </span>
        </div>

        <BlueprintA4Document
          requestId={previewRequestId}
          submittedAt={draft.lastSavedAt}
          status="Preview Draft"
          draft={draft}
          brief={brief}
        />
      </div>

      {/* BOTTOM SUBMIT BAR */}
      <section className="no-print oled-card border-amber-500/35 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Ready to Submit?
          </h2>
          <p className="font-mono text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
            ID: {previewRequestId}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handlePrintBlueprint(previewRequestId)}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.1] hover:border-amber-500/60 rounded-xl transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Download A4 PDF</span>
          </button>

          <button
            type="button"
            onClick={handleSubmitRequest}
            disabled={isSubmitting}
            data-testid="submit-request-main-btn"
            className="min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-2 text-sm font-bold text-black bg-amber-500 hover:bg-amber-400 active:scale-[0.99] disabled:opacity-60 rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.22)] transition-all whitespace-nowrap"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
            ) : (
              <Send className="w-4 h-4 shrink-0" />
            )}
            <span>
              {isSubmitting
                ? 'Sending to YouBeeForge...'
                : 'Submit Website Request to YouBeeForge'}
            </span>
          </button>
        </div>
      </section>
    </div>
  );
};
