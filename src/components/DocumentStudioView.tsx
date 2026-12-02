import React, { useDeferredValue, useEffect, useRef, useState } from 'react';
import {
  CheckSquare,
  Eye,
  FilePlus2,
  Plus,
  Printer,
  Save,
  Settings2,
  Trash2,
} from 'lucide-react';
import {
  HOSTING_OPTIONS,
  REGISTRAR_OPTIONS,
  SSL_STATUS_OPTIONS,
} from '../data/defaults';
import type {
  BillingLineItem,
  DocumentPageNumber,
  DocumentPreset,
  PaymentStatus,
  ProjectRecord,
  ProjectStatus,
  SslStatus,
  StudioProfile,
} from '../types/studio';
import {
  calculateBillingSummary,
  derivePaymentStatus,
  formatINR,
} from '../utils/billing';
import {
  DOCUMENT_PAGES,
  DOCUMENT_PRESETS,
  getPresetPages,
  togglePageSelection,
} from '../utils/documents';
import { A4DocumentRenderer } from './A4Documents';

interface DocumentStudioViewProps {
  profile: StudioProfile;
  project: ProjectRecord;
  isSavedInDb: boolean;
  selectedPages: DocumentPageNumber[];
  stampMarginMm: number;
  onChangeProject: (next: ProjectRecord) => void;
  onChangeSelectedPages: (pages: DocumentPageNumber[]) => void;
  onChangeStampMarginMm: (mm: number) => void;
  onSaveProject: () => void;
  onCreateNewProject: () => void;
  onOpenStudioSettings: () => void;
  onPrint: () => void;
}

const A4_WIDTH_PX = 794; // 210mm at 96dpi
const STANDARD_REGISTRARS = REGISTRAR_OPTIONS.filter((o) => o !== 'Other');
const STANDARD_HOSTS = HOSTING_OPTIONS.filter((o) => o !== 'Other');

