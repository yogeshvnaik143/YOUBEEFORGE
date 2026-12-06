import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, FileEdit, Info, RotateCcw, X } from 'lucide-react';
import {
  createEmptyClientDraft,
  YOUBEEFORGE_INFO,
} from '../../data/portalOptions';
import type {
  ClientRequestDraft,
  ClientRevisionSession,
  PortalThemeMode,
  SubmittedClientRequest,
  WizardStepNumber,
} from '../../types/portal';
import { flushPendingCloudSubmissions } from '../../utils/cloudSync';
import {
  clearClientDraft,
  loadClientDraft,
  saveClientDraft,
  validateStep1,
} from '../../utils/portalStorage';
import { ClientTopBar } from './ClientTopBar';
import { Step1ClientDetails } from './Step1ClientDetails';
import { Step2BusinessRequirements } from './Step2BusinessRequirements';
import { Step3ColorsLook } from './Step3ColorsLook';
import { Step4DesignSite } from './Step4DesignSite';
import { Step5PreviewSend } from './Step5PreviewSend';

interface PortalToast {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
}

interface ClientPortalAppProps {
  theme: PortalThemeMode;
  onToggleTheme: () => void;
}

export const ClientPortalApp: React.FC<ClientPortalAppProps> = ({
  theme,
  onToggleTheme,
}) => {
  const [currentStep, setCurrentStep] = useState<WizardStepNumber>(1);
  const [draft, setDraft] = useState<ClientRequestDraft>(() => loadClientDraft());
  const [step1Errors, setStep1Errors] = useState<
    ReturnType<typeof validateStep1>['errors']
  >({});
  const [revisionSession, setRevisionSession] =
    useState<ClientRevisionSession | null>(null);
  const [toast, setToast] = useState<PortalToast | null>(null);

  // Persist draft locally only when initiating a new request (avoid overwriting local draft during revision)
  useEffect(() => {
    if (revisionSession) return;
    const timer = window.setTimeout(() => {
      saveClientDraft(draft);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [draft, revisionSession]);

  const notify = useCallback(
    (message: string, tone: 'success' | 'info' | 'error' = 'info') => {
      const id = Date.now();
      setToast({ id, message, tone });
      window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 4000);
    },
    []
  );

  // Flush queued cloud submissions on mount or network reconnect
  useEffect(() => {
    let active = true;
    const tryFlush = async () => {
      if (!active) return;
      await flushPendingCloudSubmissions();
    };
    void tryFlush();
    const handleOnline = () => {
      void tryFlush();
    };
    window.addEventListener('online', handleOnline);
    return () => {
      active = false;
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  const updateDraft = useCallback(
    (updater: (prev: ClientRequestDraft) => ClientRequestDraft) => {
      setDraft((prev) => updater(prev));
    },
    []
  );

  const step1Status = useMemo(() => validateStep1(draft), [draft]);

  const completedSteps = useMemo<Record<WizardStepNumber, boolean>>(
    () => ({
      1: step1Status.valid,
      2: Boolean(draft.websiteCategory) && draft.websiteLanguages.length > 0,
      3: Boolean(draft.styleConfig.paletteId && draft.styleConfig.fontStyle),
      4:
        draft.layoutConfig.selectedPages.length >= 1 &&
        draft.layoutConfig.sections.some((s) => s.enabled),
      5: false,
    }),
    [draft, step1Status.valid]
  );

  const handleGoToStep = useCallback(
    (targetStep: WizardStepNumber) => {
      if (targetStep > 1 && currentStep === 1) {
        const result = validateStep1(draft);
        if (!result.valid) {
          setStep1Errors(result.errors);
          notify(
            'Complete required Contact, +91 Mobile, Email, and Organization fields.',
            'error'
          );
          return;
        }
        setStep1Errors({});
      }
      setCurrentStep(targetStep);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentStep, draft, notify]
  );

  const handleLoadRevision = useCallback(
    (
      record: SubmittedClientRequest,
      credentials: { email: string; phone: string }
    ) => {
      setDraft(record.payload);
      setStep1Errors({});
      setRevisionSession({
        requestId: record.requestId,
        email: credentials.email,
        phone: credentials.phone,
        status: record.status,
        submittedAt: record.submittedAt,
      });
      notify(
        `Loaded specification ${record.requestId} (${record.status}). Revision mode active.`,
        'success'
      );
    },
    [notify]
  );

  const handleExitRevision = useCallback(() => {
    setRevisionSession(null);
    setDraft(loadClientDraft());
    setStep1Errors({});
    setCurrentStep(1);
    notify('Exited revision mode. Returned to new specification draft.', 'info');
  }, [notify]);

  const handleStartNewRequest = useCallback(() => {
    clearClientDraft();
    setRevisionSession(null);
    setDraft(createEmptyClientDraft());
    setStep1Errors({});
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify('Initialized clean specification draft.', 'info');
  }, [notify]);

  return (
    <div className="portal-print-shell min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-zinc-100 transition-colors duration-200 flex flex-col">
      <ClientTopBar
        theme={theme}
        currentStep={currentStep}
        completedSteps={completedSteps}
        onSelectStep={handleGoToStep}
        onToggleTheme={onToggleTheme}
      />

      {/* Active Revision Mode Indicator Bar */}
      {revisionSession && (
        <div
          data-testid="revision-session-banner"
          className="no-print border-b border-amber-500/30 bg-amber-500/10"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-medium">
              <FileEdit className="w-3.5 h-3.5 shrink-0" />
              <span>
                Revision Mode Active · Reference{' '}
                <span className="font-mono font-bold tabular-nums">
                  {revisionSession.requestId}
                </span>{' '}
                · Status: {revisionSession.status}
              </span>
            </div>
            <button
              type="button"
              onClick={handleExitRevision}
              data-testid="exit-revision-btn"
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:underline whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Exit Revision</span>
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-4 right-4 z-50 max-w-sm"
        >
          <div
            className={`flex items-start gap-2.5 px-4 py-3 rounded-xl border shadow-2xl text-xs font-medium backdrop-blur-xl ${
              toast.tone === 'success'
                ? 'bg-emerald-950/95 border-emerald-500/40 text-emerald-100'
                : toast.tone === 'error'
                ? 'bg-rose-950/95 border-rose-500/40 text-rose-100'
                : 'bg-zinc-950/95 border-white/15 text-zinc-100'
            }`}
          >
            {toast.tone === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            )}
            <span className="leading-snug flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="text-zinc-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="portal-print-main flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {currentStep === 1 && (
          <Step1ClientDetails
            draft={draft}
            errors={step1Errors}
            revisionSession={revisionSession}
            onChange={(updater) => {
              updateDraft(updater);
              if (Object.keys(step1Errors).length > 0) {
                setStep1Errors({});
              }
            }}
            onLoadRevision={handleLoadRevision}
            onExitRevision={handleExitRevision}
            onNext={() => handleGoToStep(2)}
            onNotify={notify}
          />
        )}

        {currentStep === 2 && (
          <Step2BusinessRequirements
            draft={draft}
            onChange={updateDraft}
            onBack={() => handleGoToStep(1)}
            onNext={() => handleGoToStep(3)}
          />
        )}

        {currentStep === 3 && (
          <Step3ColorsLook
            draft={draft}
            onChange={updateDraft}
            onBack={() => handleGoToStep(2)}
            onNext={() => handleGoToStep(4)}
          />
        )}

        {currentStep === 4 && (
          <Step4DesignSite
            draft={draft}
            onChange={updateDraft}
            onBack={() => handleGoToStep(3)}
            onNext={() => handleGoToStep(5)}
          />
        )}

        {currentStep === 5 && (
          <Step5PreviewSend
            draft={draft}
            revisionSession={revisionSession}
            onChangeDraft={updateDraft}
            onBackToStep={(step) => handleGoToStep(step)}
            onStartNewRequest={handleStartNewRequest}
            onNotify={notify}
          />
        )}
      </main>

      {/* Enterprise Footer */}
      <footer className="no-print border-t border-slate-200/80 dark:border-white/[0.06] py-5 mt-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-zinc-500">
          <div>
            <span className="font-semibold text-slate-700 dark:text-zinc-300">
              {YOUBEEFORGE_INFO.studioName}
            </span>{' '}
            · {YOUBEEFORGE_INFO.tagline}
          </div>
          <div className="flex items-center gap-3 font-mono tabular-nums">
            <a
              href={`tel:${YOUBEEFORGE_INFO.phone.replace(/\s+/g, '')}`}
              className="hover:text-amber-500 transition-colors"
            >
              {YOUBEEFORGE_INFO.phone}
            </a>
            <span>·</span>
            <a
              href={`mailto:${YOUBEEFORGE_INFO.email}`}
              className="hover:text-amber-500 transition-colors"
            >
              {YOUBEEFORGE_INFO.email}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
