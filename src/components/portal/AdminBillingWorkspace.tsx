import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  BookOpen,
  Check,
  Copy,
  CreditCard,
  Download,
  Edit3,
  FilePlus2,
  Globe,
  Link2,
  Loader2,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  Save,
  Search,
  Table2,
  Trash2,
  X,
} from 'lucide-react';
import {
  COMMERCIAL_DOCUMENT_TYPES,
  computeDueDateFromTerms,
  FALLBACK_RATES_FROM_INR,
  GST_RATE_PRESETS,
  PAYMENT_TERMS_OPTIONS,
} from '../../data/defaults';
import type { SubmittedClientRequest } from '../../types/portal';
import type {
  CommercialDocumentType,
  CurrencyCode,
  ExchangeRatesSnapshot,
  GstMode,
  PaperSizeId,
  PaymentMode,
  PaymentTermsOption,
  PrintQualityMode,
  ProjectRecord,
  ServiceBillingCycle,
  ServicePreset,
  StudioProfile,
} from '../../types/studio';
import {
  amountToWords,
  buildPrintDocumentTitle,
  calculateDashboardKPIs,
  calculateProjectBillingSummary,
  derivePaymentStatus,
  formatDateIN,
  formatINR,
} from '../../utils/billing';
import {
  calculateProjectMultiCurrencyBilling,
  formatInrPerUnit,
  formatMoney,
  SUPPORTED_CURRENCIES,
} from '../../utils/currency';
import { getPaperSizeSpec, syncDocumentPageSizeRule } from '../../utils/paperSizes';
import { exportCurrentInvoiceToPdf } from '../../utils/pdfExport';
import { Page2Invoice } from '../A4DocumentsPages1To10';
import { ConfirmModal } from '../ConfirmModal';

type BillingSubView = 'composer' | 'catalog' | 'ledger';

const SERVICE_CATEGORIES: string[] = [
  'Web Engineering',
  'Development',
  'Domain & Hosting',
  'Maintenance & AMC',
  'Revisions & Support',
  'SEO & Performance',
  'Design',
  'Add-On',
];

const SERVICE_CYCLES: ServiceBillingCycle[] = [
  'One-Time',
  'Monthly Retainer',
  'Annual AMC',
  'Hourly',
];

const PAYMENT_MODES: PaymentMode[] = [
  'UPI',
  'Bank Transfer',
  'International Card/Wire',
  'Cash',
];

