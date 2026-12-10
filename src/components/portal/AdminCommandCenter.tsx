import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Ban,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Clock,
  Code2,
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
  Receipt,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { DECLINE_REASON_PRESETS } from '../../data/declineReasons';
import {
  DRIVE_ASSET_CATEGORY_OPTIONS,
  YOUBEEFORGE_INFO,
} from '../../data/portalOptions';
import type {
  IntakeTrackMode,
  SubmittedClientRequest,
  SubmittedRequestStatus,
} from '../../types/portal';
import type { PaperSizeId } from '../../types/studio';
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
import {
  downloadExcelSpreadsheet,
  downloadJsonFile,
  downloadWordDocument,
  escapeHtml,
} from '../../utils/documentExport';
import { triggerVectorPrintToPdf } from '../../utils/pdfExport';
import {
  isValidWebhookUrl,
  loadAdminWebhookUrl,
  parseRequestsBackupJson,
  resolveIntakeMode,
  saveAdminWebhookUrl,
} from '../../utils/portalStorage';
import { ConfirmModal } from '../ConfirmModal';
import { AdminDiscoveryDossierPanel } from './AdminDiscoveryDossierPanel';
import { BlueprintA4Document } from './BlueprintA4Document';
import {
  ExportPrintStudioModal,
  type ExportPrintSelection,
} from './ExportPrintStudioModal';

interface AdminCommandCenterProps {
  requests: SubmittedClientRequest[];
  paperSize: PaperSizeId;
  onChangePaperSize: (size: PaperSizeId) => void;
  onStatusChange: (
    requestId: string,
    nextStatus: SubmittedRequestStatus
  ) => void;
  onDeclineRequest?: (requestId: string, declineReason: string) => void;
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
  focusQuery?: string;
}

const ALL_STATUSES: ReadonlyArray<SubmittedRequestStatus> = [
  'New',
  'Awaiting Review',
  'Reviewed',
  'Quoted',
  'In Progress',
  'Completed',
  'Declined',
];

const STATUS_FILTERS: ReadonlyArray<'All' | SubmittedRequestStatus> = [
  'All',
  ...ALL_STATUSES,
];

function getStatusBadgeClasses(status: SubmittedRequestStatus): string {
  switch (status) {
    case 'New':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40';
    case 'Awaiting Review':
      return 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/40';
    case 'Reviewed':
      return 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/40';
    case 'Quoted':
      return 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/40';
    case 'In Progress':
      return 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/40';
    case 'Completed':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40';
    case 'Declined':
      return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40';
  }
}

