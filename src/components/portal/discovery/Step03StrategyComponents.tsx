import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type {
  CustomerAudienceType,
  DiscoveryIntakeData,
  GeographicReachType,
  LocalizationFeatureId,
  PrimaryWebsiteGoalType,
  SuccessMetricId,
} from '../../../types/discovery';
import {
  ConditionalPanel,
  FIELD_INPUT_CLASS,
  FIELD_INPUT_ERROR_CLASS,
  FIELD_TEXTAREA_CLASS,
  FieldLabel,
  InlineFieldError,
  MultiSelectChipGrid,
  SingleSelectCardGrid,
} from './DiscoveryFieldPrimitives';

interface Step03ComponentProps {
  activeComponent: 7 | 8 | 9 | 10;
  data: DiscoveryIntakeData;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  onTouch: (field: string) => void;
  onUpdate: (updater: (prev: DiscoveryIntakeData) => DiscoveryIntakeData) => void;
}

const PRIMARY_GOAL_OPTIONS: Array<{
  id: PrimaryWebsiteGoalType;
  label: string;
}> = [
  { id: 'generate_enquiries', label: 'Generate Enquiries / Leads' },
  { id: 'sell_products', label: 'Sell Products Online' },
  { id: 'sell_services', label: 'Sell Services / Packages' },
  { id: 'accept_bookings', label: 'Accept Bookings / Appointments' },
  { id: 'build_brand_awareness', label: 'Build Brand Credibility' },
  { id: 'customer_support', label: 'Customer Support & Self-Service' },
  { id: 'manage_members', label: 'Manage Members / Portal' },
  { id: 'digitize_operations', label: 'Digitize Internal Operations' },
  { id: 'other', label: 'Other' },
];

const SUCCESS_METRIC_OPTIONS: Array<{ id: SuccessMetricId; label: string }> = [
  { id: 'leads', label: 'Qualified Leads & Enquiries' },
  { id: 'online_sales', label: 'Online Sales & Orders' },
  { id: 'bookings', label: 'Confirmed Bookings' },
  { id: 'registrations', label: 'User Registrations' },
  { id: 'engagement', label: 'Content Engagement' },
  { id: 'reduced_manual_work', label: 'Reduced Manual Calls / Work' },
];

const CUSTOMER_TYPE_OPTIONS: Array<{
  id: CustomerAudienceType;
  label: string;
}> = [
  { id: 'individuals', label: 'Individuals / Families' },
  { id: 'businesses', label: 'Businesses (B2B)' },
  { id: 'institutions', label: 'Institutions / Schools' },
  { id: 'government', label: 'Government / Public' },
  { id: 'mixed', label: 'Mixed Audience' },
];

const GEOGRAPHIC_REACH_OPTIONS: Array<{
  id: GeographicReachType;
  label: string;
  description: string;
}> = [
  { id: 'local', label: 'Local', description: 'City or town radius' },
  { id: 'regional', label: 'Regional', description: 'District or state-wide' },
  { id: 'national', label: 'National', description: 'Across the country' },
  { id: 'international', label: 'International', description: 'Global audience' },
];

const PRIMARY_LANGUAGE_PRESETS = [
  'English',
  'Kannada',
  'Hindi',
  'Marathi',
  'Konkani',
  'Tamil',
  'Telugu',
];

const ADDITIONAL_LANGUAGE_OPTIONS = [
  { id: 'Kannada', label: 'Kannada' },
  { id: 'Hindi', label: 'Hindi' },
  { id: 'English', label: 'English' },
  { id: 'Marathi', label: 'Marathi' },
  { id: 'Konkani', label: 'Konkani' },
  { id: 'Tamil', label: 'Tamil' },
  { id: 'Telugu', label: 'Telugu' },
  { id: 'Malayalam', label: 'Malayalam' },
  { id: 'French', label: 'French' },
  { id: 'German', label: 'German' },
  { id: 'Arabic', label: 'Arabic' },
  { id: 'Spanish', label: 'Spanish' },
];

const LOCALIZATION_NEED_OPTIONS: Array<{
  id: LocalizationFeatureId;
  label: string;
}> = [
  { id: 'currency', label: 'Multi-Currency Display' },
  { id: 'tax_display', label: 'Regional Tax / GST Display' },
  { id: 'shipping_rules', label: 'Region-Specific Shipping Rules' },
  { id: 'regional_content', label: 'Regional Content / Pricing Variants' },
  { id: 'date_time_formats', label: 'Local Date & Time Formats' },
];

