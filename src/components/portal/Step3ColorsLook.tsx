import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  Image as ImageIcon,
  Layers,
  Palette,
  SlidersHorizontal,
  SunMoon,
  Type,
} from 'lucide-react';
import {
  COLOR_PALETTE_OPTIONS,
  CORNER_STYLE_OPTIONS,
  FONT_STYLE_OPTIONS,
  VISUAL_STYLE_OPTIONS,
  WEBSITE_THEME_OPTIONS,
} from '../../data/portalOptions';
import type {
  ClientRequestDraft,
  ColorPaletteId,
  CornerStyleId,
  CustomBrandColors,
  FontStyleId,
  VisualStyleId,
  WebsiteStyleConfig,
  WebsiteThemePreference,
} from '../../types/portal';
import { LiveMiniWebsitePreview } from './LiveMiniWebsitePreview';
import {
  CornerStyleGraphic,
  ThemeMockupGraphic,
  VisualStyleIllustration,
} from './StyleVisualGraphics';

interface Step3ColorsLookProps {
  draft: ClientRequestDraft;
  onChange: (updater: (prev: ClientRequestDraft) => ClientRequestDraft) => void;
}

const CUSTOM_COLOR_FIELDS: ReadonlyArray<{
  key: keyof CustomBrandColors;
  label: string;
}> = [
  { key: 'primary', label: 'Primary' },
  { key: 'accent', label: 'Accent' },
  { key: 'backgroundTint', label: 'Background' },
];

