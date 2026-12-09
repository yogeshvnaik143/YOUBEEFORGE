import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Monitor,
  Moon,
  Plus,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import {
  ACCESSIBILITY_FEATURE_OPTIONS,
  CORNER_GEOMETRY_OPTIONS,
  DESIGN_DIRECTION_OPTIONS,
  DISCOVERY_THEME_MODE_OPTIONS,
  LAYOUT_DENSITY_OPTIONS,
  PRIORITY_DEVICE_OPTIONS,
  TYPOGRAPHY_SPECIMEN_OPTIONS,
} from '../../../data/discoveryPass2Options';
import {
  COLOR_PALETTE_OPTIONS,
  DARK_SUB_MODE_OPTIONS,
  LIGHT_SUB_MODE_OPTIONS,
  VISUAL_STYLE_OPTIONS,
  WEBSITE_CATEGORY_OPTIONS,
  getSmartRankedPalettes,
} from '../../../data/portalOptions';
import type {
  ColorPaletteOption,
  DisplaySubModeOption,
} from '../../../data/portalOptions';
import type {
  AccessibilityFeatureId,
  DiscoveryIntakeData,
} from '../../../types/discovery';
import type {
  ClientRequestDraft,
  ColorPaletteId,
  DarkSubModeId,
  LightSubModeId,
  WebsiteCategoryId,
} from '../../../types/portal';
import { normalizeHexColor } from '../../../utils/portalStorage';
import { LiveMiniWebsitePreview } from '../LiveMiniWebsitePreview';
import { VisualStyleIllustration } from '../StyleVisualGraphics';
import {
  FIELD_INPUT_CLASS,
  FIELD_TEXTAREA_CLASS,
  FieldLabel,
  InlineFieldError,
  SingleSelectCardGrid,
} from './DiscoveryFieldPrimitives';

interface Step06ComponentProps {
  activeComponent: 20 | 21 | 22 | 23 | 24 | 25;
  data: DiscoveryIntakeData;
  draft: ClientRequestDraft;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  onTouch: (field: string) => void;
  onUpdate: (updater: (prev: DiscoveryIntakeData) => DiscoveryIntakeData) => void;
}

