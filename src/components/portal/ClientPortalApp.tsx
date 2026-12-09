import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { normalizeDiscoveryData, syncDiscoveryIntoDraft } from '../../data/discoveryCatalog';
import { createEmptyClientDraft } from '../../data/portalOptions';
import type {
  ClientRequestDraft,
  ClientRevisionSession,
  PortalThemeMode,
  SubmittedClientRequest,
} from '../../types/portal';
import { flushPendingCloudSubmissions } from '../../utils/cloudSync';
import {
  clearClientDraft,
  loadClientDraft,
  saveClientDraft,
} from '../../utils/portalStorage';
import { ClientWelcomeLanding } from './ClientWelcomeLanding';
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

function hasAnyDraftContent(draft: ClientRequestDraft): boolean {
  if (
    draft.fullName.trim() ||
    draft.businessName.trim() ||
    draft.email.trim() ||
    draft.mobileWhatsapp.trim()
  ) {
    return true;
  }
  const d = draft.discovery;
  if (!d) return false;
  return Boolean(
    d.c01.projectName.trim() ||
      d.c01.briefDescription.trim() ||
      d.c01.projectType ||
      d.c02.fullName.trim() ||
      d.c02.businessEmail.trim() ||
      d.c04.organizationName.trim() ||
      d.c07.organizationOverview.trim() ||
      d.activeComponent > 1
  );
}

export const ClientPortalApp: React.FC<ClientPortalAppProps> = ({
  theme,
  onToggleTheme,
}) => {
  const [portalView, setPortalView] = useState<'welcome' | 'wizard'>('welcome');
  const [initialEntryMode, setInitialEntryMode] = useState<'new' | 'modify'>('new');
  const [draft, setDraft] = useState<ClientRequestDraft>(() => loadClientDraft());
  const [savedTimeLabel, setSavedTimeLabel] = useState<string | null>(() => {
    const initial = loadClientDraft();
    if (!hasAnyDraftContent(initial)) return null;
    if (initial.discovery?.lastAutosavedAt) {
      const parsed = new Date(initial.discovery.lastAutosavedAt);
      if (!Number.isNaN(parsed.getTime())) {
        return formatSavedTimeHHMM(parsed);
      }
    }
    return formatSavedTimeHHMM(new Date());
  });
  const [revisionSession, setRevisionSession] =
    useState<ClientRevisionSession | null>(null);
  const [toast, setToast] = useState<PortalToast | null>(null);

  const hasSavedDraft = hasAnyDraftContent(draft);

  // Live localStorage autosave with Saved · HH:MM indicator when editing a new draft
  useEffect(() => {
    if (revisionSession || portalView !== 'wizard') return;
    if (!hasSavedDraft) return;
    const timer = window.setTimeout(() => {
      const now = new Date();
      const stamped: ClientRequestDraft = draft.discovery
        ? {
            ...draft,
            discovery: {
              ...draft.discovery,
              lastAutosavedAt: now.toISOString(),
            },
          }
        : draft;
      saveClientDraft(stamped);
      setSavedTimeLabel(formatSavedTimeHHMM(now));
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

  const handleLoadRevision = useCallback(
    (
      record: SubmittedClientRequest,
      credentials: { email: string; phone: string }
    ) => {
      const hydratedDiscovery = normalizeDiscoveryData(
        record.payload.discovery,
        record.payload
      );
      hydratedDiscovery.activeComponent = 1;
      const hydratedDraft = syncDiscoveryIntoDraft(
        record.payload,
        hydratedDiscovery
      );
      setDraft(hydratedDraft);
      setInitialEntryMode('new');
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
    setInitialEntryMode('new');
    notify('Exited revision mode. Returned to new specification draft.', 'info');
  }, [notify]);

  const handleStartNewRequest = useCallback(() => {
    clearClientDraft();
    setRevisionSession(null);
    setDraft(createEmptyClientDraft());
    setSavedTimeLabel(null);
    setInitialEntryMode('new');
    setPortalView('wizard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify('Initialized clean specification draft.', 'info');
  }, [notify]);

  const handleEnterFromWelcome = useCallback((mode: 'new' | 'modify') => {
    setInitialEntryMode(mode);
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
    (requestId: string, isRevision: boolean, consultationNote?: string) => {
      clearClientDraft();
      setRevisionSession(null);
      setDraft(createEmptyClientDraft());
      setSavedTimeLabel(null);
      setInitialEntryMode('new');
      setPortalView('welcome');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const trackingHint =
        'Use "Modify Existing Request" with your Enquiry ID, email & mobile to track or revise anytime.';
      const consultPart = consultationNote ? ` ${consultationNote}` : '';
      notify(
        isRevision
          ? `Revision ${requestId} updated & 1200 DPI PDF downloaded. ${trackingHint}${consultPart}`
          : `Enquiry ${requestId} submitted (Awaiting Review) & 1200 DPI PDF downloaded. ${trackingHint}${consultPart}`,
        'success',
        9500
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
    <>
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
        onReturnHome={() => setPortalView('welcome')}
        onSubmitSuccessAndRedirect={handleSubmitSuccessAndRedirect}
        onNotify={notify}
      />
      {renderToast()}
    </>
  );
};
