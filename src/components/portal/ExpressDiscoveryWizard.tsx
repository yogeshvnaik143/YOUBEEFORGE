import React, { useMemo, useState } from 'react';
import type {
  ClientRequestDraft,
  ClientRevisionSession,
  PortalThemeMode,
  SubmittedClientRequest,
  WizardStepNumber,
} from '../../types/portal';
import {
  validateStep1,
  type Step1ValidationResult,
} from '../../utils/portalStorage';
import { ClientTopBar } from './ClientTopBar';
import { Step1ClientDetails } from './Step1ClientDetails';
import { Step2BusinessRequirements } from './Step2BusinessRequirements';
import { Step3ColorsLook } from './Step3ColorsLook';
import { Step4DesignSite } from './Step4DesignSite';
import { Step5PreviewSend } from './Step5PreviewSend';

interface ExpressDiscoveryWizardProps {
  theme: PortalThemeMode;
  draft: ClientRequestDraft;
  revisionSession: ClientRevisionSession | null;
  entryMode: 'new' | 'modify';
  savedTimeLabel: string | null;
  onToggleTheme: () => void;
  onChangeDraft: (
    updater: (prev: ClientRequestDraft) => ClientRequestDraft
  ) => void;
  onLoadRevision: (
    record: SubmittedClientRequest,
    credentials: { email: string; phone: string }
  ) => void;
  onExitRevision: () => void;
  onStartNewRequest: () => void;
  onReturnHome: () => void;
  onRequestSwitchTrack?: () => void;
  onSubmitSuccessAndRedirect: (
    requestId: string,
    isRevision: boolean,
    consultationNote?: string
  ) => void;
  onNotify: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

export const ExpressDiscoveryWizard: React.FC<ExpressDiscoveryWizardProps> = ({
  theme,
  draft,
  revisionSession,
  entryMode,
  savedTimeLabel,
  onToggleTheme,
  onChangeDraft,
  onLoadRevision,
  onExitRevision,
  onStartNewRequest,
  onReturnHome,
  onRequestSwitchTrack,
  onSubmitSuccessAndRedirect,
  onNotify,
}) => {
  const [currentStep, setCurrentStep] = useState<WizardStepNumber>(1);
  const [step1Errors, setStep1Errors] = useState<
    Step1ValidationResult['errors']
  >({});

  const completedSteps = useMemo<Record<WizardStepNumber, boolean>>(() => {
    const s1 = validateStep1(draft).valid;
    return {
      1: s1,
      2: s1 && currentStep > 2,
      3: s1 && currentStep > 3,
      4: s1 && currentStep > 4,
      5: false,
    };
  }, [draft, currentStep]);

  const handleSelectStep = (target: WizardStepNumber) => {
    if (target > 1) {
      const check = validateStep1(draft);
      if (!check.valid) {
        setStep1Errors(check.errors);
        setCurrentStep(1);
        onNotify(
          'Complete required Primary Contact, +91 Mobile, Registered Email, and Organization Name in Step 01 first.',
          'error'
        );
        return;
      }
      setStep1Errors({});
    }
    setCurrentStep(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStep1Next = () => {
    const check = validateStep1(draft);
    if (!check.valid) {
      setStep1Errors(check.errors);
      onNotify(
        'Please complete all required contact and organization details before continuing.',
        'error'
      );
      return;
    }
    setStep1Errors({});
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeDraftAndClearErrors = (
    updater: (prev: ClientRequestDraft) => ClientRequestDraft
  ) => {
    onChangeDraft((prev) => ({
      ...updater(prev),
      intakeMode: 'express',
    }));
    if (Object.keys(step1Errors).length > 0) {
      setStep1Errors({});
    }
  };

  return (
    <div
      data-testid="express-discovery-shell"
      className="min-h-screen flex flex-col bg-slate-50 dark:bg-black text-slate-900 dark:text-zinc-100"
    >
      <ClientTopBar
        theme={theme}
        currentStep={currentStep}
        completedSteps={completedSteps}
        savedTimeLabel={revisionSession ? null : savedTimeLabel}
        onSelectStep={handleSelectStep}
        onReturnHome={onReturnHome}
        onSwitchTrack={revisionSession ? undefined : onRequestSwitchTrack}
        onToggleTheme={onToggleTheme}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {currentStep === 1 && (
          <Step1ClientDetails
            draft={draft}
            errors={step1Errors}
            revisionSession={revisionSession}
            initialEntryMode={entryMode}
            onChange={handleChangeDraftAndClearErrors}
            onLoadRevision={onLoadRevision}
            onExitRevision={onExitRevision}
            onReturnHome={onReturnHome}
            onStartNewRequest={onStartNewRequest}
            onNext={handleStep1Next}
            onNotify={onNotify}
          />
        )}

        {currentStep === 2 && (
          <Step2BusinessRequirements
            draft={draft}
            onChange={handleChangeDraftAndClearErrors}
            onBack={() => handleSelectStep(1)}
            onNext={() => handleSelectStep(3)}
          />
        )}

        {currentStep === 3 && (
          <Step3ColorsLook
            draft={draft}
            onChange={handleChangeDraftAndClearErrors}
            onBack={() => handleSelectStep(2)}
            onNext={() => handleSelectStep(4)}
          />
        )}

        {currentStep === 4 && (
          <Step4DesignSite
            draft={draft}
            onChange={handleChangeDraftAndClearErrors}
            onBack={() => handleSelectStep(3)}
            onNext={() => handleSelectStep(5)}
          />
        )}

        {currentStep === 5 && (
          <Step5PreviewSend
            draft={draft}
            revisionSession={revisionSession}
            onChangeDraft={handleChangeDraftAndClearErrors}
            onBackToStep={handleSelectStep}
            onSubmitSuccessAndRedirect={(requestId, isRevision) =>
              onSubmitSuccessAndRedirect(requestId, isRevision)
            }
            onNotify={onNotify}
          />
        )}
      </main>
    </div>
  );
};
