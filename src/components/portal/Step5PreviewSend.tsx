import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Download,
  FileEdit,
  FileText,
  Loader2,
  Printer,
  RotateCcw,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { YOUBEEFORGE_INFO } from '../../data/portalOptions';
import type {
  ClientRequestDraft,
  ClientRevisionSession,
  SubmittedClientRequest,
  WizardStepNumber,
} from '../../types/portal';
import {
  buildAutoExecutiveSummary,
  generateClientBrief,
  generateRequestId,
} from '../../utils/clientBrief';
import {
  enqueuePendingCloudSubmission,
  submitClientRevisionToCloud,
  submitRequestToCloud,
} from '../../utils/cloudSync';
import {
  downloadExcelSpreadsheet,
  downloadJsonFile,
  downloadWordDocument,
} from '../../utils/documentExport';
import type { DocumentVisualStyle } from '../../utils/paperSizes';
import { downloadClientSpecificationPdf } from '../../utils/clientPdfGenerator';
import { triggerVectorPrintToPdf } from '../../utils/pdfExport';
import {
  loadWebhookUrl,
  saveSubmittedRequest,
  validateStep1,
} from '../../utils/portalStorage';
import { ProjectSpecificationDocument } from './BlueprintA4Document';
import {
  ExportPrintStudioModal,
  type ExportPrintConfig,
} from './ExportPrintStudioModal';

