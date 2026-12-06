import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCopy,
  Clock,
  Code2,
  Database,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Inbox,
  IndianRupee,
  Layers,
  Link2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Printer,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { createDemoClientRequests } from '../../data/demoRequests';
import { YOUBEEFORGE_INFO } from '../../data/portalOptions';
import type {
  SubmittedClientRequest,
  SubmittedRequestStatus,
} from '../../types/portal';
import {
  buildClientMailtoHref,
  buildClientTelHref,
  buildClientWhatsAppHref,
  formatQuotedINR,
  generateDeveloperBuildPrompt,
  normalizeSocialOrExternalHref,
  type SocialPlatformKind,
} from '../../utils/adminTools';
import {
  formatSubmissionDate,
  formatSubmissionDateTime,
  generateClientBrief,
} from '../../utils/clientBrief';
import type { CloudSyncStatus } from '../../utils/cloudSync';
import {
  isValidWebhookUrl,
  loadAdminWebhookUrl,
  parseRequestsBackupJson,
  saveAdminWebhookUrl,
  serializeRequestsBackupJson,
} from '../../utils/portalStorage';
import { ConfirmModal } from '../ConfirmModal';
import { BlueprintA4Document } from './BlueprintA4Document';

interface AdminCommandCenterProps {
  requests: SubmittedClientRequest[];
  syncStatus: CloudSyncStatus;
  onSyncNow: () => void;
  onStatusChange: (
    requestId: string,
    nextStatus: SubmittedRequestStatus
  ) => void;
  onAdminFieldChange: (
    requestId: string,
    patch: { adminNotes?: string; quotedAmountInr?: string }
  ) => void;
  onDeleteRequest: (requestId: string) => void;
  onBulkUpsertRequests: (
    incoming: SubmittedClientRequest[],
    notifyLabel: string
  ) => void;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
  onCreateInvoiceFromRequest?: (req: SubmittedClientRequest) => void;
}

const ALL_STATUSES: ReadonlyArray<SubmittedRequestStatus> = [
  'New',
  'Reviewed',
  'Quoted',
  'In Progress',
  'Completed',
];

const STATUS_FILTERS: ReadonlyArray<'All' | SubmittedRequestStatus> = [
  'All',
  ...ALL_STATUSES,
];

