import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Briefcase,
  Check,
  FileText,
  Inbox,
  LayoutGrid,
  Moon,
  Receipt,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import {
  computeDueDateFromTerms,
  createBlankProject,
} from '../../data/defaults';
import type {
  PortalThemeMode,
  SubmittedClientRequest,
  SubmittedRequestStatus,
} from '../../types/portal';
import type {
  BackupPayload,
  CustomDocumentTemplate,
  DocumentPageNumber,
  ExchangeRatesSnapshot,
  PaperSizeId,
  PaymentMode,
  PrintQualityMode,
  ProjectRecord,
  ServicePreset,
  StudioProfile,
} from '../../types/studio';
import {
  buildPrintDocumentTitle,
  calculateProjectBillingSummary,
  derivePaymentStatus,
  formatINR,
  generateProjectId,
  validateBackupPayload,
} from '../../utils/billing';
import {
  deleteCloudRequest,
  enqueueAdminMutation,
  fetchCloudProjects,
  fetchCloudRequests,
  fetchCustomDocTemplatesFromCloud,
  flushPendingAdminMutations,
  flushPendingCloudSubmissions,
  loadPendingAdminMutations,
  patchCloudRequest,
  purgeLegacyDemoDataOnServer,
  saveCloudProjects,
  saveCustomDocTemplatesToCloud,
  submitRequestToCloud,
  type CloudSyncStatus,
} from '../../utils/cloudSync';
import {
  fetchLiveExchangeRates,
  loadCachedExchangeRates,
} from '../../utils/currency';
import { getPresetPages } from '../../utils/documents';
import { syncDocumentPageSizeRule } from '../../utils/paperSizes';
import { buildProjectFromIntakeRequest } from '../../utils/requestToBilling';
import {
  deleteSubmittedRequest,
  formatSavedTime,
  isValidWebhookUrl,
  loadAdminWebhookUrl,
  loadSubmittedRequests,
  replaceSubmittedRequests,
  saveAdminWebhookUrl,
  updateSubmittedRequest,
} from '../../utils/portalStorage';
import {
  loadCustomDocTemplates,
  loadCustomPinHash,
  loadPaperSize,
  loadPrintQuality,
  loadProjects,
  loadServicePresets,
  loadStudioProfile,
  saveCustomDocTemplates,
  savePaperSize,
  savePrintQuality,
  saveProjects,
  saveServicePresets,
  saveStudioProfile,
} from '../../utils/storage';
import { StudioLogo } from '../StudioLogo';
import { AdminBillingWorkspace } from './AdminBillingWorkspace';
import { AdminCommandCenter } from './AdminCommandCenter';
import { AdminDocumentationCenter } from './AdminDocumentationCenter';
import { AdminPinGate } from './AdminPinGate';
import { AdminPortfolioDashboard } from './AdminPortfolioDashboard';
import { AdminRevenueIntelligence } from './AdminRevenueIntelligence';
import { AdminStudioHub, type AdminPrimaryTab } from './AdminStudioHub';
import { AdminSystemDrawer } from './AdminSystemDrawer';

interface AdminPortalAppProps {
  theme: PortalThemeMode;
  onToggleTheme: () => void;
}

interface ToastState {
  message: string;
  tone: 'success' | 'error';
}

const SYNC_POLL_INTERVAL_MS = 15_000;

const ADMIN_NAV_TABS: ReadonlyArray<{
  id: AdminPrimaryTab;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'studio', label: 'Executive Studio Hub', shortLabel: 'Studio', icon: LayoutGrid },
  { id: 'dashboard', label: 'Client Intake Dashboard', shortLabel: 'Dashboard', icon: Inbox },
  { id: 'billing', label: 'Billing & Service Catalog', shortLabel: 'Billing', icon: Receipt },
  { id: 'documentation', label: 'Enterprise Documentation', shortLabel: 'Documentation', icon: FileText },
  { id: 'portfolio', label: 'Portfolio Analytics', shortLabel: 'Portfolio', icon: Briefcase },
  { id: 'revenue', label: 'Revenue Intelligence', shortLabel: 'Revenue', icon: BarChart3 },
];

