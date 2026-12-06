import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronUp,
  Cpu,
  Globe2,
  GraduationCap,
  HeartPulse,
  Hotel,
  Layers,
  MoreHorizontal,
  ShoppingBag,
  Sparkles,
  Sprout,
  Store,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import {
  BUDGET_RANGE_OPTIONS,
  DELIVERY_TIMELINE_OPTIONS,
  getIndustryAdaptiveProfile,
  MUST_HAVE_FEATURE_OPTIONS,
  TARGET_CUSTOMER_OPTIONS,
  WEBSITE_CATEGORY_OPTIONS,
  WEBSITE_LANGUAGE_OPTIONS,
} from '../../data/portalOptions';
import type {
  ClientRequestDraft,
  MustHaveFeatureId,
  WebsiteCategoryId,
  WebsiteLanguageId,
} from '../../types/portal';

interface Step2BusinessRequirementsProps {
  draft: ClientRequestDraft;
  onChange: (updater: (prev: ClientRequestDraft) => ClientRequestDraft) => void;
  onBack: () => void;
  onNext: () => void;
}

const CATEGORY_ICONS: Record<
  WebsiteCategoryId,
  React.ComponentType<{ className?: string }>
> = {
  local_shop: Store,
  restaurant_cafe: UtensilsCrossed,
  travel_hotel: Hotel,
  clinic_hospital: HeartPulse,
  school_college: GraduationCap,
  real_estate: Building2,
  digital_service: Cpu,
  agriculture_farm: Sprout,
  portfolio_agency: Briefcase,
  online_store: ShoppingBag,
  other: Layers,
};

const INPUT_BASE =
  'w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-black text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 border border-slate-300 dark:border-white/[0.1] rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all';

export const Step2BusinessRequirements: React.FC<
  Step2BusinessRequirementsProps
