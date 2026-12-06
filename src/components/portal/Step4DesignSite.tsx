import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  FileStack,
  Gauge,
  LayoutTemplate,
  Lock,
  MoreHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  ANIMATION_EFFECT_OPTIONS,
  FOOTER_STYLE_OPTIONS,
  getIndustryAdaptiveProfile,
  HEADER_STYLE_OPTIONS,
  HERO_STYLE_OPTIONS,
  HOME_SECTION_BLOCK_OPTIONS,
  WEBSITE_CATEGORY_OPTIONS,
  WEBSITE_PAGE_OPTIONS,
} from '../../data/portalOptions';
import type {
  AnimationEffectId,
  ClientRequestDraft,
  HomeSectionBlockId,
  WebsiteLayoutConfig,
  WebsitePageId,
} from '../../types/portal';
import { computeLayoutEstimate } from '../../utils/portalStorage';
import { AnimationEffectDemoBox } from './AnimationEffectDemoBox';
import { LiveRoughWireframePreview } from './LiveRoughWireframePreview';
import { WebsiteAnatomyDiagram } from './WebsiteAnatomyDiagram';

interface Step4DesignSiteProps {
  draft: ClientRequestDraft;
  onChange: (updater: (prev: ClientRequestDraft) => ClientRequestDraft) => void;
  onBack: () => void;
  onNext: () => void;
}

