import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  RotateCcw,
  X,
} from 'lucide-react';
import { ConfirmModal } from '../ConfirmModal';
import { ClientTopBar } from './ClientTopBar';
import { Step1ClientDetails } from './Step1ClientDetails';
import { Step2BusinessRequirements } from './Step2BusinessRequirements';
import { Step3ColorsLook } from './Step3ColorsLook';
import { Step4DesignSite } from './Step4DesignSite';
import { Step5PreviewSend } from './Step5PreviewSend';
import {
  createEmptyClientDraft,
  WIZARD_STEPS,
  YOUBEEFORGE_INFO,
} from '../../data/portalOptions';
import type {
  ClientRequestDraft,
  PortalThemeMode,
  WizardStepNumber,
} from '../../types/portal';
import {
  clearClientDraft,
  formatSavedTime,
  loadClientDraft,
  loadSavedStep,
  saveClientDraft,
  saveCurrentStep,
  validateStep1,
  type Step1ValidationResult,
} from '../../utils/portalStorage';
import { flushPendingCloudSubmissions } from '../../utils/cloudSync';

interface ClientPortalAppProps {
  theme: PortalThemeMode;
  onToggleTheme: () => void;
}

interface ToastState {
  message: string;
  tone: 'success' | 'error';
}

export const ClientPortalApp: React.FC<ClientPortalAppProps> = ({
  theme,
  onToggleTheme,
}) => {
  const initialDraftLoad = useRef<{
    draft: ClientRequestDraft;
    restored: boolean;
  } | null>(null);
  if (initialDraftLoad.current === null) {
    initialDraftLoad.current = loadClientDraft();
  }

  const [currentStep, setCurrentStep] = useState<WizardStepNumber>(() =>
    loadSavedStep()
  );
  const [draft, setDraft] = useState<ClientRequestDraft>(
    () => initialDraftLoad.current!.draft
  );
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>(
    'saved'
  );
  const [step1Errors, setStep1Errors] = useState<
    Step1ValidationResult['errors']
  >({});
  const [confirmClearOpen, setConfirmClearOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const isFirstDraftRender = useRef(true);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveCurrentStep(currentStep);
  }, [currentStep]);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'error' = 'success') => {
      setToast({ message, tone });
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3400);
    },
    []
  );

  // Instant Auto-Save Draft Engine
  useEffect(() => {
    if (isFirstDraftRender.current) {
      isFirstDraftRender.current = false;
      return;
    }
    setSaveStatus('saving');
    const result = saveClientDraft(draft);
    if (result.ok) {
      setSaveStatus('saved');
    } else {
      setSaveStatus('error');
      if (result.error) showToast(result.error, 'error');
    }
  }, [draft, showToast]);

  useEffect(() => {
    const retryPending = async () => {
      const res = await flushPendingCloudSubmissions();
      if (res.sentCount > 0) {
        showToast(
          `Synced ${res.sentCount} queued website ${
            res.sentCount === 1 ? 'request' : 'requests'
          } to YouBeeForge.`
        );
      }
    };
    void retryPending();
    window.addEventListener('online', retryPending);
    return () => {
      window.removeEventListener('online', retryPending);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [showToast]);

  const handleUpdateDraft = useCallback(
    (updater: (prev: ClientRequestDraft) => ClientRequestDraft) => {
      setDraft((prev) => ({
        ...updater(prev),
        lastSavedAt: new Date().toISOString(),
      }));
      setStep1Errors({});
    },
    []
  );

  const completedSteps = useMemo<Record<WizardStepNumber, boolean>>(
    () => ({
      1: validateStep1(draft).valid,
      2:
        Boolean(draft.websiteCategory) &&
        (draft.businessStory.trim().length > 0 ||
          draft.selectedFeatures.length > 0),
      3: Boolean(
        draft.styleConfig?.themePreference &&
          draft.styleConfig?.paletteId &&
          draft.styleConfig?.fontStyle &&
          draft.styleConfig?.cornerStyle
      ),
      4: Boolean(
        draft.layoutConfig?.selectedPages.length > 0 &&
          draft.layoutConfig?.sections.some((s) => s.enabled)
      ),
      5: false,
    }),
    [draft]
  );

  const goToStep = (targetStep: WizardStepNumber) => {
    if (currentStep === 1 && targetStep > 1) {
      const check = validateStep1(draft);
      if (!check.valid) {
        setStep1Errors(check.errors);
        showToast('Fill Name, Mobile, and Business Name to continue.', 'error');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
    setStep1Errors({});
    setCurrentStep(targetStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNext = () => {
    if (currentStep < 5) {
      goToStep((currentStep + 1) as WizardStepNumber);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setStep1Errors({});
      setCurrentStep((currentStep - 1) as WizardStepNumber);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleClearForm = () => {
    clearClientDraft();
    setDraft(createEmptyClientDraft());
    setStep1Errors({});
    setCurrentStep(1);
    setConfirmClearOpen(false);
    showToast('Draft cleared.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartNewRequest = () => {
    clearClientDraft();
    setDraft(createEmptyClientDraft());
    setStep1Errors({});
    setCurrentStep(1);
    showToast('Ready for a new request.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const nextStepMeta = currentStep < 5 ? WIZARD_STEPS[currentStep] : null;
  const activeStepMeta = WIZARD_STEPS[currentStep - 1];

  return (
    <div
      data-testid="client-portal-app"
      className="portal-print-shell min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-black text-slate-900 dark:text-zinc-100"
    >
      {/* Slim Frosted Sticky Bar: Brand + Step Indicator + Theme Toggle ONLY */}
      <ClientTopBar
        theme={theme}
        currentStep={currentStep}
        completedSteps={completedSteps}
        onSelectStep={goToStep}
        onToggleTheme={onToggleTheme}
      />

      <main className="portal-print-main flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
        <div className="space-y-5">
          {/* Compact Ambient Step Header + Auto-Save Strip */}
          <div className="no-print oled-card oled-hero-ambient rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 tabular-nums shrink-0">
                0{currentStep} / 05
              </span>
              <div className="min-w-0">
                <div className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight truncate">
                  {activeStepMeta.label}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                  {activeStepMeta.description}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs shrink-0">
              <div
                className="inline-flex items-center gap-1.5 text-slate-600 dark:text-zinc-400 font-mono text-[11px]"
                data-testid="draft-saved-indicator"
              >
                <CheckCircle2
                  className={`w-3.5 h-3.5 shrink-0 ${
                    saveStatus === 'error'
                      ? 'text-rose-500'
                      : 'text-emerald-500'
                  }`}
                />
                <span>
                  {saveStatus === 'saving'
                    ? 'Saving...'
                    : saveStatus === 'error'
                    ? 'Storage limit'
                    : `Saved ${formatSavedTime(draft.lastSavedAt)}`}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                data-testid="clear-form-btn"
                className="h-8 inline-flex items-center gap-1 px-2.5 text-[11px] font-medium text-slate-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-slate-200/70 dark:hover:bg-white/[0.06] transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Active Step Surface */}
          <div>
            {currentStep === 1 && (
              <Step1ClientDetails
                draft={draft}
                validationErrors={step1Errors}
                onChange={handleUpdateDraft}
              />
            )}
            {currentStep === 2 && (
              <Step2BusinessRequirements
                draft={draft}
                onChange={handleUpdateDraft}
              />
            )}
            {currentStep === 3 && (
              <Step3ColorsLook draft={draft} onChange={handleUpdateDraft} />
            )}
            {currentStep === 4 && (
              <Step4DesignSite draft={draft} onChange={handleUpdateDraft} />
            )}
            {currentStep === 5 && (
              <Step5PreviewSend
                draft={draft}
                onJumpToStep={(step) => goToStep(step)}
                onStartNewRequest={handleStartNewRequest}
                onNotify={showToast}
              />
            )}
          </div>

          {/* Step Footer Navigation */}
          <div className="no-print oled-card rounded-2xl p-3.5 sm:p-4 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBack}
              disabled={currentStep === 1}
              data-testid="wizard-back-btn"
              className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 disabled:opacity-35 disabled:cursor-not-allowed rounded-xl transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 font-mono text-[11px] text-slate-500 dark:text-zinc-500 tabular-nums">
              <span>STEP 0{currentStep} / 05</span>
              <span className="text-slate-300 dark:text-zinc-700">·</span>
              <span>AUTO-SAVED</span>
            </div>

            {nextStepMeta ? (
              <button
                type="button"
                onClick={handleNext}
                data-testid="wizard-next-btn"
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-bold text-black bg-amber-500 hover:bg-amber-400 active:scale-[0.99] rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.2)] transition-all whitespace-nowrap"
              >
                <span>Next: {nextStepMeta.shortLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => goToStep(4)}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 rounded-xl transition-colors whitespace-nowrap"
              >
                <span>Edit Layout</span>
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Minimal Client Footer (Zero Admin Links or Hints) */}
      <footer className="no-print border-t border-slate-200/80 dark:border-white/[0.08] mt-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-500">
          <div className="font-display font-semibold text-slate-700 dark:text-zinc-300">
            {YOUBEEFORGE_INFO.studioName} · {YOUBEEFORGE_INFO.ownerName}
          </div>
          <div className="text-center sm:text-right font-mono text-[11px]">
            {YOUBEEFORGE_INFO.phone} · {YOUBEEFORGE_INFO.email} ·{' '}
            {YOUBEEFORGE_INFO.location}
          </div>
        </div>
      </footer>

      {/* Confirm Reset Draft Modal */}
      <div className="no-print">
        <ConfirmModal
          open={confirmClearOpen}
          title="Reset Draft?"
          description="This clears all saved inputs on this device and restarts from Step 1."
          confirmLabel="Reset Form"
          onCancel={() => setConfirmClearOpen(false)}
          onConfirm={handleClearForm}
        />
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-4 right-4 z-50 max-w-[calc(100vw-2rem)]"
        >
          <div
            className={`flex items-center gap-2.5 pl-3.5 pr-2 py-2.5 text-xs sm:text-sm font-medium rounded-xl shadow-2xl border ${
              toast.tone === 'error'
                ? 'bg-rose-950 text-white border-rose-800'
                : 'bg-slate-900 dark:bg-[#111114] text-white border-slate-800 dark:border-white/15'
            }`}
          >
            {toast.tone === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : (
              <Check className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="p-1 text-slate-300 hover:text-white rounded transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
