import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  CalendarClock,
  Camera,
  Car,
  Check,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  Factory,
  FolderOpen,
  Gem,
  Globe2,
  GraduationCap,
  Hammer,
  HardDrive,
  HeartPulse,
  Hotel,
  Link2,
  MoreHorizontal,
  Pill,
  Plane,
  Plus,
  Scale,
  ShoppingBag,
  Sparkles,
  Sprout,
  Store,
  Trash2,
  Truck,
  UserCheck,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import {
  BUDGET_RANGE_OPTIONS,
  DELIVERY_TIMELINE_OPTIONS,
  DRIVE_ASSET_CATEGORY_OPTIONS,
  getIndustryAdaptiveProfile,
  MUST_HAVE_FEATURE_OPTIONS,
  TARGET_CUSTOMER_OPTIONS,
  WEBSITE_CATEGORY_OPTIONS,
  WEBSITE_LANGUAGE_OPTIONS,
} from '../../data/portalOptions';
import type {
  ClientRequestDraft,
  DriveAssetCategoryId,
  DriveAssetLinkEntry,
  MustHaveFeatureId,
  ReferenceWebsiteEntry,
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
  ecommerce_retail: ShoppingBag,
  local_shop: Store,
  travel_hotel: Hotel,
  travel_tours_mobility: Plane,
  restaurant_cafe: UtensilsCrossed,
  clinic_hospital: HeartPulse,
  pharmacy_wellness: Pill,
  school_college: GraduationCap,
  real_estate: Building2,
  construction_interiors: Hammer,
  agriculture_farm: Sprout,
  manufacturing_b2b: Factory,
  portfolio_agency: Briefcase,
  finance_legal_advisory: Scale,
  automotive_garages: Car,
  fashion_jewellery: Gem,
  fitness_yoga_sports: Dumbbell,
  events_photography_media: Camera,
  logistics_warehousing: Truck,
  personal_brand_creator: UserCheck,
};

const INPUT_BASE =
  'w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-black text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 border border-slate-300 dark:border-white/[0.1] rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all';

