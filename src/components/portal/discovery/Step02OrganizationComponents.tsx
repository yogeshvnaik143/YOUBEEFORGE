import React from 'react';
import { Building2, Copy, Lock, ShieldAlert } from 'lucide-react';
import { WEBSITE_CATEGORY_OPTIONS } from '../../../data/portalOptions';
import type {
  BusinessModelType,
  DiscoveryIntakeData,
  OrganizationEntityType,
} from '../../../types/discovery';
import {
  ConditionalPanel,
  FIELD_INPUT_CLASS,
  FIELD_INPUT_ERROR_CLASS,
  FIELD_TEXTAREA_CLASS,
  FieldLabel,
  InlineFieldError,
  SingleSelectCardGrid,
} from './DiscoveryFieldPrimitives';

interface Step02ComponentProps {
  activeComponent: 4 | 5 | 6;
  data: DiscoveryIntakeData;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  onTouch: (field: string) => void;
  onUpdate: (updater: (prev: DiscoveryIntakeData) => DiscoveryIntakeData) => void;
}

const ORG_TYPE_OPTIONS: Array<{
  id: OrganizationEntityType;
  label: string;
}> = [
  { id: 'individual_startup', label: 'Individual / Early Startup' },
  { id: 'sole_proprietorship', label: 'Sole Proprietorship' },
  { id: 'partnership', label: 'Partnership Firm' },
  { id: 'llp', label: 'LLP' },
  { id: 'pvt_ltd', label: 'Private Limited (Pvt Ltd)' },
  { id: 'public_ltd', label: 'Public Limited' },
  { id: 'trust_society_ngo', label: 'Trust / Society / NGO' },
  { id: 'educational_gov', label: 'Educational / Government' },
  { id: 'other', label: 'Other' },
];

const BUSINESS_MODEL_OPTIONS: Array<{
  id: BusinessModelType;
  label: string;
  description: string;
}> = [
  { id: 'b2b', label: 'B2B', description: 'Serving other businesses' },
  { id: 'b2c', label: 'B2C', description: 'Direct to end customers' },
  { id: 'b2b2c', label: 'B2B2C', description: 'Via partners to consumers' },
  { id: 'd2c', label: 'D2C Brand', description: 'Direct online brand sales' },
  { id: 'subscription', label: 'Subscription / Retainer', description: 'Recurring plans' },
  { id: 'marketplace', label: 'Marketplace / Aggregator', description: 'Multi-vendor platform' },
  { id: 'non_profit', label: 'Non-Profit / Community', description: 'Mission or institutional' },
  { id: 'other', label: 'Other', description: 'Custom model' },
];

