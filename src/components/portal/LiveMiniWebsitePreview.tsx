import React, { useEffect, useState } from 'react';
import { Moon, Phone, Sparkles, Sun } from 'lucide-react';
import {
  COLOR_PALETTE_OPTIONS,
  CORNER_STYLE_OPTIONS,
  DARK_SUB_MODE_OPTIONS,
  FONT_STYLE_OPTIONS,
  LIGHT_SUB_MODE_OPTIONS,
} from '../../data/portalOptions';
import type { ClientRequestDraft } from '../../types/portal';
import {
  getReadableTextOnHex,
  isHexColorDark,
} from '../../utils/portalStorage';

interface LiveMiniWebsitePreviewProps {
  draft: ClientRequestDraft;
}

export const LiveMiniWebsitePreview: React.FC<LiveMiniWebsitePreviewProps> = ({
  draft,
}) => {
  const { styleConfig } = draft;
  const [dualPreviewMode, setDualPreviewMode] = useState<'dark' | 'light'>(
    'dark'
  );

  useEffect(() => {
    if (styleConfig.themePreference === 'dark') setDualPreviewMode('dark');
    if (styleConfig.themePreference === 'light') setDualPreviewMode('light');
  }, [styleConfig.themePreference]);

  const isDual = styleConfig.themePreference === 'both';
  const activeMode: 'dark' | 'light' = isDual
    ? dualPreviewMode
    : styleConfig.themePreference === 'light'
    ? 'light'
    : 'dark';

  const activeDarkSub =
    DARK_SUB_MODE_OPTIONS.find((m) => m.id === styleConfig.darkSubMode) ||
    DARK_SUB_MODE_OPTIONS[0];
  const activeLightSub =
    LIGHT_SUB_MODE_OPTIONS.find((m) => m.id === styleConfig.lightSubMode) ||
    LIGHT_SUB_MODE_OPTIONS[0];

  const activeSubModeLabel =
    activeMode === 'dark' ? activeDarkSub.label : activeLightSub.label;

  let primaryColor: string;
  let accentColor: string;
  let canvasBg: string;
  let activePaletteName: string;

  if (isDual) {
    if (activeMode === 'dark') {
      const darkPreset =
        COLOR_PALETTE_OPTIONS.find((p) => p.id === styleConfig.darkPaletteId) ||
        COLOR_PALETTE_OPTIONS[0];
      primaryColor = styleConfig.useCustomDarkColors
        ? styleConfig.customDarkColors.primary
        : darkPreset.primary;
      accentColor = styleConfig.useCustomDarkColors
        ? styleConfig.customDarkColors.accent
        : darkPreset.accent;
      canvasBg = styleConfig.useCustomDarkColors
        ? styleConfig.customDarkColors.backgroundTint
        : activeDarkSub.canvasHex;
      activePaletteName = styleConfig.useCustomDarkColors
        ? 'Custom Dark'
        : darkPreset.name;
    } else {
      const lightPreset =
        COLOR_PALETTE_OPTIONS.find(
          (p) => p.id === styleConfig.lightPaletteId
        ) || COLOR_PALETTE_OPTIONS.find((p) => p.mode === 'light') || COLOR_PALETTE_OPTIONS[0];
      primaryColor = styleConfig.useCustomLightColors
        ? styleConfig.customLightColors.primary
        : lightPreset.primary;
      accentColor = styleConfig.useCustomLightColors
        ? styleConfig.customLightColors.accent
        : lightPreset.accent;
      canvasBg = styleConfig.useCustomLightColors
        ? styleConfig.customLightColors.backgroundTint
        : activeLightSub.canvasHex;
      activePaletteName = styleConfig.useCustomLightColors
        ? 'Custom Light'
        : lightPreset.name;
    }
  } else {
    const preset =
      COLOR_PALETTE_OPTIONS.find((p) => p.id === styleConfig.paletteId) ||
      COLOR_PALETTE_OPTIONS[0];
    primaryColor = styleConfig.useCustomColors
      ? styleConfig.customColors.primary
      : preset.primary;
    accentColor = styleConfig.useCustomColors
      ? styleConfig.customColors.accent
      : preset.accent;
    canvasBg = styleConfig.useCustomColors
      ? styleConfig.customColors.backgroundTint
      : activeMode === 'dark'
      ? activeDarkSub.canvasHex
      : activeLightSub.canvasHex;
    activePaletteName = styleConfig.useCustomColors
      ? 'Custom Hex'
      : preset.name;
  }

  const isDarkCanvas = isHexColorDark(canvasBg);

  const fontMeta =
    FONT_STYLE_OPTIONS.find((f) => f.id === styleConfig.fontStyle) ||
    FONT_STYLE_OPTIONS[0];
  const cornerMeta =
    CORNER_STYLE_OPTIONS.find((c) => c.id === styleConfig.cornerStyle) ||
    CORNER_STYLE_OPTIONS[2];

  const primaryBtnText = getReadableTextOnHex(primaryColor);
  const headingColor = isDarkCanvas ? '#FFFFFF' : '#0F172A';
  const mutedColor = isDarkCanvas ? '#A1A1AA' : '#475569';

  const vs = styleConfig.visualStyles;
  const hasGlass = vs.includes('glassmorphism');
  const hasMatte3D = vs.includes('matte_3d_tactile');
  const hasNeumorphic = vs.includes('neumorphic_depth');
  const hasMesh = vs.includes('mesh_gradient') || vs.includes('high_chroma_startup');
  const hasBrutalist = vs.includes('brutalist_border');
  const hasEditorial = vs.includes('editorial_grid');
  const hasBlueprint = vs.includes('technical_blueprint');
  const hasClay = vs.includes('clay_soft_3d');
  const hasFoil = vs.includes('luxury_metallic_foil');
  const hasOrganic = vs.includes('organic_paper_grain');
  const hasSpotlight = vs.includes('darkroom_cinematic');

  const cardBg = hasGlass
    ? isDarkCanvas
      ? 'rgba(255,255,255,0.07)'
      : 'rgba(255,255,255,0.74)'
    : hasOrganic && !isDarkCanvas
    ? '#FCF9F2'
    : isDarkCanvas
    ? activeDarkSub.surfaceHex
    : activeLightSub.surfaceHex;

  const borderColor = hasBrutalist
    ? isDarkCanvas
      ? primaryColor
      : '#0F172A'
    : hasFoil
    ? '#D97706'
    : isDarkCanvas
    ? activeDarkSub.borderHex
    : activeLightSub.borderHex;

  const cardShadow = hasBrutalist
    ? isDarkCanvas
      ? `3px 3px 0 ${primaryColor}`
      : '3px 3px 0 #0F172A'
    : hasClay
    ? isDarkCanvas
      ? 'inset 0 2px 3px rgba(255,255,255,0.16), 0 10px 20px -8px rgba(0,0,0,0.75)'
      : 'inset 0 2px 4px rgba(255,255,255,0.95), 0 10px 22px -8px rgba(15,23,42,0.18)'
    : hasMatte3D
    ? isDarkCanvas
      ? 'inset 0 1px 0 rgba(255,255,255,0.12), 0 10px 24px -10px rgba(0,0,0,0.85)'
      : 'inset 0 1px 0 rgba(255,255,255,0.95), 0 10px 20px -10px rgba(15,23,42,0.16)'
    : hasNeumorphic
    ? isDarkCanvas
      ? 'inset 1px 1px 0 rgba(255,255,255,0.08), 4px 4px 10px rgba(0,0,0,0.6)'
      : '4px 4px 10px rgba(15,23,42,0.08), -3px -3px 8px rgba(255,255,255,0.9)'
    : undefined;

  let viewportBgImage: string | undefined;
  let viewportBgSize: string | undefined;

  if (hasSpotlight) {
    viewportBgImage = `radial-gradient(ellipse 85% 55% at 50% 0%, ${primaryColor}33, transparent 70%)`;
  } else if (hasMesh) {
    viewportBgImage = `radial-gradient(circle at 85% 15%, ${primaryColor}38, transparent 52%), radial-gradient(circle at 12% 88%, ${accentColor}30, transparent 48%)`;
  } else if (hasBlueprint) {
    viewportBgImage = `linear-gradient(to right, ${primaryColor}20 1px, transparent 1px), linear-gradient(to bottom, ${primaryColor}20 1px, transparent 1px)`;
    viewportBgSize = '18px 18px';
  } else if (hasEditorial) {
    viewportBgImage = `linear-gradient(to right, ${borderColor} 1px, transparent 1px)`;
    viewportBgSize = '33.33% 100%';
  } else if (hasOrganic) {
    viewportBgImage = `radial-gradient(${isDarkCanvas ? 'rgba(255,255,255,0.05)' : 'rgba(120,53,15,0.06)'} 1px, transparent 1px)`;
    viewportBgSize = '6px 6px';
  }

  const brandName = draft.businessName.trim() || 'Enterprise Brand';
  const tagline =
    draft.businessTagline.trim() ||
    'Scalable digital architecture built for high-trust execution.';

  const domainDisplay =
    draft.hasDomain === 'yes' && draft.domainName.trim()
      ? draft.domainName.trim().replace(/^https?:\/\//i, '')
      : `${
          brandName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '')
            .slice(0, 14) || 'organization'
        }.in`;

  const btnRadius = `${cornerMeta.buttonRadiusPx}px`;
  const cardRadius = hasClay ? '18px' : `${cornerMeta.cardRadiusPx}px`;

  return (
    <aside
      aria-label="Live interface preview"
      data-testid="live-mini-preview"
      className="oled-card rounded-2xl p-4 sm:p-5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white truncate">
              Live Design System Preview
            </h3>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
            {activeSubModeLabel} · {activePaletteName} · {fontMeta.name}
          </div>
        </div>

        {isDual && (
          <div
            role="group"
            aria-label="Preview active theme"
            className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-black border border-slate-200 dark:border-white/[0.1] shrink-0"
          >
            <button
              type="button"
              onClick={() => setDualPreviewMode('dark')}
              aria-pressed={activeMode === 'dark'}
              data-testid="preview-mode-dark-btn"
              className={`h-7 px-2 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                activeMode === 'dark'
                  ? 'bg-amber-500 text-black'
                  : 'text-slate-600 dark:text-zinc-400'
              }`}
            >
              <Moon className="w-3 h-3" />
              <span>Dark</span>
            </button>
            <button
              type="button"
              onClick={() => setDualPreviewMode('light')}
              aria-pressed={activeMode === 'light'}
              data-testid="preview-mode-light-btn"
              className={`h-7 px-2 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                activeMode === 'light'
                  ? 'bg-amber-500 text-black'
                  : 'text-slate-600 dark:text-zinc-400'
              }`}
            >
              <Sun className="w-3 h-3" />
              <span>Light</span>
            </button>
          </div>
        )}
      </div>

      {/* Browser Mockup Frame */}
      <div
        className="rounded-xl overflow-hidden border border-slate-300 dark:border-white/[0.12] shadow-lg transition-colors duration-200"
        style={{ backgroundColor: canvasBg }}
      >
        {/* Browser Chrome */}
        <div className="px-3 py-2 bg-slate-100 dark:bg-[#141418] border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-zinc-600" />
            <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-zinc-600" />
            <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-zinc-600" />
          </div>
          <span className="text-[10px] font-mono text-slate-500 dark:text-zinc-400 truncate">
            https://{domainDisplay}
          </span>
          <span className="font-mono text-[9px] uppercase text-slate-400 dark:text-zinc-500 shrink-0">
            {activeSubModeLabel}
          </span>
        </div>

        {/* Simulated Viewport */}
        <div
          style={{
            backgroundColor: canvasBg,
            backgroundImage: viewportBgImage,
            backgroundSize: viewportBgSize,
            fontFamily: fontMeta.bodyFontFamily,
          }}
          className="p-4 space-y-4 transition-all duration-200"
        >
          {/* Mini Header */}
          <div
            style={{ borderBottom: `1px solid ${borderColor}` }}
            className="pb-2.5 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 min-w-0">
              {draft.logoDataUrl ? (
                <img
                  src={draft.logoDataUrl}
                  alt={brandName}
                  className="w-6 h-6 rounded object-contain bg-white p-0.5 shrink-0"
                />
              ) : (
                <span
                  style={{
                    backgroundColor: primaryColor,
                    color: primaryBtnText,
                    borderRadius: btnRadius,
                  }}
                  className="w-6 h-6 flex items-center justify-center text-[11px] font-bold shrink-0"
                >
                  {brandName.charAt(0).toUpperCase()}
                </span>
              )}
              <span
                style={{
                  fontFamily: fontMeta.fontFamily,
                  color: headingColor,
                }}
                className="text-xs font-bold truncate"
              >
                {brandName}
              </span>
            </div>

            <span
              style={{
                backgroundColor: primaryColor,
                color: primaryBtnText,
                borderRadius: btnRadius,
              }}
              className="px-2.5 py-1 text-[10px] font-bold inline-flex items-center gap-1 shrink-0"
            >
              <Phone className="w-2.5 h-2.5" />
              <span>Contact</span>
            </span>
          </div>

          {/* Mini Hero */}
          <div className="space-y-2">
            <div
              data-testid="live-preview-business-name"
              style={{
                fontFamily: fontMeta.fontFamily,
                fontWeight: fontMeta.headingWeight,
                color: headingColor,
              }}
              className="text-lg leading-tight tracking-tight"
            >
              {brandName}
            </div>
            <p
              style={{ color: mutedColor }}
              className="text-[11px] leading-relaxed"
            >
              {tagline}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span
                data-testid="live-preview-primary-cta"
                style={{
                  backgroundColor: primaryColor,
                  color: primaryBtnText,
                  borderRadius: btnRadius,
                  boxShadow: hasBrutalist ? '2px 2px 0 #000000' : undefined,
                }}
                className="px-3 py-1.5 text-[11px] font-bold"
              >
                Request Proposal
              </span>
              <span
                style={{
                  border: `1px solid ${borderColor}`,
                  color: headingColor,
                  borderRadius: btnRadius,
                  backgroundColor: cardBg,
                }}
                className="px-3 py-1.5 text-[11px] font-semibold"
              >
                Explore Solutions
              </span>
            </div>
          </div>

          {/* Mini Feature Cards */}
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { title: 'Core Services', metric: '99.9% SLA' },
              { title: 'Direct Inquiry', metric: 'Instant Sync' },
            ].map((card) => (
              <div
                key={card.title}
                style={{
                  backgroundColor: cardBg,
                  border: `${hasBrutalist ? '2px' : '1px'} solid ${borderColor}`,
                  borderRadius: cardRadius,
                  boxShadow: cardShadow,
                  backdropFilter: hasGlass ? 'blur(10px)' : undefined,
                }}
                className="p-2.5 space-y-1 transition-all"
              >
                <div
                  style={{ color: accentColor }}
                  className="font-mono text-[9px] font-bold uppercase tracking-wider"
                >
                  {card.metric}
                </div>
                <div
                  style={{
                    fontFamily: fontMeta.fontFamily,
                    color: headingColor,
                  }}
                  className="text-[11px] font-bold"
                >
                  {card.title}
                </div>
                <div
                  style={{ backgroundColor: `${primaryColor}25` }}
                  className="h-1.5 w-10 rounded-full"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Token Readout */}
      <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-500 dark:text-zinc-500 tabular-nums pt-0.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1">
            <span
              className="w-2.5 h-2.5 rounded-sm border border-black/15"
              style={{ backgroundColor: primaryColor }}
            />
            {primaryColor}
          </span>
          <span className="inline-flex items-center gap-1">
            <span
              className="w-2.5 h-2.5 rounded-sm border border-black/15"
              style={{ backgroundColor: accentColor }}
            />
            {accentColor}
          </span>
          <span className="inline-flex items-center gap-1">
            <span
              className="w-2.5 h-2.5 rounded-sm border border-slate-400/50"
              style={{ backgroundColor: canvasBg }}
            />
            {canvasBg}
          </span>
        </div>
        <span>Radius: {cornerMeta.radiusLabel}</span>
      </div>
    </aside>
  );
};