interface Step5PreviewSendProps {
  draft: ClientRequestDraft;
  revisionSession: ClientRevisionSession | null;
  onChangeDraft: (
    updater: (prev: ClientRequestDraft) => ClientRequestDraft
  ) => void;
  onBackToStep: (step: WizardStepNumber) => void;
  onSubmitSuccessAndRedirect: (requestId: string, isRevision: boolean) => void;
  onNotify: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

export const Step5PreviewSend: React.FC<Step5PreviewSendProps> = ({
  draft,
  revisionSession,
  onChangeDraft,
  onBackToStep,
  onSubmitSuccessAndRedirect,
  onNotify,
}) => {
  const [previewRefId] = useState<string>(
    () => revisionSession?.requestId || generateRequestId()
  );
  const [previewDate] = useState<string>(() => new Date().toISOString());
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const redirectTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  // Print & Download Configuration Studio Modal
  const [printDialogOpen, setPrintDialogOpen] = useState(false);
  const [printDialogMode, setPrintDialogMode] = useState<'print' | 'export'>(
    'export'
  );
  const [docVisualStyle, setDocVisualStyle] =
    useState<DocumentVisualStyle>('executive');
  const [showColorSwatches, setShowColorSwatches] = useState(true);
  const [showHeaderBranding, setShowHeaderBranding] = useState(true);

  const isRevisionMode = Boolean(revisionSession);

  const autoSummary = useMemo(() => buildAutoExecutiveSummary(draft), [draft]);

  useEffect(() => {
    if (!draft.executiveScopeSummary.trim()) {
      onChangeDraft((prev) =>
        prev.executiveScopeSummary.trim()
          ? prev
          : { ...prev, executiveScopeSummary: autoSummary }
      );
    }
  }, [autoSummary, draft.executiveScopeSummary, onChangeDraft]);

  const effectiveSummary = draft.executiveScopeSummary.trim()
    ? draft.executiveScopeSummary
    : autoSummary;

  const brief = useMemo(
    () =>
      generateClientBrief({
        ...draft,
        executiveScopeSummary: effectiveSummary,
      }),
    [draft, effectiveSummary]
  );

  const openPrintSetupDialog = (mode: 'print' | 'export') => {
    setPrintDialogMode(mode);
    setPrintDialogOpen(true);
  };

  const handleExecuteClientExportOrPrint = async (config: ExportPrintConfig) => {
    const activeRefId = previewRefId;
    const activeDraft = draft;
    const activeBrief = brief;
    const safeBiz = (activeDraft.businessName || 'Client')
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .slice(0, 36);
    const baseFilename = `${activeRefId}-${safeBiz}-Specification`;

    setDocVisualStyle(config.docStyle);
    setShowColorSwatches(config.showColorSwatches);
    setShowHeaderBranding(config.showHeaderBranding);
    setPrintDialogOpen(false);

    if (config.mode === 'print' || config.format === 'pdf') {
      try {
        await triggerVectorPrintToPdf({
          documentTitle: baseFilename,
          paperSize: config.paperSize,
          orientation: config.orientation,
          docStyle: config.docStyle,
          marginMm: 0,
          dpi: config.dpi,
        });
      } catch {
        onNotify(
          'Use your browser Print → Save as PDF dialog to save the specification.',
          'info'
        );
      }
      return;
    }

    if (config.format === 'word') {
      downloadWordDocument({
        title: `Project Specification — ${activeDraft.businessName || 'Client'}`,
        subtitle: `Reference ${activeRefId} · ${activeBrief.quickGlance.projectType} · ${YOUBEEFORGE_INFO.studioName}`,
        filename: `${baseFilename}.doc`,
        paperSize: config.paperSize,
        orientation: config.orientation,
        docStyle: config.docStyle,
        sections: [
          {
            heading: 'Organization & Contact Profile',
            rows: [
              ['Reference Number', activeRefId],
              ['Organization', activeDraft.businessName || '—'],
              ['Primary Contact', activeDraft.fullName || '—'],
              ['Primary Mobile (+91)', activeDraft.mobileWhatsapp || '—'],
              ['Email Address', activeDraft.email || '—'],
              ['Location', activeDraft.cityVillageAddress || '—'],
              ['Delivery Timeline', activeBrief.quickGlance.timelineLabel],
              ['Budget Allocation', activeBrief.quickGlance.budgetLabel],
            ],
          },
          {
            heading: 'Executive Scope Summary',
            paragraphs: [activeBrief.executiveSummary],
          },
          {
            heading: 'Pages & Functional Requirements',
            rows: [
              ['Sitemap Routes', activeBrief.quickGlance.pagesList.join(', ') || 'Home'],
              [
                'Functional Modules',
                activeBrief.quickGlance.mustHaveFeatures.join(', ') || 'Standard',
              ],
              ['Typography', activeBrief.quickGlance.fontStyleLabel],
              ['Theme System', activeBrief.quickGlance.themeLabel],
              ['Corner Radius', activeBrief.quickGlance.cornerStyleLabel],
            ],
          },
        ],
        footerNote: `${YOUBEEFORGE_INFO.studioName} · ${YOUBEEFORGE_INFO.phone} · ${YOUBEEFORGE_INFO.email}`,
      });
      onNotify(`Exported Word document (${baseFilename}.doc).`, 'success');
      return;
    }

    if (config.format === 'excel') {
      downloadExcelSpreadsheet({
        sheetName: 'Specification',
        filename: `${baseFilename}.xls`,
        headers: ['Specification Field', 'Configured Value'],
        rows: [
          ['Reference Number', activeRefId],
          ['Organization', activeDraft.businessName || '—'],
          ['Primary Contact', activeDraft.fullName || '—'],
          ['Primary Mobile', activeDraft.mobileWhatsapp || '—'],
          ['Email', activeDraft.email || '—'],
          ['Industry Vertical', activeBrief.quickGlance.projectType],
          ['Delivery Timeline', activeBrief.quickGlance.timelineLabel],
          ['Budget Allocation', activeBrief.quickGlance.budgetLabel],
          ['Architecture Tier', activeBrief.quickGlance.complexity],
          ['Pages', activeBrief.quickGlance.pagesList.join(', ')],
          ['Features', activeBrief.quickGlance.mustHaveFeatures.join(', ')],
          ['Typography', activeBrief.quickGlance.fontStyleLabel],
          ['Executive Summary', activeBrief.executiveSummary],
        ],
      });
      onNotify(`Exported Excel workbook (${baseFilename}.xls).`, 'success');
      return;
    }

    downloadJsonFile(
      {
        requestId: activeRefId,
        exportedAt: new Date().toISOString(),
        payload: activeDraft,
        brief: activeBrief,
      },
      `${baseFilename}.json`
    );
    onNotify(`Exported JSON specification (${baseFilename}.json).`, 'success');
  };

  const handleOpenConfirmModal = () => {
    const validation = validateStep1(draft);
    if (!validation.valid) {
      onNotify(
        'Complete required Primary Contact, +91 Mobile, Registered Email, and Organization Name in Step 01.',
        'error'
      );
      onBackToStep(1);
      return;
    }
    setShowConfirmModal(true);
  };

  const handleConfirmAndSubmit = async () => {
    setIsSubmitting(true);

    const requestId = revisionSession?.requestId || previewRefId;
    const submittedAt = revisionSession?.submittedAt || new Date().toISOString();
    const finalizedDraft: ClientRequestDraft = {
      ...draft,
      intakeMode: 'express',
      discovery: undefined,
      structuredDiscovery: undefined,
      executiveScopeSummary: effectiveSummary,
      lastSavedAt: new Date().toISOString(),
    };
    const finalizedBrief = generateClientBrief(finalizedDraft);

    const record: SubmittedClientRequest = {
      requestId,
      submittedAt,
      status: revisionSession?.status || 'Awaiting Review',
      payload: finalizedDraft,
      brief: finalizedBrief,
      webhookDelivered: false,
    };

    try {
      if (revisionSession) {
        const revResult = await submitClientRevisionToCloud(record, {
          email: revisionSession.email,
          phone: revisionSession.phone,
        });

        if (!revResult.ok) {
          setShowConfirmModal(false);
          setIsSubmitting(false);
          onNotify(
            revResult.error ||
              'Revision submission failed. Verify status and retry.',
            'error'
          );
          return;
        }

        saveSubmittedRequest(record);
      } else {
        const saved = saveSubmittedRequest(record);
        if (!saved.ok) {
          onNotify(
            saved.error ||
              'Download your Project Specification Document and confirm via WhatsApp.',
            'error'
          );
        }

        const cloudResult = await submitRequestToCloud(record);
        if (!cloudResult.ok && cloudResult.offline) {
          enqueuePendingCloudSubmission(record);
        } else if (!cloudResult.ok && !cloudResult.offline) {
          setShowConfirmModal(false);
          setIsSubmitting(false);
          onNotify(
            cloudResult.error || 'Specification validation failed on server.',
            'error'
          );
          return;
        }

        const webhookUrl = loadWebhookUrl();
        if (webhookUrl) {
          try {
            const resp = await fetch(webhookUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
              },
              body: JSON.stringify({
                requestId: record.requestId,
                submittedAt: record.submittedAt,
                intakeMode: 'express',
                businessName: finalizedDraft.businessName,
                clientName: finalizedDraft.fullName,
                mobileWhatsapp: finalizedDraft.mobileWhatsapp,
                email: finalizedDraft.email,
                projectType: finalizedBrief.quickGlance.projectType,
                executiveSummary: finalizedBrief.executiveSummary,
              }),
            });
            if (resp.ok) {
              record.webhookDelivered = true;
              saveSubmittedRequest(record);
            }
          } catch {
            // Non-blocking
          }
        }
      }

      // 1. Immediately trigger direct silent automatic 2-page 1200 DPI vector PDF download
      //    (bypassing the Export/Print Setup dialog completely).
      try {
        await downloadClientSpecificationPdf(record);
      } catch {
        // Non-blocking fallback so submission & redirect still succeed cleanly
      }

      setShowConfirmModal(false);

      // 2. Safe ~900ms handoff delay so mobile & desktop browsers complete the file download
      //    before wiping all wizard state/localStorage and redirecting to the Welcome Homepage.
      redirectTimerRef.current = window.setTimeout(() => {
        setIsSubmitting(false);
        onSubmitSuccessAndRedirect(record.requestId, isRevisionMode);
      }, 900);
    } catch {
      setIsSubmitting(false);
      onNotify('Transmission error occurred. Please retry.', 'error');
    }
  };

  const renderPrintSetupModal = () => (
    <ExportPrintStudioModal
      open={printDialogOpen}
      context="client"
      initialMode={printDialogMode}
      title="Print & Document Setup"
      subtitle={`Reference ${previewRefId} · Project Specification Document`}
      initialDocStyle={docVisualStyle}
      initialShowColorSwatches={showColorSwatches}
      initialShowHeaderBranding={showHeaderBranding}
      availableFormats={['pdf', 'word', 'excel', 'json']}
      onClose={() => setPrintDialogOpen(false)}
      onConfigChange={(cfg) => {
        setDocVisualStyle(cfg.docStyle);
        setShowColorSwatches(cfg.showColorSwatches);
        setShowHeaderBranding(cfg.showHeaderBranding);
      }}
      onExecute={handleExecuteClientExportOrPrint}
    />
  );

  // ============================================================================
  // STEP 5 TECHNICAL BLUEPRINT REVIEW & SUBMISSION
  // ============================================================================
  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-600 dark:text-amber-400">
            Step 05 · Technical Blueprint Verification
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
            Project Specification Document
          </h1>
        </div>

        {/* Icon-Only Print & Download Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => openPrintSetupDialog('print')}
            data-testid="print-spec-doc-btn"
            aria-label="Configure and Print Document"
            title="Print Setup & Print"
            className="ybf-icon-btn h-10 w-10 rounded-xl text-slate-800 dark:text-white bg-white dark:bg-[#0D0D10] border border-slate-300 dark:border-white/[0.12] hover:border-amber-500"
          >
            <Printer className="w-4 h-4 text-amber-500" />
          </button>

          <button
            type="button"
            onClick={() => openPrintSetupDialog('export')}
            data-testid="download-spec-doc-btn"
            aria-label="Configure and Download Document"
            title="Export Document (PDF, Word, Excel, JSON)"
            className="ybf-icon-btn h-10 w-10 rounded-xl text-black bg-amber-500 hover:bg-amber-400 shadow-lg shadow-amber-500/20"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 1. LIVE INTERACTIVE PROJECT SPECIFICATION DOCUMENT PREVIEW */}
      <section className="blueprint-print-root space-y-3">
        <div className="no-print flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400">
          <div className="flex items-center gap-2 font-mono">
            <FileText className="w-4 h-4 text-amber-500" />
            <span>Technical Blueprint · Ref {previewRefId}</span>
          </div>
          <div className="flex items-center gap-2">
            {([1, 2, 3, 4] as WizardStepNumber[]).map((step) => (
              <button
                key={step}
                type="button"
                onClick={() => onBackToStep(step)}
                title={`Jump to Step 0${step}`}
                className="font-mono text-[11px] text-amber-600 dark:text-amber-400 hover:underline whitespace-nowrap"
              >
                0{step}
              </button>
            ))}
          </div>
        </div>

        <ProjectSpecificationDocument
          requestId={previewRefId}
          submittedAt={previewDate}
          status={revisionSession?.status}
          draft={draft}
          brief={brief}
          docStyle={docVisualStyle}
          showColorSwatches={showColorSwatches}
          showHeaderBranding={showHeaderBranding}
        />
      </section>

      {/* 2. EDITABLE EXECUTIVE SCOPE SUMMARY */}
      <section className="no-print oled-card rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="executive-scope-summary"
            className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white"
          >
            <FileEdit className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Executive Scope Summary</span>
          </label>
          <button
            type="button"
            onClick={() =>
              onChangeDraft((prev) => ({
                ...prev,
                executiveScopeSummary: autoSummary,
              }))
            }
            data-testid="reset-summary-btn"
            aria-label="Reset auto-generated summary"
            title="Reset Auto-Summary"
            className="ybf-icon-btn h-8 w-8 rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 hover:text-amber-500"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <textarea
          id="executive-scope-summary"
          rows={4}
          value={draft.executiveScopeSummary}
          onChange={(e) =>
            onChangeDraft((prev) => ({
              ...prev,
              executiveScopeSummary: e.target.value,
            }))
          }
          data-testid="executive-scope-summary-input"
          placeholder="Review or refine the auto-generated technical scope summary before final submission."
          className="w-full px-4 py-3 text-sm leading-relaxed bg-slate-50 dark:bg-black text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 border border-slate-300 dark:border-white/[0.12] rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all"
        />
      </section>

      {/* 3. PRIMARY FINAL ACTION BAR (Icon-Only) */}
      <div className="no-print flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => onBackToStep(4)}
          aria-label="Back to Architecture"
          title="Back to Architecture (Step 04)"
          className="ybf-icon-btn h-11 w-11 rounded-xl text-slate-700 dark:text-zinc-300 bg-white dark:bg-[#0D0D10] border border-slate-300 dark:border-white/[0.1] hover:border-amber-500/50"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={handleOpenConfirmModal}
          data-testid="submit-specification-btn"
          aria-label={isRevisionMode ? 'Submit Revision' : 'Submit Specification'}
          title={isRevisionMode ? 'Submit Revision' : 'Submit Specification'}
          className="ybf-icon-btn h-11 w-11 rounded-xl text-black bg-amber-500 hover:bg-amber-400 shadow-lg shadow-amber-500/25"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>

      {/* PRE-SUBMISSION CONFIRMATION DIALOG */}
      {showConfirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-submit-title"
          data-testid="submit-confirm-modal"
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
        >
          <div className="ybf-modal-enter w-full max-w-md rounded-2xl bg-white dark:bg-[#0B0B0E] border border-slate-200 dark:border-white/[0.12] shadow-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                    {isRevisionMode ? 'Revision Commit' : 'Final Verification'}
                  </div>
                  <h2
                    id="confirm-submit-title"
                    className="font-display text-base font-bold text-slate-900 dark:text-white"
                  >
                    {isRevisionMode
                      ? 'Confirm Specification Revision'
                      : 'Confirm Specification Submission'}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setShowConfirmModal(false)}
                aria-label="Close confirmation dialog"
                title="Close"
                className="ybf-icon-btn h-8 w-8 rounded-lg text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-black border border-slate-200 dark:border-white/[0.08] space-y-2">
              <p className="text-xs sm:text-sm text-slate-700 dark:text-zinc-200 leading-relaxed">
                Confirm specification submission to YouBeeForge engineering? Once
                submitted, changes remain permitted only until project
                completion.
              </p>
              <div className="flex items-center gap-2 pt-1.5 border-t border-slate-200 dark:border-white/[0.08] text-[11px] text-amber-700 dark:text-amber-400">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Your 2-page Project Specification &amp; EULA PDF will download
                  automatically upon confirmation, followed by a clean return to
                  the Welcome Homepage.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setShowConfirmModal(false)}
                data-testid="confirm-modal-cancel-btn"
                aria-label="Cancel submission"
                title="Cancel"
                className="ybf-icon-btn h-10 w-10 text-slate-700 dark:text-zinc-300 bg-slate-100 dark:bg-[#141418] border border-slate-300 dark:border-white/[0.1] hover:border-slate-400 rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmAndSubmit}
                data-testid="confirm-modal-submit-btn"
                aria-label="Confirm and submit specification"
                title="Confirm & Submit"
                className="ybf-icon-btn h-10 w-10 text-black bg-amber-500 hover:bg-amber-400 disabled:opacity-60 rounded-xl shadow-lg shadow-amber-500/20"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-5 h-5 stroke-[2.5]" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {renderPrintSetupModal()}
    </div>
  );
};
