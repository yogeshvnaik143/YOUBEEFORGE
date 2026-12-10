import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeftRight, CheckCircle2, Info, X } from 'lucide-react';
import {
  normalizeDiscoveryData,
  syncDiscoveryIntoDraft,
} from '../../data/discoveryCatalog';
import { createEmptyClientDraft } from '../../data/portalOptions';
import type {
  ClientRequestDraft,
  ClientRevisionSession,
  IntakeTrackMode,
  PortalThemeMode,
  SubmittedClientRequest,
} from '../../types/portal';
import { flushPendingCloudSubmissions } from '../../utils/cloudSync';
import {
  clearTrackDraft,
  hasDraftContentForTrack,
  hasSavedTrackDraft,
  loadTrackDraft,
  resolveIntakeMode,
  saveTrackDraft,
} from '../../utils/portalStorage';
import { ClientWelcomeLanding } from './ClientWelcomeLanding';
import { DiscoveryModeGateway } from './DiscoveryModeGateway';
import { ExpressDiscoveryWizard } from './ExpressDiscoveryWizard';
import { SequentialDiscoveryWizard } from './SequentialDiscoveryWizard';

interface PortalToast {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
}

interface ClientPortalAppProps {
  theme: PortalThemeMode;
  onToggleTheme: () => void;
}