function getTrackBadgeConfig(mode: IntakeTrackMode): {
  label: string;
  classes: string;
  testId: string;
} {
  if (mode === 'express') {
    return {
      label: 'EXPRESS',
      classes:
        'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40',
      testId: 'track-badge-express',
    };
  }
  return {
    label: 'ENTERPRISE',
    classes:
      'bg-indigo-500/15 text-indigo-700 dark:text-amber-300 border-indigo-500/40 dark:border-amber-500/40',
    testId: 'track-badge-enterprise',
  };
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
  paperSize,
  onChangePaperSize,
  onStatusChange,
  onDeclineRequest,
  onAdminFieldChange,
  onDeleteRequest,
  onBulkUpsertRequests,
  onNotify,
  onCreateInvoiceFromRequest,
  focusQuery,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(
    () => requests[0]?.requestId || null
  );
  const [searchQuery, setSearchQuery] = useState(focusQuery || '');
  const [trackFilter, setTrackFilter] = useState<'all' | IntakeTrackMode>('all');
  const [statusFilter, setStatusFilter] = useState<
    'All' | SubmittedRequestStatus
  >('All');

  useEffect(() => {
    if (!focusQuery) return;
    setSearchQuery(focusQuery);
    setTrackFilter('all');
    setStatusFilter('All');
    const q = focusQuery.trim().toLowerCase();
    const matched = requests.find(
      (r) =>
        r.requestId.toLowerCase() === q ||
        r.payload.businessName.toLowerCase().includes(q) ||
        r.payload.fullName.toLowerCase().includes(q)
    );
    if (matched) {
      setSelectedId(matched.requestId);
    }
  }, [focusQuery, requests]);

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
  const [declineTarget, setDeclineTarget] =
    useState<SubmittedClientRequest | null>(null);
  const [declineReasonInput, setDeclineReasonInput] = useState<string>('');
  const [declineValidationError, setDeclineValidationError] = useState<string | null>(
    null
  );
  const importFileRef = useRef<HTMLInputElement | null>(null);

  // Unified Export & Print Studio Modal state
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportModalMode, setExportModalMode] = useState<'print' | 'export'>(
    'export'
  );
  const [exportScope, setExportScope] = useState<'all' | 'selected'>('all');
  const [printDocStyle, setPrintDocStyle] = useState<
    'executive' | 'minimal' | 'compact'
  >('executive');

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
    const newCount = requests.filter(
      (r) => r.status === 'New' || r.status === 'Awaiting Review'
    ).length;
    const inProgress = requests.filter((r) => r.status === 'In Progress').length;
    const completed = requests.filter((r) => r.status === 'Completed').length;
    return { total, newCount, inProgress, completed };
  }, [requests]);

  const trackCounts = useMemo(() => {
    let express = 0;
    let enterprise = 0;
    for (const r of requests) {
      if (resolveIntakeMode(r) === 'express') {
        express += 1;
      } else {
        enterprise += 1;
      }
    }
    return { all: requests.length, express, enterprise };
  }, [requests]);

  const statusCounts = useMemo(() => {
    const counts: Record<'All' | SubmittedRequestStatus, number> = {
      All: 0,
      New: 0,
      'Awaiting Review': 0,
      Reviewed: 0,
      Quoted: 0,
      'In Progress': 0,
      Completed: 0,
      Declined: 0,
    };
    for (const r of requests) {
      if (trackFilter !== 'all' && resolveIntakeMode(r) !== trackFilter) {
        continue;
      }
      counts.All += 1;
      counts[r.status] = (counts[r.status] || 0) + 1;
    }
    return counts;
  }, [requests, trackFilter]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
      const mode = resolveIntakeMode(req);
      if (trackFilter !== 'all' && mode !== trackFilter) return false;
      if (statusFilter !== 'All' && req.status !== statusFilter) return false;
      if (!q) return true;
      const haystack = [
        req.requestId,
        mode,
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
  }, [requests, searchQuery, statusFilter, trackFilter]);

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

  const openDeclineModalFor = (req: SubmittedClientRequest) => {
    setDeclineTarget(req);
    setDeclineReasonInput(req.declineReason || '');
    setDeclineValidationError(null);
  };

  const handleToggleDeclinePreset = (preset: string) => {
    setDeclineValidationError(null);
    setDeclineReasonInput((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return preset;
      const lines = trimmed
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.includes(preset)) {
        return lines.filter((l) => l !== preset).join('\n');
      }
      return `${trimmed}\n${preset}`;
    });
  };

  const handleConfirmDeclineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!declineTarget) return;
    const clean = declineReasonInput.trim();
    if (!clean) {
      setDeclineValidationError(
        'Select a preset or enter a custom decline reason before confirming.'
      );
      return;
    }
    if (onDeclineRequest) {
      onDeclineRequest(declineTarget.requestId, clean);
    } else {
      onStatusChange(declineTarget.requestId, 'Declined');
    }
    setDeclineTarget(null);
    setDeclineReasonInput('');
    setDeclineValidationError(null);
  };

  const handleStatusChange = (
    requestId: string,
    nextStatus: SubmittedRequestStatus
  ) => {
    if (nextStatus === 'Declined') {
      const target = requests.find((r) => r.requestId === requestId);
      if (target) {
        openDeclineModalFor(target);
        return;
      }
    }
    onStatusChange(requestId, nextStatus);
  };

  const handleAdminFieldChange = (
    requestId: string,
    patch: { adminNotes?: string; quotedAmountInr?: string }
  ) => {
    onAdminFieldChange(requestId, patch);
  };

  const openPrintExportDialog = (
    mode: 'print' | 'export',
    scope: 'all' | 'selected'
  ) => {
    setExportModalMode(mode);
    setExportScope(scope);
    setExportModalOpen(true);
  };

  const handleConfirmDashboardExport = async (selection: ExportPrintSelection) => {
    setExportModalOpen(false);
    onChangePaperSize(selection.paperSize);
    setPrintDocStyle(selection.docStyle);
    const dateStamp = new Date().toISOString().slice(0, 10);

    const record = selectedRequest;
    const isSingle = exportScope === 'selected' && Boolean(record);

    if (selection.mode === 'print' || selection.format === 'pdf') {
      let targetTitle = `YouBeeForge-Client-Intake-${dateStamp}`;
      if (record) {
        const safeBusiness = (record.payload.businessName || 'Client')
          .trim()
          .replace(/[^a-zA-Z0-9_-]+/g, '-')
          .slice(0, 36);
        targetTitle = `${record.requestId}_${safeBusiness}_YouBeeForge_Specification`;
      }
      await triggerVectorPrintToPdf({
        documentTitle: targetTitle,
        paperSize: selection.paperSize,
        orientation: selection.orientation,
        docStyle: selection.docStyle,
        hideSeal: !selection.includeSeal,
        marginMm: 0,
        dpi: selection.dpi,
      });
      return;
    }

    if (selection.format === 'json') {
      if (isSingle && record) {
        downloadJsonFile(`${record.requestId}-specification`, record);
        onNotify(`Exported ${record.requestId} (JSON).`);
      } else {
        downloadJsonFile(`youbeeforge-requests-backup-${dateStamp}`, {
          version: 1,
          exportedAt: new Date().toISOString(),
          requests,
        });
        onNotify(`Exported ${requests.length} request(s) (JSON).`);
      }
      return;
    }

    if (selection.format === 'excel') {
      const targetRows = isSingle && record ? [record] : filteredRequests;
      downloadExcelSpreadsheet(
        isSingle && record
          ? `${record.requestId}-specification`
          : `YouBeeForge-Intake-Pipeline-${dateStamp}`,
        'Client Requests',
        [
          'Reference ID',
          'Track',
          'Status',
          'Organization',
          'Contact Person',
          'Mobile (+91)',
          'Email',
          'Project Category',
          'Budget Tier',
          'Timeline',
          'Quoted Amount (INR)',
          'Submitted At',
        ],
        targetRows.map((r) => [
          r.requestId,
          resolveIntakeMode(r) === 'express' ? 'EXPRESS' : 'ENTERPRISE',
          r.status,
          r.payload.businessName,
          r.payload.fullName,
          r.payload.mobileWhatsapp,
          r.payload.email,
          r.brief.quickGlance.projectType,
          r.brief.quickGlance.budgetLabel,
          r.brief.quickGlance.timelineLabel,
          r.quotedAmountInr || '',
          formatSubmissionDateTime(r.submittedAt),
        ])
      );
      onNotify(`Exported ${targetRows.length} specification(s) to Excel (.xls).`);
      return;
    }

    if (selection.format === 'word') {
      if (isSingle && record) {
        const bodyHtml = `
          <h1>${escapeHtml(record.payload.businessName)} — Project Specification</h1>
          <p class="meta">Ref: ${escapeHtml(record.requestId)} &nbsp;·&nbsp; Status: ${escapeHtml(record.status)} &nbsp;·&nbsp; Submitted: ${escapeHtml(formatSubmissionDateTime(record.submittedAt))}</p>
          <h2>Client Profile</h2>
          <table>
            <tr><th>Contact Person</th><td>${escapeHtml(record.payload.fullName)}</td></tr>
            <tr><th>Mobile / WhatsApp</th><td>${escapeHtml(record.payload.mobileWhatsapp)}</td></tr>
            <tr><th>Email</th><td>${escapeHtml(record.payload.email)}</td></tr>
            <tr><th>Location</th><td>${escapeHtml(record.payload.cityVillageAddress)}</td></tr>
            <tr><th>Project Type</th><td>${escapeHtml(record.brief.quickGlance.projectType)}</td></tr>
            <tr><th>Budget &amp; Timeline</th><td>${escapeHtml(record.brief.quickGlance.budgetLabel)} · ${escapeHtml(record.brief.quickGlance.timelineLabel)}</td></tr>
          </table>
          <h2>Executive Summary</h2>
          <p>${escapeHtml(record.brief.executiveSummary)}</p>
          <h2>Pages &amp; Scope</h2>
          <p><strong>Pages:</strong> ${escapeHtml(record.brief.quickGlance.pagesList.join(', '))}</p>
          <p><strong>Features:</strong> ${escapeHtml(record.brief.quickGlance.mustHaveFeatures.join(', ') || 'Standard')}</p>
        `;
        downloadWordDocument(
          `${record.requestId}-specification`,
          `${record.requestId} Specification`,
          bodyHtml,
          selection.paperSize,
          selection.orientation
        );
        onNotify(`Exported ${record.requestId} Word specification (.doc).`);
      } else {
        const rowsHtml = filteredRequests
          .map(
            (r) =>
              `<tr><td>${escapeHtml(r.requestId)}</td><td>${escapeHtml(r.payload.businessName)}</td><td>${escapeHtml(r.payload.fullName)}</td><td>${escapeHtml(r.status)}</td><td>${escapeHtml(r.brief.quickGlance.projectType)}</td><td>${escapeHtml(r.quotedAmountInr ? formatQuotedINR(r.quotedAmountInr) : '—')}</td></tr>`
          )
          .join('');
        const bodyHtml = `
          <h1>YouBeeForge — Client Intake Pipeline Report</h1>
          <p class="meta">Generated: ${escapeHtml(dateStamp)} &nbsp;·&nbsp; Records: ${filteredRequests.length}</p>
          <table>
            <tr><th>Ref ID</th><th>Organization</th><th>Contact</th><th>Status</th><th>Category</th><th>Quoted</th></tr>
            ${rowsHtml}
          </table>
        `;
        downloadWordDocument(
          `YouBeeForge-Intake-Pipeline-${dateStamp}`,
          'Client Intake Pipeline',
          bodyHtml,
          selection.paperSize,
          selection.orientation
        );
        onNotify(`Exported intake pipeline Word report (.doc).`);
      }
    }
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

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => openPrintExportDialog('export', 'all')}
              data-testid="admin-export-requests-btn"
              title="Export Requests (PDF / Word / Excel / JSON)"
              aria-label="Export Requests"
              className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-emerald-500/50 text-emerald-600 dark:text-emerald-400"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              data-testid="admin-toggle-settings-btn"
              title={
                savedWebhookUrl
                  ? 'Webhook & Data Configuration (Active)'
                  : 'Webhook & Data Configuration'
              }
              aria-label="Webhook & Data Configuration"
              className={`ybf-icon-btn relative h-9 w-9 inline-flex items-center justify-center rounded-xl border transition-all ${
                settingsOpen
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-600 dark:text-amber-400'
                  : 'bg-slate-100 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 text-slate-600 dark:text-zinc-300'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              {savedWebhookUrl && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500"
                />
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

        {/* Hidden JSON Import File Input */}
        <input
          ref={importFileRef}
          type="file"
          accept=".json,application/json"
          onChange={handleImportFileChange}
          className="hidden"
          aria-label="Import YouBeeForge requests JSON backup"
        />
      </section>

      {/* Discreet Webhook & Data Configuration Modal Popover */}
      {settingsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="webhook-config-title"
          data-testid="admin-settings-bar"
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSettingsOpen(false);
          }}
        >
          <div className="ybf-modal-enter w-full max-w-lg rounded-2xl bg-white/95 dark:bg-[#0B0B0E]/95 backdrop-blur-2xl border border-slate-200 dark:border-white/[0.12] shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/[0.08]">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-amber-500" />
                <h2
                  id="webhook-config-title"
                  className="font-display text-sm font-bold text-slate-900 dark:text-white"
                >
                  Data &amp; Webhook Configuration
                </h2>
                {savedWebhookUrl && (
                  <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    ACTIVE
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                title="Close"
                aria-label="Close webhook configuration"
                className="ybf-icon-btn h-8 w-8 inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="admin-webhook-url"
                className="block text-xs font-semibold text-slate-700 dark:text-zinc-300"
              >
                Remote Webhook Endpoint
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="admin-webhook-url"
                  type="url"
                  data-testid="admin-webhook-input"
                  value={webhookInput}
                  onChange={(e) => setWebhookInput(e.target.value)}
                  placeholder="https://formspree.io/f/... or Google Apps Script URL"
                  className="flex-1 min-h-[40px] px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-black text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 border border-slate-300 dark:border-white/[0.1] rounded-xl focus:outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={handleSaveWebhook}
                  data-testid="admin-save-webhook-btn"
                  title="Save Webhook URL"
                  aria-label="Save Webhook URL"
                  className="ybf-icon-btn h-10 w-10 inline-flex items-center justify-center rounded-xl bg-amber-500 hover:bg-amber-400 text-black shrink-0"
                >
                  <Check className="w-4 h-4" />
                </button>
                {savedWebhookUrl && (
                  <button
                    type="button"
                    onClick={handleClearWebhook}
                    title="Clear Webhook URL"
                    aria-label="Clear Webhook URL"
                    className="ybf-icon-btn h-10 w-10 inline-flex items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500 dark:text-zinc-400">
                JSON Backup Import / Export
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSettingsOpen(false);
                    openPrintExportDialog('export', 'all');
                  }}
                  data-testid="admin-export-json-btn"
                  title="Export Requests (PDF / Word / Excel / JSON)"
                  aria-label="Export Requests"
                  className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08] text-emerald-600 dark:text-emerald-400"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => importFileRef.current?.click()}
                  data-testid="admin-import-json-btn"
                  title="Import Requests JSON Backup"
                  aria-label="Import Requests JSON Backup"
                  className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08] text-sky-600 dark:text-sky-400"
                >
                  <Upload className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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

          {/* Compact Track Filter: All | Express | Enterprise */}
          <div
            role="tablist"
            aria-label="Filter requests by intake track"
            data-testid="admin-track-filter-bar"
            className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-black border border-slate-200 dark:border-white/[0.08]"
          >
            {(
              [
                { id: 'all', label: 'All', count: trackCounts.all },
                { id: 'express', label: 'Express', count: trackCounts.express },
                {
                  id: 'enterprise',
                  label: 'Enterprise',
                  count: trackCounts.enterprise,
                },
              ] as const
            ).map((item) => {
              const active = trackFilter === item.id;
              const activeClass =
                item.id === 'express'
                  ? 'bg-emerald-500 text-black border-emerald-500'
                  : item.id === 'enterprise'
                  ? 'bg-indigo-600 dark:bg-amber-500 text-white dark:text-black border-indigo-600 dark:border-amber-500'
                  : 'bg-slate-900 dark:bg-white text-white dark:text-black border-slate-900 dark:border-white';
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`admin-track-filter-${item.id}`}
                  onClick={() => setTrackFilter(item.id)}
                  className={`h-8 px-2 text-[11px] font-bold rounded-lg border transition-colors tabular-nums truncate ${
                    active
                      ? activeClass
                      : 'bg-transparent text-slate-600 dark:text-zinc-400 border-transparent hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label} ({item.count})
                </button>
              );
            })}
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
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 p-6 text-center space-y-2">
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  {requests.length === 0
                    ? 'No client specifications received yet.'
                    : 'No matching specifications.'}
                </p>
              </div>
            ) : (
              filteredRequests.map((req) => {
                const isSelected = selectedRequest?.requestId === req.requestId;
                const trackBadge = getTrackBadgeConfig(resolveIntakeMode(req));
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
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-400 truncate">
                          {req.requestId}
                        </span>
                        <span
                          data-testid={trackBadge.testId}
                          className={`px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider rounded border shrink-0 ${trackBadge.classes}`}
                        >
                          {trackBadge.label}
                        </span>
                      </div>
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
                  Select an incoming client specification from the inbox or wait for new submissions.
                </p>
              </div>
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
                      {(() => {
                        const detailBadge = getTrackBadgeConfig(
                          resolveIntakeMode(selectedRequest)
                        );
                        return (
                          <span
                            data-testid={`detail-${detailBadge.testId}`}
                            className={`px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider rounded-md border ${detailBadge.classes}`}
                          >
                            {detailBadge.label}
                          </span>
                        );
                      })()}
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

                {/* Quick Icon-Only Dossier Actions */}
                <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08] space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={buildClientTelHref(
                        selectedRequest.payload.mobileWhatsapp
                      )}
                      data-testid="admin-call-client-link"
                      title={`Call ${selectedRequest.payload.mobileWhatsapp}`}
                      aria-label="Call Client"
                      className="ybf-icon-btn h-10 w-10 inline-flex items-center justify-center text-slate-900 dark:text-white bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/60 rounded-xl"
                    >
                      <Phone className="w-4 h-4 text-amber-500 shrink-0" />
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
                      title="Open WhatsApp Conversation"
                      aria-label="Message Client on WhatsApp"
                      className="ybf-icon-btn h-10 w-10 inline-flex items-center justify-center text-black bg-emerald-500 hover:bg-emerald-400 rounded-xl"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                    </a>

                    {selectedRequest.payload.email.trim() && (
                      <a
                        href={buildClientMailtoHref(
                          selectedRequest.payload.email,
                          selectedRequest.payload.businessName,
                          selectedRequest.requestId
                        )}
                        data-testid="admin-email-client-link"
                        title={`Email ${selectedRequest.payload.email}`}
                        aria-label="Email Client"
                        className="ybf-icon-btn h-10 w-10 inline-flex items-center justify-center text-slate-900 dark:text-white bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/60 rounded-xl"
                      >
                        <Mail className="w-4 h-4 text-sky-500 shrink-0" />
                      </a>
                    )}

                    {onCreateInvoiceFromRequest && (
                      <button
                        type="button"
                        onClick={() => onCreateInvoiceFromRequest(selectedRequest)}
                        data-testid="admin-create-invoice-from-req-btn"
                        title="Bill Request — Pre-fill Invoice in Billing"
                        aria-label="Bill Request"
                        className="ybf-icon-btn h-10 w-10 inline-flex items-center justify-center text-black bg-amber-500 hover:bg-amber-400 rounded-xl shadow-sm"
                      >
                        <Receipt className="w-4 h-4 shrink-0" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openDeclineModalFor(selectedRequest)}
                      data-testid="admin-decline-request-btn"
                      title="Decline Request"
                      aria-label="Decline Request"
                      className="ybf-icon-btn h-10 w-10 inline-flex items-center justify-center text-rose-600 dark:text-rose-400 bg-rose-500/12 border border-rose-500/35 hover:bg-rose-500/20 rounded-xl"
                    >
                      <Ban className="w-4 h-4 shrink-0" />
                    </button>
                  </div>

                  {selectedRequest.status === 'Declined' && (
                    <div
                      data-testid="admin-declined-reason-banner"
                      className="rounded-xl bg-rose-500/10 border border-rose-500/35 px-3.5 py-2.5 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                          Declined Reason Recorded
                        </div>
                        <p className="text-xs text-slate-800 dark:text-rose-100 whitespace-pre-line leading-relaxed">
                          {selectedRequest.declineReason ||
                            'No specific decline reason documented.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openDeclineModalFor(selectedRequest)}
                        title="Edit Decline Reason"
                        aria-label="Edit Decline Reason"
                        className="ybf-icon-btn h-7 w-7 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-600 dark:text-rose-300 shrink-0"
                      >
                        <Ban className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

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
                      {selectedRequest.brief.quickGlance.targetLaunchDate && (
                        <span className="ml-1.5 font-mono text-[11px] text-sky-600 dark:text-sky-400">
                          · Launch {selectedRequest.brief.quickGlance.targetLaunchDate}
                        </span>
                      )}
                    </div>
                    <div className="font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {selectedRequest.brief.quickGlance.budgetLabel}
                    </div>
                  </div>

                  <div className="sm:col-span-2 oled-surface-2 rounded-xl p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-[11px] text-slate-500 dark:text-zinc-500">
                        Visual Identity
                      </div>
                      {(selectedRequest.brief.quickGlance.darkSubModeLabel ||
                        selectedRequest.brief.quickGlance.lightSubModeLabel) && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {selectedRequest.brief.quickGlance.darkSubModeLabel && (
                            <span className="px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold bg-zinc-900 text-zinc-100 border border-white/15">
                              {selectedRequest.brief.quickGlance.darkSubModeLabel}
                            </span>
                          )}
                          {selectedRequest.brief.quickGlance.lightSubModeLabel && (
                            <span className="px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold bg-slate-100 text-slate-800 border border-slate-300">
                              {selectedRequest.brief.quickGlance.lightSubModeLabel}
                            </span>
                          )}
                        </div>
                      )}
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
                    selectedRequest.payload.referenceLinks.trim() ||
                    (selectedRequest.payload.referenceEntries?.length ?? 0) > 0 ||
                    (selectedRequest.payload.driveAssetLinks?.length ?? 0) > 0) && (
                    <div className="oled-surface-2 rounded-xl p-3.5 space-y-3">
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

                      {(selectedRequest.payload.referenceEntries?.length ?? 0) > 0 ? (
                        <div data-testid="admin-dossier-references">
                          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-500 mb-1.5">
                            Website References ({selectedRequest.payload.referenceEntries.length})
                          </div>
                          <div className="space-y-1.5">
                            {selectedRequest.payload.referenceEntries.map((ref) => {
                              const href = normalizeSocialOrExternalHref(ref.url, 'generic');
                              return (
                                <div
                                  key={ref.id}
                                  className="rounded-lg bg-white dark:bg-black border border-slate-200 dark:border-white/[0.08] px-3 py-2 space-y-0.5"
                                >
                                  {href ? (
                                    <a
                                      href={href}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 font-mono text-xs text-sky-600 dark:text-sky-400 hover:underline break-all"
                                    >
                                      <span>{ref.url.trim()}</span>
                                      <ExternalLink className="w-3 h-3 shrink-0" />
                                    </a>
                                  ) : (
                                    <div className="font-mono text-xs text-slate-700 dark:text-zinc-300 break-all">
                                      {ref.url.trim() || 'Reference note'}
                                    </div>
                                  )}
                                  {ref.adoptNotes.trim() && (
                                    <p className="text-[11px] text-slate-600 dark:text-zinc-400">
                                      Adopt: {ref.adoptNotes.trim()}
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : selectedRequest.payload.referenceLinks.trim() ? (
                        <div>
                          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-500 mb-1">
                            Reference Links
                          </div>
                          <p className="font-mono text-xs text-sky-600 dark:text-sky-400 break-all whitespace-pre-line">
                            {selectedRequest.payload.referenceLinks.trim()}
                          </p>
                        </div>
                      ) : null}

                      {(selectedRequest.payload.driveAssetLinks?.length ?? 0) > 0 && (
                        <div data-testid="admin-dossier-drive-links">
                          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1.5">
                            Google Drive Shared Assets ({selectedRequest.payload.driveAssetLinks.length})
                          </div>
                          <div className="space-y-1.5">
                            {selectedRequest.payload.driveAssetLinks.map((asset) => {
                              const href = normalizeSocialOrExternalHref(asset.url, 'generic');
                              const catLabel =
                                DRIVE_ASSET_CATEGORY_OPTIONS.find(
                                  (c) => c.id === asset.category
                                )?.label || asset.category;
                              return (
                                <div
                                  key={asset.id}
                                  className="rounded-lg bg-white dark:bg-black border border-emerald-500/25 px-3 py-2 flex flex-wrap items-center justify-between gap-2"
                                >
                                  <div className="min-w-0 flex-1 space-y-0.5">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="px-1.5 py-0.5 rounded font-mono text-[10px] font-semibold bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                                        {catLabel}
                                      </span>
                                      {asset.note.trim() && (
                                        <span className="text-[11px] text-slate-600 dark:text-zinc-400">
                                          {asset.note.trim()}
                                        </span>
                                      )}
                                    </div>
                                    {href ? (
                                      <a
                                        href={href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 font-mono text-xs text-sky-600 dark:text-sky-400 hover:underline break-all"
                                      >
                                        <span>{asset.url.trim()}</span>
                                        <ExternalLink className="w-3 h-3 shrink-0" />
                                      </a>
                                    ) : (
                                      <div className="font-mono text-xs text-slate-600 dark:text-zinc-400 break-all">
                                        {asset.url.trim()}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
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

              {/* 10-STEP DISCOVERY DOSSIER (rendered for Enterprise Custom dossiers only) */}
              {resolveIntakeMode(selectedRequest) === 'enterprise' &&
                selectedRequest.payload.discovery && (
                  <AdminDiscoveryDossierPanel request={selectedRequest} />
                )}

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
                    className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5"
                  >
                    {ALL_STATUSES.map((st) => {
                      const active = selectedRequest.status === st;
                      const isDeclinedBtn = st === 'Declined';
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
                              ? isDeclinedBtn
                                ? 'bg-rose-600 text-white border-rose-600 shadow-[0_0_14px_rgba(220,38,38,0.28)]'
                                : 'bg-amber-500 text-black border-amber-500 shadow-[0_0_14px_rgba(245,158,11,0.22)]'
                              : isDeclinedBtn
                              ? 'bg-rose-500/8 dark:bg-rose-950/25 text-rose-700 dark:text-rose-300 border-rose-500/30 hover:border-rose-500/60'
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

                {/* Primary Icon-Only Build & Document Actions */}
                <div className="pt-1 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openPrintExportDialog('print', 'selected')}
                    data-testid="admin-print-pdf-btn"
                    title="Print Technical Blueprint"
                    aria-label="Print Technical Blueprint"
                    className="ybf-icon-btn h-10 w-10 inline-flex items-center justify-center text-black bg-amber-500 hover:bg-amber-400 rounded-xl shadow-sm"
                  >
                    <Printer className="w-4 h-4 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => openPrintExportDialog('export', 'selected')}
                    data-testid="admin-export-dossier-btn"
                    title="Export Client Specification (PDF / Word / Excel / JSON)"
                    aria-label="Export Client Specification"
                    className="ybf-icon-btn h-10 w-10 inline-flex items-center justify-center text-slate-800 dark:text-zinc-100 bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-emerald-500/50 rounded-xl"
                  >
                    <Download className="w-4 h-4 text-emerald-500 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyBuildPrompt(selectedRequest)}
                    data-testid="admin-copy-prompt-btn"
                    title={
                      copiedPromptId === selectedRequest.requestId
                        ? 'Build Prompt Copied'
                        : 'Copy Developer Build Prompt'
                    }
                    aria-label="Copy Developer Build Prompt"
                    className="ybf-icon-btn h-10 w-10 inline-flex items-center justify-center text-black bg-emerald-500 hover:bg-emerald-400 rounded-xl"
                  >
                    {copiedPromptId === selectedRequest.requestId ? (
                      <Check className="w-4 h-4 shrink-0" />
                    ) : (
                      <ClipboardCopy className="w-4 h-4 shrink-0" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowPromptPreview((prev) => !prev)}
                    data-testid="admin-toggle-prompt-preview-btn"
                    title={
                      showPromptPreview
                        ? 'Hide Developer Prompt'
                        : 'Inspect Developer Prompt'
                    }
                    aria-label={
                      showPromptPreview
                        ? 'Hide Developer Prompt'
                        : 'Inspect Developer Prompt'
                    }
                    className="ybf-icon-btn h-10 w-10 inline-flex items-center justify-center text-slate-700 dark:text-zinc-300 bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 rounded-xl"
                  >
                    <Code2 className="w-4 h-4 text-amber-500 shrink-0" />
                  </button>

                  {onCreateInvoiceFromRequest && (
                    <button
                      type="button"
                      onClick={() => onCreateInvoiceFromRequest(selectedRequest)}
                      title="Bill Request — Open in Billing"
                      aria-label="Bill Request"
                      className="ybf-icon-btn h-10 w-10 inline-flex items-center justify-center text-amber-700 dark:text-amber-300 bg-amber-500/12 border border-amber-500/35 hover:bg-amber-500/20 rounded-xl"
                    >
                      <Receipt className="w-4 h-4 shrink-0" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(selectedRequest)}
                    data-testid="admin-delete-request-btn"
                    title="Delete Client Request"
                    aria-label="Delete Client Request"
                    className="ybf-icon-btn h-10 w-10 ml-auto inline-flex items-center justify-center text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 rounded-xl"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" />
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
            docStyle={printDocStyle}
          />
        </div>
      )}

      {/* Unified Export & Print Studio Modal */}
      <ExportPrintStudioModal
        open={exportModalOpen}
        context="admin"
        mode={exportModalMode}
        title={
          exportScope === 'selected' && selectedRequest
            ? `Specification — ${selectedRequest.requestId}`
            : 'Client Intake Pipeline Export'
        }
        subtitle={
          exportScope === 'selected' && selectedRequest
            ? selectedRequest.payload.businessName
            : `${filteredRequests.length} client specifications`
        }
        initialPaperSize={paperSize}
        onClose={() => setExportModalOpen(false)}
        onConfirm={handleConfirmDashboardExport}
      />

      {/* Decline Request Modal (15 Enterprise Presets + Editable Custom Reason) */}
      {declineTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="decline-request-modal-title"
          data-testid="admin-decline-modal"
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setDeclineTarget(null);
              setDeclineValidationError(null);
            }
          }}
        >
          <form
            onSubmit={handleConfirmDeclineSubmit}
            className="ybf-modal-enter w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white/95 dark:bg-[#0B0B0E]/95 backdrop-blur-2xl border border-slate-200 dark:border-white/[0.12] shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/35 flex items-center justify-center text-rose-500 shrink-0">
                  <Ban className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-rose-600 dark:text-rose-400">
                    Decline Specification · {declineTarget.requestId}
                  </div>
                  <h2
                    id="decline-request-modal-title"
                    className="font-display text-base font-bold text-slate-900 dark:text-white truncate"
                  >
                    {declineTarget.payload.businessName || declineTarget.payload.fullName}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDeclineTarget(null);
                  setDeclineValidationError(null);
                }}
                aria-label="Close decline modal"
                title="Close"
                className="ybf-icon-btn h-8 w-8 rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-300 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Quick Enterprise Presets ({DECLINE_REASON_PRESETS.length})
                  </span>
                  {declineReasonInput.trim() && (
                    <button
                      type="button"
                      onClick={() => setDeclineReasonInput('')}
                      className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline"
                    >
                      Clear text
                    </button>
                  )}
                </div>

                <div
                  data-testid="decline-preset-chips"
                  className="flex flex-wrap gap-1.5"
                >
                  {DECLINE_REASON_PRESETS.map((preset, idx) => {
                    const selected = declineReasonInput
                      .split('\n')
                      .map((l) => l.trim())
                      .includes(preset);
                    return (
                      <button
                        key={preset}
                        type="button"
                        data-testid={`decline-preset-chip-${idx}`}
                        onClick={() => handleToggleDeclinePreset(preset)}
                        className={`text-left px-2.5 py-1.5 text-[11px] font-medium rounded-lg border transition-all ${
                          selected
                            ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                            : 'bg-slate-50 dark:bg-[#121216] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/[0.08] hover:border-rose-500/50 hover:text-rose-700 dark:hover:text-rose-300'
                        }`}
                      >
                        {preset}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-decline-reason-textarea"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300"
                >
                  Client-Facing Decline Reason{' '}
                  <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="admin-decline-reason-textarea"
                  data-testid="admin-decline-reason-textarea"
                  rows={4}
                  maxLength={1500}
                  value={declineReasonInput}
                  onChange={(e) => {
                    setDeclineReasonInput(e.target.value);
                    if (declineValidationError) setDeclineValidationError(null);
                  }}
                  placeholder="Select one or more presets above or enter a clear, dignified explanation visible to the client when tracking their Reference ID..."
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-black text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 border border-slate-300 dark:border-white/[0.12] rounded-xl focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-500">
                  <span>
                    Synced to cloud database &amp; displayed in the client tracking view.
                  </span>
                  <span className="font-mono tabular-nums">
                    {declineReasonInput.length}/1500
                  </span>
                </div>
                {declineValidationError && (
                  <p
                    role="alert"
                    data-testid="decline-validation-error"
                    className="text-xs font-medium text-rose-600 dark:text-rose-400"
                  >
                    {declineValidationError}
                  </p>
                )}
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-black/40 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setDeclineTarget(null);
                  setDeclineValidationError(null);
                }}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-300 bg-white dark:bg-[#141418] border border-slate-300 dark:border-white/[0.1] hover:border-slate-400 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                data-testid="admin-confirm-decline-btn"
                className="min-h-[40px] px-4 py-2 inline-flex items-center gap-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl shadow-lg shadow-rose-600/25 transition-colors"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Confirm Decline</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <div className="no-print">
        <ConfirmModal
          open={Boolean(deleteTarget)}
          title={`Delete ${deleteTarget?.requestId || ''}?`}
          description={`Permanently remove "${deleteTarget?.payload.businessName || 'this request'}" from the inbox?`}
          confirmLabel="Delete"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      </div>
    </div>
  );
};
