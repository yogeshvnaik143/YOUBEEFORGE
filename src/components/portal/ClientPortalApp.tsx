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
import { ClientWelcomeLanding } from './ClientWelcomeLanding';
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
  const [portalView, setPortalView] = useState<'welcome' | 'wizard'>('welcome');
  const [initialEntryMode, setInitialEntryMode] = useState<'new' | 'modify'>('new');
  const [currentStep, setCurrentStep] = useState<WizardStepNumber>(1);
  const [draft, setDraft] = useState<ClientRequestDraft>(() => loadClientDraft());
  const [step1Errors, setStep1Errors] = useState<
    ReturnType<typeof validateStep1>['errors']
  >({});
  const [revisionSession, setRevisionSession] =
    useState<ClientRevisionSession | null>(null);
  const [toast, setToast] = useState<PortalToast | null>(null);

  const hasSavedDraft = Boolean(
    draft.fullName.trim() || draft.businessName.trim() || draft.email.trim()
  );

  // Persist draft locally only when actively editing a non-empty new request inside the wizard
  useEffect(() => {
    if (revisionSession || portalView !== 'wizard') return;
    if (!hasSavedDraft) return;
    const timer = window.setTimeout(() => {
      saveClientDraft(draft);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [draft, hasSavedDraft, portalView, revisionSession]);

  const notify = useCallback(
    (
      message: string,
      tone: 'success' | 'info' | 'error' = 'info',
      durationMs = 4500
    ) => {
      const id = Date.now();
      setToast({ id, message, tone });
      window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, durationMs);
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
    setInitialEntryMode('new');
    setCurrentStep(1);
    setPortalView('wizard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify('Initialized clean specification draft.', 'info');
  }, [notify]);

  const handleEnterFromWelcome = useCallback((mode: 'new' | 'modify') => {
    setInitialEntryMode(mode);
    setCurrentStep(1);
    setPortalView('wizard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  /**
   * Post-submit silent PDF download completion handler:
   * 1. Completely erases localStorage draft and all form/logo preview state.
   * 2. Automatically redirects back to the Client Welcome Homepage (/).
   * 3. Displays a sleek, auto-dismissing confirmation toast showing the Reference ID.
   */
  const handleSubmitSuccessAndRedirect = useCallback(
    (requestId: string, isRevision: boolean) => {
      clearClientDraft();
      setRevisionSession(null);
      setDraft(createEmptyClientDraft());
      setStep1Errors({});
      setInitialEntryMode('new');
      setCurrentStep(1);
      setPortalView('welcome');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      notify(
        isRevision
          ? `Revision ${requestId} submitted & 2-page PDF downloaded.`
          : `Request ${requestId} submitted & 2-page PDF downloaded.`,
        'success',
        6500
      );
    },
    [notify]
  );

  const renderToast = () =>
    toast ? (
      <div
        role="status"
        aria-live="polite"
        data-testid="portal-toast"
        className="no-print fixed bottom-4 right-4 z-50 max-w-sm"
      >
        <div
          className={`ybf-modal-enter flex items-start gap-2.5 px-4 py-3 rounded-xl border shadow-2xl text-xs font-medium backdrop-blur-xl ${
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
            title="Dismiss"
            className="ybf-icon-btn h-6 w-6 rounded-md text-zinc-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    ) : null;

  if (portalView === 'welcome') {
    return (
      <>
        <ClientWelcomeLanding
          theme={theme}
          hasSavedDraft={hasSavedDraft}
          onToggleTheme={onToggleTheme}
          onSelectNewRequest={() => handleEnterFromWelcome('new')}
          onSelectModifyRequest={() => handleEnterFromWelcome('modify')}
        />
        {renderToast()}
      </>
    );
  }

  return (
    <div className="portal-print-shell min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-zinc-100 transition-colors duration-200 flex flex-col">
      <ClientTopBar
        theme={theme}
        currentStep={currentStep}
        completedSteps={completedSteps}
        onSelectStep={handleGoToStep}
        onReturnHome={() => setPortalView('welcome')}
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
              aria-label="Exit revision mode"
              title="Exit Revision Mode"
              className="ybf-icon-btn h-7 w-7 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-800 dark:text-amber-300"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {renderToast()}

      {/* Main Content with Hardware-Accelerated Step Transitions */}
      <main className="portal-print-main flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div key={`wizard-step-${currentStep}-${initialEntryMode}`} className="ybf-view-enter">
          {currentStep === 1 && (
            <Step1ClientDetails
              draft={draft}
              errors={step1Errors}
              revisionSession={revisionSession}
              initialEntryMode={initialEntryMode}
              onChange={(updater) => {
                updateDraft(updater);
                if (Object.keys(step1Errors).length > 0) {
                  setStep1Errors({});
                }
              }}
              onLoadRevision={handleLoadRevision}
              onExitRevision={handleExitRevision}
              onReturnHome={() => setPortalView('welcome')}
              onStartNewRequest={handleStartNewRequest}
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
              onSubmitSuccessAndRedirect={handleSubmitSuccessAndRedirect}
              onNotify={notify}
            />
          )}
        </div>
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