export const Step3ColorsLook: React.FC<Step3ColorsLookProps> = ({
  draft,
  onChange,
}) => {
  const { styleConfig } = draft;
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [hexDrafts, setHexDrafts] = useState<
    Record<keyof CustomBrandColors, string>
  >(() => ({
    primary: styleConfig.customColors.primary,
    accent: styleConfig.customColors.accent,
    backgroundTint: styleConfig.customColors.backgroundTint,
  }));

  const updateStyle = (
    updater: (prev: WebsiteStyleConfig) => WebsiteStyleConfig
  ) => {
    onChange((prev) => ({
      ...prev,
      styleConfig: updater(prev.styleConfig),
    }));
  };

  const handleSelectTheme = (themePreference: WebsiteThemePreference) => {
    const activePalette =
      COLOR_PALETTE_OPTIONS.find((p) => p.id === styleConfig.paletteId) ||
      COLOR_PALETTE_OPTIONS[0];

    updateStyle((prev) => ({
      ...prev,
      themePreference,
      customColors: prev.useCustomColors
        ? prev.customColors
        : {
            ...prev.customColors,
            backgroundTint:
              themePreference === 'light'
                ? activePalette.lightBg
                : activePalette.darkBg,
          },
    }));

    if (!styleConfig.useCustomColors) {
      setHexDrafts((prev) => ({
        ...prev,
        backgroundTint:
          themePreference === 'light'
            ? activePalette.lightBg
            : activePalette.darkBg,
      }));
    }
  };

  const handleSelectPalette = (paletteId: ColorPaletteId) => {
    const chosen =
      COLOR_PALETTE_OPTIONS.find((p) => p.id === paletteId) ||
      COLOR_PALETTE_OPTIONS[0];
    const nextBg =
      styleConfig.themePreference === 'light' ? chosen.lightBg : chosen.darkBg;

    updateStyle((prev) => ({
      ...prev,
      paletteId,
      useCustomColors: false,
      customColors: {
        primary: chosen.primary,
        accent: chosen.accent,
        backgroundTint: nextBg,
      },
    }));

    setHexDrafts({
      primary: chosen.primary,
      accent: chosen.accent,
      backgroundTint: nextBg,
    });
  };

  const handleCustomColorPick = (
    key: keyof CustomBrandColors,
    hexValue: string
  ) => {
    const upper = hexValue.toUpperCase();
    setHexDrafts((prev) => ({ ...prev, [key]: upper }));
    if (/^#[0-9A-F]{6}$/.test(upper)) {
      updateStyle((prev) => ({
        ...prev,
        useCustomColors: true,
        customColors: {
          ...prev.customColors,
          [key]: upper,
        },
      }));
    }
  };

  const handleCustomHexBlur = (key: keyof CustomBrandColors) => {
    const raw = hexDrafts[key].trim();
    const withHash = raw.startsWith('#') ? raw : `#${raw}`;
    if (/^#[0-9a-fA-F]{6}$/.test(withHash)) {
      const normalized = withHash.toUpperCase();
      setHexDrafts((prev) => ({ ...prev, [key]: normalized }));
      updateStyle((prev) => ({
        ...prev,
        useCustomColors: true,
        customColors: {
          ...prev.customColors,
          [key]: normalized,
        },
      }));
    } else {
      setHexDrafts((prev) => ({
        ...prev,
        [key]: styleConfig.customColors[key],
      }));
    }
  };

  const handleSelectFont = (fontStyle: FontStyleId) => {
    updateStyle((prev) => ({ ...prev, fontStyle }));
  };

  const handleToggleVisualStyle = (visualId: VisualStyleId) => {
    updateStyle((prev) => {
      const exists = prev.visualStyles.includes(visualId);
      return {
        ...prev,
        visualStyles: exists
          ? prev.visualStyles.filter((v) => v !== visualId)
          : [...prev.visualStyles, visualId],
      };
    });
  };

  const handleSelectCorner = (cornerStyle: CornerStyleId) => {
    updateStyle((prev) => ({ ...prev, cornerStyle }));
  };

  const cardClass = 'oled-card rounded-2xl p-5 sm:p-6';

  return (
    <div className="space-y-5" data-testid="step3-colors-look">
      {/* Mobile Collapsible Preview Toggle (< lg) */}
      <div className="lg:hidden oled-card rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setMobilePreviewOpen((prev) => !prev)}
          data-testid="step3-mobile-preview-toggle"
          aria-expanded={mobilePreviewOpen}
          className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left"
        >
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Live Site Preview
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-mono text-amber-600 dark:text-amber-400">
            <span>{mobilePreviewOpen ? 'Hide' : 'Show'}</span>
            {mobilePreviewOpen ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </span>
        </button>
        {mobilePreviewOpen && (
          <div className="px-3 pb-3 border-t border-slate-200/80 dark:border-white/[0.08] pt-3">
            <LiveMiniWebsitePreview draft={draft} />
          </div>
        )}
      </div>

      {/* Desktop Split: Controls Left + Sticky Preview Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* 1. Theme Mode */}
          <section aria-labelledby="s3-theme-heading" className={cardClass}>
            <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-200/80 dark:border-white/[0.08]">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <SunMoon className="w-4 h-4" />
              </div>
              <div>
                <h2
                  id="s3-theme-heading"
                  className="font-display text-base font-bold text-slate-900 dark:text-white"
                >
                  Theme Mode
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Light, OLED dark, or both
                </p>
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label="Website theme preference"
              className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              {WEBSITE_THEME_OPTIONS.map((opt) => {
                const active = styleConfig.themePreference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleSelectTheme(opt.id)}
                    data-testid={`theme-pref-${opt.id}`}
                    className={`flex flex-col text-left p-3 rounded-xl border transition-all ease-precision ${
                      active
                        ? 'bg-amber-500/10 border-amber-500 shadow-[0_0_16px_rgba(245,158,11,0.12)]'
                        : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50'
                    }`}
                  >
                    <ThemeMockupGraphic mode={opt.id} active={active} />
                    <div className="mt-2.5 flex items-start justify-between gap-2 w-full">
                      <span className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                        {opt.label}
                      </span>
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                          active
                            ? 'bg-emerald-500 border-emerald-500 text-black'
                            : 'border-slate-300 dark:border-white/20'
                        }`}
                      >
                        {active && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 leading-snug">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Color Palettes + Custom Picker */}
          <section aria-labelledby="s3-palette-heading" className={cardClass}>
            <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-200/80 dark:border-white/[0.08]">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Palette className="w-4 h-4" />
              </div>
              <div>
                <h2
                  id="s3-palette-heading"
                  className="font-display text-base font-bold text-slate-900 dark:text-white"
                >
                  Color Palette
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Pick a preset or custom hex colors
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {COLOR_PALETTE_OPTIONS.map((palette) => {
                const active =
                  !styleConfig.useCustomColors &&
                  styleConfig.paletteId === palette.id;
                return (
                  <button
                    key={palette.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectPalette(palette.id)}
                    data-testid={`palette-card-${palette.id}`}
                    className={`min-h-[78px] flex flex-col justify-between text-left p-3.5 rounded-xl border transition-all ease-precision ${
                      active
                        ? 'bg-amber-500/10 border-amber-500 shadow-[0_0_16px_rgba(245,158,11,0.12)]'
                        : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <div
                        className="flex items-center gap-1.5"
                        aria-hidden="true"
                      >
                        {palette.swatches.map((hex, idx) => (
                          <span
                            key={`${palette.id}-${idx}`}
                            style={{ backgroundColor: hex }}
                            className="w-5 h-5 rounded-full border border-slate-300/80 dark:border-white/20"
                          />
                        ))}
                      </div>
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                          active
                            ? 'bg-emerald-500 border-emerald-500 text-black'
                            : 'border-slate-300 dark:border-white/20'
                        }`}
                      >
                        {active && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                    </div>

                    <div className="mt-2">
                      <div className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                        {palette.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                        {palette.businessHint}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Custom Brand Colors */}
            <div className="mt-4 pt-4 border-t border-slate-200/80 dark:border-white/[0.08]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-amber-500 shrink-0" />
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
                    Custom Hex
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateStyle((prev) => ({
                      ...prev,
                      useCustomColors: !prev.useCustomColors,
                    }))
                  }
                  data-testid="toggle-custom-colors"
                  className={`h-8 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                    styleConfig.useCustomColors
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
                  }`}
                >
                  {styleConfig.useCustomColors ? 'Custom Active' : 'Use Custom'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {CUSTOM_COLOR_FIELDS.map((field) => {
                  const currentHex = styleConfig.customColors[field.key];
                  return (
                    <div
                      key={field.key}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08]"
                    >
                      <label
                        htmlFor={`custom-color-hex-${field.key}`}
                        className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-2"
                      >
                        {field.label}
                      </label>
                      <div className="flex items-center gap-2">
                        <label className="relative w-10 h-10 rounded-lg overflow-hidden border border-slate-300 dark:border-white/20 shrink-0 cursor-pointer">
                          <span className="sr-only">Pick {field.label}</span>
                          <input
                            type="color"
                            value={currentHex}
                            onChange={(e) =>
                              handleCustomColorPick(field.key, e.target.value)
                            }
                            data-testid={`custom-color-picker-${field.key}`}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                          <span
                            style={{ backgroundColor: currentHex }}
                            className="block w-full h-full"
                          />
                        </label>
                        <input
                          id={`custom-color-hex-${field.key}`}
                          type="text"
                          value={hexDrafts[field.key]}
                          onChange={(e) =>
                            handleCustomColorPick(field.key, e.target.value)
                          }
                          onBlur={() => handleCustomHexBlur(field.key)}
                          maxLength={7}
                          spellCheck={false}
                          data-testid={`custom-color-hex-${field.key}`}
                          className="w-full min-w-0 h-10 px-2.5 text-xs font-mono tabular-nums uppercase bg-white dark:bg-black border border-slate-300 dark:border-white/[0.1] rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. Typography */}
          <section aria-labelledby="s3-font-heading" className={cardClass}>
            <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-200/80 dark:border-white/[0.08]">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Type className="w-4 h-4" />
              </div>
              <div>
                <h2
                  id="s3-font-heading"
                  className="font-display text-base font-bold text-slate-900 dark:text-white"
                >
                  Typography
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Choose your heading style
                </p>
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label="Website font style"
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {FONT_STYLE_OPTIONS.map((font) => {
                const active = styleConfig.fontStyle === font.id;
                return (
                  <button
                    key={font.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleSelectFont(font.id)}
                    data-testid={`font-card-${font.id}`}
                    className={`flex flex-col justify-between text-left p-4 rounded-xl border transition-all ease-precision ${
                      active
                        ? 'bg-amber-500/10 border-amber-500'
                        : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                        {font.label}
                      </span>
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                          active
                            ? 'bg-emerald-500 border-emerald-500 text-black'
                            : 'border-slate-300 dark:border-white/20'
                        }`}
                      >
                        {active && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                    </div>

                    <div
                      style={{
                        fontFamily: font.fontFamily,
                        fontWeight: font.headingWeight,
                        letterSpacing: font.letterSpacing,
                      }}
                      className="text-xl leading-snug text-slate-900 dark:text-white mt-2"
                    >
                      {font.sampleHeadline}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                      {font.plainDescription}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Visual Style */}
          <section aria-labelledby="s3-visuals-heading" className={cardClass}>
            <div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200/80 dark:border-white/[0.08]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <h2
                    id="s3-visuals-heading"
                    className="font-display text-base font-bold text-slate-900 dark:text-white"
                  >
                    Visual Style
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Photography &amp; graphic aesthetic
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {styleConfig.visualStyles.length}/{VISUAL_STYLE_OPTIONS.length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {VISUAL_STYLE_OPTIONS.map((item) => {
                const active = styleConfig.visualStyles.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleToggleVisualStyle(item.id)}
                    data-testid={`visual-style-${item.id}`}
                    className={`min-h-[76px] flex items-start gap-3 p-3 text-left rounded-xl border transition-all ${
                      active
                        ? 'bg-emerald-500/10 border-emerald-500/80'
                        : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50'
                    }`}
                  >
                    <VisualStyleIllustration id={item.id} active={active} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                          {item.label}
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
                        {item.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 5. Corner Shape */}
          <section aria-labelledby="s3-corners-heading" className={cardClass}>
            <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-200/80 dark:border-white/[0.08]">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h2
                  id="s3-corners-heading"
                  className="font-display text-base font-bold text-slate-900 dark:text-white"
                >
                  Corner Shape
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Button &amp; card edge radius
                </p>
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label="Button and card corner style"
              className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              {CORNER_STYLE_OPTIONS.map((corner) => {
                const active = styleConfig.cornerStyle === corner.id;
                return (
                  <button
                    key={corner.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleSelectCorner(corner.id)}
                    data-testid={`corner-style-${corner.id}`}
                    className={`flex flex-col text-left p-3 rounded-xl border transition-all ${
                      active
                        ? 'bg-amber-500/10 border-amber-500 text-slate-900 dark:text-white'
                        : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-500/50'
                    }`}
                  >
                    <CornerStyleGraphic id={corner.id} active={active} />
                    <div className="mt-2.5 flex items-center justify-between gap-2 w-full">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {corner.label}
                      </span>
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                          active
                            ? 'bg-emerald-500 border-emerald-500 text-black'
                            : 'border-slate-300 dark:border-white/20'
                        }`}
                      >
                        {active && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Desktop Sticky Live Preview Right */}
        <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-20">
          <LiveMiniWebsitePreview draft={draft} />
        </div>
      </div>
    </div>
  );
};
