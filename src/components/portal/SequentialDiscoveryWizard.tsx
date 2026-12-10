import React, { useCallback, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, FileEdit, RotateCcw } from 'lucide-react';
import {
  DISCOVERY_COMPONENTS,
  getComponentSpec,
  getComponentsForStep,
  getStepMeta,
  normalizeDiscoveryData,
  syncDiscoveryIntoDraft,
} from '../../data/discoveryCatalog';
import { getSolutionCategoryLabel } from '../../data/discoveryPass2Options';
import {
  WEBSITE_CATEGORY_OPTIONS,
  YOUBEEFORGE_INFO,
} from '../../data/portalOptions';
import type {
  DiscoveryIntakeData,
  DiscoveryStepNumber,
  PreliminaryPreviewTabId,
} from '../../types/discovery';
import type {
  ClientRequestDraft,
  ClientRevisionSession,
  PortalThemeMode,
  SubmittedClientRequest,
} from '../../types/portal';
import { generateRequestId } from '../../utils/clientBrief';
import {
  ACTIVE_DISCOVERY_PASS,
  computeDiscoveryStepCompletion,
  getFirstUnfinishedComponentInStep,
  validateDiscoveryComponent,
} from '../../utils/discoveryValidation';
import { DiscoveryProgressBar } from './DiscoveryProgressBar';
import { DiscoveryStickyFooter } from './DiscoveryStickyFooter';
import { ComponentGlossaryStrip } from './GlossaryTooltip';
import { ModifyRequestLookupPanel } from './discovery/ModifyRequestLookupPanel';
import { PreliminaryDocumentPreviews } from './discovery/PreliminaryDocumentPreviews';
import { Step01OverviewComponents } from './discovery/Step01OverviewComponents';
import { Step02OrganizationComponents } from './discovery/Step02OrganizationComponents';
import { Step03StrategyComponents } from './discovery/Step03StrategyComponents';
import { Step04ScopeComponents } from './discovery/Step04ScopeComponents';
import { Step05BrandAssetsComponents } from './discovery/Step05BrandAssetsComponents';
import { Step06VisualDesignComponents } from './discovery/Step06VisualDesignComponents';
import { Step07ArchitectureComponents } from './discovery/Step07ArchitectureComponents';
import { Step08BackendComponents } from './discovery/Step08BackendComponents';
import { Step09InfraComponents } from './discovery/Step09InfraComponents';
import { Step10CommercialComponents } from './discovery/Step10CommercialComponents';
import { Step10LegalSubmitComponents } from './discovery/Step10LegalSubmitComponents';

