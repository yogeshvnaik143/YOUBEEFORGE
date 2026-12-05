import React from 'react';
import {
  BookOpen,
  Check,
  Clock,
  Compass,
  IndianRupee,
  Languages,
  Layers,
  LayoutGrid,
  Lightbulb,
  Link2,
} from 'lucide-react';
import {
  BUDGET_RANGE_OPTIONS,
  EXPECTED_TIMELINE_OPTIONS,
  MUST_HAVE_FEATURE_OPTIONS,
  TARGET_CUSTOMER_OPTIONS,
  WEBSITE_CATEGORY_OPTIONS,
  WEBSITE_LANGUAGE_OPTIONS,
} from '../../data/portalOptions';
import type {
  ClientRequestDraft,
  MustHaveFeatureId,
  WebsiteLanguageOption,
} from '../../types/portal';
import { CategoryIllustration, FeatureMiniIcon } from './PortalVisualIcons';

interface Step2BusinessRequirementsProps {
  draft: ClientRequestDraft;
  onChange: (updater: (prev: ClientRequestDraft) => ClientRequestDraft) => void;
}

export const Step2BusinessRequirements: React.FC<
  Step2BusinessRequirementsProps
> = ({ draft, onChange }) => {
  const setField = <K extends keyof ClientRequestDraft>(
    key: K,
    value: ClientRequestDraft[K]
  ) => {
    onChange((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const toggleLanguage = (lang: WebsiteLanguageOption) => {
    onChange((prev) => {
      const exists = prev.websiteLanguages.includes(lang);
      const next = exists
        ? prev.websiteLanguages.filter((l) => l !== lang)
        : [...prev.websiteLanguages, lang];
      return {
        ...prev,
        websiteLanguages: next.length > 0 ? next : ['english'],
      };
    });
  };

  const toggleFeature = (featureId: MustHaveFeatureId) => {
    onChange((prev) => {
      const exists = prev.selectedFeatures.includes(featureId);
      const next = exists
        ? prev.selectedFeatures.filter((id) => id !== featureId)
        : [...prev.selectedFeatures, featureId];
      return {
        ...prev,
        selectedFeatures: next,
      };
    });
  };

  const cardClass = 'oled-card rounded-2xl p-5 sm:p-6';
  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-black text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 border border-slate-200 dark:border-white/[0.1] rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/25 focus:border-amber-500 transition-colors';
  const labelClass =
    'block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5';

  return (
    <div className="space-y-5">
      {/* Section 1: Website Category */}
      <section className={cardClass} aria-labelledby="step2-category-heading">
        <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <LayoutGrid className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="step2-category-heading"
              className="font-display text-base font-bold text-slate-900 dark:text-white"
            >
              Website Type
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Select the closest match
            </p>
          </div>
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          role="radiogroup"
          aria-label="Website category"
        >
          {WEBSITE_CATEGORY_OPTIONS.map((cat) => {
            const selected = draft.websiteCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setField('websiteCategory', cat.id)}
                data-testid={`category-card-${cat.id}`}
                className={`relative min-h-[108px] p-4 rounded-xl border text-left flex flex-col justify-between transition-all ease-precision active:scale-[0.99] ${
                  selected
                    ? 'bg-amber-500/10 border-amber-500 text-slate-900 dark:text-white shadow-[0_0_18px_rgba(245,158,11,0.12)]'
                    : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <div
                    className={
                      selected
                        ? 'text-amber-500'
                        : 'text-slate-600 dark:text-zinc-300'
                    }
                  >
                    <CategoryIllustration category={cat.id} active={selected} />
                  </div>
                  {selected && (
                    <span className="w-5 h-5 rounded-full bg-emerald-500 text-black flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>

                <div className="mt-3">
                  <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {cat.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug">
                    {cat.plainHint}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {draft.websiteCategory === 'other_custom' && (
          <div className="mt-4 pt-4 border-t border-slate-200/80 dark:border-white/[0.08]">
            <label htmlFor="req-custom-category" className={labelClass}>
              Custom Website Type
            </label>
            <input
              id="req-custom-category"
              type="text"
              value={draft.customCategoryName}
              onChange={(e) => setField('customCategoryName', e.target.value)}
              placeholder="e.g., Photography Studio, NGO, Hardware"
              data-testid="input-custom-category"
              className={inputClass}
            />
          </div>
        )}
      </section>

      {/* Section 2: Business Story, Audience & Languages */}
      <section className={cardClass} aria-labelledby="step2-story-heading">
        <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="step2-story-heading"
              className="font-display text-base font-bold text-slate-900 dark:text-white"
            >
              Business Story &amp; Reach
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              What you offer, audience &amp; languages
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label htmlFor="req-business-story" className={labelClass}>
              About Your Business
            </label>
            <textarea
              id="req-business-story"
              rows={3}
              value={draft.businessStory}
              onChange={(e) => setField('businessStory', e.target.value)}
              placeholder="e.g., Family bakery in Kumta since 2012 offering fresh cakes and traditional snacks..."
              data-testid="input-business-story"
              className={inputClass}
            />
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Compass className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                Target Audience
              </span>
            </div>
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
              role="radiogroup"
              aria-label="Target customers"
            >
              {TARGET_CUSTOMER_OPTIONS.map((opt) => {
                const selected = draft.targetCustomers === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setField('targetCustomers', opt.id)}
                    data-testid={`target-customer-${opt.id}`}
                    className={`min-h-[62px] p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                      selected
                        ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white'
                        : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold leading-tight">
                        {opt.label}
                      </span>
                      {selected && (
                        <Check className="w-4 h-4 text-emerald-500 shrink-0 stroke-[2.5]" />
                      )}
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                      {opt.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Languages className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                Website Languages
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {WEBSITE_LANGUAGE_OPTIONS.map((lang) => {
                const active = draft.websiteLanguages.includes(lang.id);
                return (
                  <button
                    key={lang.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleLanguage(lang.id)}
                    data-testid={`language-${lang.id}`}
                    className={`min-h-[52px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                      active
                        ? 'bg-emerald-500/12 border-emerald-500 text-slate-900 dark:text-white'
                        : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">
                        {lang.label}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                        {lang.sublabel}
                      </div>
                    </div>
                    {active && (
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 stroke-[2.5]" />
                    )}
                  </button>
                );
              })}
            </div>

            {draft.websiteLanguages.includes('other_bilingual') && (
              <div className="mt-3">
                <input
                  id="req-other-lang"
                  type="text"
                  value={draft.otherLanguageNote}
                  onChange={(e) => setField('otherLanguageNote', e.target.value)}
                  placeholder="e.g., English + Kannada, Konkani, Marathi"
                  className={inputClass}
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 3: Must-Have Features */}
      <section className={cardClass} aria-labelledby="step2-features-heading">
        <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="step2-features-heading"
                className="font-display text-base font-bold text-slate-900 dark:text-white"
              >
                Core Features
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Select what visitors should do
              </p>
            </div>
          </div>
          <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
            {draft.selectedFeatures.length}/{MUST_HAVE_FEATURE_OPTIONS.length}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {MUST_HAVE_FEATURE_OPTIONS.map((feat) => {
            const active = draft.selectedFeatures.includes(feat.id);
            return (
              <button
                key={feat.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleFeature(feat.id)}
                data-testid={`feature-toggle-${feat.id}`}
                className={`min-h-[76px] p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all ease-precision active:scale-[0.99] ${
                  active
                    ? 'bg-emerald-500/10 border-emerald-500 text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                    active ? 'bg-emerald-500/20' : 'bg-amber-500/10'
                  }`}
                >
                  <FeatureMiniIcon feature={feat.id} active={active} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {feat.label}
                    </span>
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        active
                          ? 'bg-emerald-500 border-emerald-500 text-black'
                          : 'border-slate-300 dark:border-white/20 bg-white dark:bg-black'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug">
                    {feat.explanation}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 4: Vision, References, Timeline & Custom Budget Cards */}
      <section className={cardClass} aria-labelledby="step2-vision-heading">
        <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Lightbulb className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="step2-vision-heading"
              className="font-display text-base font-bold text-slate-900 dark:text-white"
            >
              Vision, Timeline &amp; Budget
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Notes, references &amp; launch pace
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label htmlFor="req-design-vision" className={labelClass}>
              Design Notes
            </label>
            <textarea
              id="req-design-vision"
              rows={3}
              value={draft.designVisionNotes}
              onChange={(e) => setField('designVisionNotes', e.target.value)}
              placeholder="e.g., Clean homepage with large room photos and a direct WhatsApp button"
              data-testid="input-design-vision"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="req-reference-links" className={labelClass}>
              Reference Links
            </label>
            <div className="relative">
              <Link2 className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-3.5 pointer-events-none" />
              <textarea
                id="req-reference-links"
                rows={2}
                value={draft.referenceLinks}
                onChange={(e) => setField('referenceLinks', e.target.value)}
                placeholder="Paste website URLs you admire (one per line)"
                className={`${inputClass} pl-10 font-mono text-xs`}
              />
            </div>
          </div>

          {/* Expected Timeline */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Clock className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                Launch Timeline
              </span>
            </div>
            <div
              className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
              role="radiogroup"
              aria-label="Expected timeline"
            >
              {EXPECTED_TIMELINE_OPTIONS.map((opt) => {
                const selected = draft.expectedTimeline === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setField('expectedTimeline', opt.id)}
                    data-testid={`timeline-${opt.id}`}
                    className={`min-h-[56px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                      selected
                        ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white'
                        : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold leading-tight">
                        {opt.label}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                        {opt.hint}
                      </div>
                    </div>
                    {selected && (
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 stroke-[2.5]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Precision Budget Range Cards (Replaces Native Select) */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <IndianRupee className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                Budget Range (₹ INR)
              </span>
            </div>
            <div
              role="radiogroup"
              aria-label="Budget comfort range"
              data-testid="select-budget-range"
              className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            >
              {BUDGET_RANGE_OPTIONS.map((opt) => {
                const selected = draft.budgetRange === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-testid={`budget-option-${opt.id}`}
                    onClick={() => setField('budgetRange', opt.id)}
                    className={`min-h-[50px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ease-precision ${
                      selected
                        ? 'bg-emerald-500/12 border-emerald-500 text-slate-900 dark:text-white shadow-[0_0_16px_rgba(16,185,129,0.12)]'
                        : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-semibold leading-snug">
                      {opt.label}
                    </span>
                    {selected && (
                      <span className="w-5 h-5 rounded-full bg-emerald-500 text-black flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
