import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Layers,
  Monitor,
  Moon,
  Palette,
  SlidersHorizontal,
  Sparkles,
  Square,
  Sun,
  Type,
} from 'lucide-react';
import {
  COLOR_PALETTE_OPTIONS,
  CORNER_STYLE_OPTIONS,
  DARK_SUB_MODE_OPTIONS,
  FONT_STYLE_OPTIONS,
  getSmartRankedPalettes,
  LIGHT_SUB_MODE_OPTIONS,
  VISUAL_STYLE_OPTIONS,
  WEBSITE_CATEGORY_OPTIONS,
  WEBSITE_THEME_OPTIONS,
} from '../../data/portalOptions';
import type { ColorPaletteOption, DisplaySubModeOption } from '../../data/portalOptions';
import type {
  ClientRequestDraft,
  ColorPaletteId,
  CustomColorSet,
  DarkSubModeId,
  LightSubModeId,
  VisualStyleId,
  WebsiteCategoryId,
  WebsiteStyleConfig,
} from '../../types/portal';
import { normalizeHexColor } from '../../utils/portalStorage';
import { LiveMiniWebsitePreview } from './LiveMiniWebsitePreview';
import {
  ThemeModeIllustration,
  VisualStyleIllustration,
} from './StyleVisualGraphics';

interface Step3ColorsLookProps {
  draft: ClientRequestDraft;
  onChange: (updater: (prev: ClientRequestDraft) => ClientRequestDraft) => void;
  onBack: () => void;
  onNext: () => void;
}

interface SubModeSelectorProps<T extends string> {
  label: string;
  options: DisplaySubModeOption<T>[];
  selectedId: T;
  onSelect: (id: T) => void;
  testIdPrefix: string;
}

