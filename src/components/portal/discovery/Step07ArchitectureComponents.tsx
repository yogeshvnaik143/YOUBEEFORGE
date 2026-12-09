import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  FileUp,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { getSolutionCategoryLabel } from '../../../data/discoveryPass2Options';
import {
  ANIMATION_INTENSITY_OPTIONS,
  CTA_ACTION_OPTIONS,
  CTA_PLACEMENT_OPTIONS,
  LANDING_SECTION_OPTIONS,
  NAVIGATION_DEPTH_OPTIONS,
  POST_SUBMISSION_OPTIONS,
  SITEMAP_CONDITIONAL_PAGES,
  SITEMAP_CORE_PAGES,
  WIREFRAME_STATUS_OPTIONS,
  getAutoRecommendedSitemapPages,
} from '../../../data/discoveryPass3Options';
import { ANIMATION_EFFECT_OPTIONS } from '../../../data/portalOptions';
import type {
  CtaActionId,
  CtaPlacementId,
  DiscoveryIntakeData,
  LandingSectionId,
} from '../../../types/discovery';
import type { AnimationEffectId, ClientRequestDraft } from '../../../types/portal';
import { AnimationEffectDemoBox } from '../AnimationEffectDemoBox';
import { LiveRoughWireframePreview } from '../LiveRoughWireframePreview';
import {
  ConditionalPanel,
  FIELD_INPUT_CLASS,
  FIELD_INPUT_ERROR_CLASS,
  FIELD_TEXTAREA_CLASS,
  FieldLabel,
  InlineFieldError,
  SingleSelectCardGrid,
} from './DiscoveryFieldPrimitives';

interface Step07ComponentProps {
  activeComponent: 26 | 27 | 28 | 29 | 30;
  data: DiscoveryIntakeData;
  draft: ClientRequestDraft;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  onTouch: (field: string) => void;
  onUpdate: (updater: (prev: DiscoveryIntakeData) => DiscoveryIntakeData) => void;
}