> = ({ draft, onChange, onBack, onNext }) => {
  const [showMoreFeatures, setShowMoreFeatures] = useState(false);

  const adaptiveProfile = useMemo(
    () => getIndustryAdaptiveProfile(draft.websiteCategory),
    [draft.websiteCategory]
  );

  const activeCategoryLabel =
    WEBSITE_CATEGORY_OPTIONS.find((c) => c.id === draft.websiteCategory)
      ?.label || 'Selected Industry';

  const { recommendedFeatures, extraFeatures } = useMemo(() => {
    const recSet = new Set(adaptiveProfile.recommendedFeatures);
    const rec = adaptiveProfile.recommendedFeatures
      .map((id) => MUST_HAVE_FEATURE_OPTIONS.find((f) => f.id === id))
      .filter((f): f is (typeof MUST_HAVE_FEATURE_OPTIONS)[number] => Boolean(f));
    const extra = MUST_HAVE_FEATURE_OPTIONS.filter((f) => !recSet.has(f.id));
    return { recommendedFeatures: rec, extraFeatures: extra };
  }, [adaptiveProfile]);

  const handleSelectCategory = (categoryId: WebsiteCategoryId) => {
    const profile = getIndustryAdaptiveProfile(categoryId);
    onChange((prev) => ({
      ...prev,
      websiteCategory: categoryId,
      // Auto-align default recommended features when switching categories if user hasn't customized heavily
      selectedFeatures: Array.from(
        new Set([...profile.recommendedFeatures.slice(0, 3)])
      ),
    }));
  };

  const toggleLanguage = (langId: WebsiteLanguageId) => {
    onChange((prev) => {
      const exists = prev.websiteLanguages.includes(langId);
      if (exists && prev.websiteLanguages.length === 1) return prev;
      return {
        ...prev,
        websiteLanguages: exists
          ? prev.websiteLanguages.filter((id) => id !== langId)
          : [...prev.websiteLanguages, langId],
      };
    });
  };

  const toggleFeature = (featureId: MustHaveFeatureId) => {
    onChange((prev) => {
      const exists = prev.selectedFeatures.includes(featureId);
      return {
        ...prev,
        selectedFeatures: exists
          ? prev.selectedFeatures.filter((id) => id !== featureId)
          : [...prev.selectedFeatures, featureId],
      };
    });
  };

  const renderFeatureButton = (
    feat: (typeof MUST_HAVE_FEATURE_OPTIONS)[number],
    isRecommended: boolean
  ) => {
    const checked = draft.selectedFeatures.includes(feat.id);
    return (
      <button
        key={feat.id}
        type="button"
        onClick={() => toggleFeature(feat.id)}
        aria-pressed={checked}
        data-testid={`feature-${feat.id}`}
        className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all ${
          checked
            ? 'bg-emerald-500/10 border-emerald-500/70 text-slate-900 dark:text-white'
            : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
        }`}
      >
        <div
          className={`w-5 h-5 mt-0.5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
            checked
              ? 'bg-emerald-500 border-emerald-500 text-black'
              : 'border-slate-400 dark:border-zinc-600'
          }`}
        >
          {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold leading-snug">{feat.label}</span>
            {isRecommended && (
              <span className="font-mono text-[9px] uppercase tracking-wider text-amber-600 dark:text-amber-400 shrink-0">
                Recommended
              </span>
            )}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-zinc-500 mt-0.5 leading-snug">
            {feat.hint}
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-600 dark:text-amber-400">
          Step 02 · Domain &amp; Functional Scope
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
          Industry Classification &amp; Capabilities
        </h1>
      </div>

      {/* SECTION 1: Industry / Solution Category */}
      <section className="oled-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Industry / Solution Category
          </h2>
          <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400">
            Adaptive Config Active
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {WEBSITE_CATEGORY_OPTIONS.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            const selected = draft.websiteCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                aria-pressed={selected}
                data-testid={`category-${cat.id}`}
                className={`p-3.5 rounded-xl border text-left transition-all flex flex-col gap-2 ${
                  selected
                    ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white ring-1 ring-amber-500/30'
                    : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    selected
                      ? 'bg-amber-500 text-black'
                      : 'bg-slate-200/80 dark:bg-[#141418] text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold leading-snug">
                    {cat.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-500 mt-0.5 leading-snug">
                    {cat.shortDesc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {draft.websiteCategory === 'other' && (
          <div className="pt-1">
            <label
              htmlFor="category-other"
              className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
            >
              Specify Industry Vertical
            </label>
            <input
              id="category-other"
              type="text"
              value={draft.websiteCategoryOther}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  websiteCategoryOther: e.target.value,
                }))
              }
              placeholder="e.g., Logistics SaaS, Legal Advisory, Manufacturing"
              className={INPUT_BASE}
            />
          </div>
        )}
      </section>

      {/* SECTION 2: Functional Modules (Industry-Adaptive + Overflow Drawer) */}
      <section className="oled-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Functional Modules · {activeCategoryLabel}
            </h2>
          </div>
          <span className="font-mono text-xs text-slate-500 dark:text-zinc-400 tabular-nums">
            {draft.selectedFeatures.length} selected
          </span>
        </div>

        {/* Recommended Modules for Selected Industry */}
        <div
          data-testid="step2-recommended-features"
          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
        >
          {recommendedFeatures.map((feat) => renderFeatureButton(feat, true))}
        </div>

        {/* Overflow Toggle for Cross-Industry Modules */}
        {extraFeatures.length > 0 && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowMoreFeatures((prev) => !prev)}
              aria-expanded={showMoreFeatures}
              data-testid="step2-more-options-btn"
              className="min-h-[38px] inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-white/[0.1] bg-slate-50 dark:bg-black text-slate-700 dark:text-zinc-300 hover:border-amber-500/50 hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap"
            >
              <MoreHorizontal className="w-4 h-4 text-amber-500" />
              <span>
                {showMoreFeatures
                  ? 'Hide Cross-Industry Modules'
                  : `••• More Options (${extraFeatures.length})`}
              </span>
              {showMoreFeatures ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {showMoreFeatures && (
              <div
                data-testid="step2-extra-features"
                className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5"
              >
                {extraFeatures.map((feat) => renderFeatureButton(feat, false))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* SECTION 3: Target Market & Localization */}
      <section className="oled-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div>
          <label
            htmlFor="business-story"
            className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
          >
            Core Offerings &amp; Business Brief
          </label>
          <textarea
            id="business-story"
            rows={3}
            value={draft.businessStory}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, businessStory: e.target.value }))
            }
            placeholder="Summarize primary services, product catalog, and key differentiators."
            data-testid="input-business-story"
            className={INPUT_BASE}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-slate-200 dark:border-white/[0.06]">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-zinc-300">
              <Globe2 className="w-4 h-4 text-amber-500" />
              <span>Target Market Reach</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {TARGET_CUSTOMER_OPTIONS.map((opt) => {
                const selected = draft.targetCustomers === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, targetCustomers: opt.id }))
                    }
                    aria-pressed={selected}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      selected
                        ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white'
                        : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/40'
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-500 mt-0.5">
                      {opt.hint}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <span className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Content Localization
            </span>
            <div className="flex flex-wrap gap-2">
              {WEBSITE_LANGUAGE_OPTIONS.map((lang) => {
                const active = draft.websiteLanguages.includes(lang.id);
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => toggleLanguage(lang.id)}
                    aria-pressed={active}
                    className={`min-h-[38px] px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all inline-flex items-center gap-1.5 whitespace-nowrap ${
                      active
                        ? 'bg-amber-500 text-black border-amber-500'
                        : 'bg-slate-50 dark:bg-black text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    <span>{lang.label}</span>
                  </button>
                );
              })}
            </div>

            {draft.websiteLanguages.includes('other') && (
              <input
                type="text"
                value={draft.websiteLanguageOther}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    websiteLanguageOther: e.target.value,
                  }))
                }
                placeholder="Specify language (e.g., Tamil, Malayalam)"
                className={INPUT_BASE}
              />
            )}
          </div>
        </div>
      </section>

      {/* SECTION 4: Reference Benchmarks & Delivery Parameters */}
      <section className="oled-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="design-vision"
              className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
            >
              Technical &amp; Aesthetic Directives
            </label>
            <textarea
              id="design-vision"
              rows={2}
              value={draft.designVisionNotes}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  designVisionNotes: e.target.value,
                }))
              }
              placeholder="Specific UI expectations, compliance requirements, or brand constraints."
              className={INPUT_BASE}
            />
          </div>
          <div>
            <label
              htmlFor="reference-links"
              className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
            >
              Reference URLs
            </label>
            <textarea
              id="reference-links"
              rows={2}
              value={draft.referenceLinks}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, referenceLinks: e.target.value }))
              }
              placeholder="https://benchmark-site.com"
              className={INPUT_BASE}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-slate-200 dark:border-white/[0.06]">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-zinc-300">
              <CalendarClock className="w-4 h-4 text-amber-500" />
              <span>Delivery Schedule</span>
            </div>
            <div className="space-y-2">
              {DELIVERY_TIMELINE_OPTIONS.map((t) => {
                const selected = draft.expectedTimeline === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, expectedTimeline: t.id }))
                    }
                    aria-pressed={selected}
                    className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                      selected
                        ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white'
                        : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/40'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">{t.label}</div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-500">
                        {t.hint}
                      </div>
                    </div>
                    {selected && (
                      <Check className="w-4 h-4 text-amber-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-zinc-300">
              <Wallet className="w-4 h-4 text-amber-500" />
              <span>Budget Allocation (INR)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {BUDGET_RANGE_OPTIONS.map((b) => {
                const selected = draft.budgetRange === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, budgetRange: b.id }))
                    }
                    aria-pressed={selected}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      selected
                        ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white'
                        : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/40'
                    }`}
                  >
                    <div className="text-xs font-bold tabular-nums">
                      {b.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-500 mt-0.5">
                      {b.hint}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Navigation Footer */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-700 dark:text-zinc-300 bg-white dark:bg-[#0D0D10] border border-slate-300 dark:border-white/[0.1] hover:border-amber-500/50 rounded-xl transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Profile</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          data-testid="step2-next-btn"
          className="min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-black bg-amber-500 hover:bg-amber-400 rounded-xl shadow-lg shadow-amber-500/20 transition-all whitespace-nowrap"
        >
          <span>Continue to Visual System</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