function SubModeSelector<T extends string>({
  label,
  options,
  selectedId,
  onSelect,
  testIdPrefix,
}: SubModeSelectorProps<T>) {
  return (
    <div className="space-y-2.5" data-testid={`${testIdPrefix}-submode-group`}>
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-zinc-200">
          <Monitor className="w-3.5 h-3.5 text-amber-500" />
          <span>{label}</span>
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
              data-testid={`submode-${opt.id}`}
              className={`p-2.5 rounded-xl border text-left transition-all flex flex-col gap-2 ${
                active
                  ? 'bg-amber-500/12 border-amber-500 ring-1 ring-amber-500/30'
                  : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50'
              }`}
            >
              {/* Calibrated Mini Canvas Preview Chip */}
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

interface PaletteSelectorBlockProps {
  title: string;
  modeTag: 'dark' | 'light';
  category: WebsiteCategoryId;
  subMode: DarkSubModeId | LightSubModeId;
  subModeLabel: string;
  selectedPaletteId: ColorPaletteId;
  useCustom: boolean;
  customColors: CustomColorSet;
  showMorePalettes: boolean;
  onToggleShowMore: () => void;
  onSelectPalette: (id: ColorPaletteId) => void;
  onToggleCustom: () => void;
  onChangeCustomColor: (field: keyof CustomColorSet, value: string) => void;
  testIdPrefix: string;
}

const PaletteSelectorBlock: React.FC<PaletteSelectorBlockProps> = ({
  title,
  modeTag,
  category,
  subMode,
  subModeLabel,
  selectedPaletteId,
  useCustom,
  customColors,
  showMorePalettes,
  onToggleShowMore,
  onSelectPalette,
  onToggleCustom,
  onChangeCustomColor,
  testIdPrefix,
}) => {
  const { top6, more24 } = useMemo(
    () => getSmartRankedPalettes(modeTag, category, subMode),
    [modeTag, category, subMode]
  );

  const renderPaletteCard = (p: ColorPaletteOption, isTopMatch: boolean) => {
    const selected = !useCustom && selectedPaletteId === p.id;
    const bgHex = modeTag === 'light' ? p.lightBg : p.darkBg;
    return (
      <button
        key={p.id}
        type="button"
        onClick={() => onSelectPalette(p.id)}
        aria-pressed={selected}
        data-testid={`${testIdPrefix}-palette-${p.id}`}
        className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-2 ${
          selected
            ? 'bg-amber-500/12 border-amber-500 ring-1 ring-amber-500/30'
            : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50'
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
          ) : isTopMatch ? (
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
    <div
      data-testid={`${testIdPrefix}-palette-section`}
      className="space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {modeTag === 'dark' ? (
            <Moon className="w-4 h-4 text-amber-500 shrink-0" />
          ) : (
            <Sun className="w-4 h-4 text-amber-500 shrink-0" />
          )}
          <div className="min-w-0">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white leading-tight truncate">
              {title}
            </h3>
            <p className="text-[10px] font-mono text-slate-500 dark:text-zinc-400 truncate">
              Top 6 matched for {subModeLabel} · 30 curated options
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleCustom}
          aria-pressed={useCustom}
          data-testid={`${testIdPrefix}-custom-toggle`}
          className={`min-h-[34px] px-3 py-1 text-[11px] font-semibold rounded-lg border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
            useCustom
              ? 'bg-amber-500 text-black border-amber-500'
              : 'bg-slate-50 dark:bg-black text-slate-700 dark:text-zinc-300 border-slate-300 dark:border-white/[0.1] hover:border-amber-500/50'
          }`}
        >
          <SlidersHorizontal className="w-3 h-3" />
          <span>Custom Hex</span>
        </button>
      </div>

      {/* Strictly Top 6 Smart-Matched Palettes Upfront */}
      <div
        data-testid={`${testIdPrefix}-top6-grid`}
        className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
      >
        {top6.map((p) => renderPaletteCard(p, true))}
      </div>

      {/* Collapsible Remaining 24 Palettes */}
      {more24.length > 0 && (
        <div>
          <button
            type="button"
            onClick={onToggleShowMore}
            aria-expanded={showMorePalettes}
            data-testid={`${testIdPrefix}-see-more-btn`}
            className="min-h-[38px] inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-white/[0.12] bg-slate-50 dark:bg-black text-slate-700 dark:text-zinc-300 hover:border-amber-500/50 hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap"
          >
            <Palette className="w-3.5 h-3.5 text-amber-500" />
            <span>
              {showMorePalettes
                ? `Hide Extra Palettes`
                : `See More Palettes (+${more24.length})`}
            </span>
            {showMorePalettes ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {showMorePalettes && (
            <div
              data-testid={`${testIdPrefix}-more24-grid`}
              className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5"
            >
              {more24.map((p) => renderPaletteCard(p, false))}
            </div>
          )}
        </div>
      )}

      {/* Custom Hex Pickers */}
      {useCustom && (
        <div
          data-testid={`${testIdPrefix}-custom-panel`}
          className="p-3.5 rounded-xl bg-slate-50 dark:bg-black border border-amber-500/40 grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          {(
            [
              { key: 'primary', label: 'Primary Brand' },
              { key: 'accent', label: 'Accent / Signal' },
              { key: 'backgroundTint', label: 'Canvas Surface' },
            ] as const
          ).map((field) => (
            <div key={field.key} className="space-y-1">
              <span className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300">
                {field.label}
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label={`${title} ${field.label}`}
                  value={customColors[field.key]}
                  onChange={(e) =>
                    onChangeCustomColor(
                      field.key,
                      normalizeHexColor(e.target.value, customColors[field.key])
                    )
                  }
                  className="w-9 h-9 rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  value={customColors[field.key]}
                  onChange={(e) =>
                    onChangeCustomColor(field.key, e.target.value.toUpperCase())
                  }
                  onBlur={(e) =>
                    onChangeCustomColor(
                      field.key,
                      normalizeHexColor(e.target.value, customColors[field.key])
                    )
                  }
                  maxLength={7}
                  className="w-full min-h-[36px] px-2.5 text-xs font-mono uppercase bg-white dark:bg-[#0D0D10] text-slate-900 dark:text-white border border-slate-300 dark:border-white/[0.1] rounded-lg focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const Step3ColorsLook: React.FC<Step3ColorsLookProps> = ({
  draft,
  onChange,
  onBack,
  onNext,
}) => {
  const { styleConfig } = draft;
  const [showMoreSinglePalettes, setShowMoreSinglePalettes] = useState(false);
  const [showMoreDarkPalettes, setShowMoreDarkPalettes] = useState(false);
  const [showMoreLightPalettes, setShowMoreLightPalettes] = useState(false);

  const activeCategoryLabel =
    WEBSITE_CATEGORY_OPTIONS.find((c) => c.id === draft.websiteCategory)
      ?.label || 'Selected Industry';

  const activeDarkSubLabel =
    DARK_SUB_MODE_OPTIONS.find((m) => m.id === styleConfig.darkSubMode)
      ?.label || 'OLED Dark';
  const activeLightSubLabel =
    LIGHT_SUB_MODE_OPTIONS.find((m) => m.id === styleConfig.lightSubMode)
      ?.label || 'OLED Light';

  const updateStyle = (
    updater: (prev: WebsiteStyleConfig) => WebsiteStyleConfig
  ) => {
    onChange((prev) => ({
      ...prev,
      styleConfig: updater(prev.styleConfig),
    }));
  };

  const toggleVisualStyle = (id: VisualStyleId) => {
    updateStyle((prev) => {
      const exists = prev.visualStyles.includes(id);
      if (exists && prev.visualStyles.length === 1) return prev;
      return {
        ...prev,
        visualStyles: exists
          ? prev.visualStyles.filter((v) => v !== id)
          : [...prev.visualStyles, id],
      };
    });
  };

  const previewPreset =
    COLOR_PALETTE_OPTIONS.find((p) => p.id === styleConfig.paletteId) ||
    COLOR_PALETTE_OPTIONS[0];
  const samplePrimary = styleConfig.useCustomColors
    ? styleConfig.customColors.primary
    : previewPreset.primary;
  const sampleAccent = styleConfig.useCustomColors
    ? styleConfig.customColors.accent
    : previewPreset.accent;

  const isDualMode = styleConfig.themePreference === 'both';
  const showDarkSubVariants =
    styleConfig.themePreference === 'dark' || isDualMode;
  const showLightSubVariants =
    styleConfig.themePreference === 'light' || isDualMode;

  return (
    <div className="space-y-6">
      <div>
        <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-600 dark:text-amber-400">
          Step 03 · Display Modes, 60 Palettes &amp; 15 Aesthetics
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
          Visual System, Sub-Variants &amp; Surface Craft
        </h1>
      </div>

      {/* Split Layout: Controls + Sticky Live Interface Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* 1. Theme Polarity & 5+5 Display Sub-Variants */}
          <section className="oled-card rounded-2xl p-5 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Display Mode &amp; Calibrated Sub-Variants
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Single or Dual Mode
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {WEBSITE_THEME_OPTIONS.map((opt) => {
                const selected = styleConfig.themePreference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      updateStyle((prev) => {
                        if (opt.id === 'light') {
                          const topLight = getSmartRankedPalettes(
                            'light',
                            draft.websiteCategory,
                            prev.lightSubMode
                          ).top6[0];
                          const currentIsLight = COLOR_PALETTE_OPTIONS.some(
                            (p) => p.id === prev.paletteId && p.mode === 'light'
                          );
                          return {
                            ...prev,
                            themePreference: opt.id,
                            paletteId: currentIsLight
                              ? prev.paletteId
                              : topLight.id,
                            lightPaletteId: currentIsLight
                              ? prev.paletteId
                              : prev.lightPaletteId,
                          };
                        }
                        if (opt.id === 'dark') {
                          const topDark = getSmartRankedPalettes(
                            'dark',
                            draft.websiteCategory,
                            prev.darkSubMode
                          ).top6[0];
                          const currentIsDark = COLOR_PALETTE_OPTIONS.some(
                            (p) => p.id === prev.paletteId && p.mode === 'dark'
                          );
                          return {
                            ...prev,
                            themePreference: opt.id,
                            paletteId: currentIsDark
                              ? prev.paletteId
                              : topDark.id,
                            darkPaletteId: currentIsDark
                              ? prev.paletteId
                              : prev.darkPaletteId,
                          };
                        }
                        return { ...prev, themePreference: opt.id };
                      });
                    }}
                    aria-pressed={selected}
                    data-testid={`theme-pref-${opt.id}`}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-2.5 ${
                      selected
                        ? 'bg-amber-500/12 border-amber-500 ring-1 ring-amber-500/30'
                        : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50'
                    }`}
                  >
                    <ThemeModeIllustration mode={opt.id} />
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                          {opt.label}
                        </span>
                        {selected && (
                          <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-500 mt-0.5 leading-snug">
                        {opt.tagline}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 5 Dark Mode Sub-Variants */}
            {showDarkSubVariants && (
              <div className="pt-3 border-t border-slate-200 dark:border-white/[0.07]">
                <SubModeSelector
                  label="Dark Mode Calibration Sub-Variant"
                  options={DARK_SUB_MODE_OPTIONS}
                  selectedId={styleConfig.darkSubMode}
                  onSelect={(id) =>
                    updateStyle((prev) => ({ ...prev, darkSubMode: id }))
                  }
                  testIdPrefix="dark"
                />
              </div>
            )}

            {/* 5 Light Mode Sub-Variants */}
            {showLightSubVariants && (
              <div className="pt-3 border-t border-slate-200 dark:border-white/[0.07]">
                <SubModeSelector
                  label="Light Mode Calibration Sub-Variant"
                  options={LIGHT_SUB_MODE_OPTIONS}
                  selectedId={styleConfig.lightSubMode}
                  onSelect={(id) =>
                    updateStyle((prev) => ({ ...prev, lightSubMode: id }))
                  }
                  testIdPrefix="light"
                />
              </div>
            )}
          </section>

          {/* 2. Smart 60-Palette Engine (Top 6 Upfront + Collapsible +24) */}
          <section className="oled-card rounded-2xl p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {isDualMode
                    ? 'Dual-Mode Palette Engine (60 Curated)'
                    : `Smart Palette Engine · ${activeCategoryLabel}`}
                </h2>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Top 6 Smart Match
              </span>
            </div>

            {isDualMode ? (
              <div className="space-y-6">
                {/* Dark Mode 30 Palettes (Top 6 + 24) */}
                <div className="p-4 rounded-xl bg-slate-100/70 dark:bg-black/60 border border-slate-200 dark:border-white/[0.08]">
                  <PaletteSelectorBlock
                    title="Dark Mode Color Palettes"
                    modeTag="dark"
                    category={draft.websiteCategory}
                    subMode={styleConfig.darkSubMode}
                    subModeLabel={activeDarkSubLabel}
                    selectedPaletteId={styleConfig.darkPaletteId}
                    useCustom={styleConfig.useCustomDarkColors}
                    customColors={styleConfig.customDarkColors}
                    showMorePalettes={showMoreDarkPalettes}
                    onToggleShowMore={() =>
                      setShowMoreDarkPalettes((prev) => !prev)
                    }
                    onSelectPalette={(id) => {
                      const preset =
                        COLOR_PALETTE_OPTIONS.find((p) => p.id === id) ||
                        COLOR_PALETTE_OPTIONS[0];
                      updateStyle((prev) => ({
                        ...prev,
                        darkPaletteId: id,
                        paletteId: id,
                        useCustomDarkColors: false,
                        customDarkColors: {
                          primary: preset.primary,
                          accent: preset.accent,
                          backgroundTint: preset.darkBg,
                        },
                      }));
                    }}
                    onToggleCustom={() =>
                      updateStyle((prev) => ({
                        ...prev,
                        useCustomDarkColors: !prev.useCustomDarkColors,
                      }))
                    }
                    onChangeCustomColor={(field, value) =>
                      updateStyle((prev) => ({
                        ...prev,
                        useCustomDarkColors: true,
                        customDarkColors: {
                          ...prev.customDarkColors,
                          [field]: value,
                        },
                      }))
                    }
                    testIdPrefix="dual-dark"
                  />
                </div>

                {/* Light Mode 30 Palettes (Top 6 + 24) */}
                <div className="p-4 rounded-xl bg-slate-100/70 dark:bg-black/60 border border-slate-200 dark:border-white/[0.08]">
                  <PaletteSelectorBlock
                    title="Light Mode Color Palettes"
                    modeTag="light"
                    category={draft.websiteCategory}
                    subMode={styleConfig.lightSubMode}
                    subModeLabel={activeLightSubLabel}
                    selectedPaletteId={styleConfig.lightPaletteId}
                    useCustom={styleConfig.useCustomLightColors}
                    customColors={styleConfig.customLightColors}
                    showMorePalettes={showMoreLightPalettes}
                    onToggleShowMore={() =>
                      setShowMoreLightPalettes((prev) => !prev)
                    }
                    onSelectPalette={(id) => {
                      const preset =
                        COLOR_PALETTE_OPTIONS.find((p) => p.id === id) ||
                        COLOR_PALETTE_OPTIONS[30];
                      updateStyle((prev) => ({
                        ...prev,
                        lightPaletteId: id,
                        useCustomLightColors: false,
                        customLightColors: {
                          primary: preset.primary,
                          accent: preset.accent,
                          backgroundTint: preset.lightBg,
                        },
                      }));
                    }}
                    onToggleCustom={() =>
                      updateStyle((prev) => ({
                        ...prev,
                        useCustomLightColors: !prev.useCustomLightColors,
                      }))
                    }
                    onChangeCustomColor={(field, value) =>
                      updateStyle((prev) => ({
                        ...prev,
                        useCustomLightColors: true,
                        customLightColors: {
                          ...prev.customLightColors,
                          [field]: value,
                        },
                      }))
                    }
                    testIdPrefix="dual-light"
                  />
                </div>
              </div>
            ) : (
              <PaletteSelectorBlock
                title={
                  styleConfig.themePreference === 'light'
                    ? 'Light Canvas Palettes'
                    : 'Dark Canvas Palettes'
                }
                modeTag={
                  styleConfig.themePreference === 'light' ? 'light' : 'dark'
                }
                category={draft.websiteCategory}
                subMode={
                  styleConfig.themePreference === 'light'
                    ? styleConfig.lightSubMode
                    : styleConfig.darkSubMode
                }
                subModeLabel={
                  styleConfig.themePreference === 'light'
                    ? activeLightSubLabel
                    : activeDarkSubLabel
                }
                selectedPaletteId={styleConfig.paletteId}
                useCustom={styleConfig.useCustomColors}
                customColors={styleConfig.customColors}
                showMorePalettes={showMoreSinglePalettes}
                onToggleShowMore={() =>
                  setShowMoreSinglePalettes((prev) => !prev)
                }
                onSelectPalette={(id) => {
                  const preset =
                    COLOR_PALETTE_OPTIONS.find((p) => p.id === id) ||
                    COLOR_PALETTE_OPTIONS[0];
                  updateStyle((prev) => ({
                    ...prev,
                    paletteId: id,
                    darkPaletteId:
                      prev.themePreference === 'dark' ? id : prev.darkPaletteId,
                    lightPaletteId:
                      prev.themePreference === 'light'
                        ? id
                        : prev.lightPaletteId,
                    useCustomColors: false,
                    customColors: {
                      primary: preset.primary,
                      accent: preset.accent,
                      backgroundTint:
                        prev.themePreference === 'light'
                          ? preset.lightBg
                          : preset.darkBg,
                    },
                  }));
                }}
                onToggleCustom={() =>
                  updateStyle((prev) => ({
                    ...prev,
                    useCustomColors: !prev.useCustomColors,
                  }))
                }
                onChangeCustomColor={(field, value) =>
                  updateStyle((prev) => ({
                    ...prev,
                    useCustomColors: true,
                    customColors: {
                      ...prev.customColors,
                      [field]: value,
                    },
                  }))
                }
                testIdPrefix="single"
              />
            )}
          </section>

          {/* 3. Expanded Typography Matrix (8 Enterprise Pairings) */}
          <section className="oled-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Type className="w-4 h-4 text-amber-500" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Typography Matrix
                </h2>
              </div>
              <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-500 tabular-nums">
                {FONT_STYLE_OPTIONS.length} pairings
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {FONT_STYLE_OPTIONS.map((font) => {
                const selected = styleConfig.fontStyle === font.id;
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() =>
                      updateStyle((prev) => ({ ...prev, fontStyle: font.id }))
                    }
                    aria-pressed={selected}
                    data-testid={`font-${font.id}`}
                    className={`p-3.5 rounded-xl border text-left transition-all space-y-1.5 ${
                      selected
                        ? 'bg-amber-500/12 border-amber-500 ring-1 ring-amber-500/30'
                        : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        {font.name}
                      </span>
                      {selected && (
                        <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      )}
                    </div>
                    <div
                      style={{
                        fontFamily: font.fontFamily,
                        fontWeight: font.headingWeight,
                      }}
                      className="text-base text-slate-900 dark:text-white leading-snug"
                    >
                      {font.sampleHeading}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span
                        style={{ fontFamily: font.bodyFontFamily }}
                        className="text-[11px] text-slate-500 dark:text-zinc-400 truncate"
                      >
                        {font.pairingLabel}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. 15 Surface & Visual Aesthetics */}
          <section className="oled-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-500" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Surface &amp; Visual Aesthetics (15 Options)
                </h2>
              </div>
              <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-500 tabular-nums">
                {styleConfig.visualStyles.length} active
              </span>
            </div>

            <div
              data-testid="step3-visual-styles-grid"
              className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
            >
              {VISUAL_STYLE_OPTIONS.map((vs) => {
                const selected = styleConfig.visualStyles.includes(vs.id);
                return (
                  <button
                    key={vs.id}
                    type="button"
                    onClick={() => toggleVisualStyle(vs.id)}
                    aria-pressed={selected}
                    data-testid={`visual-style-${vs.id}`}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-2 ${
                      selected
                        ? 'bg-emerald-500/10 border-emerald-500/70 ring-1 ring-emerald-500/20'
                        : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50'
                    }`}
                  >
                    <VisualStyleIllustration
                      styleId={vs.id}
                      primary={samplePrimary}
                      accent={sampleAccent}
                    />
                    <div className="flex items-start justify-between gap-1">
                      <span className="text-[11px] font-bold text-slate-900 dark:text-white leading-snug">
                        {vs.name}
                      </span>
                      {selected && (
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-zinc-500 leading-snug">
                      {vs.tagline}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 5. Component Geometry / Corner Radii (5 Options) */}
          <section className="oled-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Square className="w-4 h-4 text-amber-500" />
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Component Geometry &amp; Corner Radii
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {CORNER_STYLE_OPTIONS.map((corner) => {
                const selected = styleConfig.cornerStyle === corner.id;
                return (
                  <button
                    key={corner.id}
                    type="button"
                    onClick={() =>
                      updateStyle((prev) => ({
                        ...prev,
                        cornerStyle: corner.id,
                      }))
                    }
                    aria-pressed={selected}
                    data-testid={`corner-${corner.id}`}
                    className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-2 ${
                      selected
                        ? 'bg-amber-500/12 border-amber-500 ring-1 ring-amber-500/30'
                        : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50'
                    }`}
                  >
                    <span
                      style={{
                        borderRadius: `${Math.min(corner.buttonRadiusPx, 18)}px`,
                        backgroundColor: selected ? '#F59E0B' : undefined,
                      }}
                      className={`w-12 h-7 border flex items-center justify-center font-mono text-[10px] font-bold tabular-nums ${
                        selected
                          ? 'text-black border-amber-500'
                          : 'bg-slate-200 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-slate-300 dark:border-zinc-700'
                      }`}
                    >
                      {corner.radiusLabel}
                    </span>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {corner.name}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Sticky Live Preview Column */}
        <div className="lg:col-span-5 lg:sticky lg:top-20">
          <LiveMiniWebsitePreview draft={draft} />
        </div>
      </div>

      {/* Navigation Footer (Icon-Only) */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Scope"
          title="Back to Scope (Step 02)"
          className="ybf-icon-btn h-11 w-11 rounded-xl text-slate-700 dark:text-zinc-300 bg-white dark:bg-[#0D0D10] border border-slate-300 dark:border-white/[0.1] hover:border-amber-500/50"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onNext}
          data-testid="step3-next-btn"
          aria-label="Continue to Architecture"
          title="Continue to Architecture (Step 04)"
          className="ybf-icon-btn h-11 w-11 rounded-xl text-black bg-amber-500 hover:bg-amber-400 shadow-lg shadow-amber-500/25"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