export const DocumentStudioView: React.FC<DocumentStudioViewProps> = ({
  profile,
  project,
  isSavedInDb,
  selectedPages,
  stampMarginMm,
  onChangeProject,
  onChangeSelectedPages,
  onChangeStampMarginMm,
  onSaveProject,
  onCreateNewProject,
  onOpenStudioSettings,
  onPrint,
}) => {
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const [previewScale, setPreviewScale] = useState(0.84);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Defer live preview updates so typing stays 60fps smooth even with all 20 A4 sheets selected
  const deferredProject = useDeferredValue(project);

  const summary = calculateBillingSummary(
    project.lineItems,
    project.discount,
    project.amountPaid
  );

  useEffect(() => {
    const el = previewContainerRef.current;
    if (!el) return;

    const updateScale = () => {
      const availableWidth = el.clientWidth - 32;
      if (availableWidth <= 0) return;
      const next = Math.min(1, Math.max(0.38, availableWidth / A4_WIDTH_PX));
      setPreviewScale(next);
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const updateField = <K extends keyof ProjectRecord>(
    key: K,
    value: ProjectRecord[K]
  ) => {
    setValidationError(null);
    onChangeProject({
      ...project,
      [key]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleDomainChange = (value: string) => {
    const cleaned = value.trim();
    const shouldSyncUrl =
      !project.liveUrl ||
      project.liveUrl === `https://${project.domainName}` ||
      project.liveUrl === project.domainName;

    onChangeProject({
      ...project,
      domainName: value,
      liveUrl:
        shouldSyncUrl && cleaned
          ? `https://${cleaned.replace(/^https?:\/\//i, '')}`
          : project.liveUrl,
      updatedAt: new Date().toISOString(),
    });
  };

  const updateLineItem = (
    itemId: string,
    patch: Partial<Omit<BillingLineItem, 'id'>>
  ) => {
    const nextItems = project.lineItems.map((item) =>
      item.id === itemId ? { ...item, ...patch } : item
    );
    const nextSummary = calculateBillingSummary(
      nextItems,
      project.discount,
      project.amountPaid
    );
    onChangeProject({
      ...project,
      lineItems: nextItems,
      paymentStatus: derivePaymentStatus(
        nextSummary.grandTotal,
        nextSummary.amountPaid
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  const addLineItem = () => {
    const newItem: BillingLineItem = {
      id: `li-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      description: '',
      quantity: 1,
      rate: 0,
    };
    onChangeProject({
      ...project,
      lineItems: [...project.lineItems, newItem],
      updatedAt: new Date().toISOString(),
    });
  };

  const removeLineItem = (itemId: string) => {
    const nextItems = project.lineItems.filter((item) => item.id !== itemId);
    const nextSummary = calculateBillingSummary(
      nextItems,
      project.discount,
      project.amountPaid
    );
    onChangeProject({
      ...project,
      lineItems: nextItems,
      paymentStatus: derivePaymentStatus(
        nextSummary.grandTotal,
        nextSummary.amountPaid
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleDiscountChange = (val: number) => {
    const safeVal = Number.isFinite(val) && val >= 0 ? val : 0;
    const nextSummary = calculateBillingSummary(
      project.lineItems,
      safeVal,
      project.amountPaid
    );
    onChangeProject({
      ...project,
      discount: safeVal,
      paymentStatus: derivePaymentStatus(
        nextSummary.grandTotal,
        nextSummary.amountPaid
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAmountPaidChange = (val: number) => {
    const safeVal = Number.isFinite(val) && val >= 0 ? val : 0;
    const nextSummary = calculateBillingSummary(
      project.lineItems,
      project.discount,
      safeVal
    );
    onChangeProject({
      ...project,
      amountPaid: safeVal,
      paymentStatus: derivePaymentStatus(nextSummary.grandTotal, safeVal),
      updatedAt: new Date().toISOString(),
    });
  };

  const handlePaymentStatusSelect = (status: PaymentStatus) => {
    let nextPaid = project.amountPaid;
    if (status === 'Paid in Full') {
      nextPaid = summary.grandTotal;
    } else if (status === 'Unpaid') {
      nextPaid = 0;
    }
    onChangeProject({
      ...project,
      paymentStatus: status,
      amountPaid: nextPaid,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSaveClick = () => {
    if (!project.clientName.trim() && !project.businessName.trim()) {
      setValidationError(
        'Please enter a Client Name or Business Name before saving.'
      );
      return;
    }
    if (!project.websiteName.trim() && !project.domainName.trim()) {
      setValidationError(
        'Please enter a Website Name or Domain Name before saving.'
      );
      return;
    }
    setValidationError(null);
    onSaveProject();
  };

  const jumpToPage = (pageNum: DocumentPageNumber) => {
    const target = previewContainerRef.current?.querySelector(
      `[data-page-number="${pageNum}"]`
    );
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const isPresetActive = (preset: DocumentPreset) =>
    preset.pages.length === selectedPages.length &&
    preset.pages.every((p, idx) => selectedPages[idx] === p);

  const isCustomRegistrar = !STANDARD_REGISTRARS.includes(project.registrar);
  const isCustomHosting = !STANDARD_HOSTS.includes(project.hostingProvider);

  const pageCount = selectedPages.length;
  const scaledHeightPx =
    pageCount > 0
      ? Math.ceil((1123 * pageCount + (pageCount - 1) * 24) * previewScale)
      : 0;

  return (
    <div className="max-w-[1600px] mx-auto px-3 sm:px-6 py-5">
      <h1 className="sr-only">20-Page Document and Billing Studio</h1>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT PANE: Client Details, Custom Billing & 20-Page Selector */}
        <aside className="xl:col-span-5 space-y-5 no-print">
          {/* Quick Action Strip */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold text-slate-900">
                  {project.id}
                </span>
                <span className="text-xs text-slate-400">·</span>
                <span className="text-xs text-slate-600">
                  {isSavedInDb ? 'Saved in Database' : 'Unsaved Draft'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                All 20 A4 documents stay synchronized with your form in real time.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenStudioSettings}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap"
              >
                <Settings2 className="w-3.5 h-3.5" />
                Studio Defaults
              </button>
              <button
                type="button"
                onClick={onCreateNewProject}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                New Project
              </button>
            </div>
          </div>

          {validationError && (
            <div
              role="alert"
              className="px-4 py-3 text-xs font-medium text-rose-800 bg-rose-50 border border-rose-200 rounded-xl"
            >
              {validationError}
            </div>
          )}

          {/* Section 1: 20-Page Document Selector (Multi-Select Checkboxes + 4 Presets) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <CheckSquare className="w-4 h-4 text-amber-700" />
                  1. 20-Page A4 Suite Selector
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Choose a preset pack or check individual pages (1–20) to preview &amp; print.
                </p>
              </div>
              <span
                className="font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap"
                data-testid="selected-pages-count"
              >
                {selectedPages.length} / 20
              </span>
            </div>

            {/* 4 Quick Presets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DOCUMENT_PRESETS.map((preset) => {
                const active = isPresetActive(preset);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      onChangeSelectedPages(getPresetPages(preset.id))
                    }
                    className={`min-h-[44px] text-left px-3 py-2 rounded-lg border transition-colors ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <div className="text-xs font-semibold leading-tight">
                      {preset.label}
                    </div>
                    <div
                      className={`text-[10.5px] mt-0.5 font-mono ${
                        active ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {preset.description}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Checkboxes 1 to 20 with Jump-to-Page Preview Action */}
            <div className="max-h-64 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100 bg-slate-50/40">
              {DOCUMENT_PAGES.map((doc) => {
                const checked = selectedPages.includes(doc.pageNumber);
                return (
                  <div
                    key={doc.pageNumber}
                    className={`flex items-center justify-between gap-2 px-3 py-2 text-xs transition-colors ${
                      checked
                        ? 'bg-white text-slate-900 font-medium'
                        : 'text-slate-600 hover:bg-white/70'
                    }`}
                  >
                    <label
                      htmlFor={`doc-page-checkbox-${doc.pageNumber}`}
                      className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer py-0.5"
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
                        className="w-4 h-4 rounded accent-slate-900 cursor-pointer shrink-0"
                      />
                      <span className="font-mono text-[11px] text-slate-500 w-6 shrink-0 tabular-nums">
                        P{String(doc.pageNumber).padStart(2, '0')}
                      </span>
                      <span className="truncate">{doc.title}</span>
                    </label>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="hidden sm:inline text-[10px] text-slate-400">
                        {doc.category}
                      </span>
                      {checked && (
                        <button
                          type="button"
                          onClick={() => jumpToPage(doc.pageNumber)}
                          aria-label={`Jump to preview Page ${doc.pageNumber}`}
                          title={`Jump to Page ${doc.pageNumber}`}
                          className="p-1 text-slate-500 hover:text-amber-700 hover:bg-amber-50 rounded transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span className="truncate pr-2">
                Selected: {selectedPages.length > 0 ? selectedPages.join(', ') : 'None'}
              </span>
              {selectedPages.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChangeSelectedPages([])}
                  className="text-slate-600 hover:text-rose-700 font-medium underline underline-offset-2 shrink-0"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>

          {/* Section 2: Client, Domain & Infrastructure Details */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900">
                2. Client &amp; Domain Details
              </h2>
              <div className="flex items-center gap-2">
                <label
                  htmlFor="invoice-date-input"
                  className="text-[11px] font-medium text-slate-500"
                >
                  Issue Date
                </label>
                <input
                  id="invoice-date-input"
                  type="date"
                  value={project.invoiceDate}
                  onChange={(e) => updateField('invoiceDate', e.target.value)}
                  className="px-2 py-1 text-xs font-mono border border-slate-300 rounded-md focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="client-name"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Client Name
                </label>
                <input
                  id="client-name"
                  type="text"
                  value={project.clientName}
                  onChange={(e) => updateField('clientName', e.target.value)}
                  placeholder="Enter client full name"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="business-name"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Business / Company Name
                </label>
                <input
                  id="business-name"
                  type="text"
                  value={project.businessName}
                  onChange={(e) => updateField('businessName', e.target.value)}
                  placeholder="Enter business or company name"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="client-address"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Client Address
                </label>
                <input
                  id="client-address"
                  type="text"
                  value={project.clientAddress}
                  onChange={(e) => updateField('clientAddress', e.target.value)}
                  placeholder="Street, City, State, PIN"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="client-phone"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Client Phone
                </label>
                <input
                  id="client-phone"
                  type="text"
                  value={project.clientPhone}
                  onChange={(e) => updateField('clientPhone', e.target.value)}
                  placeholder="+91 98450 00000"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="client-email"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Client Email
                </label>
                <input
                  id="client-email"
                  type="email"
                  value={project.clientEmail}
                  onChange={(e) => updateField('clientEmail', e.target.value)}
                  placeholder="client@company.in"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="website-name"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Website Name
                </label>
                <input
                  id="website-name"
                  type="text"
                  value={project.websiteName}
                  onChange={(e) => updateField('websiteName', e.target.value)}
                  placeholder="Enter website or project title"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="domain-name"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Domain Name
                </label>
                <input
                  id="domain-name"
                  type="text"
                  value={project.domainName}
                  onChange={(e) => handleDomainChange(e.target.value)}
                  placeholder="example.in"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="live-url"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Live URL
                </label>
                <input
                  id="live-url"
                  type="url"
                  value={project.liveUrl}
                  onChange={(e) => updateField('liveUrl', e.target.value)}
                  placeholder="https://example.in"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="domain-registrar"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Domain Registrar
                </label>
                <select
                  id="domain-registrar"
                  value={isCustomRegistrar ? 'Other' : project.registrar}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateField('registrar', val === 'Other' ? '' : val);
                  }}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                >
                  {REGISTRAR_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {isCustomRegistrar && (
                  <input
                    id="custom-registrar-input"
                    type="text"
                    aria-label="Custom Domain Registrar Name"
                    value={project.registrar === 'Other' ? '' : project.registrar}
                    onChange={(e) => updateField('registrar', e.target.value)}
                    placeholder="Enter custom registrar name"
                    className="mt-2 w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                  />
                )}
              </div>

              <div>
                <label
                  htmlFor="hosting-provider"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Hosting Provider
                </label>
                <select
                  id="hosting-provider"
                  value={isCustomHosting ? 'Other' : project.hostingProvider}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateField('hostingProvider', val === 'Other' ? '' : val);
                  }}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                >
                  {HOSTING_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {isCustomHosting && (
                  <input
                    id="custom-hosting-input"
                    type="text"
                    aria-label="Custom Hosting Provider Name"
                    value={
                      project.hostingProvider === 'Other'
                        ? ''
                        : project.hostingProvider
                    }
                    onChange={(e) =>
                      updateField('hostingProvider', e.target.value)
                    }
                    placeholder="Enter custom hosting provider"
                    className="mt-2 w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                  />
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="ssl-status"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  SSL Certificate Status
                </label>
                <select
                  id="ssl-status"
                  value={project.sslStatus}
                  onChange={(e) =>
                    updateField('sslStatus', e.target.value as SslStatus)
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                >
                  {SSL_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="registration-date"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Registration Date
                </label>
                <input
                  id="registration-date"
                  type="date"
                  value={project.registrationDate}
                  onChange={(e) =>
                    updateField('registrationDate', e.target.value)
                  }
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="expiry-date"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Expiry / Renewal Date
                </label>
                <input
                  id="expiry-date"
                  type="date"
                  value={project.expiryDate}
                  onChange={(e) => updateField('expiryDate', e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="project-status"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Project Status
                </label>
                <select
                  id="project-status"
                  value={project.projectStatus}
                  onChange={(e) =>
                    updateField('projectStatus', e.target.value as ProjectStatus)
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                >
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="payment-status"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Payment Status
                </label>
                <select
                  id="payment-status"
                  value={project.paymentStatus}
                  onChange={(e) =>
                    handlePaymentStatusSelect(e.target.value as PaymentStatus)
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                >
                  <option value="Unpaid">Unpaid</option>
                  <option value="Partial / Advance Paid">
                    Partial / Advance Paid
                  </option>
                  <option value="Paid in Full">Paid in Full</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Dynamic Custom Line-Item Billing Table */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  3. Custom Line-Item Billing (₹ INR)
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Add unlimited services, domains, or maintenance retainers.
                </p>
              </div>
              <button
                type="button"
                onClick={addLineItem}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Line Item
              </button>
            </div>

            <div className="space-y-2">
              <div className="hidden sm:grid sm:grid-cols-12 gap-2 px-0.5 text-[11px] font-medium text-slate-500">
                <div className="sm:col-span-6">Service / Item Description</div>
                <div className="sm:col-span-2 text-right">Qty</div>
                <div className="sm:col-span-3 text-right">Rate (₹)</div>
                <div className="sm:col-span-1" />
              </div>

              {project.lineItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 gap-2 items-center"
                >
                  <div className="col-span-12 sm:col-span-6">
                    <label
                      htmlFor={`item-desc-${item.id}`}
                      className="block sm:sr-only text-[11px] font-medium text-slate-600 mb-1"
                    >
                      Item {idx + 1} Description
                    </label>
                    <input
                      id={`item-desc-${item.id}`}
                      type="text"
                      value={item.description}
                      onChange={(e) =>
                        updateLineItem(item.id, { description: e.target.value })
                      }
                      placeholder="e.g. Custom Website Design"
                      className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:border-slate-900"
                    />
                  </div>

                  <div className="col-span-4 sm:col-span-2">
                    <label
                      htmlFor={`item-qty-${item.id}`}
                      className="block sm:sr-only text-[11px] font-medium text-slate-600 mb-1"
                    >
                      Item {idx + 1} Qty
                    </label>
                    <input
                      id={`item-qty-${item.id}`}
                      type="number"
                      min={1}
                      step={1}
                      value={item.quantity}
                      onChange={(e) =>
                        updateLineItem(item.id, {
                          quantity: Math.max(0, Number(e.target.value)),
                        })
                      }
                      className="w-full px-2 py-2 text-xs font-mono text-right tabular-nums border border-slate-300 rounded-md focus:outline-none focus:border-slate-900"
                    />
                  </div>

                  <div className="col-span-6 sm:col-span-3">
                    <label
                      htmlFor={`item-rate-${item.id}`}
                      className="block sm:sr-only text-[11px] font-medium text-slate-600 mb-1"
                    >
                      Item {idx + 1} Rate (₹)
                    </label>
                    <input
                      id={`item-rate-${item.id}`}
                      type="number"
                      min={0}
                      step={100}
                      value={item.rate}
                      onChange={(e) =>
                        updateLineItem(item.id, {
                          rate: Math.max(0, Number(e.target.value)),
                        })
                      }
                      className="w-full px-2.5 py-2 text-xs font-mono text-right tabular-nums border border-slate-300 rounded-md focus:outline-none focus:border-slate-900"
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeLineItem(item.id)}
                      aria-label={`Remove line item ${idx + 1}`}
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-md transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-3 border-t border-slate-200">
              <div>
                <label
                  htmlFor="billing-discount"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Discount (₹)
                </label>
                <input
                  id="billing-discount"
                  type="number"
                  min={0}
                  step={100}
                  value={project.discount}
                  onChange={(e) => handleDiscountChange(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono text-right tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="billing-amount-paid"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Advance / Amount Paid (₹)
                </label>
                <input
                  id="billing-amount-paid"
                  type="number"
                  min={0}
                  step={500}
                  value={project.amountPaid}
                  onChange={(e) =>
                    handleAmountPaidChange(Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-sm font-mono text-right tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 grid grid-cols-3 gap-3 text-right">
              <div className="text-left">
                <div className="text-[11px] text-slate-500">Subtotal</div>
                <div
                  className="font-mono text-sm font-semibold text-slate-800 tabular-nums"
                  data-testid="studio-subtotal"
                >
                  {formatINR(summary.subtotal)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">Grand Total</div>
                <div
                  className="font-mono text-sm font-bold text-slate-900 tabular-nums"
                  data-testid="studio-grand-total"
                >
                  {formatINR(summary.grandTotal)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">Balance Due</div>
                <div
                  className={`font-mono text-sm font-bold tabular-nums ${
                    summary.balanceDue > 0
                      ? 'text-amber-700'
                      : 'text-emerald-700'
                  }`}
                  data-testid="studio-balance-due"
                >
                  {formatINR(summary.balanceDue)}
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="invoice-notes"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Invoice / Handover Notes
              </label>
              <textarea
                id="invoice-notes"
                rows={2}
                value={project.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="Payment terms, warranty window, or handover notes..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
              />
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={handleSaveClick}
                className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <Save className="w-4 h-4" />
                Save Project to Database
              </button>
            </div>
          </div>
        </aside>

        {/* RIGHT PANE: Print Controls, Stamp Margin Slider & Live Multi-Page A4 Preview */}
        <section className="xl:col-span-7 flex flex-col gap-4 min-w-0">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3.5 no-print">
            {/* Row 1: Summary & Primary Print CTA */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Live A4 Print Preview
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Showing {selectedPages.length}{' '}
                  {selectedPages.length === 1 ? 'selected page' : 'selected pages'} · Exact 210 × 297 mm A4 format
                </p>
              </div>

              <button
                type="button"
                onClick={onPrint}
                disabled={selectedPages.length === 0}
                className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Printer className="w-4 h-4" />
                Print / Save Selected Pages as A4 PDF
              </button>
            </div>

            {/* Row 2: Stamp Paper Top Margin Slider */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-3 flex-1">
                <label
                  htmlFor="stamp-margin-slider"
                  className="text-xs font-medium text-slate-700 whitespace-nowrap"
                >
                  Stamp Paper Top Margin
                </label>
                <input
                  id="stamp-margin-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={stampMarginMm}
                  onChange={(e) => onChangeStampMarginMm(Number(e.target.value))}
                  className="flex-1 max-w-xs accent-amber-700 cursor-pointer"
                />
                <span
                  className="font-mono text-xs font-semibold text-slate-900 w-14 text-right tabular-nums"
                  data-testid="stamp-margin-value"
                >
                  {stampMarginMm} mm
                </span>
              </div>

              <div className="text-[11px] text-slate-500">
                Indian e-Stamp top clearance (0–100 mm)
              </div>
            </div>
          </div>

          {/* Live A4 Paper Canvas */}
          <div
            ref={previewContainerRef}
            className="bg-slate-200/75 border border-slate-300/80 rounded-xl p-4 overflow-x-auto print-only-root"
          >
            {selectedPages.length === 0 ? (
              <div className="py-20 text-center bg-white rounded-lg border border-slate-200 no-print">
                <p className="text-sm font-semibold text-slate-800">
                  No A4 pages currently selected
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Check one or more pages (1–20) or pick a preset pack on the left to generate live A4 documents.
                </p>
                <button
                  type="button"
                  onClick={() => onChangeSelectedPages(getPresetPages('starter'))}
                  className="mt-4 min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Select Starter Pack (Pages 1, 2, 3, 10)
                </button>
              </div>
            ) : (
              <div
                className="mx-auto a4-scale-wrapper"
                style={{
                  width: `${Math.round(A4_WIDTH_PX * previewScale)}px`,
                  height: `${scaledHeightPx}px`,
                }}
              >
                <div
                  style={{
                    transform: `scale(${previewScale})`,
                    transformOrigin: 'top left',
                    width: `${A4_WIDTH_PX}px`,
                  }}
                >
                  <A4DocumentRenderer
                    selectedPages={selectedPages}
                    profile={profile}
                    project={deferredProject}
                    stampMarginMm={stampMarginMm}
                  />
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