function formatSavedTimeHHMM(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function resolveSavedTimeLabelForDraft(
  draft: ClientRequestDraft,
  track: IntakeTrackMode
): string | null {
  if (!hasDraftContentForTrack(draft, track)) return null;
  const iso =
    track === 'enterprise'
      ? draft.discovery?.lastAutosavedAt || draft.lastSavedAt
      : draft.lastSavedAt;
  if (iso) {
    const parsed = new Date(iso);
    if (!Number.isNaN(parsed.getTime())) {
      return formatSavedTimeHHMM(parsed);
    }
  }
  return formatSavedTimeHHMM(new Date());
}

export const ClientPortalApp: React.FC<ClientPortalAppProps> = ({
  theme,
  onToggleTheme,
}) => {
  const [portalView, setPortalView] = useState<'welcome' | 'gateway' | 'wizard'>(
    'welcome'
  );
  const [activeTrack, setActiveTrack] = useState<IntakeTrackMode>('enterprise');
  const [initialEntryMode, setInitialEntryMode] = useState<'new' | 'modify'>('new');
  const [draft, setDraft] = useState<ClientRequestDraft>(() =>
    loadTrackDraft('enterprise')
  );
  const [savedTimeLabel, setSavedTimeLabel] = useState<string | null>(() =>
    resolveSavedTimeLabelForDraft(loadTrackDraft('enterprise'), 'enterprise')
  );
  const [hasExpressDraft, setHasExpressDraft] = useState<boolean>(() =>
    hasSavedTrackDraft('express')
  );
  const [hasEnterpriseDraft, setHasEnterpriseDraft] = useState<boolean>(() =>
    hasSavedTrackDraft('enterprise')
  );
  const [revisionSession, setRevisionSession] =
    useState<ClientRevisionSession | null>(null);
  const [switchModalTarget, setSwitchModalTarget] =
    useState<IntakeTrackMode | null>(null);
  const [toast, setToast] = useState<PortalToast | null>(null);

  const refreshSavedDraftIndicators = useCallback(() => {
    setHasExpressDraft(hasSavedTrackDraft('express'));
    setHasEnterpriseDraft(hasSavedTrackDraft('enterprise'));
  }, []);

  const activeDraftHasContent = hasDraftContentForTrack(draft, activeTrack);
  const hasAnySavedDraft = hasExpressDraft || hasEnterpriseDraft;

  // Live independent localStorage autosave per track (ybf_draft_express / ybf_draft_enterprise)
  useEffect(() => {
    if (revisionSession || portalView !== 'wizard') return;
    if (initialEntryMode === 'modify') return;
    if (!activeDraftHasContent) return;

    const timer = window.setTimeout(() => {
      const now = new Date();
      const nowIso = now.toISOString();
      const stamped: ClientRequestDraft =
        activeTrack === 'enterprise' && draft.discovery
          ? {
              ...draft,
              intakeMode: 'enterprise',
              lastSavedAt: nowIso,
              discovery: {
                ...draft.discovery,
                lastAutosavedAt: nowIso,
              },
            }
          : {
              ...draft,
              intakeMode: activeTrack,
              lastSavedAt: nowIso,
            };
      saveTrackDraft(activeTrack, stamped);
      setSavedTimeLabel(formatSavedTimeHHMM(now));
      refreshSavedDraftIndicators();
    }, 220);

    return () => window.clearTimeout(timer);
  }, [
    activeDraftHasContent,
    activeTrack,
    draft,
    initialEntryMode,
    portalView,
    refreshSavedDraftIndicators,
    revisionSession,
  ]);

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

  const flushActiveTrackDraftNow = useCallback(() => {
    if (revisionSession || portalView !== 'wizard' || initialEntryMode === 'modify') {
      return;
    }
    if (!hasDraftContentForTrack(draft, activeTrack)) return;
    const nowIso = new Date().toISOString();
    const stamped: ClientRequestDraft =
      activeTrack === 'enterprise' && draft.discovery
        ? {
            ...draft,
            intakeMode: 'enterprise',
            lastSavedAt: nowIso,
            discovery: {
              ...draft.discovery,
              lastAutosavedAt: nowIso,
            },
          }
        : {
            ...draft,
            intakeMode: activeTrack,
            lastSavedAt: nowIso,
          };
    saveTrackDraft(activeTrack, stamped);
    refreshSavedDraftIndicators();
  }, [
    activeTrack,
    draft,
    initialEntryMode,
    portalView,
    refreshSavedDraftIndicators,
    revisionSession,
  ]);

  const updateDraft = useCallback(
    (updater: (prev: ClientRequestDraft) => ClientRequestDraft) => {
      setDraft((prev) => updater(prev));
    },
    []
  );

  const handleOpenGatewayFromWelcome = useCallback(() => {
    refreshSavedDraftIndicators();
    setRevisionSession(null);
    setInitialEntryMode('new');
    setPortalView('gateway');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [refreshSavedDraftIndicators]);

  const handleOpenModifyFromWelcome = useCallback(() => {
    refreshSavedDraftIndicators();
    setRevisionSession(null);
    setInitialEntryMode('modify');
    setActiveTrack('enterprise');
    setPortalView('wizard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [refreshSavedDraftIndicators]);

  const handleSelectTrackFromGateway = useCallback((mode: IntakeTrackMode) => {
    const loaded = loadTrackDraft(mode);
    setActiveTrack(mode);
    setDraft(loaded);
    setSavedTimeLabel(resolveSavedTimeLabelForDraft(loaded, mode));
    setRevisionSession(null);
    setInitialEntryMode('new');
    setPortalView('wizard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const executeSwitchTrack = useCallback(
    (targetTrack: IntakeTrackMode) => {
      flushActiveTrackDraftNow();
      const loaded = loadTrackDraft(targetTrack);
      setActiveTrack(targetTrack);
      setDraft(loaded);
      setSavedTimeLabel(resolveSavedTimeLabelForDraft(loaded, targetTrack));
      setSwitchModalTarget(null);
      setInitialEntryMode('new');
      refreshSavedDraftIndicators();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      notify(
        targetTrack === 'express'
          ? 'Switched to Express Discovery (5-Step Visual Intake). Your Enterprise draft remains saved.'
          : 'Switched to Enterprise Custom (10-Step Full Architecture). Your Express draft remains saved.',
        'info'
      );
    },
    [flushActiveTrackDraftNow, notify, refreshSavedDraftIndicators]
  );

  const handleRequestSwitchTrack = useCallback(() => {
    if (revisionSession) return;
    const targetTrack: IntakeTrackMode =
      activeTrack === 'express' ? 'enterprise' : 'express';
    if (hasDraftContentForTrack(draft, activeTrack)) {
      setSwitchModalTarget(targetTrack);
      return;
    }
    executeSwitchTrack(targetTrack);
  }, [activeTrack, draft, executeSwitchTrack, revisionSession]);

  /**
   * Smart Revision Routing:
   * Inspects intakeMode on the verified cloud record and routes automatically
   * into the exact track (Express Discovery vs. Enterprise Custom) originally submitted.
   */
  const handleLoadRevision = useCallback(
    (
      record: SubmittedClientRequest,
      credentials: { email: string; phone: string }
    ) => {
      const detectedTrack = resolveIntakeMode(record);
      setActiveTrack(detectedTrack);

      if (detectedTrack === 'enterprise') {
        const hydratedDiscovery = normalizeDiscoveryData(
          record.payload.discovery,
          record.payload
        );
        hydratedDiscovery.activeComponent = 1;
        const hydratedDraft: ClientRequestDraft = {
          ...syncDiscoveryIntoDraft(record.payload, hydratedDiscovery),
          intakeMode: 'enterprise',
        };
        setDraft(hydratedDraft);
      } else {
        setDraft({
          ...record.payload,
          intakeMode: 'express',
          discovery: undefined,
          structuredDiscovery: undefined,
        });
      }

      setInitialEntryMode('new');
      setRevisionSession({
        requestId: record.requestId,
        email: credentials.email,
        phone: credentials.phone,
        status: record.status,
        submittedAt: record.submittedAt,
      });

      const trackLabel =
        detectedTrack === 'express' ? 'Express Discovery' : 'Enterprise Custom';
      notify(
        `Loaded ${trackLabel} specification ${record.requestId} (${record.status}). Revision mode active.`,
        'success'
      );
    },
    [notify]
  );

  const handleExitRevision = useCallback(() => {
    const loaded = loadTrackDraft(activeTrack);
    setRevisionSession(null);
    setDraft(loaded);
    setSavedTimeLabel(resolveSavedTimeLabelForDraft(loaded, activeTrack));
    setInitialEntryMode('new');
    notify('Exited revision mode. Returned to your local draft.', 'info');
  }, [activeTrack, notify]);

  const handleStartNewRequest = useCallback(() => {
    clearTrackDraft(activeTrack);
    setRevisionSession(null);
    setDraft({
      ...createEmptyClientDraft(),
      intakeMode: activeTrack,
    });
    setSavedTimeLabel(null);
    refreshSavedDraftIndicators();
    setInitialEntryMode('new');
    setPortalView('gateway');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify('Choose a discovery track to start a fresh specification.', 'info');
  }, [activeTrack, notify, refreshSavedDraftIndicators]);

  const handleReturnHomeFromWizard = useCallback(() => {
    flushActiveTrackDraftNow();
    refreshSavedDraftIndicators();
    setPortalView('welcome');
  }, [flushActiveTrackDraftNow, refreshSavedDraftIndicators]);

  /**
   * Post-submit silent PDF download completion handler:
   * 1. Completely erases the active track's localStorage draft (preserving the other track).
   * 2. Automatically redirects back to the Client Welcome Homepage (/).
   * 3. Displays a sleek, auto-dismissing confirmation toast showing the Reference ID.
   */
  const handleSubmitSuccessAndRedirect = useCallback(
    (requestId: string, isRevision: boolean, consultationNote?: string) => {
      clearTrackDraft(activeTrack);
      setRevisionSession(null);
      setDraft({
        ...createEmptyClientDraft(),
        intakeMode: activeTrack,
      });
      setSavedTimeLabel(null);
      setInitialEntryMode('new');
      refreshSavedDraftIndicators();
      setPortalView('welcome');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const trackingHint =
        'Use "Modify Existing Request" with your Enquiry ID, email & mobile to track or revise anytime.';
      const consultPart = consultationNote ? ` ${consultationNote}` : '';
      const trackTag = activeTrack === 'express' ? 'Express' : 'Enterprise';
      notify(
        isRevision
          ? `${trackTag} Revision ${requestId} updated & 1200 DPI PDF downloaded. ${trackingHint}${consultPart}`
          : `${trackTag} Enquiry ${requestId} submitted (Awaiting Review) & 1200 DPI PDF downloaded. ${trackingHint}${consultPart}`,
        'success',
        9500
      );
    },
    [activeTrack, notify, refreshSavedDraftIndicators]
  );

  const renderSwitchTrackModal = () => {
    if (!switchModalTarget) return null;
    const isSwitchingToEnterprise = switchModalTarget === 'enterprise';
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="switch-track-modal-title"
        data-testid="switch-track-modal"
        className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      >
        <div className="ybf-modal-enter w-full max-w-md rounded-2xl bg-white dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.12] shadow-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                  isSwitchingToEnterprise
                    ? 'bg-amber-500/15 border-amber-500/30 text-amber-500'
                    : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-500'
                }`}
              >
                <ArrowLeftRight className="w-4 h-4" />
              </div>
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-400">
                  Switch Discovery Track
                </div>
                <h2
                  id="switch-track-modal-title"
                  className="font-display text-sm font-bold text-slate-900 dark:text-white"
                >
                  {isSwitchingToEnterprise
                    ? 'Switch to Enterprise Custom (10 Steps)?'
                    : 'Switch to Express Discovery (5 Steps)?'}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSwitchModalTarget(null)}
              aria-label="Cancel track switch"
              className="ybf-icon-btn h-8 w-8 rounded-lg text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-2.5 text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
            <p>
              Your current{' '}
              <strong className="text-slate-900 dark:text-white">
                {activeTrack === 'express'
                  ? 'Express Discovery'
                  : 'Enterprise Custom'}
              </strong>{' '}
              draft has entered fields and will remain safely stored in its own
              isolated browser slot.
            </p>
            <p className="text-slate-500 dark:text-zinc-400">
              Switching loads your separate{' '}
              <strong className="text-slate-800 dark:text-zinc-200">
                {isSwitchingToEnterprise
                  ? 'Enterprise Custom (50-Component)'
                  : 'Express Discovery (5-Step)'}
              </strong>{' '}
              workspace without overwriting any existing answers.
            </p>
          </div>

          <div className="px-5 py-3.5 border-t border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-black/50 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setSwitchModalTarget(null)}
              data-testid="cancel-switch-track-btn"
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/[0.12] text-xs font-semibold text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-white/[0.05]"
            >
              Stay Here
            </button>
            <button
              type="button"
              onClick={() => executeSwitchTrack(switchModalTarget)}
              data-testid="confirm-switch-track-btn"
              className={`px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors ${
                isSwitchingToEnterprise
                  ? 'bg-amber-500 hover:bg-amber-400 text-black'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-black'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              {isSwitchingToEnterprise
                ? 'Switch to Enterprise'
                : 'Switch to Express'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderToast = () =>
    toast ? (
      <div
        role="status"
        aria-live="polite"
        data-testid="portal-toast"
        className="no-print fixed bottom-16 right-4 z-50 max-w-sm"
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
          hasSavedDraft={hasAnySavedDraft}
          onToggleTheme={onToggleTheme}
          onSelectNewRequest={handleOpenGatewayFromWelcome}
          onSelectModifyRequest={handleOpenModifyFromWelcome}
        />
        {renderToast()}
      </>
    );
  }

  if (portalView === 'gateway') {
    return (
      <>
        <DiscoveryModeGateway
          theme={theme}
          hasExpressDraft={hasExpressDraft}
          hasEnterpriseDraft={hasEnterpriseDraft}
          onToggleTheme={onToggleTheme}
          onBackToWelcome={() => setPortalView('welcome')}
          onSelectTrack={handleSelectTrackFromGateway}
        />
        {renderToast()}
      </>
    );
  }

  return (
    <>
      {activeTrack === 'express' && initialEntryMode !== 'modify' ? (
        <ExpressDiscoveryWizard
          theme={theme}
          draft={draft}
          revisionSession={revisionSession}
          entryMode={initialEntryMode}
          savedTimeLabel={savedTimeLabel}
          onToggleTheme={onToggleTheme}
          onChangeDraft={updateDraft}
          onLoadRevision={handleLoadRevision}
          onExitRevision={handleExitRevision}
          onStartNewRequest={handleStartNewRequest}
          onReturnHome={handleReturnHomeFromWizard}
          onRequestSwitchTrack={handleRequestSwitchTrack}
          onSubmitSuccessAndRedirect={handleSubmitSuccessAndRedirect}
          onNotify={notify}
        />
      ) : (
        <SequentialDiscoveryWizard
          theme={theme}
          draft={draft}
          revisionSession={revisionSession}
          entryMode={initialEntryMode}
          savedTimeLabel={savedTimeLabel}
          onToggleTheme={onToggleTheme}
          onChangeDraft={updateDraft}
          onLoadRevision={handleLoadRevision}
          onExitRevision={handleExitRevision}
          onStartNewRequest={handleStartNewRequest}
          onReturnHome={handleReturnHomeFromWizard}
          onRequestSwitchTrack={handleRequestSwitchTrack}
          onSubmitSuccessAndRedirect={handleSubmitSuccessAndRedirect}
          onNotify={notify}
        />
      )}
      {renderSwitchTrackModal()}
      {renderToast()}
    </>
  );
};