interface SequentialDiscoveryWizardProps {
  theme: PortalThemeMode;
  draft: ClientRequestDraft;
  revisionSession: ClientRevisionSession | null;
  entryMode: 'new' | 'modify';
  savedTimeLabel: string | null;
  onToggleTheme: () => void;
  onChangeDraft: (updater: (prev: ClientRequestDraft) => ClientRequestDraft) => void;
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

export const SequentialDiscoveryWizard: React.FC<
  SequentialDiscoveryWizardProps
> = ({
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
  const [slideDirection, setSlideDirection] = useState<'next' | 'prev'>('next');
  const [returnToReviewActive, setReturnToReviewActive] = useState(false);
  const [previewRefId] = useState<string>(
    () => revisionSession?.requestId || generateRequestId()
  );
  const [previewDate] = useState<string>(() => new Date().toISOString());
  const [touchedByComponent, setTouchedByComponent] = useState<
    Record<number, Record<string, boolean>>
  >({});

  const discovery = useMemo<DiscoveryIntakeData>(
    () => normalizeDiscoveryData(draft.discovery, draft),
    [draft]
  );

  const activeComponent = discovery.activeComponent;
  const activeSpec = useMemo(
    () => getComponentSpec(activeComponent),
    [activeComponent]
  );
  const activeStepMeta = useMemo(
    () => getStepMeta(activeSpec.step),
    [activeSpec.step]
  );

  const validation = useMemo(
    () => validateDiscoveryComponent(activeComponent, discovery),
    [activeComponent, discovery]
  );

  const completedSteps = useMemo(
    () => computeDiscoveryStepCompletion(discovery),
    [discovery]
  );

  const updateDiscovery = useCallback(
    (updater: (prev: DiscoveryIntakeData) => DiscoveryIntakeData) => {
      onChangeDraft((prevDraft) => {
        const current = normalizeDiscoveryData(prevDraft.discovery, prevDraft);
        const updated = updater(current);
        return {
          ...syncDiscoveryIntoDraft(prevDraft, updated),
          intakeMode: 'enterprise',
        };
      });
    },
    [onChangeDraft]
  );

  const handleTouchField = useCallback(
    (field: string) => {
      setTouchedByComponent((prev) => ({
        ...prev,
        [activeComponent]: {
          ...(prev[activeComponent] || {}),
          [field]: true,
        },
      }));
    },
    [activeComponent]
  );

  const markAllErrorsTouched = useCallback(
    (componentId: number, errorKeys: string[]) => {
      if (errorKeys.length === 0) return;
      setTouchedByComponent((prev) => {
        const nextMap: Record<string, boolean> = {
          ...(prev[componentId] || {}),
        };
        errorKeys.forEach((k) => {
          nextMap[k] = true;
        });
        return { ...prev, [componentId]: nextMap };
      });
    },
    []
  );

  const navigateToComponent = useCallback(
    (targetId: number, direction?: 'next' | 'prev') => {
      const clamped = Math.max(1, Math.min(DISCOVERY_COMPONENTS.length, targetId));
      const resolvedDir =
        direction || (clamped >= activeComponent ? 'next' : 'prev');
      setSlideDirection(resolvedDir);
      if (clamped === 47) {
        setReturnToReviewActive(false);
      }
      updateDiscovery((prev) => {
        const visited = prev.visitedComponents.includes(clamped)
          ? prev.visitedComponents
          : [...prev.visitedComponents, clamped];
        return {
          ...prev,
          activeComponent: clamped,
          visitedComponents: visited,
        };
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeComponent, updateDiscovery]
  );

  const handleJumpToEditFromReview = useCallback(
    (targetId: number) => {
      setReturnToReviewActive(true);
      navigateToComponent(targetId, 'prev');
    },
    [navigateToComponent]
  );

  const handleSelectPreviewTab = useCallback(
    (tab: PreliminaryPreviewTabId) => {
      updateDiscovery((prev) => ({
        ...prev,
        c48: {
          lastViewedTab: tab,
          viewedTabs: prev.c48.viewedTabs.includes(tab)
            ? prev.c48.viewedTabs
            : [...prev.c48.viewedTabs, tab],
        },
      }));
    },
    [updateDiscovery]
  );

  const handleNext = useCallback(() => {
    if (activeSpec.mandatory && !validation.valid) {
      markAllErrorsTouched(activeComponent, Object.keys(validation.errors));
      const firstMsg = Object.values(validation.errors)[0];
      if (firstMsg) {
        onNotify(firstMsg, 'error');
      }
      return;
    }

    // Clear skip marker if user explicitly continues through an optional component
    if (!activeSpec.mandatory && discovery.skippedComponents[activeComponent]) {
      updateDiscovery((prev) => {
        const nextSkipped = { ...prev.skippedComponents };
        delete nextSkipped[activeComponent];
        return { ...prev, skippedComponents: nextSkipped };
      });
    }

    if (activeComponent < DISCOVERY_COMPONENTS.length) {
      navigateToComponent(activeComponent + 1, 'next');
    }
  }, [
    activeComponent,
    activeSpec.mandatory,
    discovery.skippedComponents,
    markAllErrorsTouched,
    navigateToComponent,
    onNotify,
    updateDiscovery,
    validation.errors,
    validation.valid,
  ]);

  const handleSkip = useCallback(() => {
    if (activeSpec.mandatory) return;
    const nowIso = new Date().toISOString();
    const nextId = Math.min(DISCOVERY_COMPONENTS.length, activeComponent + 1);
    setSlideDirection('next');
    updateDiscovery((prev) => ({
      ...prev,
      activeComponent: nextId,
      visitedComponents: prev.visitedComponents.includes(nextId)
        ? prev.visitedComponents
        : [...prev.visitedComponents, nextId],
      skippedComponents: {
        ...prev.skippedComponents,
        [activeComponent]: { skipped: true, skippedAt: nowIso },
      },
    }));
    onNotify(
      `Skipped optional component ${String(activeComponent).padStart(2, '0')} (${activeSpec.title}). You can revisit it anytime.`,
      'info'
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [
    activeComponent,
    activeSpec.mandatory,
    activeSpec.title,
    onNotify,
    updateDiscovery,
  ]);

  const handleBack = useCallback(() => {
    if (activeComponent <= 1) {
      onReturnHome();
      return;
    }
    navigateToComponent(activeComponent - 1, 'prev');
  }, [activeComponent, navigateToComponent, onReturnHome]);

  const handleSelectStep = useCallback(
    (targetStep: DiscoveryStepNumber) => {
      if (targetStep <= activeSpec.step) {
        const targetId = getFirstUnfinishedComponentInStep(
          targetStep,
          discovery
        );
        navigateToComponent(targetId, targetId >= activeComponent ? 'next' : 'prev');
        return;
      }

      // Check all mandatory implemented components in steps prior to targetStep
      for (let s = 1; s < targetStep; s += 1) {
        const stepComps = getComponentsForStep(s as DiscoveryStepNumber);
        for (const comp of stepComps) {
          if (comp.implementedInPass <= ACTIVE_DISCOVERY_PASS && comp.mandatory) {
            const check = validateDiscoveryComponent(comp.id, discovery);
            if (!check.valid) {
              markAllErrorsTouched(comp.id, Object.keys(check.errors));
              navigateToComponent(comp.id, comp.id >= activeComponent ? 'next' : 'prev');
              onNotify(
                `Complete required Component ${String(comp.id).padStart(2, '0')} (${comp.title}) before advancing to Step ${String(targetStep).padStart(2, '0')}.`,
                'error'
              );
              return;
            }
          }
        }
      }

      const targetId = getFirstUnfinishedComponentInStep(targetStep, discovery);
      navigateToComponent(targetId, 'next');
    },
    [
      activeComponent,
      activeSpec.step,
      discovery,
      markAllErrorsTouched,
      navigateToComponent,
      onNotify,
    ]
  );

  const showLookupOnly = entryMode === 'modify' && !revisionSession;
  const currentTouched = touchedByComponent[activeComponent] || {};
  const canContinue = !activeSpec.mandatory || validation.valid;
  const firstMissingHint = !canContinue
    ? Object.values(validation.errors)[0]
    : undefined;

  const displayTitle = useMemo(() => {
    const industryId = discovery.c05.primaryIndustry || draft.websiteCategory;
    const industryLabel =
      WEBSITE_CATEGORY_OPTIONS.find((item) => item.id === industryId)?.label ||
      'Selected Industry';
    if (activeComponent === 12) {
      const solutionLabel = getSolutionCategoryLabel(
        discovery.c11.solutionCategory,
        discovery.c11.solutionCategoryOther
      );
      return `Dynamic Functional Modules · ${solutionLabel}`;
    }
    if (activeComponent === 22) {
      return `Smart Color Palette System · ${industryLabel}`;
    }
    if (activeComponent === 26) {
      return `Sitemap & Page Architecture · ${industryLabel}`;
    }
    return activeSpec.title;
  }, [
    activeComponent,
    activeSpec.title,
    discovery.c05.primaryIndustry,
    discovery.c11.solutionCategory,
    discovery.c11.solutionCategoryOther,
    draft.websiteCategory,
  ]);

  const usesWideVisualStage =
    !showLookupOnly &&
    ((activeComponent >= 21 && activeComponent <= 24) ||
      activeComponent === 29 ||
      activeComponent === 30 ||
      activeComponent === 48);

  return (
    <div
      data-testid="sequential-discovery-shell"
      className="portal-print-shell min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-zinc-100 transition-colors duration-200 flex flex-col"
    >
      <DiscoveryProgressBar
        theme={theme}
        activeSpec={activeSpec}
        completedSteps={completedSteps}
        savedTimeLabel={revisionSession ? null : savedTimeLabel}
        onSelectStep={handleSelectStep}
        onReturnHome={onReturnHome}
        onSwitchTrack={revisionSession ? undefined : onRequestSwitchTrack}
        onToggleTheme={onToggleTheme}
      />

      {/* Active Revision Mode Indicator Bar */}
      {revisionSession && (
        <div
          data-testid="revision-session-banner"
          className="no-print border-b border-amber-500/30 bg-amber-500/10"
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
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
              onClick={onExitRevision}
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

      {/* Return-to-Final-Review Shortcut Bar when editing from Component 47 */}
      {!showLookupOnly && returnToReviewActive && activeComponent !== 47 && (
        <div
          data-testid="return-to-review-bar"
          className="no-print border-b border-emerald-500/30 bg-emerald-500/10"
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-emerald-800 dark:text-emerald-300 font-medium inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              Editing Component {String(activeComponent).padStart(2, '0')} from Final Review
            </span>
            <button
              type="button"
              data-testid="return-to-review-btn"
              onClick={() => navigateToComponent(47, 'next')}
              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
            >
              Return to Review (Component 47)
            </button>
          </div>
        </div>
      )}

      {/* Main Single-Focus Stage */}
      <main
        className={`portal-print-main flex-1 w-full overflow-x-clip ${
          usesWideVisualStage ? 'max-w-5xl' : 'max-w-4xl'
        } mx-auto px-4 sm:px-6 py-6 sm:py-8`}
      >
        {showLookupOnly ? (
          <ModifyRequestLookupPanel
            onLoadRevision={onLoadRevision}
            onStartNewRequest={onStartNewRequest}
            onReturnHome={onReturnHome}
          />
        ) : (
          <article
            key={`discovery-comp-${activeComponent}`}
            data-testid={`active-component-screen-${String(activeComponent).padStart(2, '0')}`}
            data-component-id={activeComponent}
            className={`${
              slideDirection === 'next' ? 'ybf-slide-next' : 'ybf-slide-prev'
            } rounded-2xl border border-slate-200/90 dark:border-white/[0.09] bg-white dark:bg-[#09090B] shadow-sm`}
          >
            {/* Minimalist Single-Component Header */}
            <div className="px-5 sm:px-8 pt-6 sm:pt-7 pb-5 border-b border-slate-200/80 dark:border-white/[0.07] space-y-2.5">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-400 min-w-0">
                  <span className="font-bold text-slate-800 dark:text-zinc-200 whitespace-nowrap shrink-0">
                    Step {String(activeSpec.step).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true" className="shrink-0">·</span>
                  <span className="truncate">{activeStepMeta.title}</span>
                </div>

                {activeSpec.mandatory ? (
                  <span
                    data-testid="component-gate-badge"
                    data-gate="mandatory"
                    className="inline-flex items-center px-2.5 py-0.5 rounded-md font-mono text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35"
                  >
                    MANDATORY
                  </span>
                ) : (
                  <span
                    data-testid="component-gate-badge"
                    data-gate="optional"
                    className="inline-flex items-center px-2.5 py-0.5 rounded-md font-mono text-[10px] font-bold uppercase tracking-wider bg-slate-200/80 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border border-slate-300 dark:border-white/[0.12]"
                  >
                    OPTIONAL
                  </span>
                )}
              </div>

              <div className="space-y-1">
                <h1
                  data-testid="active-component-title"
                  className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white leading-snug"
                >
                  <span className="font-mono text-amber-500 mr-2 tabular-nums">
                    {String(activeSpec.id).padStart(2, '0')}
                  </span>
                  {displayTitle}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {activeSpec.subtitle}
                </p>
              </div>

              <ComponentGlossaryStrip terms={activeSpec.glossaryTerms} />
            </div>

            {/* Strictly ONE Numbered Component Body */}
            <div className="px-5 sm:px-8 py-6 sm:py-7">
              {activeComponent >= 1 && activeComponent <= 3 && (
                <Step01OverviewComponents
                  activeComponent={activeComponent as 1 | 2 | 3}
                  data={discovery}
                  errors={validation.errors}
                  touched={currentTouched}
                  onTouch={handleTouchField}
                  onUpdate={updateDiscovery}
                />
              )}

              {activeComponent >= 4 && activeComponent <= 6 && (
                <Step02OrganizationComponents
                  activeComponent={activeComponent as 4 | 5 | 6}
                  data={discovery}
                  errors={validation.errors}
                  touched={currentTouched}
                  onTouch={handleTouchField}
                  onUpdate={updateDiscovery}
                />
              )}

              {activeComponent >= 7 && activeComponent <= 10 && (
                <Step03StrategyComponents
                  activeComponent={activeComponent as 7 | 8 | 9 | 10}
                  data={discovery}
                  errors={validation.errors}
                  touched={currentTouched}
                  onTouch={handleTouchField}
                  onUpdate={updateDiscovery}
                />
              )}

              {activeComponent >= 11 && activeComponent <= 14 && (
                <Step04ScopeComponents
                  activeComponent={activeComponent as 11 | 12 | 13 | 14}
                  data={discovery}
                  errors={validation.errors}
                  touched={currentTouched}
                  onTouch={handleTouchField}
                  onUpdate={updateDiscovery}
                  onJumpToComponent={(id) => navigateToComponent(id)}
                />
              )}

              {activeComponent >= 15 && activeComponent <= 19 && (
                <Step05BrandAssetsComponents
                  activeComponent={activeComponent as 15 | 16 | 17 | 18 | 19}
                  data={discovery}
                  errors={validation.errors}
                  touched={currentTouched}
                  onTouch={handleTouchField}
                  onUpdate={updateDiscovery}
                  onNotify={onNotify}
                />
              )}

              {activeComponent >= 20 && activeComponent <= 25 && (
                <Step06VisualDesignComponents
                  activeComponent={activeComponent as 20 | 21 | 22 | 23 | 24 | 25}
                  data={discovery}
                  draft={draft}
                  errors={validation.errors}
                  touched={currentTouched}
                  onTouch={handleTouchField}
                  onUpdate={updateDiscovery}
                />
              )}

              {activeComponent >= 26 && activeComponent <= 30 && (
                <Step07ArchitectureComponents
                  activeComponent={activeComponent as 26 | 27 | 28 | 29 | 30}
                  data={discovery}
                  draft={draft}
                  errors={validation.errors}
                  touched={currentTouched}
                  onTouch={handleTouchField}
                  onUpdate={updateDiscovery}
                />
              )}

              {activeComponent >= 31 && activeComponent <= 36 && (
                <Step08BackendComponents
                  activeComponent={activeComponent as 31 | 32 | 33 | 34 | 35 | 36}
                  data={discovery}
                  errors={validation.errors}
                  touched={currentTouched}
                  onTouch={handleTouchField}
                  onUpdate={updateDiscovery}
                />
              )}

              {activeComponent >= 37 && activeComponent <= 42 && (
                <Step09InfraComponents
                  activeComponent={activeComponent as 37 | 38 | 39 | 40 | 41 | 42}
                  data={discovery}
                  errors={validation.errors}
                  touched={currentTouched}
                  onTouch={handleTouchField}
                  onUpdate={updateDiscovery}
                />
              )}

              {activeComponent >= 43 && activeComponent <= 47 && (
                <Step10CommercialComponents
                  componentId={activeComponent}
                  data={discovery}
                  draft={draft}
                  errors={validation.errors}
                  onUpdate={updateDiscovery}
                  onJumpToEditFromReview={handleJumpToEditFromReview}
                />
              )}

              {activeComponent === 48 && (
                <PreliminaryDocumentPreviews
                  data={discovery}
                  draft={draft}
                  previewRefId={revisionSession?.requestId || previewRefId}
                  previewDate={previewDate}
                  onSelectTab={handleSelectPreviewTab}
                />
              )}

              {(activeComponent === 49 || activeComponent === 50) && (
                <Step10LegalSubmitComponents
                  componentId={activeComponent}
                  data={discovery}
                  draft={draft}
                  revisionSession={revisionSession}
                  previewRefId={revisionSession?.requestId || previewRefId}
                  errors={validation.errors}
                  onUpdate={updateDiscovery}
                  onJumpToComponent={(id) => navigateToComponent(id)}
                  onSubmitSuccessAndRedirect={onSubmitSuccessAndRedirect}
                  onNotify={onNotify}
                />
              )}
            </div>
          </article>
        )}
      </main>

      {/* Bottom Sticky Action Bar */}
      {!showLookupOnly && activeComponent < 50 && (
        <DiscoveryStickyFooter
          spec={activeSpec}
          canGoBack={activeComponent > 1}
          canContinue={canContinue}
          isLastComponent={activeComponent === DISCOVERY_COMPONENTS.length}
          missingHint={firstMissingHint}
          onBack={handleBack}
          onSkip={handleSkip}
          onNext={handleNext}
        />
      )}

      {!showLookupOnly && activeComponent === 50 && (
        <div className="no-print sticky bottom-0 z-30 border-t border-slate-200/80 dark:border-white/[0.08] bg-white/92 dark:bg-black/90 backdrop-blur-xl">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBack}
              data-testid="discovery-back-btn"
              className="ybf-btn-tactile min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 dark:border-white/[0.12] bg-white dark:bg-[#0D0D10] text-slate-700 dark:text-zinc-200 hover:border-amber-500/50 text-xs sm:text-sm font-medium inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Component 49</span>
            </button>
            <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-500">
              {YOUBEEFORGE_INFO.studioName} · Specification Submission
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
