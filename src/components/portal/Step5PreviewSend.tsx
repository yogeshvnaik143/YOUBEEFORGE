import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileEdit,
  FileText,
  Loader2,
  MessageCircle,
  Plus,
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
  buildWhatsAppConfirmationUrl,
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
import {
  syncDocumentPageSizeRule,
  type DocumentVisualStyle,
} from '../../utils/paperSizes';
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
  onStartNewRequest: () => void;
  onNotify: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

export const Step5PreviewSend: React.FC<Step5PreviewSendProps> = ({
  draft,
  revisionSession,
  onChangeDraft,
  onBackToStep,
  onStartNewRequest,
  onNotify,
}) => {
  const [previewRefId] = useState<string>(
    () => revisionSession?.requestId || generateRequestId()
  );
  const [previewDate] = useState<string>(() => new Date().toISOString());
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasDownloadedDoc, setHasDownloadedDoc] = useState(false);
  const [submittedRecord, setSubmittedRecord] =
    useState<SubmittedClientRequest | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [autoDownloadTriggered, setAutoDownloadTriggered] = useState(false);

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

  const openPrintSetupDialog = (
    mode: 'print' | 'export',
    fromAutoTrigger = false
  ) => {
    setPrintDialogMode(mode);
    setPrintDialogOpen(true);
    if (fromAutoTrigger) {
      setAutoDownloadTriggered(true);
    }
  };

  const handleExecuteClientExportOrPrint = (config: ExportPrintConfig) => {
    const activeRefId = submittedRecord?.requestId || previewRefId;
    const activeDraft = submittedRecord?.payload || draft;
    const activeBrief = submittedRecord?.brief || brief;
    const safeBiz = (activeDraft.businessName || 'Client')
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .slice(0, 36);
    const baseFilename = `${activeRefId}-${safeBiz}-Specification`;

    setDocVisualStyle(config.docStyle);
    setShowColorSwatches(config.showColorSwatches);
    setShowHeaderBranding(config.showHeaderBranding);
    setHasDownloadedDoc(true);
    setPrintDialogOpen(false);

    if (config.mode === 'print' || config.format === 'pdf') {
      syncDocumentPageSizeRule(config.paperSize, config.orientation, {
        docStyle: config.docStyle,
        marginMm: 10,
      });
      const prevTitle = document.title;
      document.title = baseFilename;
      window.setTimeout(() => {
        try {
          window.print();
        } catch {
          onNotify(
            'Use your browser Print → Save as PDF dialog to save the specification.',
            'info'
          );
        } finally {
          window.setTimeout(() => {
            document.title = prevTitle;
          }, 500);
        }
      }, 140);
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
      executiveScopeSummary: effectiveSummary,
      lastSavedAt: new Date().toISOString(),
    };
    const finalizedBrief = generateClientBrief(finalizedDraft);

    const record: SubmittedClientRequest = {
      requestId,
      submittedAt,
      status: revisionSession?.status || 'New',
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

      const shouldAutoPromptDownload = !hasDownloadedDoc;
      setShowConfirmModal(false);
      setSubmittedRecord(record);
      setIsSubmitting(false);

      onNotify(
        isRevisionMode
          ? `Revision ${record.requestId} committed to YouBeeForge engineering.`
          : `Specification ${record.requestId} transmitted to YouBeeForge engineering.`,
        'success'
      );

      // Post-submit auto-download flow opens Print & Document Setup Dialog
      if (shouldAutoPromptDownload) {
        window.setTimeout(() => {
          openPrintSetupDialog('export', true);
        }, 320);
      }
    } catch {
      setIsSubmitting(false);
      onNotify('Transmission error occurred. Please retry.', 'error');
    }
  };

  const handleCopyRequestId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(true);
      onNotify(`Reference ${id} copied.`, 'info');
      window.setTimeout(() => setCopiedId(false), 2000);
    } catch {
      onNotify(`Reference ID: ${id}`, 'info');
    }
  };

  const renderPrintSetupModal = () => (
    <ExportPrintStudioModal
      open={printDialogOpen}
      context="client"
      initialMode={printDialogMode}
      title="Print & Document Setup"
      subtitle={`Reference ${submittedRecord?.requestId || previewRefId} · Project Specification Document`}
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
  // POST-SUBMISSION CONFIRMATION STATE
  // ============================================================================
  if (submittedRecord) {
    const whatsappUrl = buildWhatsAppConfirmationUrl(
      submittedRecord,
      isRevisionMode
    );

    return (
      <div className="space-y-6">
        <section
          data-testid="step5-success-panel"
          className="no-print oled-card rounded-2xl p-6 sm:p-8 border-emerald-500/40 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                  {isRevisionMode
                    ? 'Specification Revision Committed'
                    : 'Specification Transmitted'}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5">
                  Reference Confirmed
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-slate-100 dark:bg-black border border-slate-200 dark:border-white/[0.1] rounded-xl px-4 py-2.5 shrink-0">
              <div>
                <div className="text-[10px] font-mono uppercase text-slate-500 dark:text-zinc-500">
                  Reference Number
                </div>
                <div
                  data-testid="submitted-request-id"
                  className="font-mono text-sm font-bold text-amber-600 dark:text-amber-400 tabular-nums"
                >
                  {submittedRecord.requestId}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopyRequestId(submittedRecord.requestId)}
                aria-label="Copy Reference Number"
                title="Copy Reference Number"
                className="ybf-icon-btn h-8 w-8 rounded-lg hover:bg-slate-200 dark:hover:bg-white/[0.08] text-slate-600 dark:text-zinc-300"
              >
                <ClipboardCheck
                  className={`w-4 h-4 ${copiedId ? 'text-emerald-500' : ''}`}
                />
              </button>
            </div>
          </div>

          {autoDownloadTriggered && (
            <div
              data-testid="auto-download-indicator"
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-300"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>
                Print &amp; Document Setup ready for your Project Specification
                records.
              </span>
            </div>
          )}

          {/* Icon-Only Post-Submission Action Bar */}
          <div className="flex items-center gap-2.5 pt-1">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="whatsapp-confirm-btn"
              aria-label={`Confirm on WhatsApp (${YOUBEEFORGE_INFO.studioName})`}
              title={`Confirm on WhatsApp (${YOUBEEFORGE_INFO.studioName})`}
              className="ybf-icon-btn h-11 w-11 rounded-xl text-black bg-emerald-500 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20"
            >
              <MessageCircle className="w-5 h-5" />
            </a>

            <button
              type="button"
              onClick={() => openPrintSetupDialog('export', false)}
              data-testid="success-download-doc-btn"
              aria-label="Export Specification Document"
              title="Export Specification Document (PDF, Word, Excel, JSON)"
              className="ybf-icon-btn h-11 w-11 rounded-xl text-black bg-amber-500 hover:bg-amber-400 shadow-lg shadow-amber-500/20"
            >
              <Download className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => openPrintSetupDialog('print', false)}
              data-testid="success-print-doc-btn"
              aria-label="Print Specification Document"
              title="Print Specification Document"
              className="ybf-icon-btn h-11 w-11 rounded-xl text-slate-700 dark:text-zinc-200 bg-white dark:bg-[#0D0D10] border border-slate-300 dark:border-white/[0.12] hover:border-amber-500/60"
            >
              <Printer className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={onStartNewRequest}
              data-testid="start-new-request-btn"
              aria-label="Initiate New Request"
              title="Initiate New Request"
              className="ybf-icon-btn h-11 w-11 rounded-xl text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-black border border-slate-300 dark:border-white/[0.1] hover:border-amber-500/50"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </section>

        {/* Live Project Specification Document (Also Printable) */}
        <section className="blueprint-print-root space-y-3">
          <div className="no-print flex items-center justify-between gap-2">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400">
              Project Specification Document · {submittedRecord.requestId}
            </h2>
          </div>
          <ProjectSpecificationDocument
            requestId={submittedRecord.requestId}
            submittedAt={submittedRecord.submittedAt}
            status={submittedRecord.status}
            draft={submittedRecord.payload}
            brief={submittedRecord.brief}
            docStyle={docVisualStyle}
            showColorSwatches={showColorSwatches}
            showHeaderBranding={showHeaderBranding}
          />
        </section>

        {renderPrintSetupModal()}
      </div>
    );
  }

  // ============================================================================
  // PRE-SUBMISSION LAYOUT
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
            onClick={() => openPrintSetupDialog('print', false)}
            data-testid="print-spec-doc-btn"
            aria-label="Configure and Print Document"
            title="Print Setup & Print"
            className="ybf-icon-btn h-10 w-10 rounded-xl text-slate-800 dark:text-white bg-white dark:bg-[#0D0D10] border border-slate-300 dark:border-white/[0.12] hover:border-amber-500"
          >
            <Printer className="w-4 h-4 text-amber-500" />
          </button>

          <button
            type="button"
            onClick={() => openPrintSetupDialog('export', false)}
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
              {!hasDownloadedDoc && (
                <div className="flex items-center gap-2 pt-1.5 border-t border-slate-200 dark:border-white/[0.08] text-[11px] text-amber-700 dark:text-amber-400">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Print &amp; Document Setup will open automatically upon
                    confirmation.
                  </span>
                </div>
              )}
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