interface AdminBillingWorkspaceProps {
  profile: StudioProfile;
  projects: ProjectRecord[];
  activeProject: ProjectRecord;
  isSavedInDb: boolean;
  requests: SubmittedClientRequest[];
  servicePresets: ServicePreset[];
  fxRates: ExchangeRatesSnapshot;
  isRefreshingFx: boolean;
  paperSize: PaperSizeId;
  printQuality: PrintQualityMode;
  stampMarginMm: number;
  onRefreshFx: () => void;
  onChangeActiveProject: (project: ProjectRecord) => void;
  onSaveActiveProject: () => void;
  onCreateNewInvoice: () => void;
  onDuplicateProject: (project: ProjectRecord) => void;
  onRecordPayment: (
    projectId: string,
    payment: { amountInr: number; paymentMode: PaymentMode; transactionRef: string }
  ) => void;
  onDeleteProject: (projectId: string) => void;
  onChangePresets: (presets: ServicePreset[]) => void;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

interface CatalogDraft {
  id: string | null;
  name: string;
  category: string;
  defaultPriceInr: string;
  billingCycle: ServiceBillingCycle;
  sacCode: string;
  description: string;
}

const EMPTY_CATALOG_DRAFT: CatalogDraft = {
  id: null,
  name: '',
  category: 'Web Engineering',
  defaultPriceInr: '10000',
  billingCycle: 'One-Time',
  sacCode: '998314',
  description: '',
};

const INPUT_CLASS =
  'w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-amber-500 transition-colors';

const LABEL_CLASS =
  'block text-[11px] font-medium text-slate-600 dark:text-zinc-400 mb-1';

export const AdminBillingWorkspace: React.FC<AdminBillingWorkspaceProps> = ({
  profile,
  projects,
  activeProject,
  isSavedInDb,
  requests,
  servicePresets,
  fxRates,
  isRefreshingFx,
  paperSize,
  printQuality,
  stampMarginMm,
  onRefreshFx,
  onChangeActiveProject,
  onSaveActiveProject,
  onCreateNewInvoice,
  onDuplicateProject,
  onRecordPayment,
  onDeleteProject,
  onChangePresets,
  onNotify,
}) => {
  const [subView, setSubView] = useState<BillingSubView>('composer');

  // Print & Export state
  const [printTargetProject, setPrintTargetProject] = useState<ProjectRecord | null>(null);
  const [exportingProjectId, setExportingProjectId] = useState<string | null>(null);

  // Live Scaled Preview sizing
  const previewWrapRef = useRef<HTMLDivElement>(null);
  const [previewWidth, setPreviewWidth] = useState<number>(520);

  // Service Catalog state
  const [catalogSearch, setCatalogSearch] = useState<string>('');
  const [catalogCategory, setCatalogCategory] = useState<string>('All');
  const [showArchivedServices, setShowArchivedServices] = useState<boolean>(false);
  const [catalogFormOpen, setCatalogFormOpen] = useState<boolean>(false);
  const [catalogDraft, setCatalogDraft] = useState<CatalogDraft>(EMPTY_CATALOG_DRAFT);

  // Billing Ledger state
  const [ledgerSearch, setLedgerSearch] = useState<string>('');
  const [ledgerStatusFilter, setLedgerStatusFilter] = useState<'All' | ProjectRecord['paymentStatus']>('All');
  const [ledgerDocTypeFilter, setLedgerDocTypeFilter] = useState<'All' | CommercialDocumentType>('All');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Record Payment Modal state
  const [paymentModalProject, setPaymentModalProject] = useState<ProjectRecord | null>(null);
  const [paymentAmountInput, setPaymentAmountInput] = useState<string>('');
  const [paymentModeInput, setPaymentModeInput] = useState<PaymentMode>('UPI');
  const [paymentRefInput, setPaymentRefInput] = useState<string>('');

  // Quick Catalog Selector in Composer
  const [quickCatalogId, setQuickCatalogId] = useState<string>('');

  useEffect(() => {
    const node = previewWrapRef.current;
    if (!node) return;
    const update = () => {
      const w = node.clientWidth;
      if (w > 120) setPreviewWidth(w);
    };
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(node);
    return () => ro.disconnect();
  }, [subView]);

  const paperSpec = useMemo(() => getPaperSizeSpec(paperSize), [paperSize]);
  const previewScale = useMemo(() => {
    const available = Math.max(260, previewWidth - 16);
    return Math.min(0.86, available / paperSpec.layoutWidthPx);
  }, [previewWidth, paperSpec.layoutWidthPx]);

  const activeMc = useMemo(
    () => calculateProjectMultiCurrencyBilling(activeProject),
    [activeProject]
  );
  const isForeign = activeMc.currencyCode !== 'INR';
  const netWords = useMemo(() => {
    const target =
      activeMc.balanceDue > 0
        ? isForeign
          ? activeMc.convertedBalanceDue
          : activeMc.balanceDue
        : isForeign
        ? activeMc.convertedGrandTotal
        : activeMc.grandTotal;
    return amountToWords(target, activeMc.currencyCode);
  }, [activeMc, isForeign]);

  const activeCatalogServices = useMemo(
    () => servicePresets.filter((s) => !s.archived),
    [servicePresets]
  );

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return servicePresets.filter((item) => {
      if (!showArchivedServices && item.archived) return false;
      if (catalogCategory !== 'All' && item.category !== catalogCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.sacCode || '').toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [servicePresets, catalogSearch, catalogCategory, showArchivedServices]);

  const ledgerKpis = useMemo(() => calculateDashboardKPIs(projects), [projects]);
  const settledCount = useMemo(
    () => projects.filter((p) => p.paymentStatus === 'Paid in Full').length,
    [projects]
  );

  const filteredLedgerProjects = useMemo(() => {
    const q = ledgerSearch.trim().toLowerCase();
    return projects.filter((p) => {
      if (ledgerStatusFilter !== 'All' && p.paymentStatus !== ledgerStatusFilter) {
        return false;
      }
      if (
        ledgerDocTypeFilter !== 'All' &&
        (p.documentType || 'Commercial Invoice') !== ledgerDocTypeFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q) ||
        p.businessName.toLowerCase().includes(q) ||
        p.websiteName.toLowerCase().includes(q) ||
        p.domainName.toLowerCase().includes(q) ||
        (p.linkedRequestId || '').toLowerCase().includes(q) ||
        (p.transactionRef || '').toLowerCase().includes(q)
      );
    });
  }, [projects, ledgerSearch, ledgerStatusFilter, ledgerDocTypeFilter]);

  // Helper to update activeProject and automatically synchronize derived payment status
  const patchActiveProject = (patch: Partial<ProjectRecord>) => {
    const next: ProjectRecord = { ...activeProject, ...patch };
    const summary = calculateProjectBillingSummary(next);
    next.paymentStatus = derivePaymentStatus(summary.grandTotal, summary.amountPaid);
    onChangeActiveProject(next);
  };

  // Link to Client Intake from synced Dashboard requests
  const handleLinkIntakeRequest = (requestId: string) => {
    if (!requestId) {
      patchActiveProject({ linkedRequestId: '' });
      return;
    }
    const req = requests.find((r) => r.requestId === requestId);
    if (!req) return;

    const rawPhone = req.payload.mobileWhatsapp.replace(/\D/g, '').slice(-10);
    const formattedPhone = rawPhone ? `+91 ${rawPhone}` : req.payload.mobileWhatsapp;

    const parsedQuote = Number(String(req.quotedAmountInr || '').replace(/[^\d.]/g, ''));
    const isEmptyItems =
      activeProject.lineItems.length === 0 ||
      (activeProject.lineItems.length === 1 &&
        !activeProject.lineItems[0].description.trim() &&
        activeProject.lineItems[0].rate === 0);

    const nextItems =
      isEmptyItems && Number.isFinite(parsedQuote) && parsedQuote > 0
        ? [
            {
              id: `li-${Date.now()}`,
              description: `${req.brief.quickGlance.projectType || 'Enterprise Web Platform'} — Design & Engineering`,
              sacCode: '998314',
              quantity: 1,
              rate: parsedQuote,
            },
          ]
        : activeProject.lineItems;

    patchActiveProject({
      linkedRequestId: req.requestId,
      clientName: req.payload.fullName.trim() || activeProject.clientName,
      businessName: req.payload.businessName.trim() || activeProject.businessName,
      clientPhone: formattedPhone || activeProject.clientPhone,
      clientEmail: req.payload.email.trim() || activeProject.clientEmail,
      clientAddress: req.payload.cityVillageAddress.trim() || activeProject.clientAddress,
      clientCityCountry: req.payload.cityVillageAddress.trim() || 'India',
      websiteName: req.payload.businessName.trim() || activeProject.websiteName,
      domainName:
        req.payload.hasDomain === 'yes' && req.payload.domainName.trim()
          ? req.payload.domainName.trim()
          : activeProject.domainName,
      projectCategory: req.brief.quickGlance.projectType || activeProject.projectCategory,
      lineItems: nextItems,
    });
    onNotify(`Populated client details from intake ${req.requestId}.`);
  };

  // Insert service from catalog into active invoice
  const handleInsertCatalogService = (preset: ServicePreset, switchToComposer = false) => {
    const newItem = {
      id: `li-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      description: preset.name,
      sacCode: preset.sacCode || '998314',
      quantity: 1,
      rate: preset.defaultPriceInr,
    };
    const isSingleEmpty =
      activeProject.lineItems.length === 1 &&
      !activeProject.lineItems[0].description.trim() &&
      activeProject.lineItems[0].rate === 0;
    const nextItems = isSingleEmpty ? [newItem] : [...activeProject.lineItems, newItem];
    patchActiveProject({ lineItems: nextItems });
    if (switchToComposer) {
      setSubView('composer');
    }
    onNotify(`Inserted "${preset.name}" (${formatINR(preset.defaultPriceInr)}).`);
  };

  const handleAddBlankLineItem = () => {
    patchActiveProject({
      lineItems: [
        ...activeProject.lineItems,
        {
          id: `li-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          description: '',
          sacCode: '998314',
          quantity: 1,
          rate: 0,
        },
      ],
    });
  };

  const handleUpdateLineItem = (
    id: string,
    field: 'description' | 'sacCode' | 'quantity' | 'rate',
    value: string
  ) => {
    const nextItems = activeProject.lineItems.map((item) => {
      if (item.id !== id) return item;
      if (field === 'quantity') {
        const parsed = Math.max(0, Number(value) || 0);
        return { ...item, quantity: parsed };
      }
      if (field === 'rate') {
        const parsed = Math.max(0, Number(value) || 0);
        return { ...item, rate: parsed };
      }
      return { ...item, [field]: value };
    });
    patchActiveProject({ lineItems: nextItems });
  };

  const handleRemoveLineItem = (id: string) => {
    const remaining = activeProject.lineItems.filter((item) => item.id !== id);
    patchActiveProject({
      lineItems:
        remaining.length > 0
          ? remaining
          : [
              {
                id: `li-${Date.now()}`,
                description: '',
                sacCode: '998314',
                quantity: 1,
                rate: 0,
              },
            ],
    });
  };

  const handleCurrencyChange = (nextCode: CurrencyCode) => {
    const rate = fxRates.rates[nextCode] ?? FALLBACK_RATES_FROM_INR[nextCode] ?? 1;
    patchActiveProject({
      currencyCode: nextCode,
      exchangeRateToInr: nextCode === 'INR' ? 1 : rate,
      exchangeMarkupPercent: nextCode === 'INR' ? 0 : activeProject.exchangeMarkupPercent,
    });
  };

  // Direct Print for active invoice or any ledger row
  const handlePrintCommercialDocument = (target: ProjectRecord) => {
    setPrintTargetProject(target);
    syncDocumentPageSizeRule(paperSize);
    const prevTitle = document.title;
    document.title = buildPrintDocumentTitle(target, profile.companyName);
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => {
        document.title = prevTitle;
        setPrintTargetProject(null);
      }, 450);
    }, 120);
  };

  // Direct PDF Export for active invoice or any ledger row
  const handleExportPdf = async (target: ProjectRecord) => {
    if (exportingProjectId) return;
    setExportingProjectId(target.id);
    try {
      const res = await exportCurrentInvoiceToPdf({
        project: target,
        profile,
        stampMarginMm,
        paperSize,
        quality: printQuality,
      });
      onNotify(`Exported ${res.filename}.`);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'PDF export failed.',
        'error'
      );
    } finally {
      setExportingProjectId(null);
    }
  };

  // Catalog CRUD
  const handleOpenNewService = () => {
    setCatalogDraft(EMPTY_CATALOG_DRAFT);
    setCatalogFormOpen(true);
  };

  const handleEditService = (preset: ServicePreset) => {
    setCatalogDraft({
      id: preset.id,
      name: preset.name,
      category: preset.category,
      defaultPriceInr: String(preset.defaultPriceInr),
      billingCycle: preset.billingCycle || 'One-Time',
      sacCode: preset.sacCode || '998314',
      description: preset.description,
    });
    setCatalogFormOpen(true);
  };

  const handleSaveCatalogService = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = catalogDraft.name.trim();
    if (!cleanName) {
      onNotify('Enter a service title before saving.', 'error');
      return;
    }
    const parsedRate = Math.max(0, Number(catalogDraft.defaultPriceInr) || 0);
    const sac = catalogDraft.sacCode.trim() || '998314';

    if (catalogDraft.id) {
      const next = servicePresets.map((p) =>
        p.id === catalogDraft.id
          ? {
              ...p,
              name: cleanName,
              category: catalogDraft.category,
              defaultPriceInr: parsedRate,
              billingCycle: catalogDraft.billingCycle,
              sacCode: sac,
              description: catalogDraft.description.trim(),
            }
          : p
      );
      onChangePresets(next);
      onNotify(`Updated catalog service "${cleanName}".`);
    } else {
      const created: ServicePreset = {
        id: `svc-${Date.now()}`,
        name: cleanName,
        category: catalogDraft.category,
        defaultPriceInr: parsedRate,
        billingCycle: catalogDraft.billingCycle,
        sacCode: sac,
        description: catalogDraft.description.trim(),
        archived: false,
      };
      onChangePresets([created, ...servicePresets]);
      onNotify(`Added "${cleanName}" to Service Rate Catalog.`);
    }
    setCatalogFormOpen(false);
    setCatalogDraft(EMPTY_CATALOG_DRAFT);
  };

  const handleToggleArchiveService = (id: string) => {
    const target = servicePresets.find((s) => s.id === id);
    if (!target) return;
    const next = servicePresets.map((s) =>
      s.id === id ? { ...s, archived: !s.archived } : s
    );
    onChangePresets(next);
    onNotify(
      target.archived
        ? `Restored "${target.name}" to active catalog.`
        : `Archived "${target.name}".`
    );
  };

  const handleDeleteService = (id: string) => {
    const target = servicePresets.find((s) => s.id === id);
    onChangePresets(servicePresets.filter((s) => s.id !== id));
    if (target) onNotify(`Removed "${target.name}" from catalog.`);
  };

  // Record Payment modal submit
  const handleOpenRecordPayment = (proj: ProjectRecord) => {
    const summary = calculateProjectBillingSummary(proj);
    setPaymentModalProject(proj);
    setPaymentAmountInput(String(summary.balanceDue > 0 ? summary.balanceDue : 0));
    setPaymentModeInput(proj.paymentMode || 'UPI');
    setPaymentRefInput(proj.transactionRef || '');
  };

  const handleSubmitRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModalProject) return;
    const amount = Math.max(0, Number(paymentAmountInput) || 0);
    if (amount <= 0) {
      onNotify('Enter a valid payment amount greater than zero.', 'error');
      return;
    }
    onRecordPayment(paymentModalProject.id, {
      amountInr: amount,
      paymentMode: paymentModeInput,
      transactionRef: paymentRefInput.trim(),
    });
    setPaymentModalProject(null);
  };

  const effectivePrintProject = printTargetProject ?? activeProject;

  return (
    <div data-testid="admin-billing-workspace" className="w-full">
      {/* Main Interactive Screen Shell (hidden during native browser print) */}
      <div className="no-print max-w-[1600px] mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
        {/* Top Module Header & Segmented Sub-View Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/[0.08]">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-amber-600 dark:text-amber-400">
              Commercial Operations · Multi-Currency Billing
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-0.5">
              Enterprise Billing &amp; Service Rate Catalog
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="Billing module views"
            className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#0B0B0E] border border-slate-200 dark:border-white/[0.08] self-start lg:self-auto"
          >
            {(
              [
                { id: 'composer', label: 'Invoicing & Settlements', icon: Receipt },
                { id: 'catalog', label: 'Service Rate Catalog', icon: BookOpen, count: activeCatalogServices.length },
                { id: 'ledger', label: 'Client Billing Ledger', icon: Table2, count: projects.length },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = subView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`billing-subtab-${tab.id}`}
                  onClick={() => setSubView(tab.id)}
                  className={`h-8 px-3 sm:px-3.5 inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-amber-500 text-black shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                  {'count' in tab && (
                    <span
                      className={`font-mono text-[10px] px-1.5 rounded tabular-nums ${
                        active
                          ? 'bg-black/20 text-black'
                          : 'bg-slate-200/80 dark:bg-white/[0.08] text-slate-600 dark:text-zinc-300'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ====================================================================
            SUB-VIEW 1: INVOICING & SETTLEMENTS
        ==================================================================== */}
        {subView === 'composer' && (
          <div className="space-y-4">
            {/* Sticky-Style Action Strip */}
            <div className="p-3.5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {activeProject.id}
                </span>
                <span className="text-slate-400 dark:text-zinc-600">·</span>
                <span className="font-medium text-slate-600 dark:text-zinc-300">
                  {activeProject.documentType || 'Commercial Invoice'}
                </span>
                <span className="text-slate-400 dark:text-zinc-600">·</span>
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    isSavedInDb
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {isSavedInDb ? 'Saved in Ledger' : 'Unsaved Draft'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onCreateNewInvoice}
                  data-testid="billing-new-invoice-btn"
                  className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 text-xs font-semibold text-slate-800 dark:text-zinc-200 transition-colors"
                >
                  <FilePlus2 className="w-3.5 h-3.5 text-amber-500" />
                  <span>New Draft</span>
                </button>
                <button
                  type="button"
                  onClick={onSaveActiveProject}
                  data-testid="billing-save-invoice-btn"
                  className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save to Ledger</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintCommercialDocument(activeProject)}
                  data-testid="billing-print-invoice-btn"
                  className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-black hover:opacity-90 text-xs font-semibold transition-opacity"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Document</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleExportPdf(activeProject)}
                  disabled={exportingProjectId === activeProject.id}
                  data-testid="billing-export-pdf-btn"
                  className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 text-xs font-semibold text-slate-800 dark:text-zinc-200 transition-colors disabled:opacity-50"
                >
                  {exportingProjectId === activeProject.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
                  ) : (
                    <Download className="w-3.5 h-3.5 text-amber-500" />
                  )}
                  <span>Export PDF</span>
                </button>
              </div>
            </div>

            {/* Two-Column Split: Composer Controls + Live Print Sheet Preview */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              {/* Left 7 Columns: Commercial Composer */}
              <div className="xl:col-span-7 space-y-4">
                {/* 1. Link Client Intake + Document Controls */}
                <section className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/[0.06]">
                    <div className="flex items-center gap-2">
                      <Link2 className="w-4 h-4 text-amber-500" />
                      <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                        Document Classification &amp; Client Binding
                      </h2>
                    </div>
                    <div className="w-full sm:w-72">
                      <select
                        aria-label="Link to Client Intake"
                        data-testid="billing-link-intake-select"
                        value={activeProject.linkedRequestId || ''}
                        onChange={(e) => handleLinkIntakeRequest(e.target.value)}
                        className={INPUT_CLASS}
                      >
                        <option value="">Link Synced Client Intake ({requests.length})…</option>
                        {requests.map((r) => (
                          <option key={r.requestId} value={r.requestId}>
                            {r.requestId} · {r.payload.businessName || r.payload.fullName || 'Client'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="sm:col-span-2">
                      <label className={LABEL_CLASS}>Document Type</label>
                      <select
                        data-testid="billing-doc-type-select"
                        value={activeProject.documentType || 'Commercial Invoice'}
                        onChange={(e) =>
                          patchActiveProject({
                            documentType: e.target.value as CommercialDocumentType,
                          })
                        }
                        className={INPUT_CLASS}
                      >
                        {COMMERCIAL_DOCUMENT_TYPES.map((dt) => (
                          <option key={dt} value={dt}>
                            {dt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Sequence ID</label>
                      <input
                        type="text"
                        value={activeProject.id}
                        onChange={(e) => patchActiveProject({ id: e.target.value })}
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Payment Terms</label>
                      <select
                        value={activeProject.paymentTerms || 'Due on Receipt'}
                        onChange={(e) => {
                          const terms = e.target.value as PaymentTermsOption;
                          patchActiveProject({
                            paymentTerms: terms,
                            dueDate: computeDueDateFromTerms(activeProject.invoiceDate, terms),
                          });
                        }}
                        className={INPUT_CLASS}
                      >
                        {PAYMENT_TERMS_OPTIONS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Issue Date</label>
                      <input
                        type="date"
                        value={activeProject.invoiceDate}
                        onChange={(e) =>
                          patchActiveProject({
                            invoiceDate: e.target.value,
                            dueDate: computeDueDateFromTerms(
                              e.target.value,
                              activeProject.paymentTerms || 'Due on Receipt'
                            ),
                          })
                        }
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Due Date</label>
                      <input
                        type="date"
                        value={activeProject.dueDate || activeProject.invoiceDate}
                        onChange={(e) => patchActiveProject({ dueDate: e.target.value })}
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Business / Organization</label>
                      <input
                        type="text"
                        value={activeProject.businessName}
                        onChange={(e) => patchActiveProject({ businessName: e.target.value })}
                        placeholder="Client Organization"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Authorized Contact</label>
                      <input
                        type="text"
                        value={activeProject.clientName}
                        onChange={(e) => patchActiveProject({ clientName: e.target.value })}
                        placeholder="Primary Contact Name"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Mobile / Phone</label>
                      <input
                        type="text"
                        value={activeProject.clientPhone}
                        onChange={(e) => patchActiveProject({ clientPhone: e.target.value })}
                        placeholder="+91 98XXXXXXXX"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Client Email</label>
                      <input
                        type="email"
                        value={activeProject.clientEmail}
                        onChange={(e) => patchActiveProject({ clientEmail: e.target.value })}
                        placeholder="billing@client.com"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>GSTIN / Tax ID (Optional)</label>
                      <input
                        type="text"
                        value={activeProject.clientTaxId}
                        onChange={(e) => patchActiveProject({ clientTaxId: e.target.value })}
                        placeholder="29ABCDE1234F1Z5"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Project / Domain</label>
                      <input
                        type="text"
                        value={activeProject.domainName}
                        onChange={(e) => patchActiveProject({ domainName: e.target.value })}
                        placeholder="clientdomain.in"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                  </div>
                </section>

                {/* 2. Billable Line Items + 1-Click Service Rate Catalog Insertion */}
                <section className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] space-y-3.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/[0.06]">
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Billable Line Items
                    </h2>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label="Insert service from catalog"
                        data-testid="billing-quick-catalog-select"
                        value={quickCatalogId}
                        onChange={(e) => {
                          const picked = activeCatalogServices.find((s) => s.id === e.target.value);
                          if (picked) {
                            handleInsertCatalogService(picked);
                          }
                          setQuickCatalogId('');
                        }}
                        className="h-8 px-2.5 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-amber-500"
                      >
                        <option value="">+ Insert from Service Rate Catalog…</option>
                        {activeCatalogServices.map((svc) => (
                          <option key={svc.id} value={svc.id}>
                            {svc.name} · {formatINR(svc.defaultPriceInr)} ({svc.billingCycle || 'One-Time'})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleAddBlankLineItem}
                        data-testid="billing-add-custom-line-btn"
                        className="h-8 px-2.5 inline-flex items-center gap-1 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-700 dark:text-amber-400 hover:bg-amber-500/25 text-xs font-semibold transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Custom Item</span>
                      </button>
                    </div>
                  </div>

                  {/* Line Item Rows */}
                  <div className="space-y-2">
                    <div className="hidden sm:grid sm:grid-cols-12 gap-2 px-1 text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-500">
                      <div className="col-span-5">Service / Deliverable Description</div>
                      <div className="col-span-2">SAC / HSN</div>
                      <div className="col-span-1 text-right">Qty</div>
                      <div className="col-span-2 text-right">Rate (₹)</div>
                      <div className="col-span-2 text-right">Amount (₹)</div>
                    </div>

                    {activeProject.lineItems.map((item, idx) => {
                      const lineTotal = Math.max(0, item.quantity) * Math.max(0, item.rate);
                      return (
                        <div
                          key={item.id}
                          className="grid grid-cols-12 gap-2 items-center p-2 rounded-lg bg-slate-50/70 dark:bg-[#0D0D10] border border-slate-200/80 dark:border-white/[0.06]"
                        >
                          <div className="col-span-12 sm:col-span-5">
                            <input
                              type="text"
                              aria-label={`Line item ${idx + 1} description`}
                              value={item.description}
                              onChange={(e) =>
                                handleUpdateLineItem(item.id, 'description', e.target.value)
                              }
                              placeholder="Formal service line-item description"
                              className={INPUT_CLASS}
                            />
                          </div>
                          <div className="col-span-4 sm:col-span-2">
                            <input
                              type="text"
                              aria-label={`Line item ${idx + 1} SAC code`}
                              value={item.sacCode || ''}
                              onChange={(e) =>
                                handleUpdateLineItem(item.id, 'sacCode', e.target.value)
                              }
                              placeholder="998314"
                              className={`${INPUT_CLASS} font-mono`}
                            />
                          </div>
                          <div className="col-span-3 sm:col-span-1">
                            <input
                              type="number"
                              min={0}
                              step="1"
                              aria-label={`Line item ${idx + 1} quantity`}
                              value={item.quantity}
                              onChange={(e) =>
                                handleUpdateLineItem(item.id, 'quantity', e.target.value)
                              }
                              className={`${INPUT_CLASS} font-mono text-right tabular-nums px-2`}
                            />
                          </div>
                          <div className="col-span-5 sm:col-span-2">
                            <input
                              type="number"
                              min={0}
                              step="100"
                              aria-label={`Line item ${idx + 1} rate`}
                              value={item.rate}
                              onChange={(e) =>
                                handleUpdateLineItem(item.id, 'rate', e.target.value)
                              }
                              className={`${INPUT_CLASS} font-mono text-right tabular-nums`}
                            />
                          </div>
                          <div className="col-span-12 sm:col-span-2 flex items-center justify-end gap-1.5">
                            <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                              {formatINR(lineTotal)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveLineItem(item.id)}
                              aria-label="Remove line item"
                              className="p-1.5 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* 3. Tax (GST), Discount, Settlement & Multi-Currency Controls */}
                <section className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/[0.06]">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-amber-500" />
                      <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                        Taxation, Settlements &amp; Multi-Currency FX Engine
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={onRefreshFx}
                      disabled={isRefreshingFx}
                      className="h-7 px-2.5 inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] text-[11px] font-medium text-slate-700 dark:text-zinc-300 hover:border-amber-500/50 transition-colors"
                    >
                      <RefreshCw className={`w-3 h-3 ${isRefreshingFx ? 'animate-spin' : ''}`} />
                      <span>Refresh FX</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {/* GST Rate */}
                    <div>
                      <label className={LABEL_CLASS}>GST / Tax Rate (%)</label>
                      <div className="flex items-center gap-1.5">
                        <select
                          data-testid="billing-gst-rate-select"
                          value={
                            GST_RATE_PRESETS.includes(activeProject.gstRatePercent as 0 | 5 | 12 | 18 | 28)
                              ? String(activeProject.gstRatePercent)
                              : 'custom'
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val !== 'custom') {
                              patchActiveProject({ gstRatePercent: Number(val) });
                            }
                          }}
                          className={`${INPUT_CLASS} font-mono`}
                        >
                          {GST_RATE_PRESETS.map((rate) => (
                            <option key={rate} value={rate}>
                              {rate === 0 ? '0% (No GST)' : `${rate}% GST`}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* GST Split Mode */}
                    <div>
                      <label className={LABEL_CLASS}>GST Tax Split</label>
                      <select
                        data-testid="billing-gst-mode-select"
                        disabled={(activeProject.gstRatePercent ?? 0) <= 0}
                        value={activeProject.gstMode || 'cgst_sgst'}
                        onChange={(e) =>
                          patchActiveProject({ gstMode: e.target.value as GstMode })
                        }
                        className={`${INPUT_CLASS} disabled:opacity-40`}
                      >
                        <option value="cgst_sgst">CGST + SGST (Intra-State)</option>
                        <option value="igst">IGST (Inter-State)</option>
                      </select>
                    </div>

                    {/* Discount Type & Value */}
                    <div>
                      <label className={LABEL_CLASS}>Discount</label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={0}
                          max={activeProject.discountType === 'percent' ? 100 : undefined}
                          data-testid="billing-discount-input"
                          value={activeProject.discount}
                          onChange={(e) =>
                            patchActiveProject({
                              discount: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className={`${INPUT_CLASS} font-mono tabular-nums`}
                        />
                        <button
                          type="button"
                          data-testid="billing-discount-type-toggle"
                          onClick={() =>
                            patchActiveProject({
                              discountType:
                                activeProject.discountType === 'percent' ? 'amount' : 'percent',
                            })
                          }
                          className="h-9 px-2.5 rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.1] font-mono text-xs font-bold text-amber-600 dark:text-amber-400 shrink-0"
                        >
                          {activeProject.discountType === 'percent' ? '%' : '₹'}
                        </button>
                      </div>
                    </div>

                    {/* Advance / Paid */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] font-medium text-slate-600 dark:text-zinc-400">
                          Advance / Paid (₹)
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            patchActiveProject({ amountPaid: activeMc.grandTotal })
                          }
                          className="text-[10px] font-mono font-semibold text-amber-600 dark:text-amber-400 hover:underline"
                        >
                          Full
                        </button>
                      </div>
                      <input
                        type="number"
                        min={0}
                        data-testid="billing-amount-paid-input"
                        value={activeProject.amountPaid}
                        onChange={(e) =>
                          patchActiveProject({
                            amountPaid: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className={`${INPUT_CLASS} font-mono tabular-nums`}
                      />
                    </div>

                    {/* Payment Mode */}
                    <div>
                      <label className={LABEL_CLASS}>Payment Mode</label>
                      <select
                        value={activeProject.paymentMode}
                        onChange={(e) =>
                          patchActiveProject({ paymentMode: e.target.value as PaymentMode })
                        }
                        className={INPUT_CLASS}
                      >
                        {PAYMENT_MODES.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* UTR / UPI Ref */}
                    <div>
                      <label className={LABEL_CLASS}>UTR / UPI Transaction Ref</label>
                      <input
                        type="text"
                        data-testid="billing-utr-ref-input"
                        value={activeProject.transactionRef || ''}
                        onChange={(e) =>
                          patchActiveProject({ transactionRef: e.target.value })
                        }
                        placeholder="e.g. UPI412398765432"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>

                    {/* Currency */}
                    <div>
                      <label className={LABEL_CLASS}>Settlement Currency</label>
                      <select
                        data-testid="billing-currency-select"
                        value={activeProject.currencyCode}
                        onChange={(e) =>
                          handleCurrencyChange(e.target.value as CurrencyCode)
                        }
                        className={`${INPUT_CLASS} font-mono`}
                      >
                        {SUPPORTED_CURRENCIES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.code} ({c.symbol}) — {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* FX Markup */}
                    <div>
                      <label className={LABEL_CLASS}>FX Markup (%)</label>
                      <input
                        type="number"
                        min={0}
                        max={25}
                        step="0.5"
                        disabled={!isForeign}
                        value={activeProject.exchangeMarkupPercent}
                        onChange={(e) =>
                          patchActiveProject({
                            exchangeMarkupPercent: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className={`${INPUT_CLASS} font-mono tabular-nums disabled:opacity-40`}
                      />
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <label className={LABEL_CLASS}>Commercial Notes / Settlement Remarks</label>
                    <textarea
                      rows={2}
                      value={activeProject.notes}
                      onChange={(e) => patchActiveProject({ notes: e.target.value })}
                      placeholder="Milestone terms, deliverable reference, or bank remittance note…"
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>

                  {/* Financial Summary Strip */}
                  <div className="pt-3 border-t border-slate-200 dark:border-white/[0.06] grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <div className="text-[10px] font-mono uppercase text-slate-500 dark:text-zinc-500">
                        Taxable Value
                      </div>
                      <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                        {isForeign
                          ? formatMoney(activeMc.convertedTaxableAmount, activeMc.currencyCode)
                          : formatINR(activeMc.taxableAmount)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-mono uppercase text-slate-500 dark:text-zinc-500">
                        GST ({activeMc.gstRatePercent}%)
                      </div>
                      <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                        {isForeign
                          ? formatMoney(activeMc.convertedGstAmount, activeMc.currencyCode)
                          : formatINR(activeMc.gstAmount)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-mono uppercase text-slate-500 dark:text-zinc-500">
                        Grand Total
                      </div>
                      <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                        {isForeign
                          ? formatMoney(activeMc.convertedGrandTotal, activeMc.currencyCode)
                          : formatINR(activeMc.grandTotal)}
                      </div>
                      {isForeign && (
                        <div className="font-mono text-[10px] text-slate-500 dark:text-zinc-400 tabular-nums">
                          Base {formatINR(activeMc.grandTotal)}
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="text-[10px] font-mono uppercase text-amber-600 dark:text-amber-400">
                        Net Payable
                      </div>
                      <div
                        data-testid="billing-net-payable-display"
                        className="font-mono text-sm font-bold text-amber-600 dark:text-amber-400 tabular-nums mt-0.5"
                      >
                        {isForeign
                          ? formatMoney(activeMc.convertedBalanceDue, activeMc.currencyCode)
                          : formatINR(activeMc.balanceDue)}
                      </div>
                    </div>
                  </div>
                  <div
                    data-testid="billing-amount-in-words"
                    className="text-[11px] font-mono text-slate-600 dark:text-zinc-400 pt-2 border-t border-slate-200/70 dark:border-white/[0.05]"
                  >
                    <span className="uppercase text-slate-400 dark:text-zinc-500 mr-1.5">In Words:</span>
                    <span className="text-slate-800 dark:text-zinc-200 font-medium">{netWords}</span>
                  </div>
                  {isForeign && (
                    <div className="text-[10px] font-mono text-slate-500 dark:text-zinc-500">
                      FX Rate: 1 {activeMc.currencyCode} ≈{' '}
                      {formatInrPerUnit(activeMc.currencyCode, activeMc.baseRate)}
                      {activeMc.markupPercent > 0
                        ? ` · Markup +${activeMc.markupPercent.toFixed(1)}%`
                        : ''}
                    </div>
                  )}
                </section>
              </div>

              {/* Right 5 Columns: Live Scaled Print-Ready Commercial Sheet */}
              <div className="xl:col-span-5">
                <div className="rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] overflow-hidden sticky top-20">
                  <div className="px-4 py-2.5 border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Live Commercial Print Preview
                    </span>
                    <span className="font-mono text-[10px] text-slate-500 dark:text-zinc-400">
                      {paperSpec.label} · {Math.round(previewScale * 100)}%
                    </span>
                  </div>
                  <div
                    ref={previewWrapRef}
                    className="p-3 bg-slate-200/80 dark:bg-[#050507] overflow-hidden flex justify-center"
                  >
                    <div
                      style={{
                        width: `${paperSpec.layoutWidthPx * previewScale}px`,
                        height: `${paperSpec.layoutHeightPx * previewScale}px`,
                        position: 'relative',
                      }}
                    >
                      <div
                        style={{
                          width: `${paperSpec.layoutWidthPx}px`,
                          height: `${paperSpec.layoutHeightPx}px`,
                          transform: `scale(${previewScale})`,
                          transformOrigin: 'top left',
                        }}
                        className="shadow-xl"
                      >
                        <Page2Invoice
                          profile={profile}
                          project={activeProject}
                          stampMarginMm={stampMarginMm}
                          binderPageIndex={1}
                          binderTotalPages={1}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            SUB-VIEW 2: INTEGRATED SERVICE RATE CATALOG
        ==================================================================== */}
        {subView === 'catalog' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 flex-1">
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Search service, SAC code, description…"
                    className={`${INPUT_CLASS} pl-8`}
                  />
                </div>
                <select
                  value={catalogCategory}
                  onChange={(e) => setCatalogCategory(e.target.value)}
                  className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-800 dark:text-zinc-200"
                >
                  <option value="All">All Categories</option>
                  {SERVICE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-zinc-400 cursor-pointer select-none px-2">
                  <input
                    type="checkbox"
                    checked={showArchivedServices}
                    onChange={(e) => setShowArchivedServices(e.target.checked)}
                    className="rounded border-slate-300 dark:border-zinc-700 accent-amber-500"
                  />
                  <span>Show Archived</span>
                </label>
              </div>

              <button
                type="button"
                onClick={handleOpenNewService}
                data-testid="catalog-add-service-btn"
                className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold transition-colors shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Billable Service</span>
              </button>
            </div>

            {/* Add / Edit Service Inline Form */}
            {catalogFormOpen && (
              <form
                onSubmit={handleSaveCatalogService}
                className="p-5 rounded-xl bg-white dark:bg-[#09090B] border border-amber-500/40 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {catalogDraft.id ? 'Modify Catalog Service' : 'Register New Billable Service'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCatalogFormOpen(false)}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <div className="lg:col-span-2">
                    <label className={LABEL_CLASS}>Service Title *</label>
                    <input
                      type="text"
                      required
                      value={catalogDraft.name}
                      onChange={(e) =>
                        setCatalogDraft({ ...catalogDraft, name: e.target.value })
                      }
                      placeholder="e.g. Annual Maintenance Contract (AMC)"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Category</label>
                    <select
                      value={catalogDraft.category}
                      onChange={(e) =>
                        setCatalogDraft({
                          ...catalogDraft,
                          category: e.target.value,
                        })
                      }
                      className={INPUT_CLASS}
                    >
                      {SERVICE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Billing Cycle</label>
                    <select
                      value={catalogDraft.billingCycle}
                      onChange={(e) =>
                        setCatalogDraft({
                          ...catalogDraft,
                          billingCycle: e.target.value as ServiceBillingCycle,
                        })
                      }
                      className={INPUT_CLASS}
                    >
                      {SERVICE_CYCLES.map((cy) => (
                        <option key={cy} value={cy}>
                          {cy}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={LABEL_CLASS}>Rate (₹ INR)</label>
                      <input
                        type="number"
                        min={0}
                        step="100"
                        value={catalogDraft.defaultPriceInr}
                        onChange={(e) =>
                          setCatalogDraft({
                            ...catalogDraft,
                            defaultPriceInr: e.target.value,
                          })
                        }
                        className={`${INPUT_CLASS} font-mono tabular-nums`}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>SAC / HSN</label>
                      <input
                        type="text"
                        value={catalogDraft.sacCode}
                        onChange={(e) =>
                          setCatalogDraft({ ...catalogDraft, sacCode: e.target.value })
                        }
                        placeholder="998314"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-5">
                    <label className={LABEL_CLASS}>Formal Line-Item Description</label>
                    <input
                      type="text"
                      value={catalogDraft.description}
                      onChange={(e) =>
                        setCatalogDraft({ ...catalogDraft, description: e.target.value })
                      }
                      placeholder="Scope summary printed on commercial proposals and invoices"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setCatalogFormOpen(false)}
                    className="h-9 px-3.5 rounded-lg bg-slate-100 dark:bg-[#141418] text-xs font-semibold text-slate-700 dark:text-zinc-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="h-9 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold"
                  >
                    {catalogDraft.id ? 'Save Changes' : 'Add Service'}
                  </button>
                </div>
              </form>
            )}

            {/* Catalog Rate Table */}
            <div className="rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#0D0D10] text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-500">
                      <th className="py-3 px-4">Service &amp; Formal Description</th>
                      <th className="py-3 px-3">Category · Cycle</th>
                      <th className="py-3 px-3">SAC/HSN</th>
                      <th className="py-3 px-3 text-right">Standard Rate</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
                    {filteredCatalog.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-slate-500 dark:text-zinc-500"
                        >
                          No services match the current filter.
                        </td>
                      </tr>
                    ) : (
                      filteredCatalog.map((svc) => (
                        <tr
                          key={svc.id}
                          className={`hover:bg-slate-50/60 dark:hover:bg-white/[0.02] transition-colors ${
                            svc.archived ? 'opacity-55' : ''
                          }`}
                        >
                          <td className="py-3 px-4 max-w-md">
                            <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                              <span>{svc.name}</span>
                              {svc.archived && (
                                <span className="font-mono text-[10px] uppercase text-slate-400">
                                  Archived
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 line-clamp-1">
                              {svc.description || '—'}
                            </div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap text-slate-600 dark:text-zinc-300">
                            {svc.category} · <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">{svc.billingCycle || 'One-Time'}</span>
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-600 dark:text-zinc-400 tabular-nums">
                            {svc.sacCode || '998314'}
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                            {formatINR(svc.defaultPriceInr)}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              {!svc.archived && (
                                <button
                                  type="button"
                                  onClick={() => handleInsertCatalogService(svc, true)}
                                  className="h-7 px-2.5 inline-flex items-center gap-1 rounded-md bg-amber-500/15 border border-amber-500/35 text-amber-700 dark:text-amber-400 hover:bg-amber-500/25 text-[11px] font-semibold"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>Insert</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleEditService(svc)}
                                title="Edit service"
                                className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleArchiveService(svc.id)}
                                title={svc.archived ? 'Restore service' : 'Archive service'}
                                className="p-1.5 rounded-md text-slate-500 hover:text-amber-500 hover:bg-amber-500/10"
                              >
                                {svc.archived ? (
                                  <ArchiveRestore className="w-3.5 h-3.5" />
                                ) : (
                                  <Archive className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteService(svc.id)}
                                title="Delete service"
                                className="p-1.5 rounded-md text-slate-500 hover:text-rose-500 hover:bg-rose-500/10"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            SUB-VIEW 3: CLIENT BILLING LEDGER
        ==================================================================== */}
        {subView === 'ledger' && (
          <div className="space-y-4">
            {/* 4-Metric Financial KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  label: 'Gross Billed Volume',
                  value: formatINR(ledgerKpis.totalGrossRevenue),
                  meta: `${projects.length} records`,
                },
                {
                  label: 'Realized Collections',
                  value: formatINR(ledgerKpis.totalCollected),
                  meta: `${settledCount} settled`,
                  accent: 'text-emerald-600 dark:text-emerald-400',
                },
                {
                  label: 'Pending Receivables',
                  value: formatINR(ledgerKpis.totalPendingBalance),
                  meta: `${projects.length - settledCount} open`,
                  accent: 'text-amber-600 dark:text-amber-400',
                },
                {
                  label: 'Collection Realization',
                  value:
                    ledgerKpis.totalGrossRevenue > 0
                      ? `${Math.round((ledgerKpis.totalCollected / ledgerKpis.totalGrossRevenue) * 100)}%`
                      : '0%',
                  meta: 'Base INR ledger',
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="p-4 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08]"
                >
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-500">
                    {kpi.label}
                  </div>
                  <div
                    className={`font-mono text-xl font-bold tabular-nums mt-1 ${
                      kpi.accent || 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {kpi.value}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-500 mt-0.5">
                    {kpi.meta}
                  </div>
                </div>
              ))}
            </div>

            {/* Filter Toolbar */}
            <div className="p-3.5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2 flex-1">
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={ledgerSearch}
                    onChange={(e) => setLedgerSearch(e.target.value)}
                    placeholder="Search invoice #, client, domain, UTR ref…"
                    className={`${INPUT_CLASS} pl-8`}
                  />
                </div>
                <select
                  value={ledgerStatusFilter}
                  onChange={(e) =>
                    setLedgerStatusFilter(
                      e.target.value as 'All' | ProjectRecord['paymentStatus']
                    )
                  }
                  className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-800 dark:text-zinc-200"
                >
                  <option value="All">All Statuses</option>
                  <option value="Paid in Full">Paid in Full</option>
                  <option value="Partial / Advance Paid">Partial / Advance Paid</option>
                  <option value="Unpaid">Unpaid</option>
                </select>
                <select
                  value={ledgerDocTypeFilter}
                  onChange={(e) =>
                    setLedgerDocTypeFilter(
                      e.target.value as 'All' | CommercialDocumentType
                    )
                  }
                  className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-800 dark:text-zinc-200"
                >
                  <option value="All">All Document Types</option>
                  {COMMERCIAL_DOCUMENT_TYPES.map((dt) => (
                    <option key={dt} value={dt}>
                      {dt}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  onCreateNewInvoice();
                  setSubView('composer');
                }}
                className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Invoice</span>
              </button>
            </div>

            {/* Client Billing Ledger Table */}
            <div className="rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#0D0D10] text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-500">
                      <th className="py-3 px-4">Document #</th>
                      <th className="py-3 px-3">Client / Organization</th>
                      <th className="py-3 px-3">Issued / Due</th>
                      <th className="py-3 px-3 text-right">Grand Total</th>
                      <th className="py-3 px-3 text-right">Balance Due</th>
                      <th className="py-3 px-3">Settlement</th>
                      <th className="py-3 px-4 text-right">Commercial Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
                    {filteredLedgerProjects.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-10 text-center text-slate-500 dark:text-zinc-500"
                        >
                          No billing ledger records match the active filter.
                        </td>
                      </tr>
                    ) : (
                      filteredLedgerProjects.map((proj) => {
                        const mc = calculateProjectMultiCurrencyBilling(proj);
                        const foreign = mc.currencyCode !== 'INR';
                        const statusColor =
                          proj.paymentStatus === 'Paid in Full'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : proj.paymentStatus === 'Partial / Advance Paid'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-rose-600 dark:text-rose-400';

                        return (
                          <tr
                            key={proj.id}
                            className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02] transition-colors"
                          >
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="font-mono font-bold text-slate-900 dark:text-white">
                                {proj.id}
                              </div>
                              <div className="text-[10.5px] text-slate-500 dark:text-zinc-400">
                                {proj.documentType || 'Commercial Invoice'}
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-semibold text-slate-900 dark:text-white">
                                {proj.businessName || proj.clientName || 'Untitled Client'}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-zinc-400 font-mono">
                                {proj.domainName || proj.clientPhone || '—'}
                                {proj.linkedRequestId ? ` · ${proj.linkedRequestId}` : ''}
                              </div>
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap font-mono text-[11px] text-slate-600 dark:text-zinc-400 tabular-nums">
                              <div>{formatDateIN(proj.invoiceDate)}</div>
                              <div className="text-[10px] text-slate-400 dark:text-zinc-500">
                                Due {formatDateIN(proj.dueDate || proj.invoiceDate)}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right whitespace-nowrap font-mono tabular-nums">
                              <div className="font-bold text-slate-900 dark:text-white">
                                {foreign
                                  ? formatMoney(mc.convertedGrandTotal, mc.currencyCode)
                                  : formatINR(mc.grandTotal)}
                              </div>
                              {foreign && (
                                <div className="text-[10px] text-slate-500 dark:text-zinc-500">
                                  {formatINR(mc.grandTotal)}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3 text-right whitespace-nowrap font-mono font-semibold text-slate-800 dark:text-zinc-200 tabular-nums">
                              {foreign
                                ? formatMoney(mc.convertedBalanceDue, mc.currencyCode)
                                : formatINR(mc.balanceDue)}
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              <div className={`font-mono text-[11px] font-semibold ${statusColor}`}>
                                {proj.paymentStatus}
                              </div>
                              <div className="text-[10px] font-mono text-slate-500 dark:text-zinc-500 truncate max-w-[140px]">
                                {proj.transactionRef || proj.paymentMode}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onChangeActiveProject(proj);
                                    setSubView('composer');
                                  }}
                                  title="Edit in composer"
                                  className="h-7 px-2 inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-[#141418] text-slate-700 dark:text-zinc-200 hover:border-amber-500/50 border border-slate-200 dark:border-white/[0.08] text-[11px] font-medium"
                                >
                                  <Edit3 className="w-3 h-3" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handlePrintCommercialDocument(proj)}
                                  title="Print white commercial document"
                                  className="p-1.5 rounded-md text-slate-600 dark:text-zinc-300 hover:text-amber-500 hover:bg-amber-500/10"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleExportPdf(proj)}
                                  disabled={exportingProjectId === proj.id}
                                  title="Export commercial PDF"
                                  className="p-1.5 rounded-md text-slate-600 dark:text-zinc-300 hover:text-amber-500 hover:bg-amber-500/10 disabled:opacity-40"
                                >
                                  {exportingProjectId === proj.id ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <Download className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenRecordPayment(proj)}
                                  title="Record payment remittance"
                                  className="p-1.5 rounded-md text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10"
                                >
                                  <CreditCard className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDuplicateProject(proj);
                                    setSubView('composer');
                                  }}
                                  title="Duplicate invoice"
                                  className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTargetId(proj.id)}
                                  title="Delete record"
                                  className="p-1.5 rounded-md text-slate-500 hover:text-rose-500 hover:bg-rose-500/10"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Record Payment Modal */}
      {paymentModalProject && (
        <div
          role="dialog"
          aria-modal="true"
          className="no-print fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSubmitRecordPayment}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Settlement Remittance · {paymentModalProject.id}
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  Record Client Payment
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPaymentModalProject(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-black border border-slate-200 dark:border-white/[0.06] text-xs flex items-center justify-between">
              <span className="text-slate-600 dark:text-zinc-400">
                {paymentModalProject.businessName || paymentModalProject.clientName}
              </span>
              <span className="font-mono font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                Due {formatINR(calculateProjectBillingSummary(paymentModalProject).balanceDue)}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className={LABEL_CLASS}>Amount Received (₹ INR) *</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={paymentAmountInput}
                  onChange={(e) => setPaymentAmountInput(e.target.value)}
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Payment Channel</label>
                <select
                  value={paymentModeInput}
                  onChange={(e) => setPaymentModeInput(e.target.value as PaymentMode)}
                  className={INPUT_CLASS}
                >
                  {PAYMENT_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>UTR / UPI Transaction Reference</label>
                <input
                  type="text"
                  value={paymentRefInput}
                  onChange={(e) => setPaymentRefInput(e.target.value)}
                  placeholder="UTR / IMPS / UPI Reference Number"
                  className={`${INPUT_CLASS} font-mono`}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPaymentModalProject(null)}
                className="h-9 px-3.5 rounded-lg bg-slate-100 dark:bg-[#141418] text-xs font-semibold text-slate-700 dark:text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-4 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Confirm Settlement</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirm Delete Ledger Record */}
      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="Delete Billing Record?"
        description={`Permanently delete ${deleteTargetId || 'this record'} from the commercial billing ledger? This cannot be undone.`}
        confirmLabel="Delete Record"
        destructive
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) {
            onDeleteProject(deleteTargetId);
          }
          setDeleteTargetId(null);
        }}
      />

      {/* Print-Only Crisp White Commercial Document Output */}
      <div className="hidden print:block">
        <div className="doc-preview-stack" data-paper-size={paperSize}>
          <div className="paper-sheet-frame" data-paper-size={paperSize}>
            <Page2Invoice
              profile={profile}
              project={effectivePrintProject}
              stampMarginMm={stampMarginMm}
              binderPageIndex={1}
              binderTotalPages={1}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
