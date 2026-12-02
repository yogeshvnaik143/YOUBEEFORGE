import React, { useState } from 'react';
import { Plus, Save, X } from 'lucide-react';
import {
  HOSTING_OPTIONS,
  REGISTRAR_OPTIONS,
  SSL_STATUS_OPTIONS,
} from '../data/defaults';
import type {
  BillingLineItem,
  PaymentStatus,
  ProjectRecord,
  ProjectStatus,
  SslStatus,
} from '../types/studio';
import {
  calculateBillingSummary,
  derivePaymentStatus,
  formatINR,
} from '../utils/billing';

interface DocumentStudioViewProps {
  project: ProjectRecord;
  isSavedInDb: boolean;
  onChangeProject: (next: ProjectRecord) => void;
  onSaveProject: () => void;
}

const STANDARD_REGISTRARS = REGISTRAR_OPTIONS.filter((o) => o !== 'Other');
const STANDARD_HOSTS = HOSTING_OPTIONS.filter((o) => o !== 'Other');

export const DocumentStudioView: React.FC<DocumentStudioViewProps> = ({
  project,
  isSavedInDb,
  onChangeProject,
  onSaveProject,
}) => {
  const [validationError, setValidationError] = useState<string | null>(null);

  const summary = calculateBillingSummary(
    project.lineItems,
    project.discount,
    project.amountPaid
  );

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
        'Enter a client name or business name before saving.'
      );
      return;
    }
    if (!project.websiteName.trim() && !project.domainName.trim()) {
      setValidationError(
        'Enter a website name or domain name before saving.'
      );
      return;
    }
    setValidationError(null);
    onSaveProject();
  };

  const isCustomRegistrar = !STANDARD_REGISTRARS.includes(project.registrar);
  const isCustomHosting = !STANDARD_HOSTS.includes(project.hostingProvider);

  const headingTitle =
    project.websiteName.trim() ||
    project.businessName.trim() ||
    'New Client Project';

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-7 space-y-6 no-print">
      {/* Page Title & Primary Save Action */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
            <span>{project.id}</span>
            <span aria-hidden="true">·</span>
            <span className="font-sans">
              {isSavedInDb ? 'Saved' : 'Draft'}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 truncate">
            {headingTitle}
          </h1>
        </div>

        <button
          type="button"
          onClick={handleSaveClick}
          data-testid="save-project-btn"
          className="min-h-[40px] inline-flex items-center justify-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Save className="w-3.5 h-3.5" />
          Save Project
        </button>
      </div>

      {validationError && (
        <div
          role="alert"
          className="px-4 py-3 text-xs font-medium text-rose-800 bg-rose-50 border border-rose-200 rounded-xl"
        >
          {validationError}
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Primary Forms */}
        <div className="lg:col-span-8 space-y-6">
          {/* Card 1: Client Information */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900">
                Client Information
              </h2>
              <div className="flex items-center gap-2">
                <label
                  htmlFor="invoice-date-input"
                  className="text-xs text-slate-500"
                >
                  Issue Date
                </label>
                <input
                  id="invoice-date-input"
                  type="date"
                  value={project.invoiceDate}
                  onChange={(e) => updateField('invoiceDate', e.target.value)}
                  className="px-2.5 py-1.5 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="client-name"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Client Name
                </label>
                <input
                  id="client-name"
                  type="text"
                  value={project.clientName}
                  onChange={(e) => updateField('clientName', e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="business-name"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Organization
                </label>
                <input
                  id="business-name"
                  type="text"
                  value={project.businessName}
                  onChange={(e) => updateField('businessName', e.target.value)}
                  placeholder="Company or business name"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="client-address"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Address
                </label>
                <input
                  id="client-address"
                  type="text"
                  value={project.clientAddress}
                  onChange={(e) => updateField('clientAddress', e.target.value)}
                  placeholder="Street, city, state, postal code"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="client-phone"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Phone
                </label>
                <input
                  id="client-phone"
                  type="text"
                  value={project.clientPhone}
                  onChange={(e) => updateField('clientPhone', e.target.value)}
                  placeholder="+91"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="client-email"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Email
                </label>
                <input
                  id="client-email"
                  type="email"
                  value={project.clientEmail}
                  onChange={(e) => updateField('clientEmail', e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Project & Domain Infrastructure */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="pb-3 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900">
                Project &amp; Domain Details
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="website-name"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Website Name
                </label>
                <input
                  id="website-name"
                  type="text"
                  value={project.websiteName}
                  onChange={(e) => updateField('websiteName', e.target.value)}
                  placeholder="Project title"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="domain-name"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Domain Name
                </label>
                <input
                  id="domain-name"
                  type="text"
                  value={project.domainName}
                  onChange={(e) => handleDomainChange(e.target.value)}
                  placeholder="domain.com"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="live-url"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Live URL
                </label>
                <input
                  id="live-url"
                  type="url"
                  value={project.liveUrl}
                  onChange={(e) => updateField('liveUrl', e.target.value)}
                  placeholder="https://domain.com"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="domain-registrar"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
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
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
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
                    placeholder="Registrar name"
                    className="mt-2 w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-slate-900"
                  />
                )}
              </div>

              <div>
                <label
                  htmlFor="hosting-provider"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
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
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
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
                    placeholder="Hosting provider name"
                    className="mt-2 w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-slate-900"
                  />
                )}
              </div>

              <div>
                <label
                  htmlFor="registration-date"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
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
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="expiry-date"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Renewal Date
                </label>
                <input
                  id="expiry-date"
                  type="date"
                  value={project.expiryDate}
                  onChange={(e) => updateField('expiryDate', e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="ssl-status"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  SSL Certificate
                </label>
                <select
                  id="ssl-status"
                  value={project.sslStatus}
                  onChange={(e) =>
                    updateField('sslStatus', e.target.value as SslStatus)
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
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
                  htmlFor="project-status"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Project Status
                </label>
                <select
                  id="project-status"
                  value={project.projectStatus}
                  onChange={(e) =>
                    updateField('projectStatus', e.target.value as ProjectStatus)
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                >
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
            </div>
          </div>

          {/* Card 3: Line-Item Billing */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900">
                Line-Item Billing (INR)
              </h2>
              <button
                type="button"
                onClick={addLineItem}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Item
              </button>
            </div>

            {project.lineItems.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-lg">
                No line items added.
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="hidden sm:grid sm:grid-cols-12 gap-2.5 px-0.5 text-[11px] font-medium text-slate-500">
                  <div className="sm:col-span-6">Description</div>
                  <div className="sm:col-span-2 text-right">Qty</div>
                  <div className="sm:col-span-3 text-right">Rate (₹)</div>
                  <div className="sm:col-span-1" />
                </div>

                {project.lineItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-12 gap-2.5 items-center"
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
                          updateLineItem(item.id, {
                            description: e.target.value,
                          })
                        }
                        placeholder="Service or deliverable"
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-slate-900"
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
                        className="w-full px-2.5 py-2 text-xs font-mono text-right tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-slate-900"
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
                        className="w-full px-3 py-2 text-xs font-mono text-right tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-slate-900"
                      />
                    </div>

                    <div className="col-span-2 sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeLineItem(item.id)}
                        aria-label={`Remove line item ${idx + 1}`}
                        className="min-w-[34px] min-h-[34px] flex items-center justify-center text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-slate-100">
              <label
                htmlFor="invoice-notes"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Terms &amp; Notes
              </label>
              <textarea
                id="invoice-notes"
                rows={2}
                value={project.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="Payment terms or handover remarks"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Clean Sticky Financial Summary (No Print Preview) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 space-y-4 shadow-2xs">
            <h2 className="text-sm font-semibold text-slate-900 pb-3 border-b border-slate-100">
              Payment Summary
            </h2>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="payment-status"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Payment Status
                </label>
                <select
                  id="payment-status"
                  value={project.paymentStatus}
                  onChange={(e) =>
                    handlePaymentStatusSelect(e.target.value as PaymentStatus)
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                >
                  <option value="Unpaid">Unpaid</option>
                  <option value="Partial / Advance Paid">
                    Partial / Advance Paid
                  </option>
                  <option value="Paid in Full">Paid in Full</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="billing-discount"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Discount (₹)
                  </label>
                  <input
                    id="billing-discount"
                    type="number"
                    min={0}
                    step={100}
                    value={project.discount}
                    onChange={(e) =>
                      handleDiscountChange(Number(e.target.value))
                    }
                    className="w-full px-3 py-2 text-sm font-mono text-right tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="billing-amount-paid"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Amount Paid (₹)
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
                    className="w-full px-3 py-2 text-sm font-mono text-right tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>
            </div>

            <dl className="pt-4 border-t border-slate-100 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Subtotal</dt>
                <dd
                  className="font-mono font-medium text-slate-800 tabular-nums"
                  data-testid="studio-subtotal"
                >
                  {formatINR(summary.subtotal)}
                </dd>
              </div>
              {summary.discount > 0 && (
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Discount</dt>
                  <dd className="font-mono font-medium text-emerald-700 tabular-nums">
                    - {formatINR(summary.discount)}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <dt className="font-semibold text-slate-900">Grand Total</dt>
                <dd
                  className="font-mono text-sm font-bold text-slate-900 tabular-nums"
                  data-testid="studio-grand-total"
                >
                  {formatINR(summary.grandTotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Paid</dt>
                <dd className="font-mono font-medium text-emerald-700 tabular-nums">
                  {formatINR(summary.amountPaid)}
                </dd>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <dt className="font-semibold text-slate-900">Balance Due</dt>
                <dd
                  className={`font-mono text-sm font-bold tabular-nums ${
                    summary.balanceDue > 0
                      ? 'text-amber-700'
                      : 'text-emerald-700'
                  }`}
                  data-testid="studio-balance-due"
                >
                  {formatINR(summary.balanceDue)}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </section>
  );
};