function getStatusBadgeClasses(status: SubmittedRequestStatus): string {
  switch (status) {
    case 'New':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40';
    case 'Reviewed':
      return 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/40';
    case 'Quoted':
      return 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/40';
    case 'In Progress':
      return 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/40';
    case 'Completed':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40';
  }
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const AdminCommandCenter: React.FC<AdminCommandCenterProps> = ({
  requests,
  syncStatus,
  onSyncNow,
  onStatusChange,
  onAdminFieldChange,
  onDeleteRequest,
  onBulkUpsertRequests,
  onNotify,
  onCreateInvoiceFromRequest,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(
    () => requests[0]?.requestId || null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'All' | SubmittedRequestStatus
  >('All');

  const [webhookInput, setWebhookInput] = useState<string>(() =>
    loadAdminWebhookUrl()
  );
  const [savedWebhookUrl, setSavedWebhookUrl] = useState<string>(() =>
    loadAdminWebhookUrl()
  );
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);

  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);
  const [showPromptPreview, setShowPromptPreview] = useState(false);
  const [deleteTarget, setDeleteTarget] =
    useState<SubmittedClientRequest | null>(null);
  const importFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (requests.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !requests.some((r) => r.requestId === selectedId)) {
      setSelectedId(requests[0].requestId);
    }
  }, [requests, selectedId]);

  useEffect(() => {
    setShowPromptPreview(false);
    setCopiedPromptId(null);
  }, [selectedId]);

  const kpis = useMemo(() => {
    const total = requests.length;
    const newCount = requests.filter((r) => r.status === 'New').length;
    const inProgress = requests.filter((r) => r.status === 'In Progress').length;
    const completed = requests.filter((r) => r.status === 'Completed').length;
    return { total, newCount, inProgress, completed };
  }, [requests]);

  const statusCounts = useMemo(() => {
    const counts: Record<'All' | SubmittedRequestStatus, number> = {
      All: requests.length,
      New: 0,
      Reviewed: 0,
      Quoted: 0,
      'In Progress': 0,
      Completed: 0,
    };
    for (const r of requests) {
      counts[r.status] = (counts[r.status] || 0) + 1;
    }
    return counts;
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
      if (statusFilter !== 'All' && req.status !== statusFilter) return false;
      if (!q) return true;
      const haystack = [
        req.requestId,
        req.payload.businessName,
        req.payload.fullName,
        req.payload.mobileWhatsapp,
        req.payload.cityVillageAddress,
        req.brief.quickGlance.projectType,
        req.status,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [requests, searchQuery, statusFilter]);

  const selectedRequest = useMemo(() => {
    if (!selectedId) return filteredRequests[0] || null;
    return (
      requests.find((r) => r.requestId === selectedId) ||
      filteredRequests[0] ||
      null
    );
  }, [requests, filteredRequests, selectedId]);

  const developerPrompt = useMemo(() => {
    if (!selectedRequest) return '';
    return generateDeveloperBuildPrompt(selectedRequest);
  }, [selectedRequest]);

  const handleStatusChange = (
    requestId: string,
    nextStatus: SubmittedRequestStatus
  ) => {
    onStatusChange(requestId, nextStatus);
  };

  const handleAdminFieldChange = (
    requestId: string,
    patch: { adminNotes?: string; quotedAmountInr?: string }
  ) => {
    onAdminFieldChange(requestId, patch);
  };

  const handlePrintClientPdf = (record: SubmittedClientRequest) => {
    const prevTitle = document.title;
    const safeBusiness = (record.payload.businessName || 'Client')
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .slice(0, 36);
    document.title = `${record.requestId}_${safeBusiness}_YouBeeForge_Blueprint`;
    window.print();
    window.setTimeout(() => {
      document.title = prevTitle;
    }, 600);
  };

  const handleCopyBuildPrompt = async (record: SubmittedClientRequest) => {
    const promptText = generateDeveloperBuildPrompt(record);
    const copied = await copyTextToClipboard(promptText);
    if (copied) {
      setCopiedPromptId(record.requestId);
      onNotify(`Build prompt copied for ${record.payload.businessName}.`);
      window.setTimeout(() => setCopiedPromptId(null), 3000);
    } else {
      setShowPromptPreview(true);
      onNotify('Clipboard blocked — prompt opened below.', 'error');
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.requestId;
    onDeleteRequest(targetId);
    setDeleteTarget(null);
  };

  const handleLoadDemoRequests = () => {
    const demos = createDemoClientRequests();
    onBulkUpsertRequests(demos, 'Loaded 3 demo requests.');
    setSelectedId(demos[0].requestId);
    setStatusFilter('All');
    setSearchQuery('');
  };

  const handleSaveWebhook = () => {
    const cleaned = webhookInput.trim();
    if (!cleaned) {
      saveAdminWebhookUrl('');
      setSavedWebhookUrl('');
      onNotify('Webhook cleared.');
      return;
    }
    if (!isValidWebhookUrl(cleaned)) {
      onNotify('Enter a valid https:// webhook URL.', 'error');
      return;
    }
    saveAdminWebhookUrl(cleaned);
    setSavedWebhookUrl(cleaned);
    onNotify('Webhook saved.');
  };

  const handleClearWebhook = () => {
    saveAdminWebhookUrl('');
    setWebhookInput('');
    setSavedWebhookUrl('');
    onNotify('Webhook removed.');
  };

  const handleExportBackup = () => {
    const json = serializeRequestsBackupJson(requests);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `youbeeforge-requests-backup-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify(`Exported ${requests.length} request(s).`);
  };

  const handleImportFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const rawText = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseRequestsBackupJson(rawText, generateClientBrief);
      if (!parsed.ok || !parsed.requests) {
        onNotify(parsed.error || 'Invalid JSON backup.', 'error');
        return;
      }

      onBulkUpsertRequests(
        parsed.requests,
        `Imported ${parsed.requests.length} request(s).`
      );
      if (parsed.requests[0]) {
        setSelectedId(parsed.requests[0].requestId);
      }
    };
    reader.onerror = () => {
      onNotify('Could not read backup file.', 'error');
    };
    reader.readAsText(file);
  };

  const socialQuickLinks = useMemo(() => {
    if (!selectedRequest) return [];
    const { payload } = selectedRequest;
    const rawItems: Array<{
      label: string;
      raw: string;
      platform: SocialPlatformKind;
      shortCode: string;
    }> = [
      {
        label: 'Google Maps',
        raw: payload.googleMapsLink,
        platform: 'generic',
        shortCode: 'MAP',
      },
      {
        label: 'Instagram',
        raw: payload.socialLinks.instagram,
        platform: 'instagram',
        shortCode: 'IG',
      },
      {
        label: 'Facebook',
        raw: payload.socialLinks.facebook,
        platform: 'facebook',
        shortCode: 'FB',
      },
      {
        label: 'YouTube',
        raw: payload.socialLinks.youtube,
        platform: 'youtube',
        shortCode: 'YT',
      },
      {
        label: 'LinkedIn',
        raw: payload.socialLinks.linkedin,
        platform: 'linkedin',
        shortCode: 'IN',
      },
      {
        label: 'X / Twitter',
        raw: payload.socialLinks.twitterX,
        platform: 'twitter',
        shortCode: 'X',
      },
      {
        label: 'Google Business',
        raw: payload.socialLinks.googleBusinessProfile,
        platform: 'generic',
        shortCode: 'G',
      },
      {
        label: 'Existing Site',
        raw: payload.socialLinks.existingWebsiteOrCatalog,
        platform: 'generic',
        shortCode: 'WEB',
      },
    ];

    return rawItems
      .map((item) => ({
        ...item,
        href: normalizeSocialOrExternalHref(item.raw, item.platform),
      }))
      .filter(
        (item): item is typeof item & { href: string } => Boolean(item.href)
      );
  }, [selectedRequest]);

  return (
    <div data-testid="admin-command-center" className="space-y-5">
      {/* 1. COMPACT COMMAND HEADER + KPI STRIP */}
      <section className="no-print oled-card oled-hero-ambient rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Command Center
            </h1>
            <p className="font-mono text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
              {YOUBEEFORGE_INFO.ownerName} · {YOUBEEFORGE_INFO.phone} ·{' '}
              {YOUBEEFORGE_INFO.email}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSyncNow}
              disabled={syncStatus.mode === 'syncing'}
              data-testid="admin-sync-now-btn"
              className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-xl bg-amber-500/12 border border-amber-500/35 hover:bg-amber-500/20 disabled:opacity-60 text-xs font-semibold text-amber-700 dark:text-amber-300 transition-colors"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  syncStatus.mode === 'syncing' ? 'animate-spin' : ''
                }`}
              />
              <span>
                {syncStatus.mode === 'syncing' ? 'Syncing...' : 'Sync Now'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              data-testid="admin-toggle-settings-btn"
              className="h-9 px-3.5 inline-flex items-center gap-2 rounded-xl bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 text-xs font-semibold text-slate-700 dark:text-zinc-200 transition-colors"
            >
              <Database className="w-3.5 h-3.5 text-amber-500" />
              <span>Data &amp; Webhook</span>
              {settingsOpen ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* 4 KPI Cards (JetBrains Mono Numbers) */}
        <div
          aria-label="Admin Request KPIs"
          data-testid="admin-kpi-strip"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <div className="oled-surface-2 rounded-xl p-3.5 sm:p-4">
            <div className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
              Total Requests
            </div>
            <div
              data-testid="kpi-total-requests"
              className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums"
            >
              {kpis.total}
            </div>
          </div>

          <div
            className={`rounded-xl p-3.5 sm:p-4 border transition-colors ${
              kpis.newCount > 0
                ? 'bg-amber-500/10 border-amber-500/40'
                : 'oled-surface-2'
            }`}
          >
            <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
              New / Unread
            </div>
            <div
              data-testid="kpi-new-requests"
              className="font-mono text-2xl sm:text-3xl font-bold text-amber-600 dark:text-amber-400 mt-1 tabular-nums"
            >
              {kpis.newCount}
            </div>
          </div>

          <div className="oled-surface-2 rounded-xl p-3.5 sm:p-4">
            <div className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
              In Progress
            </div>
            <div
              data-testid="kpi-in-progress"
              className="font-mono text-2xl sm:text-3xl font-bold text-cyan-600 dark:text-cyan-400 mt-1 tabular-nums"
            >
              {kpis.inProgress}
            </div>
          </div>

          <div className="oled-surface-2 rounded-xl p-3.5 sm:p-4">
            <div className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
              Completed
            </div>
            <div
              data-testid="kpi-completed"
              className="font-mono text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums"
            >
              {kpis.completed}
            </div>
          </div>
        </div>

        {/* Collapsible Data & Webhook Drawer (Strictly Admin-Only) */}
        {settingsOpen && (
          <div
            data-testid="admin-settings-bar"
            className="pt-4 border-t border-slate-200 dark:border-white/[0.08] space-y-4"
          >
            <div className="oled-surface-2 rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="admin-webhook-url"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-zinc-200"
                >
                  <Link2 className="w-3.5 h-3.5 text-amber-500" />
                  <span>Remote Webhook URL</span>
                </label>
                {savedWebhookUrl && (
                  <span className="font-mono text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    ACTIVE
                  </span>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="admin-webhook-url"
                  type="url"
                  data-testid="admin-webhook-input"
                  value={webhookInput}
                  onChange={(e) => setWebhookInput(e.target.value)}
                  placeholder="https://formspree.io/f/... or Google Apps Script URL"
                  className="flex-1 min-h-[42px] px-3 py-2 text-xs font-mono bg-white dark:bg-black text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 border border-slate-300 dark:border-white/[0.1] rounded-xl focus:outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={handleSaveWebhook}
                  data-testid="admin-save-webhook-btn"
                  className="min-h-[42px] px-4 py-2 text-xs font-bold text-black bg-amber-500 hover:bg-amber-400 rounded-xl transition-colors whitespace-nowrap"
                >
                  Save Webhook
                </button>
                {savedWebhookUrl && (
                  <button
                    type="button"
                    onClick={handleClearWebhook}
                    className="min-h-[42px] px-3 py-2 text-xs font-semibold text-slate-600 dark:text-zinc-300 bg-slate-200/70 dark:bg-white/[0.06] rounded-xl hover:text-rose-400 transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={handleLoadDemoRequests}
                data-testid="admin-load-demos-btn"
                className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/35 hover:bg-amber-500/20 rounded-xl transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Load Demo Requests</span>
              </button>

              <button
                type="button"
                onClick={handleExportBackup}
                data-testid="admin-export-json-btn"
                className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-zinc-100 bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 rounded-xl transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Export JSON</span>
              </button>

              <button
                type="button"
                onClick={() => importFileRef.current?.click()}
                data-testid="admin-import-json-btn"
                className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-zinc-100 bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 rounded-xl transition-colors whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                <span>Import JSON</span>
              </button>

              <input
                ref={importFileRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFileChange}
                className="hidden"
                aria-label="Import YouBeeForge requests JSON backup"
              />
            </div>
          </div>
        )}
      </section>

      {/* 2. MASTER-DETAIL REQUEST INBOX */}
      <section
        aria-label="Client Request Inbox"
        className="no-print grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
      >
        {/* LEFT MASTER LIST */}
        <aside className="lg:col-span-5 oled-card rounded-2xl p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Inbox className="w-4 h-4 text-amber-500 shrink-0" />
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Requests
              </h2>
              <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
                ({filteredRequests.length})
              </span>
            </div>
            {requests.length === 0 && (
              <button
                type="button"
                onClick={handleLoadDemoRequests}
                className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline"
              >
                + Load Demos
              </button>
            )}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search business, name, ID..."
              data-testid="admin-search-input"
              aria-label="Search submitted client requests"
              className="w-full min-h-[42px] pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-black text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 border border-slate-200 dark:border-white/[0.1] rounded-xl focus:outline-none focus:border-amber-500"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter requests by status"
            className="flex flex-wrap gap-1.5"
          >
            {STATUS_FILTERS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`admin-filter-${status.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => setStatusFilter(status)}
                  className={`h-8 px-2.5 text-[11px] font-semibold rounded-lg border transition-colors tabular-nums ${
                    active
                      ? 'bg-amber-500 text-black border-amber-500'
                      : 'bg-slate-50 dark:bg-[#111114] text-slate-600 dark:text-zinc-400 border-slate-200 dark:border-white/[0.08] hover:border-amber-500/40'
                  }`}
                >
                  {status} ({statusCounts[status]})
                </button>
              );
            })}
          </div>

          <div
            data-testid="admin-requests-list"
            className="space-y-2 max-h-[640px] overflow-y-auto pr-0.5"
          >
            {filteredRequests.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 p-6 text-center space-y-3">
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  {requests.length === 0
                    ? 'No requests received yet.'
                    : 'No matching requests.'}
                </p>
                {requests.length === 0 && (
                  <button
                    type="button"
                    onClick={handleLoadDemoRequests}
                    className="h-10 inline-flex items-center gap-1.5 px-4 text-xs font-bold text-black bg-amber-500 hover:bg-amber-400 rounded-xl transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Load Demo Requests</span>
                  </button>
                )}
              </div>
            ) : (
              filteredRequests.map((req) => {
                const isSelected = selectedRequest?.requestId === req.requestId;
                return (
                  <button
                    key={req.requestId}
                    type="button"
                    onClick={() => setSelectedId(req.requestId)}
                    data-testid={`admin-request-item-${req.requestId}`}
                    className={`w-full text-left rounded-xl p-3.5 border transition-all ease-precision ${
                      isSelected
                        ? 'bg-amber-500/10 dark:bg-[#14110A] border-amber-500'
                        : 'bg-slate-50/70 dark:bg-[#0D0D10] border-slate-200 dark:border-white/[0.07] hover:border-slate-300 dark:hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-400 truncate">
                        {req.requestId}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold rounded-md border shrink-0 ${getStatusBadgeClasses(
                          req.status
                        )}`}
                      >
                        {req.status}
                      </span>
                    </div>

                    <div className="font-display text-sm font-bold text-slate-900 dark:text-white mt-1 truncate">
                      {req.payload.businessName.trim() || 'Untitled Business'}
                    </div>

                    <div className="text-xs text-slate-600 dark:text-zinc-400 truncate mt-0.5">
                      {req.payload.fullName.trim()} ·{' '}
                      <span className="font-mono">
                        {req.payload.mobileWhatsapp.trim()}
                      </span>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between gap-1.5 text-[11px]">
                      <span className="font-medium text-slate-700 dark:text-zinc-300 truncate max-w-[65%]">
                        {req.brief.quickGlance.projectType}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500 dark:text-zinc-500 tabular-nums shrink-0">
                        {formatSubmissionDate(req.submittedAt)}
                      </span>
                    </div>

                    {req.quotedAmountInr && req.quotedAmountInr.trim() && (
                      <div className="mt-1.5 text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                        Quoted: {formatQuotedINR(req.quotedAmountInr)}
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* RIGHT DETAIL PANEL */}
        <div
          data-testid="admin-detail-panel"
          className="lg:col-span-7 space-y-5 min-w-0"
        >
          {!selectedRequest ? (
            <div className="oled-card rounded-2xl p-8 text-center space-y-4">
              <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center mx-auto">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  No Request Selected
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                  Load demo requests or wait for incoming client submissions.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLoadDemoRequests}
                data-testid="empty-load-demos-btn"
                className="h-10 inline-flex items-center gap-2 px-4 text-xs font-bold text-black bg-amber-500 hover:bg-amber-400 rounded-xl transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Load Demo Requests</span>
              </button>
            </div>
          ) : (
            <>
              {/* IDENTITY & DIRECT CONTACT */}
              <div className="oled-card rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        data-testid="detail-request-id"
                        className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400"
                      >
                        {selectedRequest.requestId}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold rounded-md border ${getStatusBadgeClasses(
                          selectedRequest.status
                        )}`}
                      >
                        {selectedRequest.status}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500 dark:text-zinc-400">
                        <Clock className="w-3 h-3" />
                        {formatSubmissionDateTime(selectedRequest.submittedAt)}
                      </span>
                    </div>
                    <h2
                      data-testid="detail-business-name"
                      className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1 break-words"
                    >
                      {selectedRequest.payload.businessName.trim()}
                    </h2>
                    {selectedRequest.payload.businessTagline.trim() && (
                      <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
                        &ldquo;{selectedRequest.payload.businessTagline.trim()}&rdquo;
                      </p>
                    )}
                    <div className="text-xs text-slate-600 dark:text-zinc-400 mt-1.5">
                      <strong className="text-slate-900 dark:text-zinc-100">
                        {selectedRequest.payload.fullName.trim()}
                      </strong>
                      {selectedRequest.payload.cityVillageAddress.trim() && (
                        <span>
                          {' '}
                          · {selectedRequest.payload.cityVillageAddress.trim()}
                        </span>
                      )}
                    </div>
                  </div>

                  {selectedRequest.payload.logoDataUrl && (
                    <div className="shrink-0 w-14 h-14 rounded-xl bg-white border border-slate-200 p-1.5 flex items-center justify-center">
                      <img
                        src={selectedRequest.payload.logoDataUrl}
                        alt={`${selectedRequest.payload.businessName} logo`}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                  )}
                </div>

                {/* Quick Actions */}
                <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08] space-y-2.5">
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={buildClientTelHref(
                        selectedRequest.payload.mobileWhatsapp
                      )}
                      data-testid="admin-call-client-link"
                      className="h-10 inline-flex items-center gap-1.5 px-3.5 text-xs font-semibold text-slate-900 dark:text-white bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/60 rounded-xl transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>Call</span>
                    </a>

                    <a
                      href={buildClientWhatsAppHref(
                        selectedRequest.payload.mobileWhatsapp,
                        selectedRequest.payload.businessName,
                        selectedRequest.requestId
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="admin-whatsapp-client-link"
                      className="h-10 inline-flex items-center gap-1.5 px-3.5 text-xs font-bold text-black bg-emerald-500 hover:bg-emerald-400 rounded-xl transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>WhatsApp</span>
                    </a>

                    {selectedRequest.payload.email.trim() && (
                      <a
                        href={buildClientMailtoHref(
                          selectedRequest.payload.email,
                          selectedRequest.payload.businessName,
                          selectedRequest.requestId
                        )}
                        data-testid="admin-email-client-link"
                        className="h-10 inline-flex items-center gap-1.5 px-3.5 text-xs font-semibold text-slate-900 dark:text-white bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/60 rounded-xl transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                        <span>Email</span>
                      </a>
                    )}

                    {onCreateInvoiceFromRequest && (
                      <button
                        type="button"
                        onClick={() => onCreateInvoiceFromRequest(selectedRequest)}
                        data-testid="admin-create-invoice-from-req-btn"
                        className="h-10 inline-flex items-center gap-1.5 px-3.5 text-xs font-bold text-black bg-amber-500 hover:bg-amber-400 rounded-xl transition-colors"
                      >
                        <IndianRupee className="w-3.5 h-3.5 shrink-0" />
                        <span>Create Invoice / Docs</span>
                      </button>
                    )}
                  </div>

                  {socialQuickLinks.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {socialQuickLinks.map((item) => (
                        <a
                          key={`${item.label}-${item.href}`}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-8 inline-flex items-center gap-1.5 px-2.5 text-[11px] font-medium text-slate-700 dark:text-zinc-300 bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/60 rounded-lg transition-colors"
                        >
                          {item.shortCode === 'MAP' ? (
                            <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
                          ) : (
                            <Globe className="w-3 h-3 text-amber-500 shrink-0" />
                          )}
                          <span>{item.label}</span>
                          <ExternalLink className="w-3 h-3 opacity-50 shrink-0" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* WHAT THE CLIENT WANTS */}
              <section
                aria-labelledby="what-client-wants-heading"
                data-testid="admin-what-client-wants"
                className="oled-card rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/[0.08]">
                  <h3
                    id="what-client-wants-heading"
                    className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white uppercase"
                  >
                    What The Client Wants
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                    <span className="px-2 py-0.5 font-semibold rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                      {selectedRequest.brief.quickGlance.complexity}
                    </span>
                    <span className="px-2 py-0.5 font-semibold rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                      {selectedRequest.brief.quickGlance.animationLevel} Motion
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="oled-surface-2 rounded-xl p-3">
                    <div className="text-[11px] text-slate-500 dark:text-zinc-500">
                      Category &amp; Audience
                    </div>
                    <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                      {selectedRequest.brief.quickGlance.projectType}
                    </div>
                    <div className="text-slate-600 dark:text-zinc-400 mt-0.5">
                      {selectedRequest.brief.quickGlance.targetCustomersLabel} ·{' '}
                      {selectedRequest.brief.quickGlance.languagesList.join(', ')}
                    </div>
                  </div>

                  <div className="oled-surface-2 rounded-xl p-3">
                    <div className="text-[11px] text-slate-500 dark:text-zinc-500">
                      Timeline &amp; Budget
                    </div>
                    <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                      {selectedRequest.brief.quickGlance.timelineLabel}
                    </div>
                    <div className="font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {selectedRequest.brief.quickGlance.budgetLabel}
                    </div>
                  </div>

                  <div className="sm:col-span-2 oled-surface-2 rounded-xl p-3">
                    <div className="text-[11px] text-slate-500 dark:text-zinc-500">
                      Visual Identity
                    </div>
                    <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                      {selectedRequest.brief.quickGlance.themeLabel} ·{' '}
                      {selectedRequest.brief.quickGlance.colorPaletteName} ·{' '}
                      {selectedRequest.brief.quickGlance.fontStyleLabel} ·{' '}
                      {selectedRequest.brief.quickGlance.cornerStyleLabel}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-2.5">
                      {selectedRequest.brief.quickGlance.swatches.map(
                        (swatch) => (
                          <div
                            key={`${swatch.label}-${swatch.hex}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-black border border-slate-200 dark:border-white/[0.08]"
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-white/20 shrink-0"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <span className="font-mono text-[11px] font-semibold text-slate-900 dark:text-white">
                              {swatch.hex}
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>

                {/* Pages */}
                <div>
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-500 mb-2">
                    Pages ({selectedRequest.brief.quickGlance.pagesList.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedRequest.brief.quickGlance.pagesList.map((pg) => (
                      <span
                        key={pg}
                        className="px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-100 dark:bg-[#111114] text-slate-800 dark:text-zinc-200 border border-slate-200 dark:border-white/[0.08]"
                      >
                        {pg}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Features & Motion */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-500 mb-2">
                      Features (
                      {selectedRequest.brief.quickGlance.mustHaveFeatures.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedRequest.brief.quickGlance.mustHaveFeatures
                        .length > 0 ? (
                        selectedRequest.brief.quickGlance.mustHaveFeatures.map(
                          (feat) => (
                            <span
                              key={feat}
                              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                            >
                              <CheckCircle2 className="w-3 h-3 shrink-0" />
                              {feat}
                            </span>
                          )
                        )
                      ) : (
                        <span className="text-xs text-slate-500 dark:text-zinc-500">
                          Standard setup
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-500 mb-2">
                      Animations (
                      {
                        selectedRequest.brief.quickGlance.selectedAnimations
                          .length
                      }
                      )
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedRequest.brief.quickGlance.selectedAnimations
                        .length > 0 ? (
                        selectedRequest.brief.quickGlance.selectedAnimations.map(
                          (anim) => (
                            <span
                              key={anim}
                              className="px-2 py-1 text-[11px] font-medium rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30"
                            >
                              {anim}
                            </span>
                          )
                        )
                      ) : (
                        <span className="text-xs text-slate-500 dark:text-zinc-500">
                          Ultra-fast minimal
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Layout Sequence */}
                <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08]">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                      <Layers className="w-3.5 h-3.5 text-amber-500" />
                      <span>Home Page Order</span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-500 dark:text-zinc-500 tabular-nums">
                      {selectedRequest.brief.quickGlance.layoutSequence.length}{' '}
                      blocks
                    </span>
                  </div>

                  <div className="oled-surface-2 rounded-xl p-2.5 space-y-1.5">
                    {selectedRequest.brief.quickGlance.layoutSequence.map(
                      (block) => {
                        const primaryHex =
                          selectedRequest.brief.quickGlance.swatches[0]?.hex ||
                          '#F59E0B';
                        return (
                          <div
                            key={block.id}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-black border border-slate-200 dark:border-white/[0.07] text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-5 h-5 rounded text-[10px] font-bold font-mono text-white flex items-center justify-center shrink-0 tabular-nums"
                                style={{ backgroundColor: primaryHex }}
                              >
                                {block.order}
                              </span>
                              <span className="font-medium text-slate-900 dark:text-white truncate">
                                {block.label}
                              </span>
                            </div>
                            {block.variantLabel && (
                              <span className="font-mono text-[10px] text-amber-700 dark:text-amber-400 shrink-0">
                                {block.variantLabel}
                              </span>
                            )}
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>
              </section>

              {/* BRIEF SUMMARY */}
              <section
                aria-labelledby="brief-summary-heading"
                data-testid="admin-brief-summary"
                className="oled-card rounded-2xl p-5 space-y-3.5"
              >
                <h3
                  id="brief-summary-heading"
                  className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white uppercase"
                >
                  Brief Summary
                </h3>

                <div className="rounded-xl bg-amber-500/10 dark:bg-[#161108] border border-amber-500/35 p-4">
                  <p className="text-xs sm:text-sm text-slate-800 dark:text-zinc-100 leading-relaxed">
                    {selectedRequest.brief.executiveSummary}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 text-xs sm:text-sm">
                  <div className="oled-surface-2 rounded-xl p-3.5">
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-500 mb-1">
                      Business Story
                    </div>
                    <p className="text-slate-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                      {selectedRequest.payload.businessStory.trim() ||
                        'Not provided.'}
                    </p>
                  </div>

                  {(selectedRequest.payload.designVisionNotes.trim() ||
                    selectedRequest.payload.referenceLinks.trim()) && (
                    <div className="oled-surface-2 rounded-xl p-3.5 space-y-2.5">
                      {selectedRequest.payload.designVisionNotes.trim() && (
                        <div>
                          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-500 mb-1">
                            Design Notes
                          </div>
                          <p className="text-slate-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                            {selectedRequest.payload.designVisionNotes.trim()}
                          </p>
                        </div>
                      )}
                      {selectedRequest.payload.referenceLinks.trim() && (
                        <div>
                          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-500 mb-1">
                            Reference Links
                          </div>
                          <p className="font-mono text-xs text-sky-600 dark:text-sky-400 break-all whitespace-pre-line">
                            {selectedRequest.payload.referenceLinks.trim()}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="oled-surface-2 rounded-xl p-3">
                      <span className="text-slate-500 dark:text-zinc-500 block text-[11px]">
                        Domain
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {selectedRequest.payload.hasDomain === 'yes'
                          ? selectedRequest.payload.domainName.trim() || 'Owned'
                          : 'Needs domain'}
                      </span>
                    </div>
                    <div className="oled-surface-2 rounded-xl p-3">
                      <span className="text-slate-500 dark:text-zinc-500 block text-[11px]">
                        Timings &amp; Logo
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {selectedRequest.payload.workingDaysTimings.trim() ||
                          'Not set'}{' '}
                        ·{' '}
                        {selectedRequest.payload.hasLogo === 'yes'
                          ? 'Has Logo'
                          : 'Needs Logo'}
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* WORKFLOW & BUILD ACTIONS */}
              <section
                aria-labelledby="admin-workflow-heading"
                className="oled-card rounded-2xl p-5 space-y-4"
              >
                <h3
                  id="admin-workflow-heading"
                  className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white uppercase"
                >
                  Workflow &amp; Build Actions
                </h3>

                {/* Custom Precision Segmented Project Status Control (Replaces Native Select) */}
                <div>
                  <span className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-2">
                    Project Status
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Project status"
                    data-testid="admin-status-control"
                    className="grid grid-cols-2 sm:grid-cols-5 gap-1.5"
                  >
                    {ALL_STATUSES.map((st) => {
                      const active = selectedRequest.status === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          data-testid={`admin-status-option-${st.toLowerCase().replace(/\s+/g, '-')}`}
                          onClick={() =>
                            handleStatusChange(selectedRequest.requestId, st)
                          }
                          className={`min-h-[40px] px-2.5 py-2 text-xs font-semibold rounded-xl border transition-all ease-precision ${
                            active
                              ? 'bg-amber-500 text-black border-amber-500 shadow-[0_0_14px_rgba(245,158,11,0.22)]'
                              : 'bg-slate-50 dark:bg-[#111114] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50'
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="admin-quoted-amount"
                      className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                    >
                      Private Quote (₹)
                    </label>
                    <div className="relative">
                      <IndianRupee className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="admin-quoted-amount"
                        type="text"
                        inputMode="numeric"
                        data-testid="admin-quoted-amount-input"
                        value={selectedRequest.quotedAmountInr || ''}
                        onChange={(e) =>
                          handleAdminFieldChange(selectedRequest.requestId, {
                            quotedAmountInr: e.target.value,
                          })
                        }
                        placeholder="15000"
                        className="w-full min-h-[42px] pl-9 pr-3 py-2 text-sm font-mono bg-slate-50 dark:bg-black text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 border border-slate-300 dark:border-white/[0.1] rounded-xl focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-private-notes"
                      className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                    >
                      Internal Notes
                    </label>
                    <input
                      id="admin-private-notes"
                      type="text"
                      data-testid="admin-private-notes-input"
                      value={selectedRequest.adminNotes || ''}
                      onChange={(e) =>
                        handleAdminFieldChange(selectedRequest.requestId, {
                          adminNotes: e.target.value,
                        })
                      }
                      placeholder="Advance, hosting, follow-up..."
                      className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-slate-50 dark:bg-black text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 border border-slate-300 dark:border-white/[0.1] rounded-xl focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* Primary Actions */}
                <div className="pt-1 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handlePrintClientPdf(selectedRequest)}
                    data-testid="admin-print-pdf-btn"
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold text-black bg-amber-500 hover:bg-amber-400 rounded-xl transition-colors whitespace-nowrap"
                  >
                    <Printer className="w-4 h-4 shrink-0" />
                    <span>Print Technical Blueprint</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyBuildPrompt(selectedRequest)}
                    data-testid="admin-copy-prompt-btn"
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold text-black bg-emerald-500 hover:bg-emerald-400 rounded-xl transition-colors whitespace-nowrap"
                  >
                    {copiedPromptId === selectedRequest.requestId ? (
                      <>
                        <Check className="w-4 h-4 shrink-0" />
                        <span>Prompt Copied</span>
                      </>
                    ) : (
                      <>
                        <ClipboardCopy className="w-4 h-4 shrink-0" />
                        <span>Copy Build Prompt</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowPromptPreview((prev) => !prev)}
                    data-testid="admin-toggle-prompt-preview-btn"
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-300 bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 rounded-xl transition-colors whitespace-nowrap"
                  >
                    <Code2 className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>{showPromptPreview ? 'Hide Prompt' : 'View Prompt'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(selectedRequest)}
                    data-testid="admin-delete-request-btn"
                    className="min-h-[44px] sm:ml-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 rounded-xl transition-colors whitespace-nowrap"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" />
                    <span>Delete</span>
                  </button>
                </div>

                {showPromptPreview && (
                  <div
                    data-testid="admin-prompt-preview-box"
                    className="rounded-xl bg-black text-zinc-200 border border-white/10 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-amber-400">
                      <span>BUILD PROMPT</span>
                      <span>{developerPrompt.length} chars</span>
                    </div>
                    <pre className="text-[11px] font-mono whitespace-pre-wrap break-words max-h-72 overflow-y-auto leading-relaxed text-zinc-200">
                      {developerPrompt}
                    </pre>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </section>

      {/* DEDICATED PRINT-ONLY PROJECT SPECIFICATION DOCUMENT */}
      {selectedRequest && (
        <div
          aria-hidden="true"
          className="hidden print:block blueprint-print-root"
        >
          <BlueprintA4Document
            requestId={selectedRequest.requestId}
            submittedAt={selectedRequest.submittedAt}
            status={selectedRequest.status}
            draft={selectedRequest.payload}
            brief={selectedRequest.brief}
          />
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <div className="no-print">
        <ConfirmModal
          open={Boolean(deleteTarget)}
          title={`Delete ${deleteTarget?.requestId || ''}?`}
          description={`Permanently remove "${deleteTarget?.payload.businessName || 'this request'}" from the local inbox?`}
          confirmLabel="Delete"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      </div>
    </div>
  );
};