export const Step03StrategyComponents: React.FC<Step03ComponentProps> = ({
  activeComponent,
  data,
  errors,
  touched,
  onTouch,
  onUpdate,
}) => {
  const showError = (key: string) => (touched[key] ? errors[key] : undefined);

  if (activeComponent === 7) {
    const c = data.c07;

    const addCompetitor = () => {
      onUpdate((prev) => ({
        ...prev,
        c07: {
          ...prev.c07,
          competitors: [
            ...prev.c07.competitors,
            { id: `comp-${Date.now()}-${prev.c07.competitors.length}`, name: '', url: '' },
          ],
        },
      }));
    };

    const removeCompetitor = (id: string) => {
      onUpdate((prev) => ({
        ...prev,
        c07: {
          ...prev.c07,
          competitors: prev.c07.competitors.filter((item) => item.id !== id),
        },
      }));
    };

    const updateCompetitor = (id: string, field: 'name' | 'url', value: string) => {
      onTouch('competitors');
      onUpdate((prev) => ({
        ...prev,
        c07: {
          ...prev.c07,
          competitors: prev.c07.competitors.map((item) =>
            item.id === id ? { ...item, [field]: value } : item
          ),
        },
      }));
    };

    return (
      <div className="space-y-6" data-testid="component-panel-07">
        <div>
          <FieldLabel
            htmlFor="c07-org-overview"
            label="Organization Overview"
            required
            helperText="Who you are, what you do, and the core customers or communities you serve."
          />
          <textarea
            id="c07-org-overview"
            data-testid="c07-org-overview"
            rows={3}
            value={c.organizationOverview}
            onBlur={() => onTouch('organizationOverview')}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate((prev) => ({
                ...prev,
                c07: { ...prev.c07, organizationOverview: val },
              }));
            }}
            placeholder="Write 2–4 plain-language sentences introducing your organization..."
            className={`${FIELD_TEXTAREA_CLASS} ${
              showError('organizationOverview') ? FIELD_INPUT_ERROR_CLASS : ''
            }`}
          />
          <InlineFieldError message={showError('organizationOverview')} />
        </div>

        <div>
          <FieldLabel
            htmlFor="c07-offerings-benefits"
            label="Primary Products / Services & Key Benefits"
            required
            helperText="Highlight the top offerings visitors should immediately understand on your site."
          />
          <textarea
            id="c07-offerings-benefits"
            data-testid="c07-offerings-benefits"
            rows={3}
            value={c.primaryOfferingsBenefits}
            onBlur={() => onTouch('primaryOfferingsBenefits')}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate((prev) => ({
                ...prev,
                c07: { ...prev.c07, primaryOfferingsBenefits: val },
              }));
            }}
            placeholder="List your headline services/products and why customers choose them..."
            className={`${FIELD_TEXTAREA_CLASS} ${
              showError('primaryOfferingsBenefits') ? FIELD_INPUT_ERROR_CLASS : ''
            }`}
          />
          <InlineFieldError message={showError('primaryOfferingsBenefits')} />
        </div>

        <div>
          <FieldLabel
            htmlFor="c07-differentiators"
            label="Key Differentiators & Concrete Proof Points"
            required
            helperText="Avoid generic claims — cite concrete facts (years operating, verified fleet, certifications, turnaround times, local presence)."
          />
          <textarea
            id="c07-differentiators"
            data-testid="c07-differentiators"
            rows={3}
            value={c.keyDifferentiators}
            onBlur={() => onTouch('keyDifferentiators')}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate((prev) => ({
                ...prev,
                c07: { ...prev.c07, keyDifferentiators: val },
              }));
            }}
            placeholder="e.g., 12+ years local presence, transparent fixed airport tariffs, 24x7 verified drivers, single desk for travel + stays + documentation."
            className={`${FIELD_TEXTAREA_CLASS} ${
              showError('keyDifferentiators') ? FIELD_INPUT_ERROR_CLASS : ''
            }`}
          />
          <InlineFieldError message={showError('keyDifferentiators')} />
        </div>

        {/* Optional Repeating Competitors List */}
        <div className="space-y-3 pt-2 border-t border-slate-200/80 dark:border-white/[0.07]">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <FieldLabel
              label="Key Competitors or Industry Benchmarks"
              optionalTag
              helperText="Add competitors whose positioning or websites we should study."
            />
            <button
              type="button"
              onClick={addCompetitor}
              data-testid="c07-add-competitor-btn"
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Competitor</span>
            </button>
          </div>

          {c.competitors.length > 0 && (
            <div className="space-y-2.5" data-testid="c07-competitors-list">
              {c.competitors.map((comp, idx) => (
                <div
                  key={comp.id}
                  className="grid grid-cols-1 sm:grid-cols-[1fr_1.2fr_auto] gap-2.5 items-center rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#0B0B0E] p-3"
                >
                  <input
                    type="text"
                    value={comp.name}
                    data-testid={`c07-comp-name-${idx}`}
                    onChange={(e) =>
                      updateCompetitor(comp.id, 'name', e.target.value)
                    }
                    placeholder="Competitor name"
                    className={FIELD_INPUT_CLASS}
                  />
                  <input
                    type="url"
                    value={comp.url}
                    data-testid={`c07-comp-url-${idx}`}
                    onChange={(e) =>
                      updateCompetitor(comp.id, 'url', e.target.value)
                    }
                    placeholder="https://competitor.com"
                    className={FIELD_INPUT_CLASS}
                  />
                  <button
                    type="button"
                    onClick={() => removeCompetitor(comp.id)}
                    data-testid={`c07-comp-remove-${idx}`}
                    aria-label="Remove competitor"
                    title="Remove competitor"
                    className="ybf-icon-btn h-10 w-10 rounded-xl border border-slate-200 dark:border-white/[0.1] text-slate-500 hover:text-rose-500 hover:border-rose-500/40 justify-self-end"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <InlineFieldError message={errors.competitors} />
        </div>
      </div>
    );
  }

  if (activeComponent === 8) {
    const c = data.c08;

    const toggleMetric = (metric: SuccessMetricId) => {
      onUpdate((prev) => {
        const exists = prev.c08.successMetrics.includes(metric);
        return {
          ...prev,
          c08: {
            ...prev.c08,
            successMetrics: exists
              ? prev.c08.successMetrics.filter((m) => m !== metric)
              : [...prev.c08.successMetrics, metric],
          },
        };
      });
    };

    return (
      <div className="space-y-6" data-testid="component-panel-08">
        <div>
          <FieldLabel
            label="Primary Website Goal"
            required
            helperText="Pick the #1 outcome this website must achieve first."
          />
          <SingleSelectCardGrid
            options={PRIMARY_GOAL_OPTIONS}
            value={c.primaryGoal}
            onChange={(primaryGoal) => {
              onTouch('primaryGoal');
              onUpdate((prev) => ({
                ...prev,
                c08: { ...prev.c08, primaryGoal },
              }));
            }}
            columnsClass="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            testIdPrefix="c08-primary-goal"
          />
          <InlineFieldError message={showError('primaryGoal')} />

          {c.primaryGoal === 'other' && (
            <div className="mt-3">
              <FieldLabel
                htmlFor="c08-goal-other"
                label="Describe Primary Website Goal"
                required
              />
              <input
                id="c08-goal-other"
                data-testid="c08-goal-other"
                type="text"
                value={c.primaryGoalOther}
                onBlur={() => onTouch('primaryGoalOther')}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c08: { ...prev.c08, primaryGoalOther: val },
                  }));
                }}
                placeholder="Specify your main website goal"
                className={`${FIELD_INPUT_CLASS} ${
                  showError('primaryGoalOther') ? FIELD_INPUT_ERROR_CLASS : ''
                }`}
              />
              <InlineFieldError message={showError('primaryGoalOther')} />
            </div>
          )}
        </div>

        <div>
          <FieldLabel
            htmlFor="c08-expected-outcomes"
            label="Expected Business Outcomes"
            required
            helperText="What measurable change should happen within 3–6 months of launching?"
          />
          <textarea
            id="c08-expected-outcomes"
            data-testid="c08-expected-outcomes"
            rows={3}
            value={c.expectedOutcomes}
            onBlur={() => onTouch('expectedOutcomes')}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate((prev) => ({
                ...prev,
                c08: { ...prev.c08, expectedOutcomes: val },
              }));
            }}
            placeholder="e.g., Double direct WhatsApp & form enquiries while reducing repetitive phone calls for standard pricing."
            className={`${FIELD_TEXTAREA_CLASS} ${
              showError('expectedOutcomes') ? FIELD_INPUT_ERROR_CLASS : ''
            }`}
          />
          <InlineFieldError message={showError('expectedOutcomes')} />
        </div>

        <div>
          <FieldLabel
            label="Key Success Metrics to Track"
            optionalTag
            glossaryTerm="Analytics"
            helperText="Select all indicators that matter to your team."
          />
          <MultiSelectChipGrid
            options={SUCCESS_METRIC_OPTIONS}
            values={c.successMetrics}
            onToggle={toggleMetric}
            testIdPrefix="c08-metric"
          />
        </div>

        <div>
          <FieldLabel
            htmlFor="c08-target-volume"
            label="Target Monthly Volume or Benchmark Notes"
            optionalTag
          />
          <input
            id="c08-target-volume"
            data-testid="c08-target-volume"
            type="text"
            value={c.targetVolumeNotes}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate((prev) => ({
                ...prev,
                c08: { ...prev.c08, targetVolumeNotes: val },
              }));
            }}
            placeholder="e.g., 150+ monthly enquiries or 40 confirmed weekend stays/month"
            className={FIELD_INPUT_CLASS}
          />
        </div>
      </div>
    );
  }

  if (activeComponent === 9) {
    const c = data.c09;

    return (
      <div className="space-y-6" data-testid="component-panel-09">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel
              htmlFor="c09-primary-audience"
              label="Primary Target Audience"
              required
              helperText="Who visits most often and what are they trying to accomplish?"
            />
            <textarea
              id="c09-primary-audience"
              data-testid="c09-primary-audience"
              rows={3}
              value={c.primaryAudience}
              onBlur={() => onTouch('primaryAudience')}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c09: { ...prev.c09, primaryAudience: val },
                }));
              }}
              placeholder="e.g., Families, solo travellers, and pilgrims visiting Gokarna from Bengaluru, Mumbai, and Goa."
              className={`${FIELD_TEXTAREA_CLASS} ${
                showError('primaryAudience') ? FIELD_INPUT_ERROR_CLASS : ''
              }`}
            />
            <InlineFieldError message={showError('primaryAudience')} />
          </div>

          <div>
            <FieldLabel
              htmlFor="c09-secondary-audience"
              label="Secondary Audience"
              optionalTag
              helperText="Secondary groups such as corporate planners, local residents, or agents."
            />
            <textarea
              id="c09-secondary-audience"
              data-testid="c09-secondary-audience"
              rows={3}
              value={c.secondaryAudience}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c09: { ...prev.c09, secondaryAudience: val },
                }));
              }}
              placeholder="e.g., Local business owners needing insurance renewals or digital e-governance desk assistance."
              className={FIELD_TEXTAREA_CLASS}
            />
          </div>
        </div>

        <div>
          <FieldLabel label="Primary Customer Type" required />
          <SingleSelectCardGrid
            options={CUSTOMER_TYPE_OPTIONS}
            value={c.customerType}
            onChange={(customerType) => {
              onTouch('customerType');
              onUpdate((prev) => ({
                ...prev,
                c09: { ...prev.c09, customerType },
              }));
            }}
            columnsClass="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
            testIdPrefix="c09-customer-type"
          />
          <InlineFieldError message={showError('customerType')} />
        </div>

        <div>
          <FieldLabel label="Geographic Reach" required />
          <SingleSelectCardGrid
            options={GEOGRAPHIC_REACH_OPTIONS}
            value={c.geographicReach}
            onChange={(geographicReach) => {
              onTouch('geographicReach');
              onUpdate((prev) => ({
                ...prev,
                c09: { ...prev.c09, geographicReach },
              }));
            }}
            columnsClass="grid-cols-2 lg:grid-cols-4"
            testIdPrefix="c09-geo-reach"
          />
          <InlineFieldError message={showError('geographicReach')} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel
              htmlFor="c09-profile-notes"
              label="Target Profile / Demographics"
              optionalTag
            />
            <input
              id="c09-profile-notes"
              data-testid="c09-profile-notes"
              type="text"
              value={c.targetProfileNotes}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c09: { ...prev.c09, targetProfileNotes: val },
                }));
              }}
              placeholder="e.g., Ages 24–60, primarily mobile browsers on 4G/5G"
              className={FIELD_INPUT_CLASS}
            />
          </div>

          <div>
            <FieldLabel
              htmlFor="c09-accessibility-notes"
              label="Digital Confidence & Accessibility Notes"
              optionalTag
            />
            <input
              id="c09-accessibility-notes"
              data-testid="c09-accessibility-notes"
              type="text"
              value={c.digitalConfidenceNotes}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate((prev) => ({
                  ...prev,
                  c09: { ...prev.c09, digitalConfidenceNotes: val },
                }));
              }}
              placeholder="e.g., Large readable text & direct WhatsApp buttons for older visitors"
              className={FIELD_INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    );
  }

  // Component 10 — Languages & Content Localization
  const c = data.c10;
  const hasAdditionalLanguages =
    c.additionalLanguages.length > 0 ||
    c.otherAdditionalLanguage.trim().length > 0;

  const filteredAdditionalOptions = ADDITIONAL_LANGUAGE_OPTIONS.filter(
    (opt) => opt.id.toLowerCase() !== c.primaryLanguage.trim().toLowerCase()
  );

  const toggleAdditionalLang = (lang: string) => {
    onUpdate((prev) => {
      const exists = prev.c10.additionalLanguages.includes(lang);
      return {
        ...prev,
        c10: {
          ...prev.c10,
          additionalLanguages: exists
            ? prev.c10.additionalLanguages.filter((l) => l !== lang)
            : [...prev.c10.additionalLanguages, lang],
        },
      };
    });
  };

  const toggleLocalizationFeature = (feat: LocalizationFeatureId) => {
    onUpdate((prev) => {
      const exists = prev.c10.localizedRegionalNeeds.includes(feat);
      return {
        ...prev,
        c10: {
          ...prev.c10,
          localizedRegionalNeeds: exists
            ? prev.c10.localizedRegionalNeeds.filter((f) => f !== feat)
            : [...prev.c10.localizedRegionalNeeds, feat],
        },
      };
    });
  };

  return (
    <div className="space-y-6" data-testid="component-panel-10">
      {/* Primary Language */}
      <div className="space-y-3">
        <FieldLabel
          htmlFor="c10-primary-language"
          label="Primary Website Language"
          required
          glossaryTerm="SEO"
          helperText="Pick a preset or enter any language for the default version of your website."
        />
        <div className="flex flex-wrap gap-2">
          {PRIMARY_LANGUAGE_PRESETS.map((lang) => {
            const active =
              c.primaryLanguage.trim().toLowerCase() === lang.toLowerCase();
            return (
              <button
                key={lang}
                type="button"
                data-testid={`c10-primary-lang-${lang.toLowerCase()}`}
                onClick={() => {
                  onTouch('primaryLanguage');
                  onUpdate((prev) => ({
                    ...prev,
                    c10: {
                      ...prev.c10,
                      primaryLanguage: lang,
                      additionalLanguages: prev.c10.additionalLanguages.filter(
                        (l) => l.toLowerCase() !== lang.toLowerCase()
                      ),
                    },
                  }));
                }}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-medium transition-all ${
                  active
                    ? 'border-amber-500 bg-amber-500/12 text-amber-800 dark:text-amber-300 font-semibold'
                    : 'border-slate-200 dark:border-white/[0.1] bg-slate-50/70 dark:bg-[#0B0B0E] text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-white/20'
                }`}
              >
                {lang}
              </button>
            );
          })}
        </div>
        <input
          id="c10-primary-language"
          data-testid="c10-primary-language"
          type="text"
          value={c.primaryLanguage}
          onBlur={() => onTouch('primaryLanguage')}
          onChange={(e) => {
            const val = e.target.value;
            onUpdate((prev) => ({
              ...prev,
              c10: { ...prev.c10, primaryLanguage: val },
            }));
          }}
          placeholder="Or type another primary language"
          className={`${FIELD_INPUT_CLASS} ${
            showError('primaryLanguage') ? FIELD_INPUT_ERROR_CLASS : ''
          }`}
        />
        <InlineFieldError message={showError('primaryLanguage')} />
      </div>

      {/* Optional Additional Languages */}
      <div className="space-y-3">
        <FieldLabel
          label="Additional Languages (Multilingual Support)"
          optionalTag
          helperText="Leave empty for a single-language site. Selecting one or more unlocks multilingual workflow options below."
        />
        <MultiSelectChipGrid
          options={filteredAdditionalOptions}
          values={c.additionalLanguages}
          onToggle={toggleAdditionalLang}
          testIdPrefix="c10-add-lang"
        />
        <div>
          <FieldLabel
            htmlFor="c10-other-lang"
            label="Other Additional Language(s)"
            optionalTag
          />
          <input
            id="c10-other-lang"
            data-testid="c10-other-lang"
            type="text"
            value={c.otherAdditionalLanguage}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate((prev) => ({
                ...prev,
                c10: { ...prev.c10, otherAdditionalLanguage: val },
              }));
            }}
            placeholder="e.g., Gujarati, Russian, Japanese"
            className={FIELD_INPUT_CLASS}
          />
        </div>
      </div>

      {/* Conditional Multilingual Workflow Branch */}
      <ConditionalPanel
        visible={hasAdditionalLanguages}
        title="Multilingual CMS & Localization Workflow"
        note="Deselecting all additional languages hides these fields while preserving your choices."
        testId="c10-multilingual-panel"
      >
        <div>
          <FieldLabel
            label="Do you need a Multilingual CMS to edit translations yourself?"
            required
            glossaryTerm="CMS"
          />
          <SingleSelectCardGrid
            options={[
              { id: 'yes', label: 'Yes — Self-Editable Multilingual CMS' },
              { id: 'no', label: 'No — Static / Managed Translations' },
              { id: 'recommend', label: 'Recommend Best Option' },
            ]}
            value={c.multilingualCmsNeeded}
            onChange={(multilingualCmsNeeded) => {
              onTouch('multilingualCmsNeeded');
              onUpdate((prev) => ({
                ...prev,
                c10: { ...prev.c10, multilingualCmsNeeded },
              }));
            }}
            columnsClass="grid-cols-1 sm:grid-cols-3"
            testIdPrefix="c10-cms"
          />
          <InlineFieldError message={showError('multilingualCmsNeeded')} />
        </div>

        <div>
          <FieldLabel label="Who Will Provide & Maintain Translations?" required />
          <SingleSelectCardGrid
            options={[
              { id: 'client', label: 'Our Team Provides Translations' },
              { id: 'agency', label: 'YouBeeForge Coordinates Translations' },
              { id: 'shared', label: 'Shared Collaboration' },
              { id: 'external', label: 'Third-Party Translator' },
            ]}
            value={c.translationOwner}
            onChange={(translationOwner) => {
              onTouch('translationOwner');
              onUpdate((prev) => ({
                ...prev,
                c10: { ...prev.c10, translationOwner },
              }));
            }}
            columnsClass="grid-cols-1 sm:grid-cols-2"
            testIdPrefix="c10-translation-owner"
          />
          <InlineFieldError message={showError('translationOwner')} />
        </div>

        <div>
          <FieldLabel label="Language Switcher Behavior" required />
          <SingleSelectCardGrid
            options={[
              {
                id: 'manual',
                label: 'Manual Language Switcher',
                description: 'Visitor picks language in header',
              },
              {
                id: 'browser_suggested',
                label: 'Browser-Suggested Prompt',
                description: 'Suggests matching browser language',
              },
              {
                id: 'both',
                label: 'Both Manual + Suggested',
                description: 'Auto-suggest with clear manual override',
              },
            ]}
            value={c.languageSwitcherMode}
            onChange={(languageSwitcherMode) => {
              onTouch('languageSwitcherMode');
              onUpdate((prev) => ({
                ...prev,
                c10: { ...prev.c10, languageSwitcherMode },
              }));
            }}
            columnsClass="grid-cols-1 sm:grid-cols-3"
            testIdPrefix="c10-switcher"
          />
          <InlineFieldError message={showError('languageSwitcherMode')} />
        </div>

        <div>
          <FieldLabel
            label="Localized Regional Rules"
            optionalTag
          />
          <MultiSelectChipGrid
            options={LOCALIZATION_NEED_OPTIONS}
            values={c.localizedRegionalNeeds}
            onToggle={toggleLocalizationFeature}
            testIdPrefix="c10-regional-need"
          />
        </div>

        <div>
          <FieldLabel
            htmlFor="c10-localization-notes"
            label="Regional Content or Localization Notes"
            optionalTag
          />
          <input
            id="c10-localization-notes"
            data-testid="c10-localization-notes"
            type="text"
            value={c.localizationNotes}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate((prev) => ({
                ...prev,
                c10: { ...prev.c10, localizationNotes: val },
              }));
            }}
            placeholder="e.g., Show INR by default and USD estimate for international tourists"
            className={FIELD_INPUT_CLASS}
          />
        </div>
      </ConditionalPanel>
    </div>
  );
};