export const Step02OrganizationComponents: React.FC<Step02ComponentProps> = ({
  activeComponent,
  data,
  errors,
  touched,
  onTouch,
  onUpdate,
}) => {
  const showError = (key: string) => (touched[key] ? errors[key] : undefined);

  if (activeComponent === 4) {
    const c = data.c04;
    const isIndividual = c.organizationType === 'individual_startup';

    return (
      <div className="space-y-6" data-testid="component-panel-04">
        {/* Organization Name + Brand Name toggle */}
        <div className="space-y-3">
          <div>
            <FieldLabel
              htmlFor="c04-org-name"
              label="Organization, Company, or Individual Project Name"
              required
            />
            <input
              id="c04-org-name"
              data-testid="c04-org-name"
              type="text"
              value={c.organizationName}
              onBlur={() => onTouch('organizationName')}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c04: { ...prev.c04, organizationName: val },
                }));
              }}
              placeholder="e.g., Atmabala Gokarna Enterprises"
              className={`${FIELD_INPUT_CLASS} ${
                showError('organizationName') ? FIELD_INPUT_ERROR_CLASS : ''
              }`}
            />
            <InlineFieldError message={showError('organizationName')} />
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#0B0B0E] px-4 py-3">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-xs sm:text-[13px] font-medium text-slate-700 dark:text-zinc-300">
                Public-facing brand or trading name differs from the legal entity name
              </span>
              <input
                type="checkbox"
                data-testid="c04-brand-name-toggle"
                checked={c.hasDifferentBrandName}
                onChange={(e) => {
                  const checked = e.target.checked;
                  onUpdate((prev) => ({
                    ...prev,
                    c04: { ...prev.c04, hasDifferentBrandName: checked },
                  }));
                }}
                className="w-4 h-4 accent-amber-500 rounded cursor-pointer shrink-0"
              />
            </label>
          </div>

          <ConditionalPanel
            visible={c.hasDifferentBrandName}
            title="Public Brand / Trading Name"
            testId="c04-brand-name-panel"
          >
            <div>
              <FieldLabel
                htmlFor="c04-brand-name"
                label="Brand or Website Display Name"
                required
              />
              <input
                id="c04-brand-name"
                data-testid="c04-brand-name"
                type="text"
                value={c.brandTradingName}
                onBlur={() => onTouch('brandTradingName')}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c04: { ...prev.c04, brandTradingName: val },
                  }));
                }}
                placeholder="e.g., Atmabala Gokarna"
                className={`${FIELD_INPUT_CLASS} ${
                  showError('brandTradingName') ? FIELD_INPUT_ERROR_CLASS : ''
                }`}
              />
              <InlineFieldError message={showError('brandTradingName')} />
            </div>
          </ConditionalPanel>
        </div>

        {/* Organization Type */}
        <div>
          <FieldLabel
            label="Organization / Legal Entity Type"
            required
            helperText="Selecting 'Individual / Early Startup' simplifies optional corporate registration fields automatically."
          />
          <SingleSelectCardGrid
            options={ORG_TYPE_OPTIONS}
            value={c.organizationType}
            onChange={(organizationType) => {
              onTouch('organizationType');
              onUpdate((prev) => ({
                ...prev,
                c04: { ...prev.c04, organizationType },
              }));
            }}
            columnsClass="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            testIdPrefix="c04-org-type"
          />
          <InlineFieldError message={showError('organizationType')} />

          {c.organizationType === 'other' && (
            <div className="mt-3">
              <FieldLabel
                htmlFor="c04-org-type-other"
                label="Specify Entity Type"
                required
              />
              <input
                id="c04-org-type-other"
                data-testid="c04-org-type-other"
                type="text"
                value={c.organizationTypeOther}
                onBlur={() => onTouch('organizationTypeOther')}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c04: { ...prev.c04, organizationTypeOther: val },
                  }));
                }}
                placeholder="Describe entity structure"
                className={`${FIELD_INPUT_CLASS} ${
                  showError('organizationTypeOther') ? FIELD_INPUT_ERROR_CLASS : ''
                }`}
              />
              <InlineFieldError message={showError('organizationTypeOther')} />
            </div>
          )}
        </div>

        {/* Location */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <FieldLabel htmlFor="c04-country" label="Country" required />
            <input
              id="c04-country"
              data-testid="c04-country"
              type="text"
              value={c.country}
              onBlur={() => onTouch('country')}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c04: { ...prev.c04, country: val },
                }));
              }}
              placeholder="India"
              className={`${FIELD_INPUT_CLASS} ${
                showError('country') ? FIELD_INPUT_ERROR_CLASS : ''
              }`}
            />
            <InlineFieldError message={showError('country')} />
          </div>

          <div>
            <FieldLabel htmlFor="c04-state" label="State / Region" required />
            <input
              id="c04-state"
              data-testid="c04-state"
              type="text"
              value={c.state}
              onBlur={() => onTouch('state')}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c04: { ...prev.c04, state: val },
                }));
              }}
              placeholder="e.g., Karnataka"
              className={`${FIELD_INPUT_CLASS} ${
                showError('state') ? FIELD_INPUT_ERROR_CLASS : ''
              }`}
            />
            <InlineFieldError message={showError('state')} />
          </div>

          <div>
            <FieldLabel htmlFor="c04-city" label="City / Town" required />
            <input
              id="c04-city"
              data-testid="c04-city"
              type="text"
              value={c.city}
              onBlur={() => onTouch('city')}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c04: { ...prev.c04, city: val },
                }));
              }}
              placeholder="e.g., Gokarna / Bengaluru"
              className={`${FIELD_INPUT_CLASS} ${
                showError('city') ? FIELD_INPUT_ERROR_CLASS : ''
              }`}
            />
            <InlineFieldError message={showError('city')} />
          </div>
        </div>

        {/* Corporate Optional Details — simplified when Individual / Startup */}
        {isIndividual ? (
          <div
            data-testid="c04-individual-simplified-note"
            className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#0B0B0E] px-4 py-3 flex items-start gap-2.5 text-xs text-slate-600 dark:text-zinc-400"
          >
            <Building2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <span>
              Corporate registration fields (team size, registered office address, and company directory links) are hidden for Individual / Early Startup projects. If you switch entity type later, any previously typed details will reappear automatically.
            </span>
          </div>
        ) : (
          <div
            data-testid="c04-corporate-extras-panel"
            className="ybf-conditional-reveal space-y-4 pt-2 border-t border-slate-200/80 dark:border-white/[0.07]"
          >
            <p className="font-mono text-[10.5px] uppercase tracking-wider text-slate-500 dark:text-zinc-500">
              Optional Corporate Profile Details
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel
                  htmlFor="c04-year-established"
                  label="Year Established"
                  optionalTag
                />
                <input
                  id="c04-year-established"
                  data-testid="c04-year-established"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={c.yearEstablished}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                    onUpdate((prev) => ({
                      ...prev,
                      c04: { ...prev.c04, yearEstablished: val },
                    }));
                  }}
                  placeholder="e.g., 2018"
                  className={FIELD_INPUT_CLASS}
                />
              </div>

              <div>
                <FieldLabel
                  htmlFor="c04-team-size"
                  label="Approximate Team Size"
                  optionalTag
                />
                <input
                  id="c04-team-size"
                  data-testid="c04-team-size"
                  type="text"
                  value={c.teamSize}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdate((prev) => ({
                      ...prev,
                      c04: { ...prev.c04, teamSize: val },
                    }));
                  }}
                  placeholder="e.g., 10–25 employees"
                  className={FIELD_INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <FieldLabel
                htmlFor="c04-registered-address"
                label="Office / Operational Address"
                optionalTag
              />
              <textarea
                id="c04-registered-address"
                data-testid="c04-registered-address"
                rows={2}
                value={c.registeredAddress}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c04: { ...prev.c04, registeredAddress: val },
                  }));
                }}
                placeholder="Street, landmark, postal code"
                className={FIELD_TEXTAREA_CLASS}
              />
            </div>

            <div>
              <FieldLabel
                htmlFor="c04-company-profile-url"
                label="Company Profile / LinkedIn / Directory URL"
                optionalTag
              />
              <input
                id="c04-company-profile-url"
                data-testid="c04-company-profile-url"
                type="url"
                value={c.companyProfileUrl}
                onBlur={() => onTouch('companyProfileUrl')}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c04: { ...prev.c04, companyProfileUrl: val },
                  }));
                }}
                placeholder="https://linkedin.com/company/..."
                className={`${FIELD_INPUT_CLASS} ${
                  showError('companyProfileUrl') ? FIELD_INPUT_ERROR_CLASS : ''
                }`}
              />
              <InlineFieldError message={showError('companyProfileUrl')} />
            </div>
          </div>
        )}
      </div>
    );
  }

  if (activeComponent === 5) {
    const c = data.c05;

    return (
      <div className="space-y-6" data-testid="component-panel-05">
        {/* Primary Industry (20 Verticals) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel
              htmlFor="c05-primary-industry"
              label="Primary Industry Vertical"
              required
              helperText="Matches recommended pages, palettes, and feature modules in later steps."
            />
            <select
              id="c05-primary-industry"
              data-testid="c05-primary-industry"
              value={c.primaryIndustry}
              onBlur={() => onTouch('primaryIndustry')}
              onChange={(e) => {
                const val = e.target.value as DiscoveryIntakeData['c05']['primaryIndustry'];
                onTouch('primaryIndustry');
                onUpdate((prev) => ({
                  ...prev,
                  c05: { ...prev.c05, primaryIndustry: val },
                }));
              }}
              className={`${FIELD_INPUT_CLASS} cursor-pointer ${
                showError('primaryIndustry') ? FIELD_INPUT_ERROR_CLASS : ''
              }`}
            >
              <option value="">Select primary industry vertical…</option>
              {WEBSITE_CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            <InlineFieldError message={showError('primaryIndustry')} />
          </div>

          <div>
            <FieldLabel
              htmlFor="c05-secondary-spec"
              label="Secondary Specialization / Niche"
              optionalTag
              helperText="For example, 'Coastal cab transfers & homestays' or 'Pediatric dentistry'."
            />
            <input
              id="c05-secondary-spec"
              data-testid="c05-secondary-spec"
              type="text"
              value={c.secondarySpecialization}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c05: { ...prev.c05, secondarySpecialization: val },
                }));
              }}
              placeholder="Optional sub-specialty"
              className={FIELD_INPUT_CLASS}
            />
          </div>
        </div>

        {/* Business Model */}
        <div>
          <FieldLabel label="Business Model" required />
          <SingleSelectCardGrid
            options={BUSINESS_MODEL_OPTIONS}
            value={c.businessModel}
            onChange={(businessModel) => {
              onTouch('businessModel');
              onUpdate((prev) => ({
                ...prev,
                c05: { ...prev.c05, businessModel },
              }));
            }}
            columnsClass="grid-cols-2 lg:grid-cols-4"
            testIdPrefix="c05-business-model"
          />
          <InlineFieldError message={showError('businessModel')} />

          {c.businessModel === 'other' && (
            <div className="mt-3">
              <FieldLabel
                htmlFor="c05-model-other"
                label="Describe Business Model"
                required
              />
              <input
                id="c05-model-other"
                data-testid="c05-model-other"
                type="text"
                value={c.businessModelOther}
                onBlur={() => onTouch('businessModelOther')}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c05: { ...prev.c05, businessModelOther: val },
                  }));
                }}
                placeholder="Explain how your organization delivers value"
                className={`${FIELD_INPUT_CLASS} ${
                  showError('businessModelOther') ? FIELD_INPUT_ERROR_CLASS : ''
                }`}
              />
              <InlineFieldError message={showError('businessModelOther')} />
            </div>
          )}
        </div>

        {/* Core Offerings & Revenue Model */}
        <div>
          <FieldLabel
            htmlFor="c05-core-offerings"
            label="Core Products / Services & Revenue Model"
            required
            helperText="Briefly list what you sell or provide and how customers pay (fixed fees, quotes, bookings, subscriptions, online checkout)."
          />
          <textarea
            id="c05-core-offerings"
            data-testid="c05-core-offerings"
            rows={3}
            value={c.coreOfferingsAndRevenue}
            onBlur={() => onTouch('coreOfferingsAndRevenue')}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate((prev) => ({
                ...prev,
                c05: { ...prev.c05, coreOfferingsAndRevenue: val },
              }));
            }}
            placeholder="e.g., Airport & local cab transfers, room stays, insurance renewals, and e-governance desk services billed per booking or service."
            className={`${FIELD_TEXTAREA_CLASS} ${
              showError('coreOfferingsAndRevenue') ? FIELD_INPUT_ERROR_CLASS : ''
            }`}
          />
          <InlineFieldError message={showError('coreOfferingsAndRevenue')} />
        </div>

        {/* Optional Operational Footprint */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <FieldLabel
              htmlFor="c05-branch-count"
              label="Branches / Locations"
              optionalTag
            />
            <input
              id="c05-branch-count"
              data-testid="c05-branch-count"
              type="text"
              value={c.branchCount}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c05: { ...prev.c05, branchCount: val },
                }));
              }}
              placeholder="e.g., 1 main office, 3 desks"
              className={FIELD_INPUT_CLASS}
            />
          </div>

          <div>
            <FieldLabel
              htmlFor="c05-service-areas"
              label="Primary Service Areas"
              optionalTag
            />
            <input
              id="c05-service-areas"
              data-testid="c05-service-areas"
              type="text"
              value={c.serviceAreas}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c05: { ...prev.c05, serviceAreas: val },
                }));
              }}
              placeholder="e.g., Gokarna, Kumta, Goa, Mangalore"
              className={FIELD_INPUT_CLASS}
            />
          </div>

          <div>
            <FieldLabel
              htmlFor="c05-operating-hours"
              label="Operating Hours"
              optionalTag
            />
            <input
              id="c05-operating-hours"
              data-testid="c05-operating-hours"
              type="text"
              value={c.operatingHours}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c05: { ...prev.c05, operatingHours: val },
                }));
              }}
              placeholder="e.g., Daily 7:00 AM – 10:00 PM"
              className={FIELD_INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    );
  }

  // Component 06 — Billing, Tax & Procurement Details
  const c = data.c06;

  return (
    <div className="space-y-6" data-testid="component-panel-06">
      {/* Strict Separation Callout */}
      <div
        data-testid="c06-privacy-separation-banner"
        className="rounded-xl border border-slate-300/80 dark:border-white/[0.12] bg-slate-100/80 dark:bg-[#0D0D12] p-4 flex items-start gap-3"
      >
        <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 inline-flex items-center justify-center shrink-0">
          <Lock className="w-4 h-4" />
        </div>
        <div className="space-y-0.5 text-xs">
          <div className="font-semibold text-slate-900 dark:text-white">
            Private Commercial & Tax Context — Never Published on Your Website
          </div>
          <p className="text-slate-600 dark:text-zinc-400 leading-relaxed">
            These details are kept strictly separate from public website content and are used only for formal quotations, Statement of Work (SOW), and tax invoicing.
          </p>
        </div>
      </div>

      {/* Formal Quotation / Tax Invoice Selector */}
      <div className="space-y-3">
        <FieldLabel
          label="Do you require a formal commercial quotation or GST tax invoice?"
          required
          glossaryTerm="SOW"
        />
        <SingleSelectCardGrid
          options={[
            {
              id: 'yes',
              label: 'Yes — Formal Quotation / Tax Invoice',
              description: 'Provide legal billing entity & accounts details below',
            },
            {
              id: 'no',
              label: 'No — Standard Receipt / Individual Billing',
              description: 'Skip corporate billing & GSTIN fields',
            },
          ]}
          value={c.requiresFormalInvoice}
          onChange={(requiresFormalInvoice) => {
            onTouch('requiresFormalInvoice');
            onUpdate((prev) => ({
              ...prev,
              c06: { ...prev.c06, requiresFormalInvoice },
            }));
          }}
          columnsClass="grid-cols-1 sm:grid-cols-2"
          testIdPrefix="c06-formal-invoice"
        />
        <InlineFieldError message={showError('requiresFormalInvoice')} />

        <ConditionalPanel
          visible={c.requiresFormalInvoice === 'yes'}
          title="Commercial Billing & Procurement Coordinates"
          testId="c06-billing-panel"
        >
          {data.c04.organizationName.trim() && (
            <div className="flex justify-end">
              <button
                type="button"
                data-testid="c06-copy-org-btn"
                onClick={() => {
                  onTouch('billingEntityName');
                  onTouch('billingEmail');
                  onTouch('billingAddress');
                  const fallbackAddr = [
                    data.c04.registeredAddress.trim(),
                    data.c04.city.trim(),
                    data.c04.state.trim(),
                    data.c04.country.trim(),
                  ]
                    .filter(Boolean)
                    .join(', ');
                  onUpdate((prev) => ({
                    ...prev,
                    c06: {
                      ...prev.c06,
                      billingEntityName:
                        prev.c06.billingEntityName || data.c04.organizationName,
                      billingEmail:
                        prev.c06.billingEmail || data.c02.businessEmail,
                      billingAddress: prev.c06.billingAddress || fallbackAddr,
                    },
                  }));
                }}
                className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 inline-flex items-center gap-1.5 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Organization Details</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel
                htmlFor="c06-billing-entity"
                label="Legal Billing Entity Name"
                required
              />
              <input
                id="c06-billing-entity"
                data-testid="c06-billing-entity"
                type="text"
                value={c.billingEntityName}
                onBlur={() => onTouch('billingEntityName')}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c06: { ...prev.c06, billingEntityName: val },
                  }));
                }}
                placeholder="Exact entity name for invoices"
                className={`${FIELD_INPUT_CLASS} ${
                  showError('billingEntityName') ? FIELD_INPUT_ERROR_CLASS : ''
                }`}
              />
              <InlineFieldError message={showError('billingEntityName')} />
            </div>

            <div>
              <FieldLabel
                htmlFor="c06-billing-email"
                label="Billing / Accounts Email"
                required
              />
              <input
                id="c06-billing-email"
                data-testid="c06-billing-email"
                type="email"
                value={c.billingEmail}
                onBlur={() => onTouch('billingEmail')}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c06: { ...prev.c06, billingEmail: val },
                  }));
                }}
                placeholder="accounts@organization.com"
                className={`${FIELD_INPUT_CLASS} ${
                  showError('billingEmail') ? FIELD_INPUT_ERROR_CLASS : ''
                }`}
              />
              <InlineFieldError message={showError('billingEmail')} />
            </div>
          </div>

          <div>
            <FieldLabel
              htmlFor="c06-billing-address"
              label="Registered Billing Address"
              required
            />
            <textarea
              id="c06-billing-address"
              data-testid="c06-billing-address"
              rows={2}
              value={c.billingAddress}
              onBlur={() => onTouch('billingAddress')}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c06: { ...prev.c06, billingAddress: val },
                }));
              }}
              placeholder="Full registered address with city, state & PIN code"
              className={`${FIELD_TEXTAREA_CLASS} ${
                showError('billingAddress') ? FIELD_INPUT_ERROR_CLASS : ''
              }`}
            />
            <InlineFieldError message={showError('billingAddress')} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel
                htmlFor="c06-gstin"
                label="GSTIN / Tax Registration Number"
                optionalTag
              />
              <input
                id="c06-gstin"
                data-testid="c06-gstin"
                type="text"
                value={c.gstin}
                onChange={(e) => {
                  const val = e.target.value.toUpperCase();
                  onUpdate((prev) => ({
                    ...prev,
                    c06: { ...prev.c06, gstin: val },
                  }));
                }}
                placeholder="e.g., 29ABCDE1234F1Z5"
                className={`${FIELD_INPUT_CLASS} font-mono uppercase`}
              />
            </div>

            <div>
              <FieldLabel
                htmlFor="c06-po-vendor"
                label="PO / Vendor Registration Notes"
                optionalTag
              />
              <input
                id="c06-po-vendor"
                data-testid="c06-po-vendor"
                type="text"
                value={c.poVendorRequirements}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c06: { ...prev.c06, poVendorRequirements: val },
                  }));
                }}
                placeholder="e.g., Requires formal PO before invoice"
                className={FIELD_INPUT_CLASS}
              />
            </div>
          </div>
        </ConditionalPanel>

        {c.requiresFormalInvoice === 'no' && (
          <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#0B0B0E] px-4 py-3 flex items-center gap-2.5 text-xs text-slate-600 dark:text-zinc-400">
            <ShieldAlert className="w-4 h-4 text-slate-400 dark:text-zinc-500 shrink-0" />
            <span>
              We will issue a clean standard commercial estimate & payment receipt to your primary contact email.
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