function makeRowId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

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

  // Multi-row Reference Websites handlers
  const syncReferenceEntries = (nextEntries: ReferenceWebsiteEntry[]) => {
    const joinedUrls = nextEntries
      .map((item) => item.url.trim())
      .filter(Boolean)
      .join('\n');
    onChange((prev) => ({
      ...prev,
      referenceEntries: nextEntries,
      referenceLinks: joinedUrls,
    }));
  };

  const handleAddReferenceRow = () => {
    const next: ReferenceWebsiteEntry[] = [
      ...draft.referenceEntries,
      { id: makeRowId('ref'), url: '', adoptNotes: '' },
    ];
    syncReferenceEntries(next);
  };

  const handleUpdateReferenceRow = (
    id: string,
    field: 'url' | 'adoptNotes',
    value: string
  ) => {
    const next = draft.referenceEntries.map((row) =>
      row.id === id ? { ...row, [field]: value } : row
    );
    syncReferenceEntries(next);
  };

  const handleRemoveReferenceRow = (id: string) => {
    syncReferenceEntries(draft.referenceEntries.filter((row) => row.id !== id));
  };

  // Multi-row Google Drive Asset Links handlers
  const handleAddDriveLink = (defaultCategory: DriveAssetCategoryId = 'photos_media') => {
    onChange((prev) => ({
      ...prev,
      driveAssetLinks: [
        ...prev.driveAssetLinks,
        {
          id: makeRowId('drive'),
          category: defaultCategory,
          url: '',
          note: '',
        },
      ],
    }));
  };

  const handleUpdateDriveLink = (
    id: string,
    patch: Partial<DriveAssetLinkEntry>
  ) => {
    onChange((prev) => ({
      ...prev,
      driveAssetLinks: prev.driveAssetLinks.map((row) =>
        row.id === id ? { ...row, ...patch } : row
      ),
    }));
  };

  const handleRemoveDriveLink = (id: string) => {
    onChange((prev) => ({
      ...prev,
      driveAssetLinks: prev.driveAssetLinks.filter((row) => row.id !== id),
    }));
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
          Step 02 · Domain, Budget, Schedule &amp; Assets
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
          Industry Classification, Scope &amp; Asset Links
        </h1>
      </div>

      {/* SECTION 1: 20 Industry / Solution Categories */}
      <section className="oled-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Industry / Solution Category
          </h2>
          <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400 tabular-nums">
            20 Verticals · Adaptive Config Active
          </span>
        </div>

        <div
          data-testid="step2-industry-grid"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5"
        >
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
                className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-2 ${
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

        <div
          data-testid="step2-recommended-features"
          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
        >
          {recommendedFeatures.map((feat) => renderFeatureButton(feat, true))}
        </div>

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
                  : `More Options (${extraFeatures.length})`}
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

      {/* SECTION 3: Target Market, Localization & Brief */}
      <section className="oled-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

          <div>
            <label
              htmlFor="design-vision"
              className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
            >
              Technical &amp; Aesthetic Directives
            </label>
            <textarea
              id="design-vision"
              rows={3}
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

      {/* SECTION 4: Structured Commercial Budget & Delivery Schedule */}
      <section className="oled-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Structured Schedule & Target Launch Date */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200">
                <CalendarClock className="w-4 h-4 text-amber-500" />
                <span>Delivery Schedule &amp; Launch Window</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                    data-testid={`timeline-${t.id}`}
                    className={`p-3 rounded-xl border text-left flex items-start justify-between gap-2 transition-all ${
                      selected
                        ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white'
                        : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/40'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">{t.label}</div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-500 mt-0.5">
                        {t.hint}
                      </div>
                    </div>
                    {selected && (
                      <Check className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-1">
              <label
                htmlFor="target-launch-date"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-amber-500" />
                <span>Target Launch Date (Optional)</span>
              </label>
              <input
                id="target-launch-date"
                type="date"
                value={draft.targetLaunchDate}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    targetLaunchDate: e.target.value,
                  }))
                }
                data-testid="input-target-launch-date"
                className={INPUT_BASE}
              />
            </div>
          </div>

          {/* Structured Commercial Budget Allocation */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200">
              <Wallet className="w-4 h-4 text-amber-500" />
              <span>Commercial Budget Allocation (INR)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {BUDGET_RANGE_OPTIONS.map((b) => {
                const selected = draft.budgetRange === b.id;
                const isFullSpan = b.id === 'custom_budget';
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, budgetRange: b.id }))
                    }
                    aria-pressed={selected}
                    data-testid={`budget-${b.id}`}
                    className={`p-3 rounded-xl border text-left flex items-start justify-between gap-2 transition-all ${
                      isFullSpan ? 'sm:col-span-2' : ''
                    } ${
                      selected
                        ? 'bg-amber-500/12 border-amber-500 text-slate-900 dark:text-white'
                        : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/40'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold tabular-nums">
                        {b.label}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-500 mt-0.5">
                        {b.hint}
                      </div>
                    </div>
                    {selected && (
                      <Check className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>

            {draft.budgetRange === 'custom_budget' && (
              <div className="pt-1">
                <label
                  htmlFor="custom-budget-inr"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                >
                  Target Budget in INR (Optional — Leave Blank for Custom Quote)
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                    ₹
                  </span>
                  <input
                    id="custom-budget-inr"
                    type="text"
                    inputMode="numeric"
                    value={draft.customBudgetInr}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        customBudgetInr: e.target.value
                          .replace(/[^\d,\s-]/g, '')
                          .slice(0, 32),
                      }))
                    }
                    placeholder="e.g., 55,000"
                    data-testid="input-custom-budget-inr"
                    className={`${INPUT_BASE} pl-8 font-mono tabular-nums`}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 5: Website Reference Links with Feature Notes */}
      <section className="oled-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-amber-500 shrink-0" />
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white leading-tight">
                Website Reference Links &amp; Feature Notes
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                Share benchmark websites and specify exact layout, UX, or sections to adopt.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddReferenceRow}
            data-testid="add-reference-entry-btn"
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-amber-500/15 border border-amber-500/50 text-amber-700 dark:text-amber-300 hover:bg-amber-500 hover:text-black transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Reference Site</span>
          </button>
        </div>

        {draft.referenceEntries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/[0.12] px-4 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70 dark:bg-black/40">
            <span className="text-xs text-slate-600 dark:text-zinc-400">
              No reference websites added yet. Add competitor or inspiration links to guide visual direction.
            </span>
            <button
              type="button"
              onClick={handleAddReferenceRow}
              className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline self-start sm:self-auto shrink-0"
            >
              + Add first reference
            </button>
          </div>
        ) : (
          <div className="space-y-3" data-testid="reference-entries-list">
            {draft.referenceEntries.map((entry, idx) => (
              <div
                key={entry.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-black border border-slate-200 dark:border-white/[0.09] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    Reference #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveReferenceRow(entry.id)}
                    aria-label={`Remove Reference ${idx + 1}`}
                    className="h-7 w-7 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                      Reference Website URL
                    </label>
                    <input
                      type="url"
                      value={entry.url}
                      onChange={(e) =>
                        handleUpdateReferenceRow(entry.id, 'url', e.target.value)
                      }
                      placeholder="https://example-benchmark.com"
                      data-testid={`reference-url-${idx}`}
                      className={INPUT_BASE}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                      What to Adopt from This Website
                    </label>
                    <input
                      type="text"
                      value={entry.adoptNotes}
                      onChange={(e) =>
                        handleUpdateReferenceRow(
                          entry.id,
                          'adoptNotes',
                          e.target.value
                        )
                      }
                      placeholder="e.g., Sticky navigation, hero layout, product filter cards"
                      data-testid={`reference-notes-${idx}`}
                      className={INPUT_BASE}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 6: Google Drive Shared Asset Links */}
      <section className="oled-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <HardDrive className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white leading-tight">
                Google Drive Shared Asset Links
              </h2>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium mt-0.5">
                Set Drive access to Anyone with the link (Viewer)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleAddDriveLink('photos_media')}
            data-testid="add-drive-link-btn"
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-emerald-500/15 border border-emerald-500/45 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500 hover:text-black transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Drive Folder / File</span>
          </button>
        </div>

        {/* Quick-Add Asset Type Buttons */}
        <div className="flex flex-wrap gap-1.5">
          {DRIVE_ASSET_CATEGORY_OPTIONS.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleAddDriveLink(cat.id)}
              data-testid={`quick-add-drive-${cat.id}`}
              className="px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-slate-200 dark:border-white/[0.09] bg-slate-50 dark:bg-black text-slate-700 dark:text-zinc-300 hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors inline-flex items-center gap-1"
            >
              <FolderOpen className="w-3 h-3 text-emerald-500" />
              <span>+ {cat.label}</span>
            </button>
          ))}
        </div>

        {draft.driveAssetLinks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/[0.12] px-4 py-4 bg-slate-50/70 dark:bg-black/40 text-xs text-slate-600 dark:text-zinc-400">
            Attach Google Drive links for photos, videos, vector logos, product catalogs, or brochures so our engineering team can pull press-ready assets directly.
          </div>
        ) : (
          <div className="space-y-3" data-testid="drive-asset-links-list">
            {draft.driveAssetLinks.map((item, idx) => {
              const catMeta =
                DRIVE_ASSET_CATEGORY_OPTIONS.find(
                  (c) => c.id === item.category
                ) || DRIVE_ASSET_CATEGORY_OPTIONS[0];
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-black border border-slate-200 dark:border-white/[0.09] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      Drive Asset #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveDriveLink(item.id)}
                      aria-label={`Remove Drive Asset ${idx + 1}`}
                      className="h-7 w-7 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <div className="md:col-span-4">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                        Asset Category
                      </label>
                      <select
                        value={item.category}
                        onChange={(e) =>
                          handleUpdateDriveLink(item.id, {
                            category: e.target.value as DriveAssetCategoryId,
                          })
                        }
                        data-testid={`drive-category-${idx}`}
                        className={INPUT_BASE}
                      >
                        {DRIVE_ASSET_CATEGORY_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-5">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                        Google Drive Link
                      </label>
                      <input
                        type="url"
                        value={item.url}
                        onChange={(e) =>
                          handleUpdateDriveLink(item.id, { url: e.target.value })
                        }
                        placeholder={catMeta.placeholder}
                        data-testid={`drive-url-${idx}`}
                        className={INPUT_BASE}
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                        Short Note (Optional)
                      </label>
                      <input
                        type="text"
                        value={item.note}
                        onChange={(e) =>
                          handleUpdateDriveLink(item.id, {
                            note: e.target.value,
                          })
                        }
                        placeholder="e.g., Hero banners"
                        data-testid={`drive-note-${idx}`}
                        className={INPUT_BASE}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Navigation Footer (Icon-Only) */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Profile"
          title="Back to Profile (Step 01)"
          className="ybf-icon-btn h-11 w-11 rounded-xl text-slate-700 dark:text-zinc-300 bg-white dark:bg-[#0D0D10] border border-slate-300 dark:border-white/[0.1] hover:border-amber-500/50"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onNext}
          data-testid="step2-next-btn"
          aria-label="Continue to Visual System"
          title="Continue to Visual System (Step 03)"
          className="ybf-icon-btn h-11 w-11 rounded-xl text-black bg-amber-500 hover:bg-amber-400 shadow-lg shadow-amber-500/25"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
