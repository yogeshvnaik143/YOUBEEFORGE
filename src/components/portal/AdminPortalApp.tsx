import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Check,
  FileText,
  Home,
  Inbox,
  Layers,
  Lock,
  Moon,
  RefreshCw,
  Settings,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  createBlankProject,
  DEFAULT_SERVICE_PRESETS,
  DEFAULT_STUDIO_PROFILE,
  DEMO_PROJECTS,
} from '../../data/defaults';
import type {
  PortalThemeMode,
  SubmittedClientRequest,
  SubmittedRequestStatus,
} from '../../types/portal';
import type {
  ActiveTab,
  BackupPayload,
  DocumentPageNumber,
  ExchangeRatesSnapshot,
  PaperSizeId,
  PrintQualityMode,
  ProjectRecord,
  ServicePreset,
  StudioProfile,
} from '../../types/studio';
import {
  buildPrintDocumentTitle,
  calculateBillingSummary,
  derivePaymentStatus,
  formatINR,
  generateProjectId,
  validateBackupPayload,
} from '../../utils/billing';
import {
  deleteCloudRequest,
  enqueueAdminMutation,
  fetchCloudRequests,
  flushPendingAdminMutations,
  flushPendingCloudSubmissions,
  loadPendingAdminMutations,
  patchCloudRequest,
  submitRequestToCloud,
  type CloudSyncStatus,
} from '../../utils/cloudSync';
import {
  fetchLiveExchangeRates,
  loadCachedExchangeRates,
} from '../../utils/currency';
import { getPresetPages } from '../../utils/documents';
import { syncDocumentPageSizeRule } from '../../utils/paperSizes';
import {
  deleteSubmittedRequest,
  formatSavedTime,
  loadSubmittedRequests,
  replaceSubmittedRequests,
  updateSubmittedRequest,
} from '../../utils/portalStorage';
import {
  clearAllStudioStorage,
  clearCustomPinHash,
  loadCustomPinHash,
  loadPaperSize,
  loadPrintQuality,
  loadProjects,
  loadServicePresets,
  loadStudioProfile,
  saveCustomPinHash,
  savePaperSize,
  savePrintQuality,
  saveProjects,
  saveServicePresets,
  saveStudioProfile,
} from '../../utils/storage';
import { DocumentStudioView } from '../DocumentStudioView';
import { HomeView } from '../HomeView';
import { PortfolioView } from '../PortfolioView';
import { RevenueDashboardView } from '../RevenueDashboardView';
import { ServiceCatalogView } from '../ServiceCatalogView';
import { StudioLogo } from '../StudioLogo';
import { StudioSettingsModal } from '../StudioSettingsModal';
import { AdminCommandCenter } from './AdminCommandCenter';
import { AdminPinGate } from './AdminPinGate';

type AdminWorkspaceTab = 'requests' | ActiveTab;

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
  id: AdminWorkspaceTab;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'requests', label: 'Client Requests', shortLabel: 'Requests', icon: Inbox },
  { id: 'studio', label: 'Billing & 20-Page Docs', shortLabel: 'Billing & Docs', icon: FileText },
  { id: 'home', label: 'Agency Home', shortLabel: 'Studio', icon: Home },
  { id: 'catalog', label: 'Service Catalog', shortLabel: 'Catalog', icon: Layers },
  { id: 'portfolio', label: 'Portfolio', shortLabel: 'Portfolio', icon: Briefcase },
  { id: 'ledger', label: 'Revenue & Ledger', shortLabel: 'Revenue', icon: TrendingUp },
];