function SubModeVariantGrid<T extends string>({
  title,
  options,
  selectedId,
  onSelect,
  testIdPrefix,
}: {
  title: string;
  options: DisplaySubModeOption<T>[];
  selectedId: T;
  onSelect: (id: T) => void;
  testIdPrefix: string;
}) {
  return (
    <div className="space-y-2.5" data-testid={`${testIdPrefix}-submode-grid`}>
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-zinc-200">
          <Monitor className="w-3.5 h-3.5 text-amber-500" />
          <span>{title}</span>
        </span>
        <span className="font-mono text-[10px] text-slate-500 dark:text-zinc-500">
          5 calibrated variants
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {options.map((opt) => {
          const active = selectedId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelect(opt.id)}
              aria-pressed={active}
              data-testid={`c21-submode-${opt.id}`}
              className={`p-2.5 rounded-xl border text-left transition-all flex flex-col gap-2 ${
                active
                  ? 'bg-amber-500/12 border-amber-500 ring-1 ring-amber-500/30'
                  : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/[0.09] hover:border-amber-500/50'
              }`}
            >
              <div
                className="w-full h-7 rounded-lg border flex items-center justify-between px-1.5"
                style={{
                  backgroundColor: opt.canvasHex,
                  borderColor: opt.borderHex,
                }}
              >
                <span
                  className="w-4 h-3 rounded-sm border"
                  style={{
                    backgroundColor: opt.surfaceHex,
                    borderColor: opt.borderHex,
                  }}
                />
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: opt.accentSample }}
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-bold text-slate-900 dark:text-white leading-tight truncate">
                    {opt.label}
                  </span>
                  {active && (
                    <Check className="w-3 h-3 text-amber-500 shrink-0" />
                  )}
                </div>
                <div className="font-mono text-[9px] text-slate-500 dark:text-zinc-500 truncate mt-0.5">
                  {opt.shortTag}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const StickyPreviewWrapper: React.FC<{
  draft: ClientRequestDraft;
  children: React.ReactNode;
}> = ({ draft, children }) => (
  <div className="grid grid-cols-1 lg:grid-cols-[1fr_290px] gap-6 items-start">
    <div className="min-w-0 space-y-6">{children}</div>
    <aside
      data-testid="step06-live-preview-aside"
      className="lg:sticky lg:top-20 space-y-2"
    >
      <div className="flex items-center justify-between px-1">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
          Live Mini-Preview
        </span>
        <span className="font-mono text-[10px] text-slate-400 dark:text-zinc-500">
          Real-time sync
        </span>
      </div>
      <LiveMiniWebsitePreview draft={draft} />
    </aside>
  </div>
);

interface PaletteGroupProps {
  mode: 'dark' | 'light';
  category: WebsiteCategoryId;
  subMode: DarkSubModeId | LightSubModeId;
  selectedId: ColorPaletteId;
  useCustom: boolean;
  onSelect: (id: ColorPaletteId) => void;
}

const SmartPaletteGroup: React.FC<PaletteGroupProps> = ({
  mode,
  category,
  subMode,
  selectedId,
  useCustom,
  onSelect,
}) => {
  const [expanded, setExpanded] = useState(false);

  const { top6, more24 } = useMemo(
    () => getSmartRankedPalettes(mode, category, subMode),
    [mode, category, subMode]
  );

  const renderCard = (p: ColorPaletteOption, isTop: boolean) => {
    const selected = !useCustom && selectedId === p.id;
    const bgHex = mode === 'light' ? p.lightBg : p.darkBg;
    return (
      <button
        key={p.id}
        type="button"
        onClick={() => onSelect(p.id)}
        aria-pressed={selected}
        data-testid={`c22-${mode}-palette-${p.id}`}
        className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-2 ${
          selected
            ? 'bg-amber-500/12 border-amber-500 ring-1 ring-amber-500/30'
            : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/[0.09] hover:border-amber-500/50'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span
              className="w-5 h-5 rounded-md border border-black/15"
              style={{ backgroundColor: p.primary }}
            />
            <span
              className="w-5 h-5 rounded-md border border-black/15"
              style={{ backgroundColor: p.accent }}
            />
            <span
              className="w-5 h-5 rounded-md border border-slate-300 dark:border-zinc-700"
              style={{ backgroundColor: bgHex }}
            />
          </div>
          {selected ? (
            <Check className="w-4 h-4 text-amber-500 shrink-0" />
          ) : isTop ? (
            <span className="font-mono text-[9px] uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Top Match
            </span>
          ) : null}
        </div>
        <div>
          <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
            {p.name}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-zinc-500 mt-0.5">
            {p.vibe}
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-3" data-testid={`c22-${mode}-palette-group`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {mode === 'dark' ? (
            <Moon className="w-4 h-4 text-amber-500" />
          ) : (
            <Sun className="w-4 h-4 text-amber-500" />
          )}
          <span className="text-xs font-bold text-slate-900 dark:text-white">
            {mode === 'dark' ? 'Dark Mode Palettes' : 'Light Mode Palettes'}
          </span>
        </div>
        <span className="font-mono text-[10px] text-slate-500 dark:text-zinc-400">
          Top 6 shown · 30 total
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {top6.map((p) => renderCard(p, true))}
      </div>

      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        data-testid={`c22-${mode}-see-more-btn`}
        aria-expanded={expanded}
        className="w-full min-h-[38px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-100/80 dark:bg-[#0D0D12] hover:border-amber-500/50 text-xs font-semibold text-slate-700 dark:text-zinc-300 inline-flex items-center justify-center gap-2 transition-colors"
      >
        <span>
          {expanded
            ? 'Show Fewer Palettes'
            : `See More (+${more24.length})`}
        </span>
        {expanded ? (
          <ChevronUp className="w-3.5 h-3.5" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5" />
        )}
      </button>

      {expanded && (
        <div
          data-testid={`c22-${mode}-more24-grid`}
          className="ybf-conditional-reveal grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1"
        >
          {more24.map((p) => renderCard(p, false))}
        </div>
      )}
    </div>
  );
};

export const Step06VisualDesignComponents: React.FC<Step06ComponentProps> = ({
  activeComponent,
  data,
  draft,
  errors,
  touched,
  onTouch,
  onUpdate,
}) => {
  const showError = (key: string) => (touched[key] ? errors[key] : undefined);
  const activeCategory: WebsiteCategoryId =
    data.c05.primaryIndustry || draft.websiteCategory || 'portfolio_agency';
  const industryLabel =
    WEBSITE_CATEGORY_OPTIONS.find((c) => c.id === activeCategory)?.label ||
    'Selected Industry';

  // Component 20 — Design Direction & Reference Benchmarks
  if (activeComponent === 20) {
    const c = data.c20;

    const addRefRow = () => {
      onUpdate((prev) => ({
        ...prev,
        c20: {
          ...prev.c20,
          references: [
            ...prev.c20.references,
            {
              id: `ref-${Date.now()}-${prev.c20.references.length}`,
              url: '',
              whatYouLike: '',
            },
          ],
        },
      }));
    };

    const removeRefRow = (id: string) => {
      onUpdate((prev) => ({
        ...prev,
        c20: {
          ...prev.c20,
          references: prev.c20.references.filter((r) => r.id !== id),
        },
      }));
    };

    const updateRefRow = (
      id: string,
      field: 'url' | 'whatYouLike',
      value: string
    ) => {
      onTouch('references');
      onUpdate((prev) => ({
        ...prev,
        c20: {
          ...prev.c20,
          references: prev.c20.references.map((r) =>
            r.id === id ? { ...r, [field]: value } : r
          ),
        },
      }));
    };

    return (
      <div className="space-y-6" data-testid="component-panel-20">
        <div>
          <FieldLabel
            label="Preferred Overall Design Direction"
            required
            helperText="Choosing 'Agency Recommendation' unlocks 1-tap curated shortcuts in the palette & typography steps."
          />
          <SingleSelectCardGrid
            options={DESIGN_DIRECTION_OPTIONS}
            value={c.preferredDirection}
            onChange={(preferredDirection) => {
              onTouch('preferredDirection');
              onUpdate((prev) => ({
                ...prev,
                c20: { ...prev.c20, preferredDirection },
              }));
            }}
            columnsClass="grid-cols-1 sm:grid-cols-2"
            testIdPrefix="c20-direction"
          />
          <InlineFieldError message={showError('preferredDirection')} />
        </div>

        {/* Multi-row Design Reference URLs */}
        <div className="space-y-3 pt-2 border-t border-slate-200/80 dark:border-white/[0.07]">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <FieldLabel
              label="Design Reference Websites"
              optionalTag
              helperText="Share 1–3 websites whose visual feel, layout clarity, or spacing you admire."
            />
            <button
              type="button"
              onClick={addRefRow}
              data-testid="c20-add-ref-btn"
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Reference URL</span>
            </button>
          </div>

          {c.references.length > 0 && (
            <div className="space-y-2.5" data-testid="c20-references-list">
              {c.references.map((row, idx) => (
                <div
                  key={row.id}
                  className="grid grid-cols-1 sm:grid-cols-[1fr_1.3fr_auto] gap-2.5 items-center rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#0B0B0E] p-3"
                >
                  <input
                    type="url"
                    value={row.url}
                    data-testid={`c20-ref-url-${idx}`}
                    onChange={(e) => updateRefRow(row.id, 'url', e.target.value)}
                    placeholder="https://reference-site.com"
                    className={FIELD_INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={row.whatYouLike}
                    data-testid={`c20-ref-like-${idx}`}
                    onChange={(e) =>
                      updateRefRow(row.id, 'whatYouLike', e.target.value)
                    }
                    placeholder="What you like (e.g., crisp typography, clean spacing)"
                    className={FIELD_INPUT_CLASS}
                  />
                  <button
                    type="button"
                    onClick={() => removeRefRow(row.id)}
                    aria-label="Remove reference"
                    className="ybf-icon-btn h-10 w-10 rounded-xl border border-slate-200 dark:border-white/[0.1] text-slate-500 hover:text-rose-500 justify-self-end"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <InlineFieldError message={errors.references} />
        </div>

        <div>
          <FieldLabel
            htmlFor="c20-avoid"
            label="Styles, Colors, or Clutter to Avoid"
            optionalTag
          />
          <textarea
            id="c20-avoid"
            data-testid="c20-avoid"
            rows={2}
            value={c.whatToAvoid}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate((prev) => ({
                ...prev,
                c20: { ...prev.c20, whatToAvoid: val },
              }));
            }}
            placeholder="e.g., Avoid flashing offer banners, scrolling marquees, neon colors, or overly dense text blocks."
            className={FIELD_TEXTAREA_CLASS}
          />
        </div>
      </div>
    );
  }

  // Component 21 — Theme Mode & Display Tone Calibration
  if (activeComponent === 21) {
    const c = data.c21;
    const showDarkSub = c.themeMode !== 'light';
    const showLightSub = c.themeMode !== 'dark';

    return (
      <div data-testid="component-panel-21">
        <StickyPreviewWrapper draft={draft}>
          <div>
            <FieldLabel
              label="Website Theme Mode"
              required
              helperText="Select Dark, Light, Dual (visitor toggle), System Auto, or Agency Recommendation."
            />
            <SingleSelectCardGrid
              options={DISCOVERY_THEME_MODE_OPTIONS}
              value={c.themeMode}
              onChange={(themeMode) => {
                onTouch('themeMode');
                onUpdate((prev) => ({
                  ...prev,
                  c21: { ...prev.c21, themeMode },
                }));
              }}
              columnsClass="grid-cols-1 sm:grid-cols-2"
              testIdPrefix="c21-theme-mode"
            />
            <InlineFieldError message={showError('themeMode')} />
          </div>

          {showDarkSub && (
            <SubModeVariantGrid
              title="Dark Display Calibration"
              options={DARK_SUB_MODE_OPTIONS}
              selectedId={c.darkSubMode}
              onSelect={(darkSubMode) =>
                onUpdate((prev) => ({
                  ...prev,
                  c21: { ...prev.c21, darkSubMode },
                }))
              }
              testIdPrefix="c21-dark"
            />
          )}

          {showLightSub && (
            <SubModeVariantGrid
              title="Light Display Calibration"
              options={LIGHT_SUB_MODE_OPTIONS}
              selectedId={c.lightSubMode}
              onSelect={(lightSubMode) =>
                onUpdate((prev) => ({
                  ...prev,
                  c21: { ...prev.c21, lightSubMode },
                }))
              }
              testIdPrefix="c21-light"
            />
          )}
        </StickyPreviewWrapper>
      </div>
    );
  }

  // Component 22 — Smart Color Palette System
  if (activeComponent === 22) {
    const c = data.c22;
    const showDark = data.c21.themeMode !== 'light';
    const showLight = data.c21.themeMode !== 'dark';
    const choseAgencyInC20 =
      data.c20.preferredDirection === 'agency_recommendation';

    const applyAgencyRecommendation = () => {
      const bestDark = getSmartRankedPalettes(
        'dark',
        activeCategory,
        data.c21.darkSubMode
      ).top6[0];
      const bestLight = getSmartRankedPalettes(
        'light',
        activeCategory,
        data.c21.lightSubMode
      ).top6[0];
      onUpdate((prev) => ({
        ...prev,
        c22: {
          ...prev.c22,
          useCustomColors: false,
          usedAgencyRecommendation: true,
          darkPaletteId: bestDark?.id || prev.c22.darkPaletteId,
          lightPaletteId: bestLight?.id || prev.c22.lightPaletteId,
        },
      }));
    };

    const handleCustomHexChange = (
      field: 'customPrimary' | 'customSecondary' | 'customAccent',
      raw: string
    ) => {
      onTouch(field);
      const val = raw.startsWith('#') ? raw : `#${raw}`;
      const normalized = normalizeHexColor(val, '#F59E0B');
      onUpdate((prev) => ({
        ...prev,
        c22: {
          ...prev.c22,
          [field]: val,
          customDarkColors: {
            ...prev.c22.customDarkColors,
            ...(field === 'customPrimary' ? { primary: normalized } : {}),
            ...(field === 'customAccent' ? { accent: normalized } : {}),
          },
          customLightColors: {
            ...prev.c22.customLightColors,
            ...(field === 'customPrimary' ? { primary: normalized } : {}),
            ...(field === 'customAccent' ? { accent: normalized } : {}),
          },
        },
      }));
    };

    return (
      <div data-testid="component-panel-22">
        <StickyPreviewWrapper draft={draft}>
          {/* 1-tap Agency Recommendation Shortcut when chosen in Component 20 */}
          {choseAgencyInC20 && (
            <div
              data-testid="c22-agency-shortcut-banner"
              className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    Agency Recommendation Active for {industryLabel}
                  </div>
                  <p className="text-slate-600 dark:text-zinc-300">
                    Apply our #1 curated Dark &amp; Light palette pairing in one click.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={applyAgencyRecommendation}
                data-testid="c22-use-agency-rec-btn"
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {c.usedAgencyRecommendation
                    ? 'Agency Recommendation Applied'
                    : 'Use Agency Recommendation'}
                </span>
              </button>
            </div>
          )}

          {/* Mode Toggle: Curated 60 Palettes vs Custom Brand Hex */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-slate-600 dark:text-zinc-400">
              Showing Top 6 palettes ranked for{' '}
              <strong className="text-slate-900 dark:text-zinc-100">
                {industryLabel}
              </strong>
              .
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdate((prev) => ({
                  ...prev,
                  c22: {
                    ...prev.c22,
                    useCustomColors: !prev.c22.useCustomColors,
                    usedAgencyRecommendation: false,
                  },
                }))
              }
              data-testid="c22-custom-hex-toggle"
              aria-pressed={c.useCustomColors}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                c.useCustomColors
                  ? 'bg-amber-500 text-black border-amber-500'
                  : 'bg-slate-50 dark:bg-black text-slate-700 dark:text-zinc-300 border-slate-300 dark:border-white/[0.12] hover:border-amber-500/50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Custom Brand Hex</span>
            </button>
          </div>

          {c.useCustomColors ? (
            <div
              data-testid="c22-custom-hex-panel"
              className="ybf-conditional-reveal rounded-xl border border-amber-500/35 bg-amber-50/40 dark:bg-[#0E0D0A] p-4 sm:p-5 space-y-4"
            >
              <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                Custom Primary, Secondary &amp; Accent Hex Codes
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(
                  [
                    ['customPrimary', 'Primary Brand Hex'],
                    ['customSecondary', 'Secondary Surface Hex'],
                    ['customAccent', 'Accent / CTA Hex'],
                  ] as const
                ).map(([field, label]) => (
                  <div key={field}>
                    <FieldLabel label={label} required={field !== 'customSecondary'} />
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label={label}
                        value={normalizeHexColor(c[field], '#F59E0B')}
                        onChange={(e) =>
                          handleCustomHexChange(field, e.target.value)
                        }
                        className="w-10 h-10 rounded-lg border border-slate-300 dark:border-white/20 bg-transparent cursor-pointer shrink-0"
                      />
                      <input
                        type="text"
                        data-testid={`c22-${field}`}
                        value={c[field]}
                        onChange={(e) =>
                          handleCustomHexChange(field, e.target.value)
                        }
                        className={`${FIELD_INPUT_CLASS} font-mono uppercase`}
                      />
                    </div>
                    <InlineFieldError message={showError(field)} />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {showDark && (
                <SmartPaletteGroup
                  mode="dark"
                  category={activeCategory}
                  subMode={data.c21.darkSubMode}
                  selectedId={c.darkPaletteId}
                  useCustom={c.useCustomColors}
                  onSelect={(darkPaletteId) =>
                    onUpdate((prev) => ({
                      ...prev,
                      c22: {
                        ...prev.c22,
                        darkPaletteId,
                        useCustomColors: false,
                        usedAgencyRecommendation: false,
                      },
                    }))
                  }
                />
              )}

              {showLight && (
                <SmartPaletteGroup
                  mode="light"
                  category={activeCategory}
                  subMode={data.c21.lightSubMode}
                  selectedId={c.lightPaletteId}
                  useCustom={c.useCustomColors}
                  onSelect={(lightPaletteId) =>
                    onUpdate((prev) => ({
                      ...prev,
                      c22: {
                        ...prev.c22,
                        lightPaletteId,
                        useCustomColors: false,
                        usedAgencyRecommendation: false,
                      },
                    }))
                  }
                />
              )}
            </div>
          )}
        </StickyPreviewWrapper>
      </div>
    );
  }

  // Component 23 — Typography & Font Pairing
  if (activeComponent === 23) {
    const c = data.c23;
    return (
      <div data-testid="component-panel-23">
        <StickyPreviewWrapper draft={draft}>
          <div>
            <FieldLabel
              label="Typography & Font Pairing Specimen"
              required
              helperText="Compare real heading + body proportions. Selecting any card updates the live mini-preview."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TYPOGRAPHY_SPECIMEN_OPTIONS.map((opt) => {
                const selected = c.typographyPreset === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onTouch('typographyPreset');
                      onUpdate((prev) => ({
                        ...prev,
                        c23: {
                          ...prev.c23,
                          typographyPreset: opt.id,
                          mappedFontStyleId: opt.mapsToFontStyleId,
                        },
                      }));
                    }}
                    aria-pressed={selected}
                    data-testid={`c23-font-${opt.id}`}
                    className={`text-left p-4 rounded-xl border transition-all space-y-2 ${
                      selected
                        ? 'border-amber-500 bg-amber-500/10 dark:bg-amber-500/[0.12] ring-1 ring-amber-500/30'
                        : 'border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#0B0B0E] hover:border-amber-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        {opt.label} · {opt.pairingLabel}
                      </span>
                      {selected && (
                        <Check className="w-4 h-4 text-amber-500 shrink-0" />
                      )}
                    </div>
                    <div
                      className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight"
                      style={{ fontFamily: opt.headingFontFamily }}
                    >
                      {opt.sampleHeading}
                    </div>
                    <p
                      className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed"
                      style={{ fontFamily: opt.bodyFontFamily }}
                    >
                      {opt.sampleBody}
                    </p>
                  </button>
                );
              })}
            </div>
            <InlineFieldError message={showError('typographyPreset')} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200/80 dark:border-white/[0.07]">
            <div>
              <FieldLabel
                htmlFor="c23-custom-heading"
                label="Custom Heading Font"
                optionalTag
              />
              <input
                id="c23-custom-heading"
                data-testid="c23-custom-heading"
                type="text"
                value={c.customHeadingFont}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c23: { ...prev.c23, customHeadingFont: val },
                  }));
                }}
                placeholder="e.g., Outfit, Satoshi, Noto Sans Kannada"
                className={FIELD_INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel
                htmlFor="c23-custom-body"
                label="Custom Body Font"
                optionalTag
              />
              <input
                id="c23-custom-body"
                data-testid="c23-custom-body"
                type="text"
                value={c.customBodyFont}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate((prev) => ({
                    ...prev,
                    c23: { ...prev.c23, customBodyFont: val },
                  }));
                }}
                placeholder="e.g., Inter, Source Sans 3"
                className={FIELD_INPUT_CLASS}
              />
            </div>
          </div>
        </StickyPreviewWrapper>
      </div>
    );
  }

  // Component 24 — Surface Aesthetics & Corner Geometry
  if (activeComponent === 24) {
    const c = data.c24;
    return (
      <div data-testid="component-panel-24">
        <StickyPreviewWrapper draft={draft}>
          {/* 15 Visual Surface Cards */}
          <div>
            <FieldLabel
              label="Visual Surface Aesthetic (15 Treatments)"
              required
              helperText="Choose the primary card, depth, and surface treatment for your interface."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
              {VISUAL_STYLE_OPTIONS.map((opt) => {
                const selected = c.visualStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onTouch('visualStyle');
                      onUpdate((prev) => ({
                        ...prev,
                        c24: { ...prev.c24, visualStyle: opt.id },
                      }));
                    }}
                    aria-pressed={selected}
                    data-testid={`c24-surface-${opt.id}`}
                    className={`p-2.5 rounded-xl border text-left transition-all flex flex-col gap-2 ${
                      selected
                        ? 'border-amber-500 bg-amber-500/12 ring-1 ring-amber-500/30'
                        : 'border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#0B0B0E] hover:border-amber-500/50'
                    }`}
                  >
                    <div className="w-full h-16 rounded-lg overflow-hidden border border-slate-200 dark:border-white/[0.08]">
                      {(() => {
                        const activePal = COLOR_PALETTE_OPTIONS.find(
                          (p) =>
                            p.id ===
                            (data.c21.themeMode === 'light'
                              ? data.c22.lightPaletteId
                              : data.c22.darkPaletteId)
                        );
                        const primary = data.c22.useCustomColors
                          ? data.c22.customPrimary || '#F59E0B'
                          : activePal?.primary || '#0F172A';
                        const accent = data.c22.useCustomColors
                          ? data.c22.customAccent || '#10B981'
                          : activePal?.accent || '#F59E0B';
                        return (
                          <VisualStyleIllustration
                            styleId={opt.id}
                            primary={primary}
                            accent={accent}
                          />
                        );
                      })()}
                    </div>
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
            <InlineFieldError message={showError('visualStyle')} />
          </div>

          {/* Corner Geometry */}
          <div className="space-y-2.5 pt-2 border-t border-slate-200/80 dark:border-white/[0.07]">
            <FieldLabel label="Corner Geometry" required />
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {CORNER_GEOMETRY_OPTIONS.map((opt) => {
                const selected = c.cornerGeometry === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onTouch('cornerGeometry');
                      onUpdate((prev) => ({
                        ...prev,
                        c24: {
                          ...prev.c24,
                          cornerGeometry: opt.id,
                          mappedCornerStyleId: opt.mapsToCornerStyleId,
                        },
                      }));
                    }}
                    aria-pressed={selected}
                    data-testid={`c24-corner-${opt.id}`}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-2 ${
                      selected
                        ? 'border-amber-500 bg-amber-500/12 ring-1 ring-amber-500/30'
                        : 'border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#0B0B0E] hover:border-amber-500/50'
                    }`}
                  >
                    <div
                      className={`w-9 h-6 border-2 border-amber-500 bg-amber-500/15 ${opt.previewClass}`}
                    />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {opt.label}
                      </div>
                      <div className="font-mono text-[9.5px] text-slate-500 dark:text-zinc-500">
                        {opt.radiusLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            <InlineFieldError message={showError('cornerGeometry')} />
          </div>

          {/* Optional Layout Density */}
          <div>
            <FieldLabel label="Layout Density" optionalTag />
            <SingleSelectCardGrid
              options={LAYOUT_DENSITY_OPTIONS}
              value={c.layoutDensity}
              onChange={(layoutDensity) =>
                onUpdate((prev) => ({
                  ...prev,
                  c24: { ...prev.c24, layoutDensity },
                }))
              }
              columnsClass="grid-cols-1 sm:grid-cols-3"
              testIdPrefix="c24-density"
            />
          </div>
        </StickyPreviewWrapper>
      </div>
    );
  }

  // Component 25 — Responsive Devices & Accessibility Requirements
  const c = data.c25;

  const toggleAccessibility = (feat: AccessibilityFeatureId) => {
    onUpdate((prev) => {
      const exists = prev.c25.accessibilityFeatures.includes(feat);
      return {
        ...prev,
        c25: {
          ...prev.c25,
          accessibilityFeatures: exists
            ? prev.c25.accessibilityFeatures.filter((f) => f !== feat)
            : [...prev.c25.accessibilityFeatures, feat],
        },
      };
    });
  };

  return (
    <div className="space-y-6" data-testid="component-panel-25">
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.07] px-4 py-3 flex items-start gap-2.5 text-xs text-slate-700 dark:text-zinc-200">
        <Smartphone className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
        <span>
          <strong>Responsive By Default:</strong> Every YouBeeForge build adapts cleanly across mobile phones, tablets, laptops, and large desktop displays with zero horizontal overflow.
        </span>
      </div>

      <div>
        <FieldLabel
          label="Primary Device Experience Priority"
          required
          helperText="Tell us where most visitors interact with your website so we optimize primary touch targets and layouts."
        />
        <SingleSelectCardGrid
          options={PRIORITY_DEVICE_OPTIONS}
          value={c.priorityDevice}
          onChange={(priorityDevice) => {
            onTouch('priorityDevice');
            onUpdate((prev) => ({
              ...prev,
              c25: { ...prev.c25, priorityDevice },
            }));
          }}
          columnsClass="grid-cols-1 sm:grid-cols-2"
          testIdPrefix="c25-device"
        />
        <InlineFieldError message={showError('priorityDevice')} />
      </div>

      <div className="space-y-3 pt-2 border-t border-slate-200/80 dark:border-white/[0.07]">
        <FieldLabel
          label="Accessibility & Reading Comfort Standards"
          optionalTag
          helperText="Enable any specific accessibility requirements for your visitors or institutional compliance."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {ACCESSIBILITY_FEATURE_OPTIONS.map((opt) => {
            const active = c.accessibilityFeatures.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => toggleAccessibility(opt.id)}
                aria-pressed={active}
                data-testid={`c25-a11y-${opt.id}`}
                className={`text-left px-3.5 py-3 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                  active
                    ? 'border-amber-500 bg-amber-500/10 dark:bg-amber-500/[0.12] text-slate-900 dark:text-white'
                    : 'border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#0B0B0E] text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-white/20'
                }`}
              >
                <span className="min-w-0">
                  <span className="block text-xs font-semibold">
                    {opt.label}
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug">
                    {opt.description}
                  </span>
                </span>
                <span
                  className={`w-5 h-5 rounded-md border inline-flex items-center justify-center shrink-0 mt-0.5 ${
                    active
                      ? 'bg-amber-500 border-amber-500 text-black'
                      : 'border-slate-300 dark:border-white/20 bg-white dark:bg-black'
                  }`}
                >
                  {active && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <FieldLabel
          htmlFor="c25-a11y-notes"
          label="Specific Reading, Contrast, or Navigation Notes"
          optionalTag
        />
        <textarea
          id="c25-a11y-notes"
          data-testid="c25-a11y-notes"
          rows={2}
          value={c.accessibilityNotes}
          onChange={(e) => {
            const val = e.target.value;
            onUpdate((prev) => ({
              ...prev,
              c25: { ...prev.c25, accessibilityNotes: val },
            }));
          }}
          placeholder="e.g., Large tap targets for travellers booking on mobile while commuting."
          className={FIELD_TEXTAREA_CLASS}
        />
      </div>
    </div>
  );
};
