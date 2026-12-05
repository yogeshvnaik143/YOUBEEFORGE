import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  Files,
  Gauge,
  LayoutTemplate,
  Sparkles,
} from 'lucide-react';
import {
  ANIMATION_EFFECT_OPTIONS,
  FOOTER_STYLE_OPTIONS,
  HEADER_STYLE_OPTIONS,
  HERO_STYLE_OPTIONS,
  HOME_SECTION_BLOCK_OPTIONS,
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
import {
  PageWireframeIcon,
  SectionBlockMiniDiagram,
} from './LayoutVisualDiagrams';
import { LiveRoughWireframePreview } from './LiveRoughWireframePreview';
import { WebsiteAnatomyDiagram } from './WebsiteAnatomyDiagram';

interface Step4DesignSiteProps {
  draft: ClientRequestDraft;
  onChange: (updater: (prev: ClientRequestDraft) => ClientRequestDraft) => void;
}

export const Step4DesignSite: React.FC<Step4DesignSiteProps> = ({
  draft,
  onChange,
}) => {
  const { layoutConfig } = draft;
  const [mobileWireframeOpen, setMobileWireframeOpen] = useState(false);

  const estimate = useMemo(
    () => computeLayoutEstimate(layoutConfig),
    [layoutConfig]
  );

  const updateLayout = (
    updater: (prev: WebsiteLayoutConfig) => WebsiteLayoutConfig
  ) => {
    onChange((prev) => ({
      ...prev,
      layoutConfig: updater(prev.layoutConfig),
    }));
  };

  const handleTogglePage = (pageId: WebsitePageId) => {
    if (pageId === 'home') return;
    updateLayout((prev) => {
      const exists = prev.selectedPages.includes(pageId);
      return {
        ...prev,
        selectedPages: exists
          ? prev.selectedPages.filter((p) => p !== pageId)
          : [...prev.selectedPages, pageId],
      };
    });
  };

  const handleToggleSection = (sectionId: HomeSectionBlockId) => {
    updateLayout((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === sectionId ? { ...s, enabled: !s.enabled } : s
      ),
    }));
  };

  const handleMoveSection = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= layoutConfig.sections.length) return;
    updateLayout((prev) => {
      const next = [...prev.sections];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return { ...prev, sections: next };
    });
  };

  const handleToggleAnimation = (animId: AnimationEffectId) => {
    updateLayout((prev) => {
      const exists = prev.animations.includes(animId);
      if (animId === 'ultra_fast_no_heavy') {
        return {
          ...prev,
          animations: exists ? [] : ['ultra_fast_no_heavy'],
        };
      }
      const withoutUltraFast = prev.animations.filter(
        (a) => a !== 'ultra_fast_no_heavy'
      );
      return {
        ...prev,
        animations: exists
          ? withoutUltraFast.filter((a) => a !== animId)
          : [...withoutUltraFast, animId],
      };
    });
  };

  const cardClass = 'oled-card rounded-2xl p-5 sm:p-6';

  return (
    <div className="space-y-5" data-testid="step4-design-site">
      {/* Section A: Interactive Anatomy Guide */}
      <WebsiteAnatomyDiagram businessName={draft.businessName} />

      {/* Section B: Website Pages */}
      <section
        aria-labelledby="s4-pages-heading"
        data-testid="step4-pages-section"
        className={cardClass}
      >
        <div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200/80 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Files className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="s4-pages-heading"
                className="font-display text-base font-bold text-slate-900 dark:text-white"
              >
                Website Pages
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Select pages for your navigation menu
              </p>
            </div>
          </div>
          <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
            {layoutConfig.selectedPages.length}/{WEBSITE_PAGE_OPTIONS.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {WEBSITE_PAGE_OPTIONS.map((page) => {
            const active = layoutConfig.selectedPages.includes(page.id);
            return (
              <button
                key={page.id}
                type="button"
                aria-pressed={active}
                disabled={page.required}
                onClick={() => handleTogglePage(page.id)}
                data-testid={`page-card-${page.id}`}
                className={`min-h-[74px] flex items-start gap-3 p-3.5 text-left rounded-xl border transition-all ${
                  active
                    ? 'bg-emerald-500/10 border-emerald-500/80'
                    : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50'
                } ${page.required ? 'cursor-default' : 'cursor-pointer'}`}
              >
                <PageWireframeIcon id={page.id} active={active} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-slate-900 dark:text-white leading-snug block">
                        {page.label}
                      </span>
                      {page.required && (
                        <span className="font-mono text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                          REQUIRED
                        </span>
                      )}
                    </div>
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors ${
                        active
                          ? 'bg-emerald-500 border-emerald-500 text-black'
                          : 'border-slate-300 dark:border-white/20'
                      }`}
                    >
                      {active && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug">
                    {page.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section C: Home Page Layout Builder + Live Wireframe */}
      <section
        aria-labelledby="s4-builder-heading"
        data-testid="step4-block-builder"
        className={cardClass}
      >
        <div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200/80 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <LayoutTemplate className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="s4-builder-heading"
                className="font-display text-base font-bold text-slate-900 dark:text-white"
              >
                Home Page Layout
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Toggle &amp; reorder sections top to bottom
              </p>
            </div>
          </div>
          <span className="font-mono text-xs font-semibold text-amber-600 dark:text-amber-400 tabular-nums shrink-0">
            {estimate.sectionsCount}/{layoutConfig.sections.length} active
          </span>
        </div>

        {/* Mobile Collapsible Wireframe Toggle (< lg) */}
        <div className="lg:hidden mb-4 oled-surface-2 rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setMobileWireframeOpen((prev) => !prev)}
            data-testid="step4-mobile-wireframe-toggle"
            aria-expanded={mobileWireframeOpen}
            className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left"
          >
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="font-display text-xs font-bold text-slate-900 dark:text-white">
                Rough Wireframe Preview ({estimate.sectionsCount} blocks)
              </span>
            </div>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-600 dark:text-amber-400">
              <span>{mobileWireframeOpen ? 'Hide' : 'Show'}</span>
              {mobileWireframeOpen ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </span>
          </button>
          {mobileWireframeOpen && (
            <div className="p-3 border-t border-slate-200/80 dark:border-white/[0.08]">
              <LiveRoughWireframePreview draft={draft} />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Reorderable Blocks */}
          <div className="lg:col-span-7 space-y-2">
            {layoutConfig.sections.map((sectionState, idx) => {
              const meta = HOME_SECTION_BLOCK_OPTIONS.find(
                (b) => b.id === sectionState.id
              );
              if (!meta) return null;

              return (
                <div
                  key={sectionState.id}
                  data-testid={`section-block-${sectionState.id}`}
                  className={`rounded-xl border p-3 transition-all ${
                    sectionState.enabled
                      ? 'bg-emerald-500/5 border-emerald-500/50 dark:bg-emerald-500/[0.06]'
                      : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.07] opacity-70'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <SectionBlockMiniDiagram
                      id={sectionState.id}
                      enabled={sectionState.enabled}
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          aria-pressed={sectionState.enabled}
                          onClick={() => handleToggleSection(sectionState.id)}
                          data-testid={`section-toggle-${sectionState.id}`}
                          className="text-left flex items-center gap-2 min-w-0 group"
                        >
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors ${
                              sectionState.enabled
                                ? 'bg-emerald-500 border-emerald-500 text-black'
                                : 'border-slate-300 dark:border-white/25 bg-white dark:bg-black'
                            }`}
                          >
                            {sectionState.enabled && (
                              <Check className="w-3 h-3 stroke-[3]" />
                            )}
                          </span>
                          <span className="text-sm font-bold text-slate-900 dark:text-white leading-snug group-hover:text-amber-500 transition-colors">
                            {meta.label}
                          </span>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMoveSection(idx, -1)}
                            disabled={idx === 0}
                            aria-label={`Move ${meta.label} up`}
                            data-testid={`section-move-up-${sectionState.id}`}
                            className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-black text-slate-600 dark:text-zinc-300 hover:border-amber-500 hover:text-amber-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveSection(idx, 1)}
                            disabled={idx === layoutConfig.sections.length - 1}
                            aria-label={`Move ${meta.label} down`}
                            data-testid={`section-move-down-${sectionState.id}`}
                            className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-black text-slate-600 dark:text-zinc-300 hover:border-amber-500 hover:text-amber-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                        {meta.description}
                      </p>

                      {sectionState.enabled && sectionState.id === 'header_nav' && (
                        <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-white/[0.08] flex flex-wrap gap-1.5">
                          {HEADER_STYLE_OPTIONS.map((opt) => {
                            const selected = layoutConfig.headerStyle === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  updateLayout((prev) => ({
                                    ...prev,
                                    headerStyle: opt.id,
                                  }))
                                }
                                data-testid={`header-style-${opt.id}`}
                                className={`h-7 px-2.5 text-[11px] font-semibold rounded-lg border transition-colors ${
                                  selected
                                    ? 'bg-amber-500 text-black border-amber-500'
                                    : 'bg-white dark:bg-black text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/[0.1] hover:border-amber-500/60'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {sectionState.enabled && sectionState.id === 'hero_banner' && (
                        <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-white/[0.08] flex flex-wrap gap-1.5">
                          {HERO_STYLE_OPTIONS.map((opt) => {
                            const selected = layoutConfig.heroStyle === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  updateLayout((prev) => ({
                                    ...prev,
                                    heroStyle: opt.id,
                                  }))
                                }
                                data-testid={`hero-style-${opt.id}`}
                                className={`h-7 px-2.5 text-[11px] font-semibold rounded-lg border transition-colors ${
                                  selected
                                    ? 'bg-amber-500 text-black border-amber-500'
                                    : 'bg-white dark:bg-black text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/[0.1] hover:border-amber-500/60'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {sectionState.enabled && sectionState.id === 'footer_section' && (
                        <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-white/[0.08] flex flex-wrap gap-1.5">
                          {FOOTER_STYLE_OPTIONS.map((opt) => {
                            const selected = layoutConfig.footerStyle === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  updateLayout((prev) => ({
                                    ...prev,
                                    footerStyle: opt.id,
                                  }))
                                }
                                data-testid={`footer-style-${opt.id}`}
                                className={`h-7 px-2.5 text-[11px] font-semibold rounded-lg border transition-colors ${
                                  selected
                                    ? 'bg-amber-500 text-black border-amber-500'
                                    : 'bg-white dark:bg-black text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/[0.1] hover:border-amber-500/60'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Sticky Wireframe Preview */}
          <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-20">
            <LiveRoughWireframePreview draft={draft} />
          </div>
        </div>
      </section>

      {/* Section D: Motion & Effects (Live CSS Demos) */}
      <section
        aria-labelledby="s4-animations-heading"
        data-testid="step4-animations-section"
        className={cardClass}
      >
        <div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200/80 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="s4-animations-heading"
                className="font-display text-base font-bold text-slate-900 dark:text-white"
              >
                Motion &amp; Effects
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Live previews — tap to include
              </p>
            </div>
          </div>
          <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
            {layoutConfig.animations.length} active
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ANIMATION_EFFECT_OPTIONS.map((anim) => {
            const active = layoutConfig.animations.includes(anim.id);
            return (
              <button
                key={anim.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleToggleAnimation(anim.id)}
                data-testid={`anim-card-${anim.id}`}
                className={`flex flex-col text-left p-3 rounded-xl border transition-all ${
                  active
                    ? 'bg-emerald-500/10 border-emerald-500/80'
                    : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50'
                }`}
              >
                <AnimationEffectDemoBox id={anim.id} active={active} />

                <div className="mt-2.5 flex items-start justify-between gap-2 w-full">
                  <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {anim.label}
                  </span>
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors ${
                      active
                        ? 'bg-emerald-500 border-emerald-500 text-black'
                        : 'border-slate-300 dark:border-white/20'
                    }`}
                  >
                    {active && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug">
                  {anim.explanation}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section E: Live Build Estimator */}
      <section
        aria-label="Website build estimate summary"
        data-testid="step4-auto-estimator"
        className="oled-card rounded-2xl p-4 sm:p-5"
      >
        <div className="flex items-center gap-2 mb-3">
          <Gauge className="w-4 h-4 text-amber-500 shrink-0" />
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Build Scope Estimate
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-200/80 dark:border-white/[0.08]">
          <div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-500">
              Pages
            </div>
            <div
              data-testid="estimator-pages-count"
              className="font-mono text-lg sm:text-xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5"
            >
              {estimate.pagesCount}
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-500">
              Home Blocks
            </div>
            <div
              data-testid="estimator-sections-count"
              className="font-mono text-lg sm:text-xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5"
            >
              {estimate.sectionsCount}
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-500">
              Motion Tier
            </div>
            <div
              data-testid="estimator-animation-level"
              className="font-mono text-lg sm:text-xl font-bold text-amber-600 dark:text-amber-400 mt-0.5"
            >
              {estimate.animationLevel}
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-500">
              Complexity
            </div>
            <div
              data-testid="estimator-complexity"
              className="font-mono text-lg sm:text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5"
            >
              {estimate.complexity}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
