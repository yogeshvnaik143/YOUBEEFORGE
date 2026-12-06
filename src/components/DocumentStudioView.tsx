import React, { useDeferredValue, useEffect, useRef, useState } from 'react';
import {
  Download,
  Eye,
  FileDown,
  Loader2,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import {
  HOSTING_OPTIONS,
  PAYMENT_MODE_OPTIONS,
  PROJECT_CATEGORY_OPTIONS,
  REGISTRAR_OPTIONS,
  SSL_STATUS_OPTIONS,
} from '../data/defaults';
import type {
  BillingLineItem,
  CurrencyCode,
  DocumentPageNumber,
  DocumentPreset,
  ExchangeRatesSnapshot,
  PaperSizeId,
  PaymentMode,
  PaymentStatus,
  PrintQualityMode,
  ProjectRecord,
  ProjectStatus,
  ServicePreset,
  SslStatus,
  StudioProfile,
} from '../types/studio';
import {
  buildPrintDocumentTitle,
  derivePaymentStatus,
  formatINR,
} from '../utils/billing';
import {
  calculateMultiCurrencyBilling,
  formatInrPerUnit,
  formatMoney,
  SUPPORTED_CURRENCIES,
} from '../utils/currency';
import {
  DOCUMENT_PAGES,
  DOCUMENT_PRESETS,
  getPresetPages,
  togglePageSelection,
} from '../utils/documents';
import { getPaperSizeSpec, PAPER_SIZES } from '../utils/paperSizes';
import { A4DocumentRenderer } from './A4Documents';

interface DocumentStudioViewProps {
  profile: StudioProfile;
  project: ProjectRecord;
  isSavedInDb: boolean;
  servicePresets: ServicePreset[];
  selectedPages: DocumentPageNumber[];
  stampMarginMm: number;
  paperSize: PaperSizeId;
  printQuality: PrintQualityMode;
  fxRates: ExchangeRatesSnapshot;
  isRefreshingFx: boolean;
  onRefreshFx: () => void;
  onChangeProject: (next: ProjectRecord) => void;
  onChangeSelectedPages: (pages: DocumentPageNumber[]) => void;
  onChangeStampMarginMm: (mm: number) => void;
  onChangePaperSize: (size: PaperSizeId) => void;
  onChangePrintQuality: (quality: PrintQualityMode) => void;
  onSaveProject: () => void;
  onPrint: () => void;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

export const DocumentStudioView: React.FC<DocumentStudioViewProps> = ({
  profile,
  project,
  isSavedInDb,
  servicePresets,
  selectedPages,
  stampMarginMm,
  paperSize,
  printQuality,
  fxRates,
  isRefreshingFx,
  onRefreshFx,
  onChangeProject,
  onChangeSelectedPages,
  onChangeStampMarginMm,
  onChangePaperSize,
  onChangePrintQuality,
  onSaveProject,
  onPrint,
  onNotify,
}) => {
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const [previewScale, setPreviewScale] = useState(0.68);
  const [pdfProgress, setPdfProgress] = useState<{ current: number; total: number } | null>(null);
  const [isExportingInvoicePdf, setIsExportingInvoicePdf] = useState(false);

  const deferredProject = useDeferredValue(project);
  const paperSpec = getPaperSizeSpec(paperSize);

  const mc = calculateMultiCurrencyBilling(
    project.lineItems,
    project.discount,
    project.amountPaid,
    project.currencyCode,
    project.exchangeRateToInr,
    project.exchangeMarkupPercent
  );
  const isForeign = mc.currencyCode !== 'INR';

  useEffect(() => {
    const el = previewContainerRef.current;
    if (!el) return;

    const updateScale = () => {
      const availableWidth = el.clientWidth - 28;
      if (availableWidth <= 0) return;
      const next = Math.min(0.95, Math.max(0.28, availableWidth / paperSpec.widthPx));
      setPreviewScale(next);
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, [paperSpec.widthPx]);

  const updateField = <K extends keyof ProjectRecord>(key: K, value: ProjectRecord[K]) => {
    onChangeProject({
      ...project,
      [key]: value,
    });
  };

  const handleCurrencyChange = (nextCurrency: CurrencyCode) => {
    const liveRate = fxRates.rates[nextCurrency] || 1;
    onChangeProject({
      ...project,
      currencyCode: nextCurrency,
      exchangeRateToInr: nextCurrency === 'INR' ? 1 : liveRate,
      exchangeMarkupPercent:
        nextCurrency === 'INR'
          ? 0
          : project.exchangeMarkupPercent > 0
          ? project.exchangeMarkupPercent
          : 2.5,
      manualRateOverride: false,
    });
  };

  const handleInrPerUnitOverride = (inrPerUnitValue: number) => {
    if (!Number.isFinite(inrPerUnitValue) || inrPerUnitValue <= 0) return;
    onChangeProject({
      ...project,
      exchangeRateToInr: 1 / inrPerUnitValue,
      manualRateOverride: true,
    });
  };

  const handleResetToLiveRate = () => {
    const liveRate = fxRates.rates[project.currencyCode] || 1;
    onChangeProject({
      ...project,
      exchangeRateToInr: project.currencyCode === 'INR' ? 1 : liveRate,
      manualRateOverride: false,
    });
  };

  const handleLineItemChange = (
    itemId: string,
    field: keyof BillingLineItem,
    value: string | number
  ) => {
    const nextItems = project.lineItems.map((item) => {
      if (item.id !== itemId) return item;
      if (field === 'description') {
        return { ...item, description: String(value) };
      }
      const numeric = Math.max(0, Number(value) || 0);
      return { ...item, [field]: numeric };
    });
    const nextBilling = calculateMultiCurrencyBilling(
      nextItems,
      project.discount,
      project.amountPaid,
      project.currencyCode,
      project.exchangeRateToInr,
      project.exchangeMarkupPercent
    );
    onChangeProject({
      ...project,
      lineItems: nextItems,
      paymentStatus: derivePaymentStatus(nextBilling.grandTotal, nextBilling.amountPaid),
    });
  };

  const handleAddBlankLineItem = () => {
    const nextItem: BillingLineItem = {
      id: `li-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      description: '',
      quantity: 1,
      rate: 0,
    };
    onChangeProject({
      ...project,
      lineItems: [...project.lineItems, nextItem],
    });
  };

  const handleInsertServicePreset = (preset: ServicePreset) => {
    const nextItem: BillingLineItem = {
      id: `li-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      description: preset.name,
      quantity: 1,
      rate: preset.defaultPriceInr,
    };
    const isSingleEmptyRow =
      project.lineItems.length === 1 &&
      !project.lineItems[0].description.trim() &&
      project.lineItems[0].rate === 0;
    const nextItems = isSingleEmptyRow ? [nextItem] : [...project.lineItems, nextItem];
    const nextBilling = calculateMultiCurrencyBilling(
      nextItems,
      project.discount,
      project.amountPaid,
      project.currencyCode,
      project.exchangeRateToInr,
      project.exchangeMarkupPercent
    );
    onChangeProject({
      ...project,
      lineItems: nextItems,
      paymentStatus: derivePaymentStatus(nextBilling.grandTotal, nextBilling.amountPaid),
    });
    onNotify(`Added "${preset.name}" (${formatINR(preset.defaultPriceInr)}) to bill.`);
  };

  const handleRemoveLineItem = (itemId: string) => {
    const nextItems = project.lineItems.filter((item) => item.id !== itemId);
    const nextBilling = calculateMultiCurrencyBilling(
      nextItems,
      project.discount,
      project.amountPaid,
      project.currencyCode,
      project.exchangeRateToInr,
      project.exchangeMarkupPercent
    );
    onChangeProject({
      ...project,
      lineItems: nextItems,
      paymentStatus: derivePaymentStatus(nextBilling.grandTotal, nextBilling.amountPaid),
    });
  };

  const handleDiscountChange = (rawVal: number) => {
    const nextDiscount = Math.max(0, rawVal || 0);
    const nextBilling = calculateMultiCurrencyBilling(
      project.lineItems,
      nextDiscount,
      project.amountPaid,
      project.currencyCode,
      project.exchangeRateToInr,
      project.exchangeMarkupPercent
    );
    onChangeProject({
      ...project,
      discount: nextDiscount,
      paymentStatus: derivePaymentStatus(nextBilling.grandTotal, nextBilling.amountPaid),
    });
  };

  const handleAmountPaidChange = (rawVal: number) => {
    const nextPaid = Math.max(0, rawVal || 0);
    onChangeProject({
      ...project,
      amountPaid: nextPaid,
      paymentStatus: derivePaymentStatus(mc.grandTotal, nextPaid),
    });
  };

  const handlePaymentStatusChange = (status: PaymentStatus) => {
    let nextPaid = project.amountPaid;
    if (status === 'Paid in Full') nextPaid = mc.grandTotal;
    else if (status === 'Unpaid') nextPaid = 0;
    onChangeProject({
      ...project,
      paymentStatus: status,
      amountPaid: nextPaid,
    });
  };

  const isPresetActive = (preset: DocumentPreset) =>
    preset.pages.length === selectedPages.length &&
    preset.pages.every((p, idx) => selectedPages[idx] === p);

  const jumpToPage = (pageNum: DocumentPageNumber) => {
    const target = previewContainerRef.current?.querySelector(
      `[data-page-number="${pageNum}"]`
    );
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDownloadSelectedPdf = async () => {
    if (
      !previewContainerRef.current ||
      selectedPages.length === 0 ||
      pdfProgress ||
      isExportingInvoicePdf
    ) {
      return;
    }

    setPdfProgress({ current: 1, total: selectedPages.length });
    try {
      const { exportDocumentSheetsToPdf } = await import('../utils/pdfExport');
      const filename = buildPrintDocumentTitle(project, profile.companyName);
      const count = await exportDocumentSheetsToPdf({
        container: previewContainerRef.current,
        filename,
        paperSize,
        quality: printQuality,
        onProgress: (current, total) => setPdfProgress({ current, total }),
      });
      const dpiLabel = printQuality === 'ultra' ? '300 DPI Ultra' : '200 DPI';
      onNotify(
        `Downloaded ${filename}.pdf (${count} ${paperSpec.shortLabel} ${count === 1 ? 'page' : 'pages'} · ${dpiLabel}).`
      );
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Unable to generate PDF document.',
        'error'
      );
    } finally {
      setPdfProgress(null);
    }
  };

  const handleDownloadInvoiceOnlyPdf = async () => {
    if (pdfProgress || isExportingInvoicePdf) return;
    setIsExportingInvoicePdf(true);
    try {
      const { exportCurrentInvoiceToPdf } = await import('../utils/pdfExport');
      const result = await exportCurrentInvoiceToPdf({
        project,
        profile,
        stampMarginMm,
        paperSize,
        quality: printQuality,
        container: previewContainerRef.current,
      });
      onNotify(
        `Downloaded ${paperSpec.shortLabel} invoice PDF (${result.filename}).`
      );
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Unable to generate invoice PDF.',
        'error'
      );
    } finally {
      setIsExportingInvoicePdf(false);
    }
  };

  const isCustomRegistrar =
    Boolean(project.registrar) && !REGISTRAR_OPTIONS.includes(project.registrar);
  const isCustomHosting =
    Boolean(project.hostingProvider) && !HOSTING_OPTIONS.includes(project.hostingProvider);

  const pageCount = selectedPages.length;
  const scaledHeightPx =
    pageCount > 0
      ? Math.ceil((paperSpec.heightPx * pageCount + (pageCount - 1) * 28) * previewScale)
      : 0;

  const inrPerForeignUnit =
    isForeign && mc.baseRate > 0 ? Number((1 / mc.baseRate).toFixed(2)) : 1;

  const inputClass =
    'w-full px-3 py-2 text-xs sm:text-sm bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 border border-slate-300 dark:border-[#1F1F1F] rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/25 focus:border-amber-500 transition-colors';
  const labelClass =
    'block text-[11px] font-medium text-slate-600 dark:text-zinc-400 mb-1';
  const cardClass =
    'bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl p-4 sm:p-5';

  return (
    <div className="max-w-[1600px] mx-auto px-3 sm:px-5 py-5">
      {/* Studio Workspace Header (Hidden When Printing) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200 dark:border-[#1F1F1F] no-print">
        <div className="min-w-0">
          <div className="text-xs text-slate-500 dark:text-zinc-400 font-mono">
            {project.id} · {isSavedInDb ? 'Saved in Database' : 'Unsaved Draft'} · {selectedPages.length}/20 {paperSpec.shortLabel} Sheets
          </div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white truncate mt-0.5">
            {project.websiteName || project.businessName || project.clientName || '20-Page Document & Billing Studio'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onSaveProject}
            data-testid="save-project-btn"
            className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-black bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSavedInDb ? 'Update Client' : 'Save Client'}</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            disabled={selectedPages.length === 0}
            data-testid="studio-print-btn"
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-900 dark:text-white bg-slate-100 dark:bg-[#121212] border border-slate-300 dark:border-[#1F1F1F] hover:border-amber-500/60 disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5 text-amber-500" />
            <span>Print {paperSpec.shortLabel} ({selectedPages.length})</span>
          </button>

          <button
            type="button"
            onClick={() => void handleDownloadSelectedPdf()}
            disabled={selectedPages.length === 0 || Boolean(pdfProgress) || isExportingInvoicePdf}
            data-testid="download-pdf-btn"
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/60 disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap"
          >
            {pdfProgress ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
                <span>PDF ({pdfProgress.current}/{pdfProgress.total})</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Save PDF</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleDownloadInvoiceOnlyPdf()}
            disabled={Boolean(pdfProgress) || isExportingInvoicePdf}
            data-testid="download-invoice-pdf-btn"
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/60 disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap"
          >
            {isExportingInvoicePdf ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
            ) : (
              <FileDown className="w-3.5 h-3.5" />
            )}
            <span>Invoice PDF</span>
          </button>
        </div>
      </div>

      {/* Split-Screen Layout: Left Controls + Right Live Sheet Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start print:block">
        {/* LEFT PANE: Forms, Multi-Currency Engine, Line Items & 20-Page Selector */}
        <div className="xl:col-span-6 space-y-5 no-print">
          {/* 1. Extended Client & Business Information */}
          <section className={cardClass}>
            <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-200 dark:border-[#1F1F1F]">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                1. Client &amp; Billing Identity
              </h2>
              <div className="flex items-center gap-2">
                <label htmlFor="studio-invoice-date" className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Issue Date
                </label>
                <input
                  id="studio-invoice-date"
                  type="date"
                  value={project.invoiceDate}
                  onChange={(e) => updateField('invoiceDate', e.target.value)}
                  className="px-2.5 py-1 text-xs font-mono bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 border border-slate-300 dark:border-[#1F1F1F] rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="client-name" className={labelClass}>Client Full Name</label>
                <input
                  id="client-name"
                  type="text"
                  value={project.clientName}
                  onChange={(e) => updateField('clientName', e.target.value)}
                  placeholder="Full name"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="business-name" className={labelClass}>Business / Company Name</label>
                <input
                  id="business-name"
                  type="text"
                  value={project.businessName}
                  onChange={(e) => updateField('businessName', e.target.value)}
                  placeholder="Company or brand name"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="client-tax-id" className={labelClass}>Client GST / Tax ID (Optional)</label>
                <input
                  id="client-tax-id"
                  type="text"
                  value={project.clientTaxId}
                  onChange={(e) => updateField('clientTaxId', e.target.value)}
                  placeholder="e.g. 29AABCC4521M1Z8"
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label htmlFor="client-city-country" className={labelClass}>City / Country</label>
                <input
                  id="client-city-country"
                  type="text"
                  value={project.clientCityCountry}
                  onChange={(e) => updateField('clientCityCountry', e.target.value)}
                  placeholder="e.g. Bengaluru, India"
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="client-address" className={labelClass}>Billing Address</label>
                <input
                  id="client-address"
                  type="text"
                  value={project.clientAddress}
                  onChange={(e) => updateField('clientAddress', e.target.value)}
                  placeholder="Street, suite, area, postal code"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="client-phone" className={labelClass}>Phone / WhatsApp</label>
                <input
                  id="client-phone"
                  type="text"
                  value={project.clientPhone}
                  onChange={(e) => updateField('clientPhone', e.target.value)}
                  placeholder="+91 98450 00000"
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label htmlFor="client-email" className={labelClass}>Email Address</label>
                <input
                  id="client-email"
                  type="email"
                  value={project.clientEmail}
                  onChange={(e) => updateField('clientEmail', e.target.value)}
                  placeholder="client@domain.com"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* 2. Website, Domain, Hosting & Status */}
          <section className={cardClass}>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white pb-3 mb-4 border-b border-slate-200 dark:border-[#1F1F1F]">
              2. Website, Domain &amp; Infrastructure
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="website-name" className={labelClass}>Website Name</label>
                <input
                  id="website-name"
                  type="text"
                  value={project.websiteName}
                  onChange={(e) => updateField('websiteName', e.target.value)}
                  placeholder="e.g. Coastal Crest Resort"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="domain-name" className={labelClass}>Domain Name</label>
                <input
                  id="domain-name"
                  type="text"
                  value={project.domainName}
                  onChange={(e) => updateField('domainName', e.target.value)}
                  placeholder="example.com"
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="live-url" className={labelClass}>Live URL</label>
                <input
                  id="live-url"
                  type="url"
                  value={project.liveUrl}
                  onChange={(e) => updateField('liveUrl', e.target.value)}
                  placeholder="https://example.com"
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label htmlFor="registrar-select" className={labelClass}>Domain Registrar</label>
                <select
                  id="registrar-select"
                  value={isCustomRegistrar ? 'Other' : project.registrar}
                  onChange={(e) =>
                    updateField('registrar', e.target.value === 'Other' ? 'Custom Registrar' : e.target.value)
                  }
                  className={inputClass}
                >
                  {REGISTRAR_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
                {isCustomRegistrar && (
                  <input
                    type="text"
                    value={project.registrar}
                    onChange={(e) => updateField('registrar', e.target.value)}
                    placeholder="Enter registrar name"
                    className={`${inputClass} mt-2`}
                  />
                )}
              </div>
              <div>
                <label htmlFor="hosting-select" className={labelClass}>Hosting Provider</label>
                <select
                  id="hosting-select"
                  value={isCustomHosting ? 'Other' : project.hostingProvider}
                  onChange={(e) =>
                    updateField('hostingProvider', e.target.value === 'Other' ? 'Custom Host' : e.target.value)
                  }
                  className={inputClass}
                >
                  {HOSTING_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
                {isCustomHosting && (
                  <input
                    type="text"
                    value={project.hostingProvider}
                    onChange={(e) => updateField('hostingProvider', e.target.value)}
                    placeholder="Enter hosting provider"
                    className={`${inputClass} mt-2`}
                  />
                )}
              </div>
              <div>
                <label htmlFor="reg-date" className={labelClass}>Domain Registration Date</label>
                <input
                  id="reg-date"
                  type="date"
                  value={project.registrationDate}
                  onChange={(e) => updateField('registrationDate', e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label htmlFor="exp-date" className={labelClass}>Domain Expiry Date</label>
                <input
                  id="exp-date"
                  type="date"
                  value={project.expiryDate}
                  onChange={(e) => updateField('expiryDate', e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label htmlFor="ssl-status" className={labelClass}>SSL Status</label>
                <select
                  id="ssl-status"
                  value={project.sslStatus}
                  onChange={(e) => updateField('sslStatus', e.target.value as SslStatus)}
                  className={inputClass}
                >
                  {SSL_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="project-category" className={labelClass}>Project Category</label>
                <select
                  id="project-category"
                  value={project.projectCategory}
                  onChange={(e) => updateField('projectCategory', e.target.value)}
                  className={inputClass}
                >
                  {PROJECT_CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="project-status" className={labelClass}>Project Status</label>
                <select
                  id="project-status"
                  value={project.projectStatus}
                  onChange={(e) => updateField('projectStatus', e.target.value as ProjectStatus)}
                  className={inputClass}
                >
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
              <div>
                <label htmlFor="payment-mode" className={labelClass}>Payment Mode</label>
                <select
                  id="payment-mode"
                  value={project.paymentMode}
                  onChange={(e) => updateField('paymentMode', e.target.value as PaymentMode)}
                  className={inputClass}
                >
                  {PAYMENT_MODE_OPTIONS.map((mode) => (
                    <option key={mode} value={mode}>{mode}</option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* 3. Multi-Currency Engine & Line-Item Billing + 1-Click Presets */}
          <section className={cardClass}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-200 dark:border-[#1F1F1F]">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                3. Multi-Currency Billing &amp; Service Presets
              </h2>
              <button
                type="button"
                onClick={onRefreshFx}
                disabled={isRefreshingFx}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-600 dark:text-amber-400 hover:underline"
              >
                <RefreshCw className={`w-3 h-3 ${isRefreshingFx ? 'animate-spin' : ''}`} />
                <span>Refresh Live FX</span>
              </button>
            </div>

            {/* Multi-Currency & Custom Exchange Markup Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pb-4 mb-4 border-b border-slate-200 dark:border-[#1F1F1F]">
              <div>
                <label htmlFor="billing-currency" className={labelClass}>
                  Invoice Currency
                </label>
                <select
                  id="billing-currency"
                  value={project.currencyCode}
                  onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
                  data-testid="billing-currency-select"
                  className={`${inputClass} font-mono`}
                >
                  {SUPPORTED_CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} ({c.symbol}) — {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="manual-fx-rate" className="text-[11px] font-medium text-slate-600 dark:text-zinc-400">
                    {isForeign ? `1 ${project.currencyCode} in ₹ INR` : 'Base Currency'}
                  </label>
                  {isForeign && project.manualRateOverride && (
                    <button
                      type="button"
                      onClick={handleResetToLiveRate}
                      className="text-[10px] text-amber-500 hover:underline"
                    >
                      Use Live
                    </button>
                  )}
                </div>
                <input
                  id="manual-fx-rate"
                  type="number"
                  min={0.01}
                  step={0.05}
                  disabled={!isForeign}
                  value={isForeign ? inrPerForeignUnit : 1}
                  onChange={(e) => handleInrPerUnitOverride(Number(e.target.value))}
                  data-testid="fx-manual-rate-input"
                  className={`${inputClass} font-mono tabular-nums disabled:opacity-50`}
                />
              </div>

              <div>
                <label htmlFor="fx-markup-percent" className={labelClass}>
                  Exchange Markup (%)
                </label>
                <input
                  id="fx-markup-percent"
                  type="number"
                  min={0}
                  max={50}
                  step={0.5}
                  disabled={!isForeign}
                  value={isForeign ? project.exchangeMarkupPercent : 0}
                  onChange={(e) =>
                    updateField('exchangeMarkupPercent', Math.min(50, Math.max(0, Number(e.target.value) || 0)))
                  }
                  data-testid="fx-markup-input"
                  className={`${inputClass} font-mono tabular-nums disabled:opacity-50`}
                />
              </div>
            </div>

            {/* 1-Click Service Presets Bar & Dropdown */}
            <div className="mb-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-600 dark:text-zinc-400">
                  Quick-Insert Service Presets (1-Click)
                </span>
                <select
                  aria-label="Insert service preset from catalog"
                  defaultValue=""
                  onChange={(e) => {
                    const found = servicePresets.find((p) => p.id === e.target.value);
                    if (found) handleInsertServicePreset(found);
                    e.target.value = '';
                  }}
                  className="px-2.5 py-1 text-xs bg-slate-50 dark:bg-[#121212] text-slate-800 dark:text-zinc-200 border border-slate-200 dark:border-[#1F1F1F] rounded-lg focus:outline-none focus:border-amber-500"
                >
                  <option value="">+ Select from all {servicePresets.length} presets...</option>
                  {servicePresets.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.name} ({formatINR(preset.defaultPriceInr)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {servicePresets.slice(0, 8).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleInsertServicePreset(preset)}
                    data-testid={`quick-preset-${preset.id}`}
                    className="min-h-[32px] px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-zinc-300 bg-slate-100 dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/70 hover:text-amber-700 dark:hover:text-amber-300 rounded-lg transition-colors whitespace-nowrap"
                  >
                    + {preset.name.length > 26 ? `${preset.name.slice(0, 26)}…` : preset.name}{' '}
                    <span className="font-mono text-amber-600 dark:text-amber-400">
                      {formatINR(preset.defaultPriceInr)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Editable Line Items Table */}
            <div className="space-y-2">
              {project.lineItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 gap-2 items-center"
                >
                  <div className="col-span-12 sm:col-span-6">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) =>
                        handleLineItemChange(item.id, 'description', e.target.value)
                      }
                      placeholder={`Service item #${idx + 1}`}
                      aria-label={`Line item ${idx + 1} description`}
                      className={inputClass}
                    />
                  </div>
                  <div className="col-span-4 sm:col-span-2">
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) =>
                        handleLineItemChange(item.id, 'quantity', e.target.value)
                      }
                      aria-label={`Line item ${idx + 1} quantity`}
                      className={`${inputClass} font-mono text-right tabular-nums`}
                    />
                  </div>
                  <div className="col-span-6 sm:col-span-3">
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={item.rate}
                      onChange={(e) =>
                        handleLineItemChange(item.id, 'rate', e.target.value)
                      }
                      aria-label={`Line item ${idx + 1} rate in INR`}
                      placeholder="Rate ₹"
                      className={`${inputClass} font-mono text-right tabular-nums`}
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveLineItem(item.id)}
                      aria-label={`Remove line item ${idx + 1}`}
                      className="min-w-[34px] min-h-[34px] flex items-center justify-center text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-500/10 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={handleAddBlankLineItem}
                className="mt-2 min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/30 rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Custom Item</span>
              </button>
            </div>

            {/* Settlement Controls + Dual-Currency Summary */}
            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-[#1F1F1F] grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="payment-status-select" className={labelClass}>Payment Status</label>
                <select
                  id="payment-status-select"
                  value={project.paymentStatus}
                  onChange={(e) => handlePaymentStatusChange(e.target.value as PaymentStatus)}
                  className={inputClass}
                >
                  <option value="Unpaid">Unpaid</option>
                  <option value="Partial / Advance Paid">Partial / Advance Paid</option>
                  <option value="Paid in Full">Paid in Full</option>
                </select>
              </div>
              <div>
                <label htmlFor="discount-input" className={labelClass}>Discount (₹ INR)</label>
                <input
                  id="discount-input"
                  type="number"
                  min={0}
                  value={project.discount}
                  onChange={(e) => handleDiscountChange(Number(e.target.value))}
                  className={`${inputClass} font-mono text-right tabular-nums`}
                />
              </div>
              <div>
                <label htmlFor="amount-paid-input" className={labelClass}>Amount Paid (₹ INR)</label>
                <input
                  id="amount-paid-input"
                  type="number"
                  min={0}
                  value={project.amountPaid}
                  onChange={(e) => handleAmountPaidChange(Number(e.target.value))}
                  className={`${inputClass} font-mono text-right tabular-nums`}
                />
              </div>
            </div>

            {/* Live Financial Summary Box */}
            <div className="mt-4 p-3.5 rounded-xl bg-slate-50 dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-slate-600 dark:text-zinc-400">
                <span>Grand Total ({mc.currencyCode})</span>
                <span className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums" data-testid="studio-grand-total">
                  {isForeign
                    ? formatMoney(mc.convertedGrandTotal, mc.currencyCode)
                    : formatINR(mc.grandTotal)}
                </span>
              </div>
              {isForeign && (
                <div className="flex items-center justify-between text-slate-500 dark:text-zinc-400 text-[11px]">
                  <span>
                    Base INR Equivalent (1 {mc.currencyCode} ≈ {formatInrPerUnit(mc.currencyCode, mc.baseRate)} · +{mc.markupPercent.toFixed(1)}% markup)
                  </span>
                  <span className="font-mono font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                    {formatINR(mc.grandTotal)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-slate-600 dark:text-zinc-400 pt-1 border-t border-slate-200 dark:border-[#1F1F1F]">
                <span>Balance Due</span>
                <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {isForeign
                    ? `${formatMoney(mc.convertedBalanceDue, mc.currencyCode)} (${formatINR(mc.balanceDue)})`
                    : formatINR(mc.balanceDue)}
                </span>
              </div>
            </div>

            <div className="mt-3.5">
              <label htmlFor="project-notes" className={labelClass}>Custom Invoice / Project Notes</label>
              <textarea
                id="project-notes"
                rows={2}
                value={project.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="Payment milestones, scope clarifications, or custom terms..."
                className={inputClass}
              />
            </div>
          </section>

          {/* 4. Paper Size, Print Quality & 20-Page Document Selector */}
          <section className={cardClass}>
            <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-200 dark:border-[#1F1F1F]">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                4. Paper Size, Print Quality &amp; 20-Page Selector
              </h2>
              {selectedPages.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChangeSelectedPages([])}
                  className="text-xs font-medium text-slate-500 dark:text-zinc-400 hover:text-amber-500 transition-colors"
                >
                  Deselect All
                </button>
              )}
            </div>

            {/* Sheet Format Selector */}
            <div className="mb-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-600 dark:text-zinc-400">
                  Print Sheet Format (ISO Standard · Large · Legal · Letter)
                </span>
                <span className="text-[11px] font-mono text-amber-600 dark:text-amber-400">
                  {paperSpec.dimensionsLabel} ({paperSpec.inchesLabel})
                </span>
              </div>
              <div
                className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                role="radiogroup"
                aria-label="Paper size"
              >
                {PAPER_SIZES.map((spec) => {
                  const active = spec.id === paperSize;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => onChangePaperSize(spec.id)}
                      data-testid={`paper-size-${spec.id}`}
                      className={`min-h-[48px] text-left px-3 py-2 rounded-xl border transition-colors ${
                        active
                          ? 'bg-amber-500 text-black border-amber-500 font-semibold'
                          : 'bg-slate-50 dark:bg-[#121212] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/60'
                      }`}
                    >
                      <div className="text-xs font-bold leading-tight">{spec.shortLabel}</div>
                      <div
                        className={`text-[10px] mt-0.5 font-mono truncate ${
                          active ? 'text-black/75' : 'text-slate-500 dark:text-zinc-500'
                        }`}
                      >
                        {spec.dimensionsLabel}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* PDF Output Resolution Selector */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <span className="text-[11px] font-medium text-slate-600 dark:text-zinc-400">
                  PDF Export Resolution
                </span>
                <div className="inline-flex rounded-lg border border-slate-200 dark:border-[#1F1F1F] bg-slate-50 dark:bg-[#121212] p-0.5">
                  <button
                    type="button"
                    onClick={() => onChangePrintQuality('ultra')}
                    data-testid="print-quality-ultra"
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                      printQuality === 'ultra'
                        ? 'bg-amber-500 text-black'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Ultra Press (300 DPI PNG)
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangePrintQuality('standard')}
                    data-testid="print-quality-standard"
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                      printQuality === 'standard'
                        ? 'bg-amber-500 text-black'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Fast (200 DPI)
                  </button>
                </div>
              </div>
            </div>

            {/* Document Pack Quick Presets */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
              {DOCUMENT_PRESETS.map((preset) => {
                const active = isPresetActive(preset);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onChangeSelectedPages(getPresetPages(preset.id))}
                    className={`min-h-[44px] text-left px-3 py-2 rounded-xl border transition-colors ${
                      active
                        ? 'bg-amber-500 text-black border-amber-500 font-semibold'
                        : 'bg-slate-50 dark:bg-[#121212] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/60'
                    }`}
                  >
                    <div className="text-xs font-semibold leading-tight truncate">{preset.label}</div>
                    <div
                      className={`text-[10px] mt-0.5 font-mono truncate ${
                        active ? 'text-black/75' : 'text-slate-500 dark:text-zinc-500'
                      }`}
                    >
                      {preset.description}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Stamp Paper Top Margin Slider (0mm - 100mm) */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] mb-4">
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="stamp-margin-slider"
                  className="text-xs font-medium text-slate-700 dark:text-zinc-300"
                >
                  Stamp Paper Top Margin (e-Stamp Clearance)
                </label>
                <span
                  className="font-mono text-xs font-semibold text-amber-600 dark:text-amber-400 tabular-nums"
                  data-testid="stamp-margin-value"
                >
                  {stampMarginMm} mm
                </span>
              </div>
              <input
                id="stamp-margin-slider"
                type="range"
                min={0}
                max={100}
                step={5}
                value={stampMarginMm}
                onChange={(e) => onChangeStampMarginMm(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            {/* 20-Page Multi-Select Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[360px] overflow-y-auto pr-1">
              {DOCUMENT_PAGES.map((doc) => {
                const checked = selectedPages.includes(doc.pageNumber);
                return (
                  <div
                    key={doc.pageNumber}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-xs transition-colors ${
                      checked
                        ? 'bg-amber-500/10 border-amber-500/50 text-slate-900 dark:text-white font-medium'
                        : 'bg-white dark:bg-[#121212] border-slate-200 dark:border-[#1F1F1F] text-slate-600 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <label
                      htmlFor={`doc-page-checkbox-${doc.pageNumber}`}
                      className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer"
                    >
                      <input
                        id={`doc-page-checkbox-${doc.pageNumber}`}
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          onChangeSelectedPages(
                            togglePageSelection(selectedPages, doc.pageNumber)
                          )
                        }
                        className="w-4 h-4 rounded accent-amber-500 cursor-pointer shrink-0"
                      />
                      <span className="font-mono text-[10px] text-slate-400 dark:text-zinc-500 w-5 shrink-0 tabular-nums">
                        {String(doc.pageNumber).padStart(2, '0')}
                      </span>
                      <span className="truncate">{doc.title}</span>
                    </label>
                    {checked && (
                      <button
                        type="button"
                        onClick={() => jumpToPage(doc.pageNumber)}
                        aria-label={`Jump to page ${doc.pageNumber}`}
                        className="p-1 text-slate-400 hover:text-amber-500 rounded shrink-0"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* RIGHT PANE: Sticky Live Scaled White-Paper Print Preview */}
        <div className="xl:col-span-6 xl:sticky xl:top-20 print:static print:w-full">
          <div className="bg-slate-200/70 dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl overflow-hidden flex flex-col xl:max-h-[calc(100vh-6.5rem)] print:border-none print:rounded-none print:bg-white print:max-h-none">
            <div className="px-4 py-2.5 bg-white dark:bg-[#121212] border-b border-slate-200 dark:border-[#1F1F1F] flex flex-wrap items-center justify-between gap-2 no-print">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  Live {paperSpec.shortLabel} Print Preview ({selectedPages.length}{' '}
                  {selectedPages.length === 1 ? 'Sheet' : 'Sheets'})
                </div>
                <div className="text-[10.5px] font-mono text-slate-500 dark:text-zinc-400">
                  {paperSpec.dimensionsLabel} · {printQuality === 'ultra' ? '300 DPI Press' : '200 DPI Fast'}
                </div>
              </div>

              {/* Compact Quick Paper Size Switcher right above the live sheet */}
              <div
                className="inline-flex items-center rounded-lg border border-slate-200 dark:border-[#1F1F1F] bg-slate-50 dark:bg-[#0A0A0A] p-0.5"
                role="group"
                aria-label="Quick paper size switch"
              >
                {PAPER_SIZES.map((spec) => {
                  const active = spec.id === paperSize;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => onChangePaperSize(spec.id)}
                      data-testid={`preview-paper-${spec.id}`}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                        active
                          ? 'bg-amber-500 text-black'
                          : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {spec.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              ref={previewContainerRef}
              className="flex-1 p-3 sm:p-5 overflow-y-auto overflow-x-auto bg-slate-200/60 dark:bg-[#050505] print-only-root"
              data-testid="live-document-preview"
            >
              {selectedPages.length === 0 ? (
                <div className="max-w-sm mx-auto my-12 py-10 px-6 text-center bg-white dark:bg-[#0A0A0A] rounded-xl border border-slate-200 dark:border-[#1F1F1F] no-print">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    No document pages selected
                  </p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                    Select pages or pick a quick preset pack to render crisp print-ready {paperSpec.shortLabel} documents.
                  </p>
                  <button
                    type="button"
                    onClick={() => onChangeSelectedPages(getPresetPages('starter'))}
                    className="mt-4 min-h-[38px] px-4 py-2 text-xs font-semibold text-black bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors"
                  >
                    Load Starter Pack
                  </button>
                </div>
              ) : (
                <div
                  className="mx-auto doc-scale-wrapper"
                  style={{
                    width: `${Math.round(paperSpec.widthPx * previewScale)}px`,
                    height: `${scaledHeightPx}px`,
                  }}
                >
                  <div
                    className="doc-scale-inner"
                    style={{
                      transform: `scale(${previewScale})`,
                      transformOrigin: 'top left',
                      width: `${paperSpec.widthPx}px`,
                    }}
                  >
                    <A4DocumentRenderer
                      selectedPages={selectedPages}
                      profile={profile}
                      project={deferredProject}
                      stampMarginMm={stampMarginMm}
                      paperSize={paperSize}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