export const AdminPortalApp: React.FC<AdminPortalAppProps> = ({
  theme,
  onToggleTheme,
}) => {
  // Unlocked PIN is held strictly in React memory (never persisted to localStorage)
  const [adminPin, setAdminPin] = useState<string | null>(null);
  const [hasCustomPin, setHasCustomPin] = useState<boolean>(false);
  const isUnlocked = adminPin !== null;

  const [activeTab, setActiveTab] = useState<AdminPrimaryTab>('studio');
  const [dashboardFocusQuery, setDashboardFocusQuery] = useState<string>('');
  const [systemDrawerOpen, setSystemDrawerOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const backupFileInputRef = useRef<HTMLInputElement>(null);
  const hasPurgedLegacyDemosRef = useRef<boolean>(false);

  // Cloud-Synced Client Website Requests (with localStorage offline cache)
  const [requests, setRequests] = useState<SubmittedClientRequest[]>(() =>
    loadSubmittedRequests()
  );
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>(() => ({
    mode: 'syncing',
    lastSyncedAt: null,
    pendingCount: loadPendingAdminMutations().length,
    latencyMs: null,
  }));

  // Debounce timers & active edit map so 15s background polling never clobbers in-progress typing
  const fieldDebounceTimersRef = useRef<Record<string, number>>({});
  const pendingPatchBufferRef = useRef<
    Record<string, { adminNotes?: string; quotedAmountInr?: string }>
  >({});
  const isSyncInFlightRef = useRef<boolean>(false);

  // Studio Billing, Catalog, Profile, Webhook & Print State
  const [profile, setProfile] = useState<StudioProfile>(() => loadStudioProfile());
  const [projects, setProjects] = useState<ProjectRecord[]>(() => loadProjects());
  const [servicePresets, setServicePresets] = useState<ServicePreset[]>(() =>
    loadServicePresets()
  );
  const [activeProject, setActiveProject] = useState<ProjectRecord>(() => {
    const existing = loadProjects();
    return existing[0] ?? createBlankProject(generateProjectId(existing));
  });
  const [selectedPages, setSelectedPages] = useState<DocumentPageNumber[]>(() =>
    getPresetPages('starter')
  );
  const [stampMarginMm, setStampMarginMm] = useState<number>(0);
  const [paperSize, setPaperSize] = useState<PaperSizeId>(() => loadPaperSize());
  const [printQuality, setPrintQuality] = useState<PrintQualityMode>(() =>
    loadPrintQuality()
  );
  const [customPinHash] = useState<string | null>(() => loadCustomPinHash());
  const [webhookUrl, setWebhookUrl] = useState<string>(() =>
    loadAdminWebhookUrl()
  );
  const [fxRates, setFxRates] = useState<ExchangeRatesSnapshot>(() =>
    loadCachedExchangeRates()
  );
  const [isRefreshingFx, setIsRefreshingFx] = useState<boolean>(false);
  const [customTemplates, setCustomTemplates] = useState<CustomDocumentTemplate[]>(() =>
    loadCustomDocTemplates()
  );
  const [isSavingTemplates, setIsSavingTemplates] = useState<boolean>(false);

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

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      Object.values(fieldDebounceTimersRef.current).forEach((timerId) => {
        window.clearTimeout(timerId);
      });
    };
  }, []);

  // ============================================================================
  // MULTI-DEVICE LIVE CLOUD SYNC ENGINE (Instant Load + 15s Polling + Focus)
  // ============================================================================

  const syncRequestsFromCloud = useCallback(
    async (options?: { manual?: boolean; overridePin?: string }) => {
      const effectivePin = options?.overridePin ?? adminPin;
      if (!effectivePin || isSyncInFlightRef.current) return;
      isSyncInFlightRef.current = true;
      setSyncStatus((prev) => ({ ...prev, mode: 'syncing' }));

      try {
        // 1. One-time purge of legacy placeholder demo records if present on server
        if (!hasPurgedLegacyDemosRef.current) {
          hasPurgedLegacyDemosRef.current = true;
          await purgeLegacyDemoDataOnServer(effectivePin);
        }

        // 2. Replay any offline queued client submissions & admin mutations first
        await flushPendingCloudSubmissions();
        const flushRes = await flushPendingAdminMutations(effectivePin);
        if (flushRes.unauthorized) {
          setSyncStatus((prev) => ({
            ...prev,
            mode: 'error',
            unauthorized: true,
            errorMessage: 'Session security PIN rejected by server.',
          }));
          if (options?.manual) {
            showToast('Security PIN mismatch — lock and re-authenticate.', 'error');
          }
          return;
        }

        // 3. Fetch latest authoritative client specifications & studio engagements in parallel
        const [result, cloudProjectsRes] = await Promise.all([
          fetchCloudRequests(effectivePin),
          fetchCloudProjects(effectivePin),
        ]);

        if (result.unauthorized || cloudProjectsRes.unauthorized) {
          setSyncStatus((prev) => ({
            ...prev,
            mode: 'error',
            unauthorized: true,
            latencyMs: result.latencyMs ?? prev.latencyMs,
            errorMessage: 'Cloud API rejected security PIN (401).',
          }));
          if (options?.manual) {
            showToast('Cloud API rejected security PIN (401).', 'error');
          }
          return;
        }

        if (cloudProjectsRes.ok && Array.isArray(cloudProjectsRes.projects)) {
          setProjects(cloudProjectsRes.projects);
          saveProjects(cloudProjectsRes.projects);
        }

        if (result.ok && result.requests) {
          // Overlay any unsent debounced field edits so typing is never overwritten mid-keystroke
          const merged = result.requests.map((remoteItem) => {
            const localPending = pendingPatchBufferRef.current[remoteItem.requestId];
            return localPending ? { ...remoteItem, ...localPending } : remoteItem;
          });
          setRequests(merged);
          replaceSubmittedRequests(merged);
          const pendingCount = loadPendingAdminMutations().length;
          setSyncStatus({
            mode: pendingCount > 0 ? 'degraded' : 'synced',
            lastSyncedAt: result.syncedAt || new Date().toISOString(),
            pendingCount,
            latencyMs: result.latencyMs ?? null,
            storage: result.storage,
            unauthorized: false,
            errorMessage: undefined,
          });
          if (options?.manual) {
            showToast(
              `Synchronized ${merged.length} ${
                merged.length === 1 ? 'specification' : 'specifications'
              }${result.latencyMs ? ` (${result.latencyMs} ms)` : ''}.`
            );
          }
        } else {
          // Offline / DB unreachable: retain local cache & surface degraded/error telemetry
          const cached = loadSubmittedRequests();
          setRequests(cached);
          const pendingCount = loadPendingAdminMutations().length;
          setSyncStatus((prev) => ({
            mode: result.criticalOutage && pendingCount === 0 ? 'error' : 'degraded',
            lastSyncedAt: prev.lastSyncedAt,
            pendingCount,
            latencyMs: result.latencyMs ?? prev.latencyMs,
            unauthorized: false,
            errorMessage:
              result.errorMessage || 'Cloud unreachable — operating on cached records.',
          }));
          if (options?.manual) {
            showToast(
              result.errorMessage || 'Cloud unreachable — showing cached records.',
              'error'
            );
          }
        }
      } finally {
        isSyncInFlightRef.current = false;
      }
    },
    [adminPin, showToast]
  );

  // Trigger instant cloud load on PIN unlock, 15s polling, visibility/focus, cross-tab storage, and online reconnect
  useEffect(() => {
    if (!adminPin) return;

    void syncRequestsFromCloud();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void syncRequestsFromCloud();
      }
    }, SYNC_POLL_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void syncRequestsFromCloud();
      }
    };

    const handleFocus = () => {
      void syncRequestsFromCloud();
    };

    const handleOnline = () => {
      void syncRequestsFromCloud();
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'youbeeforge_projects_v1') {
        setProjects(loadProjects());
      } else if (event.key === 'youbeeforge_submitted_requests_v1') {
        setRequests(loadSubmittedRequests());
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('online', handleOnline);
    window.addEventListener('storage', handleStorage);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('storage', handleStorage);
    };
  }, [adminPin, syncRequestsFromCloud]);

  // Optimistic Status Change -> PATCH /api/requests
  const handleOptimisticStatusChange = useCallback(
    (requestId: string, nextStatus: SubmittedRequestStatus) => {
      const nextList = updateSubmittedRequest(requestId, { status: nextStatus });
      setRequests(nextList);
      showToast(`Status updated to ${nextStatus}.`);

      if (!adminPin) return;
      void (async () => {
        setSyncStatus((prev) => ({ ...prev, mode: 'syncing' }));
        const res = await patchCloudRequest(adminPin, requestId, {
          status: nextStatus,
        });
        if (res.ok) {
          setSyncStatus((prev) => ({
            ...prev,
            mode: loadPendingAdminMutations().length > 0 ? 'degraded' : 'synced',
            lastSyncedAt: new Date().toISOString(),
            pendingCount: loadPendingAdminMutations().length,
          }));
        } else if (res.unauthorized) {
          setSyncStatus((prev) => ({
            ...prev,
            mode: 'error',
            unauthorized: true,
          }));
        } else if (res.offline) {
          enqueueAdminMutation({
            type: 'patch',
            id: requestId,
            patch: { status: nextStatus },
            queuedAt: new Date().toISOString(),
          });
          setSyncStatus((prev) => ({
            ...prev,
            mode: 'degraded',
            pendingCount: loadPendingAdminMutations().length,
          }));
        }
      })();
    },
    [adminPin, showToast]
  );

  // Optimistic Decline with Reason -> PATCH /api/requests
  const handleOptimisticDeclineRequest = useCallback(
    (requestId: string, declineReason: string) => {
      const cleanReason = declineReason.trim().slice(0, 1500);
      const nextList = updateSubmittedRequest(requestId, {
        status: 'Declined',
        declineReason: cleanReason,
      });
      setRequests(nextList);
      showToast(`Request ${requestId} marked as Declined.`);

      if (!adminPin) return;
      void (async () => {
        setSyncStatus((prev) => ({ ...prev, mode: 'syncing' }));
        const res = await patchCloudRequest(adminPin, requestId, {
          status: 'Declined',
          declineReason: cleanReason,
        });
        if (res.ok) {
          setSyncStatus((prev) => ({
            ...prev,
            mode: loadPendingAdminMutations().length > 0 ? 'degraded' : 'synced',
            lastSyncedAt: new Date().toISOString(),
            pendingCount: loadPendingAdminMutations().length,
          }));
        } else if (res.unauthorized) {
          setSyncStatus((prev) => ({
            ...prev,
            mode: 'error',
            unauthorized: true,
          }));
        } else if (res.offline) {
          enqueueAdminMutation({
            type: 'patch',
            id: requestId,
            patch: { status: 'Declined', declineReason: cleanReason },
            queuedAt: new Date().toISOString(),
          });
          setSyncStatus((prev) => ({
            ...prev,
            mode: 'degraded',
            pendingCount: loadPendingAdminMutations().length,
          }));
        }
      })();
    },
    [adminPin, showToast]
  );

  // Optimistic Notes / Quoted Amount Change -> Debounced PATCH /api/requests
  const handleOptimisticAdminFieldChange = useCallback(
    (
      requestId: string,
      patch: { adminNotes?: string; quotedAmountInr?: string }
    ) => {
      const nextList = updateSubmittedRequest(requestId, patch);
      setRequests(nextList);

      pendingPatchBufferRef.current[requestId] = {
        ...(pendingPatchBufferRef.current[requestId] || {}),
        ...patch,
      };

      const existingTimer = fieldDebounceTimersRef.current[requestId];
      if (existingTimer) {
        window.clearTimeout(existingTimer);
      }

      if (!adminPin) return;
      fieldDebounceTimersRef.current[requestId] = window.setTimeout(() => {
        const buffered = pendingPatchBufferRef.current[requestId];
        delete pendingPatchBufferRef.current[requestId];
        delete fieldDebounceTimersRef.current[requestId];
        if (!buffered) return;

        void (async () => {
          setSyncStatus((prev) => ({ ...prev, mode: 'syncing' }));
          const res = await patchCloudRequest(adminPin, requestId, buffered);
          if (res.ok) {
            setSyncStatus((prev) => ({
              ...prev,
              mode: loadPendingAdminMutations().length > 0 ? 'degraded' : 'synced',
              lastSyncedAt: new Date().toISOString(),
              pendingCount: loadPendingAdminMutations().length,
            }));
          } else if (res.unauthorized) {
            setSyncStatus((prev) => ({
              ...prev,
              mode: 'error',
              unauthorized: true,
            }));
          } else if (res.offline) {
            enqueueAdminMutation({
              type: 'patch',
              id: requestId,
              patch: buffered,
              queuedAt: new Date().toISOString(),
            });
            setSyncStatus((prev) => ({
              ...prev,
              mode: 'degraded',
              pendingCount: loadPendingAdminMutations().length,
            }));
          }
        })();
      }, 550);
    },
    [adminPin]
  );

  // Optimistic Delete -> DELETE /api/requests
  const handleOptimisticDeleteRequest = useCallback(
    (requestId: string) => {
      const nextList = deleteSubmittedRequest(requestId);
      setRequests(nextList);
      showToast(`Deleted ${requestId}.`);

      if (!adminPin) return;
      void (async () => {
        setSyncStatus((prev) => ({ ...prev, mode: 'syncing' }));
        const res = await deleteCloudRequest(adminPin, requestId);
        if (res.ok) {
          setSyncStatus((prev) => ({
            ...prev,
            mode: loadPendingAdminMutations().length > 0 ? 'degraded' : 'synced',
            lastSyncedAt: new Date().toISOString(),
            pendingCount: loadPendingAdminMutations().length,
          }));
        } else if (res.unauthorized) {
          setSyncStatus((prev) => ({
            ...prev,
            mode: 'error',
            unauthorized: true,
          }));
        } else if (res.offline) {
          enqueueAdminMutation({
            type: 'delete',
            id: requestId,
            queuedAt: new Date().toISOString(),
          });
          setSyncStatus((prev) => ({
            ...prev,
            mode: 'degraded',
            pendingCount: loadPendingAdminMutations().length,
          }));
        }
      })();
    },
    [adminPin, showToast]
  );

  // Optimistic Bulk Upsert (JSON Import) -> Sync to Cloud in Background
  const handleBulkUpsertRequests = useCallback(
    (incoming: SubmittedClientRequest[], notifyLabel: string) => {
      const incomingIds = new Set(incoming.map((r) => r.requestId));
      const existingOthers = requests.filter((r) => !incomingIds.has(r.requestId));
      const merged = [...incoming, ...existingOthers];
      const saved = replaceSubmittedRequests(merged);
      if (!saved.ok) {
        showToast(saved.error || 'Could not save requests locally.', 'error');
        return;
      }
      setRequests(merged);
      showToast(notifyLabel);

      if (!adminPin) return;
      void (async () => {
        let allSynced = true;
        for (const rec of incoming) {
          const res = await submitRequestToCloud(rec, adminPin);
          if (!res.ok) {
            allSynced = false;
            if (res.offline) {
              enqueueAdminMutation({
                type: 'upsert',
                id: rec.requestId,
                record: rec,
                queuedAt: new Date().toISOString(),
              });
            }
          }
        }
        setSyncStatus((prev) => ({
          ...prev,
          mode: allSynced ? 'synced' : 'degraded',
          lastSyncedAt: allSynced ? new Date().toISOString() : prev.lastSyncedAt,
          pendingCount: loadPendingAdminMutations().length,
        }));
      })();
    },
    [adminPin, requests, showToast]
  );

  const unreadRequestCount = useMemo(
    () =>
      requests.filter(
        (r) => r.status === 'New' || r.status === 'Awaiting Review'
      ).length,
    [requests]
  );

  // Refresh live FX rates once unlocked
  const handleRefreshFx = useCallback(
    async (silent = false) => {
      setIsRefreshingFx(true);
      try {
        const snapshot = await fetchLiveExchangeRates();
        setFxRates(snapshot);
        if (!silent) {
          showToast(
            snapshot.source === 'live'
              ? 'Live exchange rates updated.'
              : 'Using cached exchange rates.'
          );
        }
      } finally {
        setIsRefreshingFx(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (!isUnlocked || !adminPin) return;
    void handleRefreshFx(true);
    void (async () => {
      const res = await fetchCustomDocTemplatesFromCloud(adminPin);
      if (res.ok && Array.isArray(res.templates)) {
        setCustomTemplates(res.templates);
        saveCustomDocTemplates(res.templates);
      }
    })();
  }, [isUnlocked, adminPin, handleRefreshFx]);

  const handleSaveCustomTemplates = useCallback(
    async (nextTemplates: CustomDocumentTemplate[]) => {
      setCustomTemplates(nextTemplates);
      saveCustomDocTemplates(nextTemplates);
      if (!adminPin) return;
      setIsSavingTemplates(true);
      try {
        const res = await saveCustomDocTemplatesToCloud(adminPin, nextTemplates);
        if (res.ok) {
          if (res.templates) {
            setCustomTemplates(res.templates);
            saveCustomDocTemplates(res.templates);
          }
          showToast(
            `Synchronized ${nextTemplates.length} custom document ${
              nextTemplates.length === 1 ? 'template' : 'templates'
            } to cloud registry.`
          );
        } else {
          showToast(
            res.error || 'Saved locally — cloud template sync deferred.',
            'error'
          );
        }
      } finally {
        setIsSavingTemplates(false);
      }
    },
    [adminPin, showToast]
  );

  // Sync @page print rules cleanly depending on active module
  useEffect(() => {
    if (
      activeTab === 'documentation' ||
      activeTab === 'billing' ||
      activeTab === 'revenue'
    ) {
      syncDocumentPageSizeRule(paperSize);
    } else {
      const dynamicStyle = document.getElementById('ybf-dynamic-page-size-style');
      if (dynamicStyle) {
        dynamicStyle.remove();
      }
    }
  }, [activeTab, paperSize]);

  const persistProjectsWithCloudSync = useCallback(
    (nextList: ProjectRecord[]) => {
      setProjects(nextList);
      const localRes = saveProjects(nextList);
      if (!localRes.ok && localRes.error) {
        showToast(localRes.error, 'error');
      }
      if (!adminPin) return;
      void (async () => {
        setSyncStatus((prev) => ({ ...prev, mode: 'syncing' }));
        const cloudRes = await saveCloudProjects(adminPin, nextList);
        if (cloudRes.ok) {
          setSyncStatus((prev) => ({
            ...prev,
            mode: loadPendingAdminMutations().length > 0 ? 'degraded' : 'synced',
            lastSyncedAt: new Date().toISOString(),
          }));
        } else if (cloudRes.unauthorized) {
          setSyncStatus((prev) => ({
            ...prev,
            mode: 'error',
            unauthorized: true,
          }));
        }
      })();
    },
    [adminPin, showToast]
  );

  const isSavedInDb = useMemo(
    () => projects.some((p) => p.id === activeProject.id),
    [projects, activeProject.id]
  );

  const handleSaveProfile = (next: StudioProfile) => {
    setProfile(next);
    const res = saveStudioProfile(next);
    if (!res.ok && res.error) {
      showToast(res.error, 'error');
    }
  };

  const handleSaveWebhookUrl = (nextUrl: string) => {
    const cleaned = nextUrl.trim();
    if (!cleaned) {
      saveAdminWebhookUrl('');
      setWebhookUrl('');
      showToast('Webhook endpoint cleared.');
      return;
    }
    if (!isValidWebhookUrl(cleaned)) {
      showToast('Enter a valid https:// webhook URL.', 'error');
      return;
    }
    saveAdminWebhookUrl(cleaned);
    setWebhookUrl(cleaned);
    showToast('Webhook endpoint saved.');
  };

  const handleChangePresets = (next: ServicePreset[]) => {
    setServicePresets(next);
    const res = saveServicePresets(next);
    if (!res.ok && res.error) showToast(res.error, 'error');
  };

  const handleChangePaperSize = (nextSize: PaperSizeId) => {
    setPaperSize(nextSize);
    savePaperSize(nextSize);
  };

  const handleChangePrintQuality = (nextQuality: PrintQualityMode) => {
    setPrintQuality(nextQuality);
    savePrintQuality(nextQuality);
  };

  const handleSaveActiveProject = () => {
    const stamped: ProjectRecord = {
      ...activeProject,
      updatedAt: new Date().toISOString(),
    };
    const exists = projects.some((p) => p.id === stamped.id);
    const nextList = exists
      ? projects.map((p) => (p.id === stamped.id ? stamped : p))
      : [stamped, ...projects];

    setActiveProject(stamped);
    persistProjectsWithCloudSync(nextList);
    showToast(
      exists
        ? `Updated & synced engagement ${stamped.id}.`
        : `Saved & synced engagement ${stamped.id}.`
    );
  };

  const handleSavePortfolioMetadata = (
    updatedProject: ProjectRecord,
    isNew = false
  ) => {
    const exists = projects.some((p) => p.id === updatedProject.id);
    const nextList = exists
      ? projects.map((p) => (p.id === updatedProject.id ? updatedProject : p))
      : [updatedProject, ...projects];
    if (activeProject.id === updatedProject.id || isNew) {
      setActiveProject(updatedProject);
    }
    persistProjectsWithCloudSync(nextList);
    showToast(
      isNew
        ? `Registered & synced deployment ${updatedProject.websiteName || updatedProject.id}.`
        : `Updated & synced deployment metadata for ${updatedProject.websiteName || updatedProject.id}.`
    );
  };

  const handleCreateNewProject = () => {
    const blank = createBlankProject(generateProjectId(projects));
    setActiveProject(blank);
    setSelectedPages(getPresetPages('starter'));
    setActiveTab('billing');
    showToast(`Initialized commercial invoice draft ${blank.id}.`);
  };

  const handleDuplicateProject = (source: ProjectRecord) => {
    const nextId = generateProjectId(projects);
    const today = new Date().toISOString().slice(0, 10);
    const cloned: ProjectRecord = {
      ...source,
      id: nextId,
      invoiceDate: today,
      dueDate: computeDueDateFromTerms(today, source.paymentTerms || 'Due on Receipt'),
      amountPaid: 0,
      paymentStatus: 'Unpaid',
      transactionRef: '',
      lineItems: source.lineItems.map((item, idx) => ({
        ...item,
        id: `li-${Date.now()}-${idx}`,
      })),
      updatedAt: new Date().toISOString(),
    };
    setActiveProject(cloned);
    showToast(`Duplicated ${source.id} into new draft ${cloned.id}.`);
  };

  const handleRecordPayment = (
    projectId: string,
    payment: { amountInr: number; paymentMode: PaymentMode; transactionRef: string }
  ) => {
    const nextList = projects.map((p) => {
      if (p.id !== projectId) return p;
      const summary = calculateProjectBillingSummary(p);
      const nextPaid = Math.min(
        summary.grandTotal > 0 ? summary.grandTotal : p.amountPaid + payment.amountInr,
        p.amountPaid + payment.amountInr
      );
      return {
        ...p,
        amountPaid: nextPaid,
        paymentMode: payment.paymentMode,
        transactionRef: payment.transactionRef || p.transactionRef,
        paymentStatus: derivePaymentStatus(summary.grandTotal, nextPaid),
        updatedAt: new Date().toISOString(),
      };
    });
    persistProjectsWithCloudSync(nextList);
    const updated = nextList.find((p) => p.id === projectId);
    if (updated && activeProject.id === projectId) {
      setActiveProject(updated);
    }
    showToast(`Recorded ${formatINR(payment.amountInr)} settlement on ${projectId}.`);
  };

  const handleGenerateLegalDocument = () => {
    setSelectedPages(getPresetPages('legal_certs'));
    setActiveTab('documentation');
    showToast('Loaded Legal & Certificates documentation preset.');
  };


  const handlePortfolioOpenInDashboard = (project: ProjectRecord) => {
    const query =
      project.linkedRequestId ||
      project.businessName ||
      project.clientName ||
      project.websiteName ||
      '';
    setDashboardFocusQuery(query);
    setActiveTab('dashboard');
    showToast(`Opened Client Intake Dashboard for ${project.businessName || project.id}.`);
  };

  const handlePortfolioGenerateBilling = (project: ProjectRecord) => {
    setActiveProject(project);
    setActiveTab('billing');
    showToast(`Loaded ${project.businessName || project.id} into Commercial Billing.`);
  };

  const handlePortfolioIssueCertificate = (project: ProjectRecord) => {
    setActiveProject(project);
    setSelectedPages([10]); // Certificate of Website Handover & Domain Ownership
    setActiveTab('documentation');
    showToast(`Prepared Official Handover Certificate for ${project.businessName || project.id}.`);
  };

  const triggerStudioPrint = useCallback(
    (projectForTitle: ProjectRecord) => {
      syncDocumentPageSizeRule(paperSize);
      const prevTitle = document.title;
      document.title = buildPrintDocumentTitle(projectForTitle, profile.companyName);
      window.setTimeout(() => {
        window.print();
        window.setTimeout(() => {
          document.title = prevTitle;
        }, 400);
      }, 120);
    },
    [paperSize, profile.companyName]
  );

  const handlePrintProjectDirectly = (project: ProjectRecord) => {
    setActiveProject(project);
    if (selectedPages.length === 0) {
      setSelectedPages(getPresetPages('starter'));
    }
    setActiveTab('documentation');
    window.setTimeout(() => {
      triggerStudioPrint(project);
    }, 180);
  };

  const handleMarkPaid = (projectId: string) => {
    const nextList = projects.map((p) => {
      if (p.id !== projectId) return p;
      const summary = calculateProjectBillingSummary(p);
      return {
        ...p,
        amountPaid: summary.grandTotal,
        paymentStatus: 'Paid in Full' as const,
        updatedAt: new Date().toISOString(),
      };
    });
    persistProjectsWithCloudSync(nextList);
    const updated = nextList.find((p) => p.id === projectId);
    if (updated && activeProject.id === projectId) {
      setActiveProject(updated);
    }
    showToast(`Marked ${projectId} as Paid in Full.`);
  };

  const handleDeleteProject = (projectId: string) => {
    const nextList = projects.filter((p) => p.id !== projectId);
    persistProjectsWithCloudSync(nextList);
    if (activeProject.id === projectId) {
      setActiveProject(
        nextList[0] ?? createBlankProject(generateProjectId(nextList))
      );
    }
    showToast(`Deleted engagement ${projectId}.`);
  };

  const handleExportStudioBackup = () => {
    const payload: BackupPayload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      studioProfile: profile,
      projects,
      servicePresets,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `YouBeeForge-Studio-Snapshot-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported JSON snapshot (${projects.length} engagements).`);
  };

  const handleExportExecutiveReport = () => {
    const report = {
      exportedAt: new Date().toISOString(),
      organization: profile.companyName,
      signatory: profile.authorizedSignatory,
      intakeCount: requests.length,
      engagementCount: projects.length,
      clientRequests: requests,
      engagements: projects,
      serviceCatalog: servicePresets,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `YouBeeForge-Executive-Report-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(
      `Exported executive report (${requests.length} specifications, ${projects.length} engagements).`
    );
  };

  const handleImportStudioBackup = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const check = validateBackupPayload(parsed);
      if (!check.valid || !check.payload) {
        showToast(check.error || 'Invalid studio backup JSON file.', 'error');
        return;
      }
      setProfile(check.payload.studioProfile);
      saveStudioProfile(check.payload.studioProfile);

      persistProjectsWithCloudSync(check.payload.projects);

      if (check.payload.servicePresets) {
        setServicePresets(check.payload.servicePresets);
        saveServicePresets(check.payload.servicePresets);
      }

      if (check.payload.projects[0]) {
        setActiveProject(check.payload.projects[0]);
      }
      showToast(
        `Restored ${check.payload.projects.length} engagements from JSON backup.`
      );
    } catch {
      showToast('Could not parse backup JSON file.', 'error');
    }
  };

  // 1-Click Bridge: Convert an incoming Client Website Request into a Commercial Billing & Documentation Record
  const handleCreateInvoiceFromRequest = (req: SubmittedClientRequest) => {
    const converted = buildProjectFromIntakeRequest(req, projects);
    setActiveProject(converted);
    setActiveTab('billing');
    showToast(
      `Pre-filled commercial invoice for ${
        converted.businessName || converted.clientName || req.requestId
      }.`
    );
  };

  const handleBindIntakeIntoDocumentation = (req: SubmittedClientRequest) => {
    const converted = buildProjectFromIntakeRequest(req, projects);
    setActiveProject(converted);
    showToast(
      `Populated documentation dossier with ${
        converted.businessName || converted.clientName || req.requestId
      }.`
    );
  };

  if (!isUnlocked) {
    return (
      <AdminPinGate
        theme={theme}
        customPinHash={customPinHash}
        logoDataUrl={profile.logoDataUrl}
        companyName={profile.companyName}
        onToggleTheme={onToggleTheme}
        onUnlock={(verifiedPin, meta) => {
          setAdminPin(verifiedPin);
          setHasCustomPin(Boolean(meta?.hasCustomPin));
          setActiveTab('studio');
        }}
      />
    );
  }

  const telemetryDotClass =
    syncStatus.mode === 'synced'
      ? 'telemetry-dot-synced'
      : syncStatus.mode === 'syncing'
      ? 'telemetry-dot-syncing'
      : syncStatus.mode === 'degraded'
      ? 'telemetry-dot-degraded'
      : 'telemetry-dot-error';

  const telemetryLabel =
    syncStatus.mode === 'synced'
      ? 'Synced'
      : syncStatus.mode === 'syncing'
      ? 'Syncing'
      : syncStatus.mode === 'degraded'
      ? `Degraded${
          syncStatus.pendingCount > 0 ? ` (${syncStatus.pendingCount})` : ''
        }`
      : 'Sync Error';

  return (
    <div
      data-testid="admin-portal-app"
      className="portal-print-shell min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-black text-slate-900 dark:text-zinc-100"
    >
      {/* Hidden JSON Backup Import Input */}
      <input
        ref={backupFileInputRef}
        type="file"
        accept="application/json"
        onChange={(e) => void handleImportStudioBackup(e)}
        className="hidden"
      />

      {/* Executive Single-Row Admin Header */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 dark:border-white/[0.08] bg-white/85 dark:bg-black/85 backdrop-blur-xl">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setActiveTab('studio')}
            className="flex items-center gap-2 shrink-0 text-left group"
          >
            <StudioLogo
              logoDataUrl={profile.logoDataUrl}
              companyName={profile.companyName}
              size="sm"
            />
            <div className="flex items-center gap-1.5">
              <span className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-amber-500 transition-colors whitespace-nowrap">
                {profile.companyName}
              </span>
              <span className="hidden lg:inline-block font-mono text-[10px] font-semibold uppercase tracking-widest px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                Admin
              </span>
            </div>
          </button>

          {/* Desktop 6-Module Executive Navigation */}
          <nav
            aria-label="Admin workspace navigation"
            className="hidden xl:flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-[#0B0B0E] border border-slate-200/80 dark:border-white/[0.08]"
          >
            {ADMIN_NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  data-testid={`admin-nav-${tab.id}`}
                  className={`h-8 px-3 inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-amber-500 text-black shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.shortLabel}</span>
                  {tab.id === 'dashboard' && unreadRequestCount > 0 && (
                    <span
                      className={`font-mono text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
                        active
                          ? 'bg-black/20 text-black'
                          : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {unreadRequestCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Dot-Only Telemetry Sync Indicator + Icon-Only Theme & Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="relative group">
              <button
                type="button"
                onClick={() => void syncRequestsFromCloud({ manual: true })}
                data-testid="cloud-sync-status-pill"
                aria-label={`Database sync status: ${telemetryLabel}${
                  syncStatus.lastSyncedAt
                    ? ` (Last synced ${formatSavedTime(syncStatus.lastSyncedAt)})`
                    : ''
                }. Click to refresh.`}
                title={`${telemetryLabel}${
                  syncStatus.lastSyncedAt
                    ? ` · ${formatSavedTime(syncStatus.lastSyncedAt)}`
                    : ''
                }${
                  syncStatus.latencyMs ? ` · ${syncStatus.latencyMs}ms` : ''
                }${syncStatus.errorMessage ? ` — ${syncStatus.errorMessage}` : ''}`}
                className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-slate-100 dark:bg-[#0D0D10] border border-slate-200/80 dark:border-white/[0.08] hover:border-amber-500/50 transition-all"
              >
                <span
                  aria-hidden="true"
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${telemetryDotClass}`}
                />
              </button>
              <div
                role="tooltip"
                className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute right-0 top-full mt-2 z-50 w-max max-w-[240px] px-2.5 py-1.5 rounded-lg bg-slate-900 dark:bg-[#141418] text-white text-[11px] font-mono border border-white/15 shadow-xl"
              >
                <div className="font-semibold text-amber-400">{telemetryLabel}</div>
                {syncStatus.lastSyncedAt && (
                  <div className="text-[10px] text-zinc-300 tabular-nums">
                    Synced {formatSavedTime(syncStatus.lastSyncedAt)}
                    {syncStatus.latencyMs ? ` · ${syncStatus.latencyMs}ms` : ''}
                  </div>
                )}
                {syncStatus.errorMessage && (
                  <div className="text-[10px] text-rose-300 mt-0.5">
                    {syncStatus.errorMessage}
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              data-testid="admin-theme-toggle-btn"
              title={
                theme === 'dark'
                  ? 'Switch to Studio Light Mode'
                  : 'Switch to OLED Dark Mode'
              }
              aria-label={
                theme === 'dark'
                  ? 'Switch to Studio Light Mode'
                  : 'Switch to OLED Dark Mode'
              }
              className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-slate-100 dark:bg-[#0D0D10] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-200 hover:border-amber-500/50 transition-all"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSystemDrawerOpen(true)}
              data-testid="admin-system-menu-btn"
              title="System Command Menu"
              aria-label="Open System Command Menu"
              className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-amber-500/12 border border-amber-500/40 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 transition-all"
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Compact Workspace Switcher Strip */}
        <nav
          aria-label="Admin workspace mobile navigation"
          className="xl:hidden border-t border-slate-200/70 dark:border-white/[0.06] bg-white/70 dark:bg-black/70 overflow-x-auto"
        >
          <div className="max-w-[1600px] mx-auto px-3 py-2 flex items-center gap-1.5 min-w-max">
            {ADMIN_NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  data-testid={`admin-mobile-nav-${tab.id}`}
                  className={`h-8 px-3 inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-amber-500 text-black'
                      : 'bg-slate-100 dark:bg-[#0D0D10] text-slate-600 dark:text-zinc-400 border border-slate-200/80 dark:border-white/[0.08]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.shortLabel}</span>
                  {tab.id === 'dashboard' && unreadRequestCount > 0 && (
                    <span
                      className={`font-mono text-[10px] px-1.5 rounded-full tabular-nums ${
                        active
                          ? 'bg-black/20 text-black'
                          : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {unreadRequestCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Active Workspace View */}
      <main className="portal-print-main flex-1 w-full">
        <div key={activeTab} className="ybf-view-enter">
          {activeTab === 'studio' && (
            <AdminStudioHub
              profile={profile}
              requests={requests}
              projects={projects}
              servicePresetCount={servicePresets.length}
              paperSize={paperSize}
              onChangePaperSize={handleChangePaperSize}
              onNavigate={(tab) => setActiveTab(tab)}
              onNewInvoice={handleCreateNewProject}
              onGenerateLegalDocument={handleGenerateLegalDocument}
              onReviewLatestIntake={() => setActiveTab('dashboard')}
              onExportExecutiveReport={handleExportExecutiveReport}
              onNotify={showToast}
            />
          )}

          {activeTab === 'dashboard' && (
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
              <AdminCommandCenter
                requests={requests}
                focusQuery={dashboardFocusQuery}
                paperSize={paperSize}
                onChangePaperSize={handleChangePaperSize}
                onStatusChange={handleOptimisticStatusChange}
                onDeclineRequest={handleOptimisticDeclineRequest}
                onAdminFieldChange={handleOptimisticAdminFieldChange}
                onDeleteRequest={handleOptimisticDeleteRequest}
                onBulkUpsertRequests={handleBulkUpsertRequests}
                onNotify={showToast}
                onCreateInvoiceFromRequest={handleCreateInvoiceFromRequest}
              />
            </div>
          )}

          {activeTab === 'billing' && (
            <AdminBillingWorkspace
              profile={profile}
              projects={projects}
              activeProject={activeProject}
              isSavedInDb={isSavedInDb}
              requests={requests}
              servicePresets={servicePresets}
              fxRates={fxRates}
              isRefreshingFx={isRefreshingFx}
              paperSize={paperSize}
              printQuality={printQuality}
              stampMarginMm={stampMarginMm}
              onChangePaperSize={handleChangePaperSize}
              onChangeStampMarginMm={setStampMarginMm}
              onRefreshFx={() => void handleRefreshFx(false)}
              onChangeActiveProject={setActiveProject}
              onSaveActiveProject={handleSaveActiveProject}
              onCreateNewInvoice={handleCreateNewProject}
              onDuplicateProject={handleDuplicateProject}
              onRecordPayment={handleRecordPayment}
              onDeleteProject={handleDeleteProject}
              onChangePresets={handleChangePresets}
              onNotify={showToast}
            />
          )}

          {activeTab === 'documentation' && (
            <AdminDocumentationCenter
              profile={profile}
              projects={projects}
              activeProject={activeProject}
              requests={requests}
              customTemplates={customTemplates}
              selectedPages={selectedPages}
              stampMarginMm={stampMarginMm}
              paperSize={paperSize}
              printQuality={printQuality}
              isSavingTemplates={isSavingTemplates}
              onSelectProject={(proj) => {
                setActiveProject(proj);
                showToast(`Loaded ${proj.businessName || proj.id} into Documentation Suite.`);
              }}
              onBindIntakeRequest={handleBindIntakeIntoDocumentation}
              onChangeSelectedPages={setSelectedPages}
              onChangeStampMarginMm={setStampMarginMm}
              onChangePaperSize={handleChangePaperSize}
              onChangePrintQuality={handleChangePrintQuality}
              onSaveCustomTemplates={handleSaveCustomTemplates}
              onNotify={showToast}
            />
          )}

          {activeTab === 'portfolio' && (
            <AdminPortfolioDashboard
              profile={profile}
              projects={projects}
              paperSize={paperSize}
              onChangePaperSize={handleChangePaperSize}
              onSaveProjectMetadata={handleSavePortfolioMetadata}
              onOpenInDashboard={handlePortfolioOpenInDashboard}
              onGenerateBilling={handlePortfolioGenerateBilling}
              onIssueCertificate={handlePortfolioIssueCertificate}
              onPrintDossier={handlePrintProjectDirectly}
              onDeleteProject={handleDeleteProject}
              onNotify={showToast}
            />
          )}

          {activeTab === 'revenue' && (
            <AdminRevenueIntelligence
              profile={profile}
              projects={projects}
              paperSize={paperSize}
              printQuality={printQuality}
              onChangePaperSize={handleChangePaperSize}
              onEditProject={handlePortfolioGenerateBilling}
              onPrintProject={handlePrintProjectDirectly}
              onMarkPaid={handleMarkPaid}
              onDeleteProject={handleDeleteProject}
              onCreateNew={handleCreateNewProject}
              onTriggerImport={() => backupFileInputRef.current?.click()}
              onNotify={showToast}
            />
          )}
        </div>
      </main>

      {/* Slide-Over System Command Menu Drawer */}
      <AdminSystemDrawer
        open={systemDrawerOpen}
        profile={profile}
        adminPin={adminPin}
        hasCustomPin={hasCustomPin}
        cloudSync={syncStatus}
        webhookUrl={webhookUrl}
        requestCount={requests.length}
        projectCount={projects.length}
        onClose={() => setSystemDrawerOpen(false)}
        onSaveProfile={handleSaveProfile}
        onForceManualSync={() => syncRequestsFromCloud({ manual: true })}
        onPinUpdated={(nextPin, custom) => {
          setAdminPin(nextPin);
          setHasCustomPin(custom);
          void syncRequestsFromCloud({ manual: false, overridePin: nextPin });
          showToast(
            custom
              ? 'Security PIN updated and synchronized across devices.'
              : 'Default security PIN restored across devices.'
          );
        }}
        onSaveWebhookUrl={handleSaveWebhookUrl}
        onExportJsonSnapshot={handleExportStudioBackup}
        onTriggerImportBackup={() => backupFileInputRef.current?.click()}
        onLockSession={() => {
          setSystemDrawerOpen(false);
          setAdminPin(null);
        }}
      />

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