export const Step4DesignSite: React.FC<Step4DesignSiteProps> = ({
  draft,
  onChange,
  onBack,
  onNext,
}) => {
  const { layoutConfig } = draft;
  const [showMorePages, setShowMorePages] = useState(false);
  const [showMoreSections, setShowMoreSections] = useState(false);
  const [showMoreAnimations, setShowMoreAnimations] = useState(false);

  const adaptiveProfile = useMemo(
    () => getIndustryAdaptiveProfile(draft.websiteCategory),
    [draft.websiteCategory]
  );

  const activeCategoryLabel =
    WEBSITE_CATEGORY_OPTIONS.find((c) => c.id === draft.websiteCategory)
      ?.label || 'Selected Industry';

  const estimate = useMemo(
    () => computeLayoutEstimate(layoutConfig),
    [layoutConfig]
  );

  const { recommendedPages, extraPages } = useMemo(() => {
    const recSet = new Set(adaptiveProfile.recommendedPages);
    const rec = WEBSITE_PAGE_OPTIONS.filter(
      (p) => p.locked || recSet.has(p.id)
    );
    const extra = WEBSITE_PAGE_OPTIONS.filter(
      (p) => !p.locked && !recSet.has(p.id)
    );
    return { recommendedPages: rec, extraPages: extra };
  }, [adaptiveProfile]);

  const { recommendedSections, extraSections } = useMemo(() => {
    const recSet = new Set(adaptiveProfile.recommendedSections);
    const rec = layoutConfig.sections.filter((s) => recSet.has(s.id));
    const extra = layoutConfig.sections.filter((s) => !recSet.has(s.id));
    return { recommendedSections: rec, extraSections: extra };
  }, [adaptiveProfile, layoutConfig.sections]);

  const { recommendedAnimations, extraAnimations } = useMemo(() => {
    const recSet = new Set(adaptiveProfile.recommendedAnimations);
    const rec = adaptiveProfile.recommendedAnimations
      .map((id) => ANIMATION_EFFECT_OPTIONS.find((a) => a.id === id))
      .filter((a): a is (typeof ANIMATION_EFFECT_OPTIONS)[number] => Boolean(a));
    const extra = ANIMATION_EFFECT_OPTIONS.filter((a) => !recSet.has(a.id));
    return { recommendedAnimations: rec, extraAnimations: extra };
  }, [adaptiveProfile]);

  const updateLayout = (
    updater: (prev: WebsiteLayoutConfig) => WebsiteLayoutConfig
  ) => {
    onChange((prev) => ({
      ...prev,
      layoutConfig: updater(prev.layoutConfig),
    }));
  };

  const togglePage = (pageId: WebsitePageId) => {
    if (pageId === 'home') return;
    updateLayout((prev) => {
      const exists = prev.selectedPages.includes(pageId);
      return {
        ...prev,
        selectedPages: exists
          ? prev.selectedPages.filter((id) => id !== pageId)
          : [...prev.selectedPages, pageId],
      };
    });
  };

  const toggleSection = (blockId: HomeSectionBlockId) => {
    updateLayout((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === blockId ? { ...s, enabled: !s.enabled } : s
      ),
    }));
  };

  const moveSection = (blockId: HomeSectionBlockId, direction: -1 | 1) => {
    updateLayout((prev) => {
      const index = prev.sections.findIndex((s) => s.id === blockId);
      const targetIndex = index + direction;
      if (index < 0 || targetIndex < 0 || targetIndex >= prev.sections.length) {
        return prev;
      }
      const next = [...prev.sections];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return { ...prev, sections: next };
    });
  };

  const toggleAnimation = (animId: AnimationEffectId) => {
    updateLayout((prev) => {
      if (animId === 'ultra_fast_no_heavy') {
        const isActive = prev.animations.includes('ultra_fast_no_heavy');
        return {
          ...prev,
          animations: isActive ? [] : ['ultra_fast_no_heavy'],
        };
      }
      const withoutUltraFast = prev.animations.filter(
        (id) => id !== 'ultra_fast_no_heavy'
      );
      const exists = withoutUltraFast.includes(animId);
      return {
        ...prev,
        animations: exists
          ? withoutUltraFast.filter((id) => id !== animId)
          : [...withoutUltraFast, animId],
      };
    });
  };

  const renderPageCard = (
    page: (typeof WEBSITE_PAGE_OPTIONS)[number],
    isRecommended: boolean
  ) => {
    const selected = layoutConfig.selectedPages.includes(page.id);
    return (
      <button
        key={page.id}
        type="button"
        disabled={page.locked}
        onClick={() => togglePage(page.id)}
        aria-pressed={selected}
        data-testid={`page-toggle-${page.id}`}
        className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
          selected
            ? 'bg-emerald-500/10 border-emerald-500/70 text-slate-900 dark:text-white'
            : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
        } ${page.locked ? 'cursor-default' : ''}`}
      >
        <div
          className={`w-4 h-4 mt-0.5 rounded flex items-center justify-center shrink-0 ${
            selected
              ? 'bg-emerald-500 text-black'
              : 'border border-slate-400 dark:border-zinc-600'
          }`}
        >
          {page.locked ? (
            <Lock className="w-2.5 h-2.5" />
          ) : selected ? (
            <Check className="w-3 h-3 stroke-[3]" />
          ) : null}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-bold leading-snug truncate">
              {page.label}
            </span>
            {isRecommended && !page.locked && (
              <span className="font-mono text-[9px] uppercase text-amber-600 dark:text-amber-400 shrink-0">
                Match
              </span>
            )}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-zinc-500 mt-0.5 leading-snug">
            {page.hint}
          </div>
        </div>
      </button>
    );
  };

  const renderSectionRow = (block: WebsiteLayoutConfig['sections'][number]) => {
    const meta = HOME_SECTION_BLOCK_OPTIONS.find((m) => m.id === block.id);
    if (!meta) return null;
    const globalIdx = layoutConfig.sections.findIndex((s) => s.id === block.id);
    return (
      <div
        key={block.id}
        data-testid={`section-row-${block.id}`}
        className={`p-3 rounded-xl border transition-all space-y-2.5 ${
          block.enabled
            ? 'bg-slate-50 dark:bg-black border-slate-300 dark:border-white/[0.12]'
            : 'bg-slate-50/50 dark:bg-black/40 border-slate-200/70 dark:border-white/[0.05] opacity-65'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => toggleSection(block.id)}
            aria-pressed={block.enabled}
            data-testid={`section-toggle-${block.id}`}
            className="flex items-center gap-2.5 text-left min-w-0 flex-1"
          >
            <span
              className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                block.enabled
                  ? 'bg-emerald-500 border-emerald-500 text-black'
                  : 'border-slate-400 dark:border-zinc-600'
              }`}
            >
              {block.enabled && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </span>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {meta.label}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-500 truncate">
                {meta.shortHint}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => moveSection(block.id, -1)}
              disabled={globalIdx <= 0}
              aria-label={`Move ${meta.label} up`}
              data-testid={`section-up-${block.id}`}
              className="w-8 h-8 rounded-lg border border-slate-300 dark:border-white/[0.1] bg-white dark:bg-[#111114] text-slate-700 dark:text-zinc-300 hover:border-amber-500 hover:text-amber-500 disabled:opacity-30 inline-flex items-center justify-center transition-colors"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => moveSection(block.id, 1)}
              disabled={globalIdx >= layoutConfig.sections.length - 1}
              aria-label={`Move ${meta.label} down`}
              data-testid={`section-down-${block.id}`}
              className="w-8 h-8 rounded-lg border border-slate-300 dark:border-white/[0.1] bg-white dark:bg-[#111114] text-slate-700 dark:text-zinc-300 hover:border-amber-500 hover:text-amber-500 disabled:opacity-30 inline-flex items-center justify-center transition-colors"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Inline Structural Variants */}
        {block.enabled && block.id === 'header_nav' && (
          <div className="pl-7 flex flex-wrap gap-1.5 pt-1">
            {HEADER_STYLE_OPTIONS.map((opt) => {
              const active = layoutConfig.headerStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    updateLayout((prev) => ({ ...prev, headerStyle: opt.id }))
                  }
                  aria-pressed={active}
                  data-testid={`header-variant-${opt.id}`}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-amber-500 text-black border-amber-500'
                      : 'bg-white dark:bg-[#111114] text-slate-600 dark:text-zinc-400 border-slate-300 dark:border-white/[0.1]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}

        {block.enabled && block.id === 'hero_banner' && (
          <div className="pl-7 flex flex-wrap gap-1.5 pt-1">
            {HERO_STYLE_OPTIONS.map((opt) => {
              const active = layoutConfig.heroStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    updateLayout((prev) => ({ ...prev, heroStyle: opt.id }))
                  }
                  aria-pressed={active}
                  data-testid={`hero-variant-${opt.id}`}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-amber-500 text-black border-amber-500'
                      : 'bg-white dark:bg-[#111114] text-slate-600 dark:text-zinc-400 border-slate-300 dark:border-white/[0.1]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}

        {block.enabled && block.id === 'footer_section' && (
          <div className="pl-7 flex flex-wrap gap-1.5 pt-1">
            {FOOTER_STYLE_OPTIONS.map((opt) => {
              const active = layoutConfig.footerStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    updateLayout((prev) => ({ ...prev, footerStyle: opt.id }))
                  }
                  aria-pressed={active}
                  data-testid={`footer-variant-${opt.id}`}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-amber-500 text-black border-amber-500'
                      : 'bg-white dark:bg-[#111114] text-slate-600 dark:text-zinc-400 border-slate-300 dark:border-white/[0.1]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderAnimationCard = (
    anim: (typeof ANIMATION_EFFECT_OPTIONS)[number],
    isRecommended: boolean
  ) => {
    const selected = layoutConfig.animations.includes(anim.id);
    return (
      <button
        key={anim.id}
        type="button"
        onClick={() => toggleAnimation(anim.id)}
        aria-pressed={selected}
        data-testid={`anim-${anim.id}`}
        className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-2.5 ${
          selected
            ? 'bg-amber-500/12 border-amber-500 ring-1 ring-amber-500/30'
            : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50'
        }`}
      >
        <AnimationEffectDemoBox effectId={anim.id} />
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
              {anim.name}
            </span>
            {selected ? (
              <Check className="w-4 h-4 text-amber-500 shrink-0" />
            ) : isRecommended ? (
              <span className="font-mono text-[9px] uppercase text-amber-600 dark:text-amber-400 shrink-0">
                Match
              </span>
            ) : null}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-snug">
            {anim.tagline}
          </p>
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-600 dark:text-amber-400">
          Step 04 · Information Architecture &amp; Motion
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
          Sitemap, Section Sequence &amp; Choreography
        </h1>
      </div>

      {/* Structural Telemetry Strip */}
      <div
        data-testid="step4-auto-estimator"
        className="oled-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
            <Gauge className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200">
            Architecture Complexity
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums text-slate-600 dark:text-zinc-300">
          <span>
            Pages:{' '}
            <strong className="text-slate-900 dark:text-white">
              {estimate.pageCount}
            </strong>
          </span>
          <span className="text-slate-300 dark:text-zinc-700">·</span>
          <span>
            Sections:{' '}
            <strong className="text-slate-900 dark:text-white">
              {estimate.enabledSectionCount}
            </strong>
          </span>
          <span className="text-slate-300 dark:text-zinc-700">·</span>
          <span>
            Motion:{' '}
            <strong className="text-slate-900 dark:text-white">
              {estimate.animationLevel}
            </strong>
          </span>
          <span className="text-slate-300 dark:text-zinc-700">·</span>
          <span className="text-amber-600 dark:text-amber-400 font-bold">
            Tier: {estimate.complexity}
          </span>
        </div>
      </div>

      {/* Structural Anatomy Reference */}
      <WebsiteAnatomyDiagram />

      {/* Pages + Section Sequence + Sticky Live Wireframe */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* 1. Sitemap / Route Selection */}
          <section className="oled-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileStack className="w-4 h-4 text-amber-500" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Sitemap Routes · {activeCategoryLabel}
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-500 dark:text-zinc-400 tabular-nums">
                {layoutConfig.selectedPages.length} pages
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {recommendedPages.map((page) => renderPageCard(page, true))}
            </div>

            {extraPages.length > 0 && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowMorePages((prev) => !prev)}
                  aria-expanded={showMorePages}
                  data-testid="step4-more-pages-btn"
                  className="min-h-[36px] inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-300 dark:border-white/[0.1] bg-slate-50 dark:bg-black text-slate-700 dark:text-zinc-300 hover:border-amber-500/50 hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap"
                >
                  <MoreHorizontal className="w-3.5 h-3.5 text-amber-500" />
                  <span>
                    {showMorePages
                      ? 'Hide Additional Routes'
                      : `••• More Options (${extraPages.length})`}
                  </span>
                  {showMorePages ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                {showMorePages && (
                  <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {extraPages.map((page) => renderPageCard(page, false))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 2. Landing Page Section Blocks */}
          <section className="oled-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <LayoutTemplate className="w-4 h-4 text-amber-500" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Section Sequence
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-500 dark:text-zinc-400 tabular-nums">
                {estimate.enabledSectionCount} active
              </span>
            </div>

            <div className="space-y-2">
              {recommendedSections.map((block) => renderSectionRow(block))}
            </div>

            {extraSections.length > 0 && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowMoreSections((prev) => !prev)}
                  aria-expanded={showMoreSections}
                  data-testid="step4-more-sections-btn"
                  className="min-h-[36px] inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-300 dark:border-white/[0.1] bg-slate-50 dark:bg-black text-slate-700 dark:text-zinc-300 hover:border-amber-500/50 hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap"
                >
                  <MoreHorizontal className="w-3.5 h-3.5 text-amber-500" />
                  <span>
                    {showMoreSections
                      ? 'Hide Additional Sections'
                      : `••• More Options (${extraSections.length})`}
                  </span>
                  {showMoreSections ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                {showMoreSections && (
                  <div className="mt-2.5 space-y-2">
                    {extraSections.map((block) => renderSectionRow(block))}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>

        {/* Sticky Live Wireframe Preview */}
        <div className="lg:col-span-5 lg:sticky lg:top-20">
          <LiveRoughWireframePreview draft={draft} />
        </div>
      </div>

      {/* 3. Motion & Interaction Choreography (12 Presets + Industry Filter + More Options) */}
      <section className="oled-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Motion &amp; Interaction Choreography
            </h2>
          </div>
          <span className="font-mono text-xs text-slate-500 dark:text-zinc-400 tabular-nums">
            {layoutConfig.animations.length} / {ANIMATION_EFFECT_OPTIONS.length}{' '}
            selected
          </span>
        </div>

        <div
          data-testid="step4-recommended-animations"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
        >
          {recommendedAnimations.map((anim) => renderAnimationCard(anim, true))}
        </div>

        {extraAnimations.length > 0 && (
          <div>
            <button
              type="button"
              onClick={() => setShowMoreAnimations((prev) => !prev)}
              aria-expanded={showMoreAnimations}
              data-testid="step4-more-animations-btn"
              className="min-h-[38px] inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-white/[0.1] bg-slate-50 dark:bg-black text-slate-700 dark:text-zinc-300 hover:border-amber-500/50 hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap"
            >
              <MoreHorizontal className="w-4 h-4 text-amber-500" />
              <span>
                {showMoreAnimations
                  ? 'Hide Additional Motion Presets'
                  : `••• More Options (${extraAnimations.length})`}
              </span>
              {showMoreAnimations ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {showMoreAnimations && (
              <div
                data-testid="step4-extra-animations"
                className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
              >
                {extraAnimations.map((anim) => renderAnimationCard(anim, false))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Navigation Footer */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-700 dark:text-zinc-300 bg-white dark:bg-[#0D0D10] border border-slate-300 dark:border-white/[0.1] hover:border-amber-500/50 rounded-xl transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Visual System</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          data-testid="step4-next-btn"
          className="min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-black bg-amber-500 hover:bg-amber-400 rounded-xl shadow-lg shadow-amber-500/20 transition-all whitespace-nowrap"
        >
          <span>Continue to Specification Blueprint</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