export const AdminPortalApp: React.FC<AdminPortalAppProps> = ({
  theme,
  onToggleTheme,
}) => {
  // Unlocked PIN is held strictly in React memory (never persisted to localStorage)
  const [adminPin, setAdminPin] = useState<string | null>(null);
  const isUnlocked = adminPin !== null;

  const [activeTab, setActiveTab] = useState<AdminWorkspaceTab>('requests');
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const backupFileInputRef = useRef<HTMLInputElement>(null);

  // Cloud-Synced Client Website Requests (with localStorage offline cache)
  const [requests, setRequests] = useState<SubmittedClientRequest[]>(() =>
    loadSubmittedRequests()
  );
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>(() => ({
    mode: 'offline',
    lastSyncedAt: null,
    pendingCount: loadPendingAdminMutations().length,
  }));

  // Debounce timers & active edit map so 15s background polling never clobbers in-progress typing
  const fieldDebounceTimersRef = useRef<Record<string, number>>({});
  const pendingPatchBufferRef = useRef<
    Record<string, { adminNotes?: string; quotedAmountInr?: string }>
  >({});
  const isSyncInFlightRef = useRef<boolean>(false);

  // Studio Billing, Catalog, Profile & Print State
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
  const [customPinHash, setCustomPinHash] = useState<string | null>(() =>
    loadCustomPinHash()
  );
  const [fxRates, setFxRates] = useState<ExchangeRatesSnapshot>(() =>
    loadCachedExchangeRates()
  );
  const [isRefreshingFx, setIsRefreshingFx] = useState<boolean>(false);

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
    async (options?: { manual?: boolean }) => {
      if (!adminPin || isSyncInFlightRef.current) return;
      isSyncInFlightRef.current = true;
      setSyncStatus((prev) => ({ ...prev, mode: 'syncing' }));

      try {
        // 1. Replay any offline queued client submissions & admin mutations first
        await flushPendingCloudSubmissions();
        const flushRes = await flushPendingAdminMutations(adminPin);
        if (flushRes.unauthorized) {
          setSyncStatus((prev) => ({
            ...prev,
            mode: 'offline',
            unauthorized: true,
          }));
          if (options?.manual) {
            showToast('Server PIN mismatch — check ADMIN_PIN environment variable.', 'error');
          }
          return;
        }

        // 2. Fetch latest authoritative list from PostgreSQL via GET /api/requests
        const result = await fetchCloudRequests(adminPin);
        if (result.unauthorized) {
          setSyncStatus((prev) => ({
            ...prev,
            mode: 'offline',
            unauthorized: true,
          }));
          if (options?.manual) {
            showToast('Cloud API rejected PIN (401). Check server ADMIN_PIN.', 'error');
          }
          return;
        }

        if (result.ok && result.requests) {
          // Overlay any unsent debounced field edits so typing is never overwritten mid-keystroke
          const merged = result.requests.map((remoteItem) => {
            const localPending = pendingPatchBufferRef.current[remoteItem.requestId];
            return localPending ? { ...remoteItem, ...localPending } : remoteItem;
          });
          setRequests(merged);
          replaceSubmittedRequests(merged);
          setSyncStatus({
            mode: 'synced',
            lastSyncedAt: result.syncedAt || new Date().toISOString(),
            pendingCount: loadPendingAdminMutations().length,
            unauthorized: false,
          });
          if (options?.manual) {
            showToast(`Cloud synced (${merged.length} requests).`);
          }
        } else {
          // Offline / DB_NOT_CONFIGURED: keep localStorage cache live seamlessly
          const cached = loadSubmittedRequests();
          setRequests(cached);
          setSyncStatus((prev) => ({
            mode: 'offline',
            lastSyncedAt: prev.lastSyncedAt,
            pendingCount: loadPendingAdminMutations().length,
            unauthorized: false,
          }));
          if (options?.manual) {
            showToast(
              result.errorMessage || 'Cloud unreachable — showing offline cache.',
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

  // Trigger instant cloud load on PIN unlock, 15s polling, visibilitychange, and online reconnect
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

    const handleOnline = () => {
      void syncRequestsFromCloud();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('online', handleOnline);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('online', handleOnline);
    };
  }, [adminPin, syncRequestsFromCloud]);

  // Optimistic Status Change -> PATCH /api/requests
  const handleOptimisticStatusChange = useCallback(
    (requestId: string, nextStatus: SubmittedRequestStatus) => {
      const nextList = updateSubmittedRequest(requestId, { status: nextStatus });
      setRequests(nextList);
      showToast(`Status set to ${nextStatus}.`);

      if (!adminPin) return;
      void (async () => {
        setSyncStatus((prev) => ({ ...prev, mode: 'syncing' }));
        const res = await patchCloudRequest(adminPin, requestId, {
          status: nextStatus,
        });
        if (res.ok) {
          setSyncStatus({
            mode: 'synced',
            lastSyncedAt: new Date().toISOString(),
            pendingCount: loadPendingAdminMutations().length,
          });
        } else if (res.offline) {
          enqueueAdminMutation({
            type: 'patch',
            id: requestId,
            patch: { status: nextStatus },
            queuedAt: new Date().toISOString(),
          });
          setSyncStatus((prev) => ({
            ...prev,
            mode: 'offline',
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
            setSyncStatus({
              mode: 'synced',
              lastSyncedAt: new Date().toISOString(),
              pendingCount: loadPendingAdminMutations().length,
            });
          } else if (res.offline) {
            enqueueAdminMutation({
              type: 'patch',
              id: requestId,
              patch: buffered,
              queuedAt: new Date().toISOString(),
            });
            setSyncStatus((prev) => ({
              ...prev,
              mode: 'offline',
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
          setSyncStatus({
            mode: 'synced',
            lastSyncedAt: new Date().toISOString(),
            pendingCount: loadPendingAdminMutations().length,
          });
        } else if (res.offline) {
          enqueueAdminMutation({
            type: 'delete',
            id: requestId,
            queuedAt: new Date().toISOString(),
          });
          setSyncStatus((prev) => ({
            ...prev,
            mode: 'offline',
            pendingCount: loadPendingAdminMutations().length,
          }));
        }
      })();
    },
    [adminPin, showToast]
  );

  // Optimistic Bulk Upsert (Demo Requests / JSON Import) -> Sync to Cloud in Background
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
          mode: allSynced ? 'synced' : 'offline',
          lastSyncedAt: allSynced ? new Date().toISOString() : prev.lastSyncedAt,
          pendingCount: loadPendingAdminMutations().length,
        }));
      })();
    },
    [adminPin, requests, showToast]
  );

  const unreadRequestCount = useMemo(
    () => requests.filter((r) => r.status === 'New').length,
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
              : 'Using cached/offline exchange rates.'
          );
        }
      } finally {
        setIsRefreshingFx(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (!isUnlocked) return;
    void handleRefreshFx(true);
  }, [isUnlocked, handleRefreshFx]);

  // Sync @page print rules cleanly depending on active module
  useEffect(() => {
    if (activeTab === 'studio') {
      syncDocumentPageSizeRule(paperSize);
    } else {
      const dynamicStyle = document.getElementById('ybf-dynamic-page-size-style');
      if (dynamicStyle) {
        dynamicStyle.remove();
      }
    }
  }, [activeTab, paperSize]);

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

  const handleUpdateCustomPin = (hash: string | null) => {
    setCustomPinHash(hash);
    if (hash) {
      const res = saveCustomPinHash(hash);
      if (!res.ok && res.error) showToast(res.error, 'error');
      else showToast('Custom Admin PIN saved.');
    } else {
      clearCustomPinHash();
      showToast('Restored default Admin PIN (1334).');
    }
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
    setProjects(nextList);
    const res = saveProjects(nextList);
    if (!res.ok && res.error) {
      showToast(res.error, 'error');
    } else {
      showToast(
        exists
          ? `Updated client project ${stamped.id}.`
          : `Saved new client project ${stamped.id}.`
      );
    }
  };

  const handleCreateNewProject = () => {
    const blank = createBlankProject(generateProjectId(projects));
    setActiveProject(blank);
    setActiveTab('studio');
    showToast(`Started new client draft ${blank.id}.`);
  };

  const handleLoadIntoStudio = (project: ProjectRecord) => {
    setActiveProject(project);
    setActiveTab('studio');
    showToast(`Loaded ${project.websiteName || project.businessName || project.id} into Billing Studio.`);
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

  const handlePrintFromStudio = () => {
    if (selectedPages.length === 0) {
      showToast('Select at least one document page before printing.', 'error');
      return;
    }
    triggerStudioPrint(activeProject);
  };

  const handlePrintProjectDirectly = (project: ProjectRecord) => {
    setActiveProject(project);
    if (selectedPages.length === 0) {
      setSelectedPages(getPresetPages('starter'));
    }
    setActiveTab('studio');
    window.setTimeout(() => {
      triggerStudioPrint(project);
    }, 180);
  };

  const handleMarkPaid = (projectId: string) => {
    const nextList = projects.map((p) => {
      if (p.id !== projectId) return p;
      const summary = calculateBillingSummary(p.lineItems, p.discount, p.amountPaid);
      return {
        ...p,
        amountPaid: summary.grandTotal,
        paymentStatus: 'Paid in Full' as const,
        updatedAt: new Date().toISOString(),
      };
    });
    setProjects(nextList);
    saveProjects(nextList);
    const updated = nextList.find((p) => p.id === projectId);
    if (updated && activeProject.id === projectId) {
      setActiveProject(updated);
    }
    showToast(`Marked ${projectId} as Paid in Full.`);
  };

  const handleDeleteProject = (projectId: string) => {
    const nextList = projects.filter((p) => p.id !== projectId);
    setProjects(nextList);
    saveProjects(nextList);
    if (activeProject.id === projectId) {
      setActiveProject(
        nextList[0] ?? createBlankProject(generateProjectId(nextList))
      );
    }
    showToast(`Deleted project ${projectId}.`);
  };

  const handleAddPresetToBill = (preset: ServicePreset) => {
    const nextItem = {
      id: `li-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      description: preset.name,
      quantity: 1,
      rate: preset.defaultPriceInr,
    };
    const isSingleEmpty =
      activeProject.lineItems.length === 1 &&
      !activeProject.lineItems[0].description.trim() &&
      activeProject.lineItems[0].rate === 0;
    const nextItems = isSingleEmpty
      ? [nextItem]
      : [...activeProject.lineItems, nextItem];
    const summary = calculateBillingSummary(
      nextItems,
      activeProject.discount,
      activeProject.amountPaid
    );
    setActiveProject({
      ...activeProject,
      lineItems: nextItems,
      paymentStatus: derivePaymentStatus(summary.grandTotal, summary.amountPaid),
    });
    setActiveTab('studio');
    showToast(`Added "${preset.name}" (${formatINR(preset.defaultPriceInr)}) to active bill.`);
  };

  const handleLoadDemoProjects = () => {
    const existingIds = new Set(projects.map((p) => p.id));
    const toAdd = DEMO_PROJECTS.filter((d) => !existingIds.has(d.id));
    if (toAdd.length === 0) {
      showToast('Demo billing projects are already loaded.');
      return;
    }
    const merged = [...toAdd, ...projects];
    setProjects(merged);
    saveProjects(merged);
    setActiveProject(merged[0]);
    showToast(`Loaded ${toAdd.length} demo client billing projects.`);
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
    a.download = `YouBeeForge-Studio-Backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${projects.length} projects & studio profile backup.`);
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

      setProjects(check.payload.projects);
      saveProjects(check.payload.projects);

      if (check.payload.servicePresets) {
        setServicePresets(check.payload.servicePresets);
        saveServicePresets(check.payload.servicePresets);
      }

      if (check.payload.projects[0]) {
        setActiveProject(check.payload.projects[0]);
      }
      showToast(
        `Restored ${check.payload.projects.length} client projects from backup.`
      );
    } catch {
      showToast('Could not parse backup JSON file.', 'error');
    }
  };

  const handleResetAllStudioData = () => {
    clearAllStudioStorage();
    setProfile(DEFAULT_STUDIO_PROFILE);
    setProjects([]);
    setServicePresets([...DEFAULT_SERVICE_PRESETS]);
    setCustomPinHash(null);
    setActiveProject(createBlankProject(generateProjectId([])));
    setSettingsOpen(false);
    showToast('All studio billing data & custom settings have been reset.');
  };

  // 1-Click Bridge: Convert an incoming Client Website Request into a Billing & 20-Page Document Project
  const handleCreateInvoiceFromRequest = (req: SubmittedClientRequest) => {
    const nextId = generateProjectId(projects);
    const blank = createBlankProject(nextId);
    const parsedQuote = Number(
      String(req.quotedAmountInr || '').replace(/[^\d.]/g, '')
    );
    const initialRate =
      Number.isFinite(parsedQuote) && parsedQuote > 0 ? parsedQuote : 15000;

    const converted: ProjectRecord = {
      ...blank,
      clientName: req.payload.fullName.trim(),
      businessName: req.payload.businessName.trim(),
      clientAddress: req.payload.cityVillageAddress.trim(),
      clientCityCountry: req.payload.cityVillageAddress.trim() || 'India',
      clientPhone: req.payload.mobileWhatsapp.trim(),
      clientEmail: req.payload.email.trim(),
      websiteName: req.payload.businessName.trim() || 'Client Website',
      domainName: req.payload.hasDomain === 'yes' ? req.payload.domainName.trim() : '',
      projectCategory: req.brief.quickGlance.projectType || 'Corporate Website',
      lineItems: [
        {
          id: `li-${Date.now()}`,
          description: `${req.brief.quickGlance.projectType} — Design & Development`,
          quantity: 1,
          rate: initialRate,
        },
      ],
      notes: `Portal Request ${req.requestId} · Pages: ${req.brief.quickGlance.pagesList.join(', ') || 'Home'} · Features: ${req.brief.quickGlance.mustHaveFeatures.join(', ') || 'Standard'}`,
    };

    setActiveProject(converted);
    setSelectedPages(getPresetPages('starter'));
    setActiveTab('studio');
    showToast(
      `Pre-filled invoice & 20-page contract pack for ${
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
        onUnlock={(verifiedPin) => {
          setAdminPin(verifiedPin);
          showToast('Admin Command Center unlocked.');
        }}
      />
    );
  }

  return (
    <div
      data-testid="admin-portal-app"
      className="portal-print-shell min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-black text-slate-900 dark:text-zinc-100"
    >
      {/* Hidden JSON Backup Import Input for Revenue & Ledger */}
      <input
        ref={backupFileInputRef}
        type="file"
        accept="application/json"
        onChange={(e) => void handleImportStudioBackup(e)}
        className="hidden"
      />

      {/* Standalone Admin Navbar: Brand + All Studio Workspaces + Live Cloud Sync Pill + Settings + Theme + Lock */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 dark:border-white/[0.08] bg-white/85 dark:bg-black/80 backdrop-blur-xl">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2 shrink-0">
            <StudioLogo
              logoDataUrl={profile.logoDataUrl}
              companyName={profile.companyName}
              size="sm"
            />
            <div className="flex items-center gap-1.5">
              <span className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                {profile.companyName}
              </span>
              <span className="hidden lg:inline-block font-mono text-[10px] font-semibold uppercase tracking-widest px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                Admin
              </span>
            </div>
          </div>

          {/* Desktop Integrated Navigation Tabs */}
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
                  {tab.id === 'requests' && unreadRequestCount > 0 && (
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

          {/* Right Controls: Live Cloud Sync Pill + Bank & QR + Theme + Lock Admin */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Live Cloud Sync Status Pill (Click to Sync Now) */}
            <button
              type="button"
              onClick={() => void syncRequestsFromCloud({ manual: true })}
              data-testid="cloud-sync-status-pill"
              title="Click to sync requests across all devices now"
              className={`h-9 px-2.5 sm:px-3 inline-flex items-center gap-1.5 rounded-xl border text-[11px] font-mono font-semibold transition-colors whitespace-nowrap ${
                syncStatus.mode === 'synced'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/15'
                  : syncStatus.mode === 'syncing'
                  ? 'bg-amber-500/12 border-amber-500/40 text-amber-700 dark:text-amber-300'
                  : 'bg-slate-100 dark:bg-[#0D0D10] border-slate-200/80 dark:border-white/[0.1] text-slate-600 dark:text-zinc-400 hover:border-amber-500/40'
              }`}
            >
              {syncStatus.mode === 'syncing' ? (
                <>
                  <RefreshCw className="w-3 h-3 animate-spin text-amber-500 shrink-0" />
                  <span>Syncing...</span>
                </>
              ) : syncStatus.mode === 'synced' ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span>Cloud Synced</span>
                  {syncStatus.lastSyncedAt && (
                    <span className="hidden 2xl:inline text-[10px] opacity-75 tabular-nums">
                      · {formatSavedTime(syncStatus.lastSyncedAt)}
                    </span>
                  )}
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                  <span>
                    Offline Cache
                    {syncStatus.pendingCount > 0 ? ` (${syncStatus.pendingCount})` : ''}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              data-testid="admin-settings-btn"
              aria-label="Open Studio Settings, Bank & UPI QR"
              className="h-9 px-2.5 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 dark:bg-[#0D0D10] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-200 hover:border-amber-500/50 transition-colors"
            >
              <Settings className="w-4 h-4 text-amber-500" />
              <span className="hidden md:inline text-xs font-medium">
                Bank &amp; QR
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              data-testid="admin-theme-toggle-btn"
              aria-label={
                theme === 'dark'
                  ? 'Switch to Light Mode'
                  : 'Switch to OLED Dark Mode'
              }
              className="h-9 px-2.5 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 dark:bg-[#0D0D10] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-200 hover:border-amber-500/50 transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setAdminPin(null)}
              data-testid="admin-lock-btn"
              className="h-9 px-2.5 sm:px-3 inline-flex items-center gap-1.5 rounded-xl bg-amber-500/12 border border-amber-500/40 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lock Admin</span>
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
                  {tab.id === 'requests' && unreadRequestCount > 0 && (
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
        {activeTab === 'requests' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
            <AdminCommandCenter
              requests={requests}
              syncStatus={syncStatus}
              onSyncNow={() => void syncRequestsFromCloud({ manual: true })}
              onStatusChange={handleOptimisticStatusChange}
              onAdminFieldChange={handleOptimisticAdminFieldChange}
              onDeleteRequest={handleOptimisticDeleteRequest}
              onBulkUpsertRequests={handleBulkUpsertRequests}
              onNotify={showToast}
              onCreateInvoiceFromRequest={handleCreateInvoiceFromRequest}
            />
          </div>
        )}

        {activeTab === 'home' && (
          <HomeView
            profile={profile}
            projects={projects}
            servicePresets={servicePresets}
            fxRates={fxRates}
            isRefreshingFx={isRefreshingFx}
            onRefreshFx={() => void handleRefreshFx(false)}
            onNavigate={(tab) => setActiveTab(tab)}
            onCreateNewProject={handleCreateNewProject}
            onLoadIntoStudio={handleLoadIntoStudio}
            onPrintProject={handlePrintProjectDirectly}
            onAddPresetAndOpenStudio={handleAddPresetToBill}
            onLoadDemoData={handleLoadDemoProjects}
          />
        )}

        {activeTab === 'studio' && (
          <DocumentStudioView
            profile={profile}
            project={activeProject}
            isSavedInDb={isSavedInDb}
            servicePresets={servicePresets}
            selectedPages={selectedPages}
            stampMarginMm={stampMarginMm}
            paperSize={paperSize}
            printQuality={printQuality}
            fxRates={fxRates}
            isRefreshingFx={isRefreshingFx}
            onRefreshFx={() => void handleRefreshFx(false)}
            onChangeProject={setActiveProject}
            onChangeSelectedPages={setSelectedPages}
            onChangeStampMarginMm={setStampMarginMm}
            onChangePaperSize={handleChangePaperSize}
            onChangePrintQuality={handleChangePrintQuality}
            onSaveProject={handleSaveActiveProject}
            onPrint={handlePrintFromStudio}
            onNotify={showToast}
          />
        )}

        {activeTab === 'catalog' && (
          <ServiceCatalogView
            presets={servicePresets}
            onChangePresets={handleChangePresets}
            onAddPresetToActiveBill={handleAddPresetToBill}
          />
        )}

        {activeTab === 'portfolio' && (
          <PortfolioView
            projects={projects}
            onLoadIntoStudio={handleLoadIntoStudio}
            onPrintProject={handlePrintProjectDirectly}
            onMarkPaid={handleMarkPaid}
            onDeleteProject={handleDeleteProject}
            onCreateNew={handleCreateNewProject}
            onLoadDemoData={handleLoadDemoProjects}
          />
        )}

        {activeTab === 'ledger' && (
          <RevenueDashboardView
            projects={projects}
            onEditProject={handleLoadIntoStudio}
            onPrintProject={handlePrintProjectDirectly}
            onMarkPaid={handleMarkPaid}
            onDeleteProject={handleDeleteProject}
            onCreateNew={handleCreateNewProject}
            onExportBackup={handleExportStudioBackup}
            onTriggerImport={() => backupFileInputRef.current?.click()}
            onLoadDemoData={handleLoadDemoProjects}
          />
        )}
      </main>

      {/* Studio Profile, Bank, UPI QR, Stamp, Signature & Custom PIN Settings Modal */}
      <StudioSettingsModal
        open={settingsOpen}
        profile={profile}
        hasCustomPin={Boolean(customPinHash)}
        projectCount={projects.length}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveProfile}
        onUpdateCustomPin={handleUpdateCustomPin}
        onResetAllData={handleResetAllStudioData}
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