export const Step07ArchitectureComponents: React.FC<Step07ComponentProps> = ({
  activeComponent,
  data,
  draft,
  errors,
  touched,
  onTouch,
  onUpdate,
}) => {
  const [customPageInput, setCustomPageInput] = useState('');
  const wireframeFileRef = useRef<HTMLInputElement | null>(null);
  const showError = (key: string) => (touched[key] ? errors[key] : undefined);

  const recommendedSitemapIds = useMemo(
    () =>
      getAutoRecommendedSitemapPages(
        data.c11.solutionCategory,
        data.c12.selectedModules
      ),
    [data.c11.solutionCategory, data.c12.selectedModules]
  );

  // Auto-initialize recommended sitemap once when entering Component 26 if not customized yet
  useEffect(() => {
    if (activeComponent === 26 && !data.c26.hasAutoInitialized) {
      onUpdate((prev) => ({
        ...prev,
        c26: {
          ...prev.c26,
          selectedPages: recommendedSitemapIds,
          hasAutoInitialized: true,
        },
      }));
    }
  }, [activeComponent, data.c26.hasAutoInitialized, onUpdate, recommendedSitemapIds]);

  // Component 26 — [Mandatory] Sitemap & Page Architecture
  if (activeComponent === 26) {
    const c = data.c26;
    const solutionLabel = getSolutionCategoryLabel(
      data.c11.solutionCategory,
      data.c11.solutionCategoryOther
    );

    const togglePage = (pageId: string) => {
      onTouch('selectedPages');
      onUpdate((prev) => {
        const exists = prev.c26.selectedPages.includes(pageId);
        const nextPages = exists
          ? prev.c26.selectedPages.filter((id) => id !== pageId)
          : [...prev.c26.selectedPages, pageId];
        return {
          ...prev,
          c26: { ...prev.c26, selectedPages: nextPages, hasAutoInitialized: true },
        };
      });
    };

    const applyRecommendedSitemap = () => {
      onTouch('selectedPages');
      onUpdate((prev) => ({
        ...prev,
        c26: {
          ...prev.c26,
          selectedPages: recommendedSitemapIds,
          hasAutoInitialized: true,
        },
      }));
    };

    const addCustomPage = () => {
      const cleaned = customPageInput.trim();
      if (!cleaned) return;
      onTouch('selectedPages');
      onUpdate((prev) => {
        if (
          prev.c26.customPages.some(
            (p) => p.toLowerCase() === cleaned.toLowerCase()
          )
        ) {
          return prev;
        }
        return {
          ...prev,
          c26: {
            ...prev.c26,
            customPages: [...prev.c26.customPages, cleaned],
            hasAutoInitialized: true,
          },
        };
      });
      setCustomPageInput('');
    };

    const removeCustomPage = (name: string) => {
      onUpdate((prev) => ({
        ...prev,
        c26: {
          ...prev.c26,
          customPages: prev.c26.customPages.filter((p) => p !== name),
        },
      }));
    };

    return (
      <div className="space-y-6" data-testid="component-panel-26">
        {/* Auto-Recommendation Banner */}
        <div className="p-4 rounded-xl border border-amber-500/35 bg-amber-500/[0.06] flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>
                Auto-Recommended Sitemap for {solutionLabel}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-zinc-400">
              Tailored from your Solution Scope (Components 11 &amp; 12). Toggle pages freely or add custom pages below.
            </p>
          </div>
          <button
            type="button"
            onClick={applyRecommendedSitemap}
            data-testid="c26-apply-recommended-btn"
            className="ybf-btn-tactile px-3 py-1.5 rounded-lg border border-amber-500/45 bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-semibold hover:bg-amber-500/25 whitespace-nowrap"
          >
            Reset to Recommended ({recommendedSitemapIds.length})
          </button>
        </div>

        {/* Core Pages Grid */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <FieldLabel
              label="Core Website Pages"
              required
              hint="Select all standard pages required in your primary sitemap."
            />
            <span
              data-testid="c26-page-count"
              className="px-2.5 py-0.5 rounded-md font-mono text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35 tabular-nums shrink-0"
            >
              {c.selectedPages.length + c.customPages.length} Pages
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {SITEMAP_CORE_PAGES.map((page) => {
              const selected = c.selectedPages.includes(page.id);
              const isRec = recommendedSitemapIds.includes(page.id);
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => togglePage(page.id)}
                  aria-pressed={selected}
                  data-testid={`c26-page-${page.id}`}
                  className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2.5 ${
                    selected
                      ? 'bg-amber-500/12 border-amber-500 ring-1 ring-amber-500/30'
                      : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09] hover:border-amber-500/50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                        {page.label}
                      </span>
                      {isRec && (
                        <span className="font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-400">
                          Rec
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug">
                      {page.description}
                    </p>
                  </div>
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                      selected
                        ? 'bg-amber-500 border-amber-500 text-black'
                        : 'border-slate-300 dark:border-zinc-700'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
          <InlineFieldError message={showError('selectedPages')} />
        </div>

        {/* Conditional Commerce / Booking / Portal Pages */}
        <div className="space-y-2.5">
          <FieldLabel
            label="Conditional Transactional & Portal Pages"
            hint="Include Cart, Checkout, Booking Desk, Account Login, or Client Dashboard pages if applicable."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {SITEMAP_CONDITIONAL_PAGES.map((page) => {
              const selected = c.selectedPages.includes(page.id);
              const isRec = recommendedSitemapIds.includes(page.id);
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => togglePage(page.id)}
                  aria-pressed={selected}
                  data-testid={`c26-page-${page.id}`}
                  className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2.5 ${
                    selected
                      ? 'bg-amber-500/12 border-amber-500 ring-1 ring-amber-500/30'
                      : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09] hover:border-amber-500/50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                        {page.label}
                      </span>
                      {isRec && (
                        <span className="font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                          Matched
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug">
                      {page.description}
                    </p>
                  </div>
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                      selected
                        ? 'bg-amber-500 border-amber-500 text-black'
                        : 'border-slate-300 dark:border-zinc-700'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Page Adder */}
        <div className="space-y-2.5">
          <FieldLabel
            label="Add Custom Pages"
            optional
            hint="Need vertical-specific pages (e.g., Fleet Tariff, Room Stays, Insurance Desk, Careers)?"
          />
          <div className="flex gap-2">
            <input
              type="text"
              value={customPageInput}
              onChange={(e) => setCustomPageInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomPage();
                }
              }}
              placeholder="e.g., Gokarna Cab Packages, Room Stays, Digital Point..."
              data-testid="c26-custom-page-input"
              className={`${FIELD_INPUT_CLASS} flex-1`}
            />
            <button
              type="button"
              onClick={addCustomPage}
              data-testid="c26-add-custom-page-btn"
              className="ybf-btn-tactile px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs inline-flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Page</span>
            </button>
          </div>
          {c.customPages.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1" data-testid="c26-custom-pages-list">
              {c.customPages.map((pageName) => (
                <span
                  key={pageName}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/12 border border-amber-500/35 text-xs font-medium text-amber-800 dark:text-amber-300"
                >
                  <span>{pageName}</span>
                  <button
                    type="button"
                    onClick={() => removeCustomPage(pageName)}
                    aria-label={`Remove ${pageName}`}
                    className="hover:text-rose-500"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Optional Navigation Depth */}
        <div className="space-y-2.5">
          <FieldLabel
            label="Navigation Depth & Menu Pattern"
            optional
            hint="Choose how visitors browse your top-level and nested pages."
          />
          <SingleSelectCardGrid
            options={NAVIGATION_DEPTH_OPTIONS}
            value={c.navigationDepth}
            columns={2}
            onChange={(val) =>
              onUpdate((prev) => ({
                ...prev,
                c26: { ...prev.c26, navigationDepth: val },
              }))
            }
          />
        </div>

        {/* Campaign Landing Pages + Sitemap Approver */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() =>
              onUpdate((prev) => ({
                ...prev,
                c26: {
                  ...prev.c26,
                  needsCampaignLandingPages: !prev.c26.needsCampaignLandingPages,
                },
              }))
            }
            aria-pressed={c.needsCampaignLandingPages}
            data-testid="c26-campaign-toggle"
            className={`p-3.5 rounded-xl border text-left transition-all flex items-start justify-between gap-3 ${
              c.needsCampaignLandingPages
                ? 'bg-amber-500/12 border-amber-500'
                : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09] hover:border-amber-500/50'
            }`}
          >
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Dedicated Campaign Landing Pages
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                Include focused pages for Google/Meta Ads or seasonal promotions.
              </p>
            </div>
            <span
              className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                c.needsCampaignLandingPages
                  ? 'bg-amber-500 border-amber-500 text-black'
                  : 'border-slate-300 dark:border-zinc-700'
              }`}
            >
              {c.needsCampaignLandingPages && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </span>
          </button>

          <div>
            <FieldLabel
              label="Sitemap Approver"
              optional
              htmlFor="c26-sitemap-approver"
              hint="Who signs off on the final navigation structure?"
            />
            <input
              id="c26-sitemap-approver"
              type="text"
              value={c.sitemapApprover}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  c26: { ...prev.c26, sitemapApprover: e.target.value },
                }))
              }
              placeholder={data.c03.deliverablesApprover || 'e.g., Founder / Marketing Lead'}
              data-testid="c26-sitemap-approver"
              className={FIELD_INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    );
  }

  // Component 27 — [Optional] Landing Page Section Sequence
  if (activeComponent === 27) {
    const c = data.c27;

    const moveSection = (index: number, delta: -1 | 1) => {
      const target = index + delta;
      if (target < 0 || target >= c.sections.length) return;
      onUpdate((prev) => {
        const next = [...prev.c27.sections];
        const [moved] = next.splice(index, 1);
        next.splice(target, 0, moved);
        return { ...prev, c27: { ...prev.c27, sections: next } };
      });
    };

    const toggleSection = (id: LandingSectionId) => {
      onUpdate((prev) => ({
        ...prev,
        c27: {
          ...prev.c27,
          sections: prev.c27.sections.map((s) =>
            s.id === id ? { ...s, enabled: !s.enabled } : s
          ),
        },
      }));
    };

    const resetSequence = () => {
      onUpdate((prev) => ({
        ...prev,
        c27: {
          ...prev.c27,
          sections: LANDING_SECTION_OPTIONS.map((item) => ({
            id: item.id,
            enabled: item.id !== 'announcement',
          })),
        },
      }));
    };

    const enabledCount = c.sections.filter((s) => s.enabled).length;

    return (
      <div className="space-y-5" data-testid="component-panel-27">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-slate-600 dark:text-zinc-400">
            Arrange sections top-to-bottom. Changes update your live structural wireframe on Component 29 automatically.
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35 tabular-nums">
              {enabledCount} / {c.sections.length} Active
            </span>
            <button
              type="button"
              onClick={resetSequence}
              data-testid="c27-reset-sequence-btn"
              className="ybf-btn-tactile px-2.5 py-1 rounded-lg border border-slate-300 dark:border-white/[0.12] text-xs font-medium text-slate-700 dark:text-zinc-300 hover:border-amber-500/50 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="space-y-2" data-testid="c27-sections-list">
          {c.sections.map((sec, idx) => {
            const meta = LANDING_SECTION_OPTIONS.find((opt) => opt.id === sec.id);
            if (!meta) return null;
            return (
              <div
                key={sec.id}
                data-testid={`c27-section-row-${sec.id}`}
                data-order-index={idx}
                className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                  sec.enabled
                    ? 'bg-slate-50/80 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.1]'
                    : 'bg-slate-100/50 dark:bg-black/40 border-slate-200/60 dark:border-white/[0.05] opacity-60'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 h-6 rounded-md bg-slate-200 dark:bg-zinc-900 border border-slate-300 dark:border-white/[0.1] font-mono text-[11px] font-bold text-slate-700 dark:text-zinc-300 flex items-center justify-center tabular-nums shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleSection(sec.id)}
                    aria-pressed={sec.enabled}
                    data-testid={`c27-toggle-${sec.id}`}
                    className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 ${
                      sec.enabled
                        ? 'bg-amber-500 border-amber-500 text-black'
                        : 'border-slate-400 dark:border-zinc-700 bg-transparent'
                    }`}
                    title={sec.enabled ? 'Hide section' : 'Include section'}
                  >
                    {sec.enabled && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>

                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                      {meta.label}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                      {meta.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    disabled={idx === 0}
                    data-testid={`c27-move-up-${sec.id}`}
                    aria-label={`Move ${meta.label} up`}
                    title="Move Up"
                    className="h-8 px-2 rounded-lg border border-slate-300 dark:border-white/[0.12] bg-white dark:bg-[#121216] text-slate-700 dark:text-zinc-200 hover:border-amber-500/60 disabled:opacity-30 disabled:cursor-not-allowed inline-flex items-center gap-1 text-[11px] font-medium"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Up</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    disabled={idx === c.sections.length - 1}
                    data-testid={`c27-move-down-${sec.id}`}
                    aria-label={`Move ${meta.label} down`}
                    title="Move Down"
                    className="h-8 px-2 rounded-lg border border-slate-300 dark:border-white/[0.12] bg-white dark:bg-[#121216] text-slate-700 dark:text-zinc-200 hover:border-amber-500/60 disabled:opacity-30 disabled:cursor-not-allowed inline-flex items-center gap-1 text-[11px] font-medium"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Down</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div>
          <FieldLabel
            label="Special Homepage Section Notes"
            optional
            htmlFor="c27-special-notes"
            hint="Any custom banner, partner logo strip, interactive calculator, or embedded map notes?"
          />
          <textarea
            id="c27-special-notes"
            rows={3}
            value={c.specialSectionNotes}
            onChange={(e) =>
              onUpdate((prev) => ({
                ...prev,
                c27: { ...prev.c27, specialSectionNotes: e.target.value },
              }))
            }
            placeholder="e.g., Place live tariff estimator directly beneath Services grid..."
            data-testid="c27-special-notes"
            className={FIELD_TEXTAREA_CLASS}
          />
        </div>
      </div>
    );
  }

  // Component 28 — [Mandatory] Primary & Secondary Conversion Actions (CTAs)
  if (activeComponent === 28) {
    const c = data.c28;

    const togglePlacement = (id: CtaPlacementId) => {
      onUpdate((prev) => {
        const exists = prev.c28.placements.includes(id);
        return {
          ...prev,
          c28: {
            ...prev.c28,
            placements: exists
              ? prev.c28.placements.filter((p) => p !== id)
              : [...prev.c28.placements, id],
          },
        };
      });
    };

    return (
      <div className="space-y-6" data-testid="component-panel-28">
        <div>
          <FieldLabel
            label="Primary Conversion Action (Main CTA)"
            required
            hint="What is the #1 action you want visitors to complete on your website?"
          />
          <SingleSelectCardGrid
            options={CTA_ACTION_OPTIONS}
            value={c.primaryCta}
            columns={3}
            onChange={(val) => {
              onTouch('primaryCta');
              onUpdate((prev) => ({
                ...prev,
                c28: { ...prev.c28, primaryCta: val },
              }));
            }}
          />
          <InlineFieldError message={showError('primaryCta')} />

          <ConditionalPanel active={c.primaryCta === 'other'}>
            <FieldLabel
              label="Specify Your Custom Primary CTA"
              required
              htmlFor="c28-primary-other"
            />
            <input
              id="c28-primary-other"
              type="text"
              value={c.primaryCtaOther}
              onBlur={() => onTouch('primaryCtaOther')}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  c28: { ...prev.c28, primaryCtaOther: e.target.value },
                }))
              }
              placeholder="e.g., Schedule Site Visit, Check Policy Renewal..."
              data-testid="c28-primary-other"
              className={
                showError('primaryCtaOther')
                  ? FIELD_INPUT_ERROR_CLASS
                  : FIELD_INPUT_CLASS
              }
            />
            <InlineFieldError message={showError('primaryCtaOther')} />
          </ConditionalPanel>
        </div>

        {/* Optional Secondary CTA */}
        <div>
          <FieldLabel
            label="Secondary Conversion Action"
            optional
            htmlFor="c28-secondary-cta"
            hint="Fallback option for visitors who want to explore or ask a quick question first."
          />
          <select
            id="c28-secondary-cta"
            value={c.secondaryCta}
            onChange={(e) =>
              onUpdate((prev) => ({
                ...prev,
                c28: {
                  ...prev.c28,
                  secondaryCta: e.target.value as CtaActionId | '',
                },
              }))
            }
            data-testid="c28-secondary-cta"
            className={FIELD_INPUT_CLASS}
          >
            <option value="">None / Not required</option>
            {CTA_ACTION_OPTIONS.filter((opt) => opt.id !== 'other').map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* CTA Placement Chips */}
        <div>
          <FieldLabel
            label="CTA Placements Across Pages"
            optional
            hint="Select where primary conversion buttons should appear."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {CTA_PLACEMENT_OPTIONS.map((opt) => {
              const selected = c.placements.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => togglePlacement(opt.id)}
                  aria-pressed={selected}
                  data-testid={`c28-placement-${opt.id}`}
                  className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2.5 ${
                    selected
                      ? 'bg-amber-500/12 border-amber-500 ring-1 ring-amber-500/30'
                      : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09] hover:border-amber-500/50'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {opt.label}
                    </div>
                    {opt.description && (
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                        {opt.description}
                      </p>
                    )}
                  </div>
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                      selected
                        ? 'bg-amber-500 border-amber-500 text-black'
                        : 'border-slate-300 dark:border-zinc-700'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Post-Submission Behavior */}
        <div className="space-y-3">
          <FieldLabel
            label="Post-Submission Behavior"
            optional
            hint="What should happen immediately after a visitor submits an enquiry or booking?"
          />
          <SingleSelectCardGrid
            options={POST_SUBMISSION_OPTIONS}
            value={c.postSubmissionBehavior}
            columns={2}
            onChange={(val) =>
              onUpdate((prev) => ({
                ...prev,
                c28: { ...prev.c28, postSubmissionBehavior: val },
              }))
            }
          />
          <input
            type="text"
            value={c.postSubmissionNotes}
            onChange={(e) =>
              onUpdate((prev) => ({
                ...prev,
                c28: { ...prev.c28, postSubmissionNotes: e.target.value },
              }))
            }
            placeholder="Optional routing notes (e.g., Send enquiries to sales@domain.in and WhatsApp desk)"
            data-testid="c28-post-submit-notes"
            className={FIELD_INPUT_CLASS}
          />
        </div>
      </div>
    );
  }

  // Component 29 — [Mandatory] Interactive Structural Wireframe & User Flows
  if (activeComponent === 29) {
    const c = data.c29;

    const handleWireframeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      onUpdate((prev) => ({
        ...prev,
        c29: { ...prev.c29, wireframeFileName: file.name },
      }));
    };

    return (
      <div
        className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start"
        data-testid="component-panel-29"
      >
        <div className="space-y-6 min-w-0">
          <div>
            <FieldLabel
              label="Wireframe / Structural Blueprint Status"
              required
              hint="Let us know whether you already have sketches/wireframes or want YouBeeForge to design them."
            />
            <SingleSelectCardGrid
              options={WIREFRAME_STATUS_OPTIONS}
              value={c.wireframeStatus}
              columns={1}
              onChange={(val) => {
                onTouch('wireframeStatus');
                onUpdate((prev) => ({
                  ...prev,
                  c29: { ...prev.c29, wireframeStatus: val },
                }));
              }}
            />
            <InlineFieldError message={showError('wireframeStatus')} />

            <ConditionalPanel active={c.wireframeStatus === 'ready'}>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <FieldLabel
                    label="Attach Wireframe File or Share Figma / Drive Link"
                    optional
                    hint="Upload PDF/PNG sketch reference or paste a viewable Figma/Drive link."
                  />
                  <input
                    ref={wireframeFileRef}
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.fig,.svg"
                    onChange={handleWireframeFile}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => wireframeFileRef.current?.click()}
                    data-testid="c29-upload-wireframe-btn"
                    className="ybf-btn-tactile px-3 py-1.5 rounded-lg border border-amber-500/45 bg-amber-500/12 text-amber-800 dark:text-amber-300 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <FileUp className="w-3.5 h-3.5" />
                    <span>{c.wireframeFileName ? 'Replace File' : 'Upload File'}</span>
                  </button>
                </div>

                {c.wireframeFileName && (
                  <div className="px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-2 text-xs text-emerald-800 dark:text-emerald-300">
                    <span className="truncate font-mono">{c.wireframeFileName}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate((prev) => ({
                          ...prev,
                          c29: { ...prev.c29, wireframeFileName: '' },
                        }))
                      }
                      aria-label="Remove wireframe filename"
                      className="hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <div>
                  <input
                    type="url"
                    value={c.wireframeReferenceUrl}
                    onBlur={() => onTouch('wireframeReferenceUrl')}
                    onChange={(e) =>
                      onUpdate((prev) => ({
                        ...prev,
                        c29: { ...prev.c29, wireframeReferenceUrl: e.target.value },
                      }))
                    }
                    placeholder="https://www.figma.com/file/... or Google Drive wireframe link"
                    data-testid="c29-wireframe-url"
                    className={
                      showError('wireframeReferenceUrl')
                        ? FIELD_INPUT_ERROR_CLASS
                        : FIELD_INPUT_CLASS
                    }
                  />
                  <InlineFieldError message={showError('wireframeReferenceUrl')} />
                </div>
              </div>
            </ConditionalPanel>
          </div>

          <div>
            <FieldLabel
              label="Primary Customer Journey"
              required
              htmlFor="c29-primary-journey"
              hint="Walk us through the typical step-by-step path from landing on your homepage to completing an action."
            />
            <textarea
              id="c29-primary-journey"
              rows={4}
              value={c.primaryCustomerJourney}
              onBlur={() => onTouch('primaryCustomerJourney')}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  c29: { ...prev.c29, primaryCustomerJourney: e.target.value },
                }))
              }
              placeholder="e.g., Visitor lands on Home -> selects Travels or Rooms from Services dropdown -> compares transparent packages -> clicks pre-filled WhatsApp / Enquiry CTA -> receives confirmation."
              data-testid="c29-primary-journey"
              className={
                showError('primaryCustomerJourney')
                  ? `${FIELD_TEXTAREA_CLASS} border-rose-500/80`
                  : FIELD_TEXTAREA_CLASS
              }
            />
            <InlineFieldError message={showError('primaryCustomerJourney')} />
          </div>

          <div>
            <FieldLabel
              label="Separate Journeys by User Role"
              optional
              htmlFor="c29-role-journeys"
              hint="If your platform serves multiple roles (e.g., Customer vs. Vendor vs. Staff), note how their paths differ."
            />
            <textarea
              id="c29-role-journeys"
              rows={3}
              value={c.roleSpecificJourneys}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  c29: { ...prev.c29, roleSpecificJourneys: e.target.value },
                }))
              }
              placeholder="e.g., Admin logs into dashboard to confirm bookings and generate invoices; customers view status updates..."
              data-testid="c29-role-journeys"
              className={FIELD_TEXTAREA_CLASS}
            />
          </div>
        </div>

        {/* Existing Live Mobile / Desktop Interactive Structural Wireframe */}
        <div className="lg:sticky lg:top-20 min-w-0" data-testid="c29-live-wireframe-aside">
          <LiveRoughWireframePreview draft={draft} />
        </div>
      </div>
    );
  }

  // Component 30 — [Mandatory] Motion, Micro-Interactions & Reduced-Motion Options
  const c = data.c30;

  const toggleAnimation = (id: AnimationEffectId) => {
    onUpdate((prev) => {
      const exists = prev.c30.selectedAnimations.includes(id);
      const next = exists
        ? prev.c30.selectedAnimations.filter((item) => item !== id)
        : [...prev.c30.selectedAnimations, id];
      return {
        ...prev,
        c30: { ...prev.c30, selectedAnimations: next },
      };
    });
  };

  return (
    <div className="space-y-6" data-testid="component-panel-30">
      <div>
        <FieldLabel
          label="Overall Animation & Motion Intensity"
          required
          hint="Select the motion restraint level that matches your brand professionalism."
        />
        <SingleSelectCardGrid
          options={ANIMATION_INTENSITY_OPTIONS}
          value={c.animationIntensity}
          columns={3}
          onChange={(val) => {
            onTouch('animationIntensity');
            onUpdate((prev) => ({
              ...prev,
              c30: {
                ...prev.c30,
                animationIntensity: val,
                selectedAnimations:
                  val === 'no_animations'
                    ? ['ultra_fast_no_heavy']
                    : prev.c30.selectedAnimations.filter(
                        (a) => a !== 'ultra_fast_no_heavy'
                      ),
              },
            }));
          }}
        />
        <InlineFieldError message={showError('animationIntensity')} />
      </div>

      {/* All 20 Live CSS-Animated Mini-Demo Interaction Cards */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <FieldLabel
            label="Interactive Motion Presets (20 Live CSS Demos)"
            optional
            hint="Tap any micro-interaction you would like selectively applied across sections."
          />
          <span
            data-testid="c30-selected-motion-count"
            className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35 tabular-nums shrink-0"
          >
            {c.selectedAnimations.length} Selected
          </span>
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          data-testid="c30-motion-cards-grid"
        >
          {ANIMATION_EFFECT_OPTIONS.map((opt) => {
            const selected = c.selectedAnimations.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => toggleAnimation(opt.id)}
                aria-pressed={selected}
                data-testid={`c30-motion-${opt.id}`}
                className={`p-2.5 rounded-xl border text-left transition-all flex flex-col gap-2 ${
                  selected
                    ? 'bg-amber-500/12 border-amber-500 ring-1 ring-amber-500/30'
                    : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09] hover:border-amber-500/50'
                }`}
              >
                <AnimationEffectDemoBox effectId={opt.id} />
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11.5px] font-bold text-slate-900 dark:text-white leading-tight truncate">
                      {opt.name}
                    </span>
                    {selected && (
                      <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5 line-clamp-2 leading-snug">
                    {opt.tagline}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Motion Reference URL + Reduced-Motion Accessibility Option */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        <div>
          <FieldLabel
            label="Motion Reference URL"
            optional
            htmlFor="c30-motion-ref"
            hint="Link to a website whose pacing or transitions you admire."
          />
          <input
            id="c30-motion-ref"
            type="url"
            value={c.motionReferenceUrl}
            onBlur={() => onTouch('motionReferenceUrl')}
            onChange={(e) =>
              onUpdate((prev) => ({
                ...prev,
                c30: { ...prev.c30, motionReferenceUrl: e.target.value },
              }))
            }
            placeholder="https://stripe.com or https://linear.app"
            data-testid="c30-motion-ref"
            className={
              showError('motionReferenceUrl')
                ? FIELD_INPUT_ERROR_CLASS
                : FIELD_INPUT_CLASS
            }
          />
          <InlineFieldError message={showError('motionReferenceUrl')} />
        </div>

        <button
          type="button"
          onClick={() =>
            onUpdate((prev) => ({
              ...prev,
              c30: {
                ...prev.c30,
                respectReducedMotion: !prev.c30.respectReducedMotion,
              },
            }))
          }
          aria-pressed={c.respectReducedMotion}
          data-testid="c30-reduced-motion-toggle"
          className={`p-3.5 rounded-xl border text-left transition-all flex items-start justify-between gap-3 md:mt-6 ${
            c.respectReducedMotion
              ? 'bg-emerald-500/10 border-emerald-500/45'
              : 'bg-slate-50/70 dark:bg-[#0B0B0E] border-slate-200 dark:border-white/[0.09]'
          }`}
        >
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              Respect Reduced-Motion Accessibility
            </div>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
              Automatically disable non-essential transitions for visitors with OS reduced-motion enabled.
            </p>
          </div>
          <span
            className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
              c.respectReducedMotion
                ? 'bg-emerald-500 border-emerald-500 text-black'
                : 'border-slate-300 dark:border-zinc-700'
            }`}
          >
            {c.respectReducedMotion && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </span>
        </button>
      </div>
    </div>
  );
};
