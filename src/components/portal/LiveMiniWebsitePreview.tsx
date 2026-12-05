import React, { useEffect, useState } from 'react';
import { MessageCircle, Moon, Phone, Sun } from 'lucide-react';
import {
  COLOR_PALETTE_OPTIONS,
  CORNER_STYLE_OPTIONS,
  FONT_STYLE_OPTIONS,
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
  // When user chooses "Both (Light + Dark Toggle)", let them test Day & Night live inside the preview
  const [bothPreviewDark, setBothPreviewDark] = useState(false);

  useEffect(() => {
    if (styleConfig.themePreference === 'dark') {
      setBothPreviewDark(true);
    } else if (styleConfig.themePreference === 'light') {
      setBothPreviewDark(false);
    }
  }, [styleConfig.themePreference]);

  const palette =
    COLOR_PALETTE_OPTIONS.find((p) => p.id === styleConfig.paletteId) ||
    COLOR_PALETTE_OPTIONS[0];
  const fontMeta =
    FONT_STYLE_OPTIONS.find((f) => f.id === styleConfig.fontStyle) ||
    FONT_STYLE_OPTIONS[0];
  const cornerMeta =
    CORNER_STYLE_OPTIONS.find((c) => c.id === styleConfig.cornerStyle) ||
    CORNER_STYLE_OPTIONS[1];

  const primaryColor = styleConfig.useCustomColors
    ? styleConfig.customColors.primary
    : palette.primary;
  const accentColor = styleConfig.useCustomColors
    ? styleConfig.customColors.accent
    : palette.accent;

  const isDarkView =
    styleConfig.themePreference === 'dark'
      ? true
      : styleConfig.themePreference === 'light'
      ? false
      : bothPreviewDark;

  const canvasBg = styleConfig.useCustomColors
    ? styleConfig.customColors.backgroundTint
    : isDarkView
    ? palette.darkBg
    : palette.lightBg;

  const effectiveCanvasIsDark = styleConfig.useCustomColors
    ? isHexColorDark(canvasBg)
    : isDarkView;

  const headingColor = effectiveCanvasIsDark ? '#FFFFFF' : '#0F172A';
  const bodyColor = effectiveCanvasIsDark ? '#A1A1AA' : '#475569';
  const borderColor = effectiveCanvasIsDark
    ? 'rgba(255,255,255,0.12)'
    : 'rgba(15,23,42,0.10)';
  const hasGlassEffect = styleConfig.visualStyles.includes('clean_glass_cards');
  const hasFestiveTouch = styleConfig.visualStyles.includes('indian_festive_touch');
  const has3dIcons = styleConfig.visualStyles.includes('3d_graphics_icons');

  const cardBg = hasGlassEffect
    ? effectiveCanvasIsDark
      ? 'rgba(255,255,255,0.07)'
      : 'rgba(255,255,255,0.78)'
    : effectiveCanvasIsDark
    ? 'rgba(255,255,255,0.04)'
    : '#FFFFFF';

  const headerBg = effectiveCanvasIsDark
    ? 'rgba(0,0,0,0.45)'
    : 'rgba(255,255,255,0.88)';

  const primaryBtnText = getReadableTextOnHex(primaryColor);
  const accentBtnText = getReadableTextOnHex(accentColor);

  const shopTitle = draft.businessName.trim() || 'Your Shop Name';
  const shopTagline =
    draft.businessTagline.trim() ||
    'Trusted quality, honest pricing & friendly service';
  const domainLabel =
    draft.hasDomain === 'yes' && draft.domainName.trim()
      ? draft.domainName.trim().replace(/^https?:\/\//i, '')
      : `${shopTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '')
          .slice(0, 14) || 'yourshop'}.in`;

  const btnRadius = `${cornerMeta.buttonRadiusPx}px`;
  const cardRadius = `${cornerMeta.cardRadiusPx}px`;

  return (
    <aside
      aria-label="Live mini website preview"
      data-testid="live-mini-preview"
      className="bg-white dark:bg-[#0D0D0D] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl p-4 sm:p-5"
    >
      {/* Top Preview Heading & Optional Day/Night Switcher */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Live Mini-Website Preview
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Updates instantly as you tap options
          </p>
        </div>

        {styleConfig.themePreference === 'both' && (
          <button
            type="button"
            onClick={() => setBothPreviewDark((prev) => !prev)}
            data-testid="mini-preview-theme-switch"
            className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-800 dark:text-zinc-100 bg-slate-100 dark:bg-[#171717] border border-slate-200 dark:border-[#2A2A2A] hover:border-amber-500/70 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {bothPreviewDark ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Test Day</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-700" />
                <span>Test Night</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Miniature Browser Frame */}
      <div className="rounded-xl overflow-hidden border border-slate-300 dark:border-[#262626] shadow-sm">
        {/* Fake Address Bar */}
        <div className="px-3 py-2 bg-slate-100 dark:bg-[#161618] border-b border-slate-200 dark:border-[#262626] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-zinc-600" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-zinc-600" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-zinc-600" />
          </div>
          <div className="flex-1 text-center text-[11px] font-mono text-slate-500 dark:text-zinc-400 truncate px-2">
            https://{domainLabel}
          </div>
          <span className="text-[10px] font-medium text-slate-400 dark:text-zinc-500 shrink-0">
            {effectiveCanvasIsDark ? 'Dark' : 'Light'}
          </span>
        </div>

        {/* Miniature Website Canvas */}
        <div
          data-testid="mini-preview-canvas"
          style={{
            backgroundColor: canvasBg,
            color: headingColor,
            transition: 'background-color 180ms ease, color 180ms ease',
          }}
          className="relative overflow-hidden"
        >
          {/* Optional Indian Festive geometric top accent strip */}
          {hasFestiveTouch && (
            <div
              aria-hidden="true"
              className="h-1.5 w-full"
              style={{
                backgroundImage: `repeating-linear-gradient(90deg, ${primaryColor} 0px, ${primaryColor} 12px, ${accentColor} 12px, ${accentColor} 24px)`,
              }}
            />
          )}

          {/* Mini Header */}
          <div
            style={{
              backgroundColor: headerBg,
              borderBottom: `1px solid ${borderColor}`,
            }}
            className="px-3.5 py-2.5 flex items-center justify-between gap-2 backdrop-blur-sm"
          >
            <div className="flex items-center gap-2 min-w-0">
              {draft.logoDataUrl ? (
                <img
                  src={draft.logoDataUrl}
                  alt={shopTitle}
                  className="w-6 h-6 object-contain rounded shrink-0 bg-white/90 p-0.5"
                />
              ) : (
                <div
                  style={{
                    backgroundColor: primaryColor,
                    color: primaryBtnText,
                    borderRadius: cornerMeta.id === 'sharp_formal' ? '3px' : '7px',
                  }}
                  className="w-6 h-6 flex items-center justify-center text-[11px] font-bold shrink-0"
                >
                  {shopTitle.charAt(0).toUpperCase()}
                </div>
              )}
              <span
                style={{
                  fontFamily: fontMeta.fontFamily,
                  color: headingColor,
                }}
                className="text-xs font-bold truncate"
              >
                {shopTitle}
              </span>
            </div>

            <div className="flex items-center gap-2 text-[10px] shrink-0" style={{ color: bodyColor }}>
              <span>Home</span>
              <span>Offers</span>
              <span
                style={{
                  backgroundColor: accentColor,
                  color: accentBtnText,
                  borderRadius: btnRadius,
                }}
                className="px-2 py-0.5 font-semibold"
              >
                Call
              </span>
            </div>
          </div>

          {/* Mini Hero Area */}
          <div className="px-4 pt-4 pb-3.5">
            <div
              style={{
                fontFamily: fontMeta.fontFamily,
                fontWeight: fontMeta.headingWeight,
                letterSpacing: fontMeta.letterSpacing,
                color: headingColor,
              }}
              data-testid="mini-preview-headline"
              className="text-lg leading-tight"
            >
              Welcome to {shopTitle}
            </div>
            <p
              style={{ color: bodyColor }}
              className="text-[11px] leading-relaxed mt-1.5 line-clamp-2"
            >
              {shopTagline}
            </p>

            {/* Primary + Secondary CTA Buttons */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                data-testid="mini-preview-primary-btn"
                style={{
                  backgroundColor: primaryColor,
                  color: primaryBtnText,
                  borderRadius: btnRadius,
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold shadow-sm transition-all"
              >
                <MessageCircle className="w-3 h-3" />
                <span>WhatsApp Order</span>
              </span>
              <span
                style={{
                  border: `1px solid ${borderColor}`,
                  color: headingColor,
                  borderRadius: btnRadius,
                  backgroundColor: hasGlassEffect ? cardBg : 'transparent',
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold transition-all"
              >
                <Phone className="w-3 h-3" style={{ color: accentColor }} />
                <span>Call Now</span>
              </span>
            </div>
          </div>

          {/* Mini Feature Cards Grid */}
          <div className="px-4 pb-4 grid grid-cols-2 gap-2.5">
            <div
              data-testid="mini-preview-card"
              style={{
                backgroundColor: cardBg,
                border: `1px solid ${borderColor}`,
                borderRadius: cardRadius,
                backdropFilter: hasGlassEffect ? 'blur(8px)' : undefined,
                boxShadow: hasGlassEffect
                  ? effectiveCanvasIsDark
                    ? '0 6px 16px rgba(0,0,0,0.4)'
                    : '0 6px 16px rgba(15,23,42,0.08)'
                  : undefined,
              }}
              className="p-2.5 transition-all"
            >
              <div
                style={{
                  backgroundColor: `${primaryColor}22`,
                  borderRadius: cornerMeta.id === 'sharp_formal' ? '2px' : '8px',
                }}
                className="h-9 mb-2 flex items-center justify-center"
              >
                {has3dIcons ? (
                  <svg viewBox="0 0 28 28" className="w-5 h-5" aria-hidden="true">
                    <path
                      d="M14 4l9 5v10l-9 5-9-5V9l9-5z"
                      fill={primaryColor}
                      fillOpacity="0.28"
                      stroke={primaryColor}
                      strokeWidth="1.8"
                    />
                    <path d="M5 9l9 5 9-5M14 14v10" stroke={accentColor} strokeWidth="1.5" />
                  </svg>
                ) : (
                  <div
                    style={{ backgroundColor: primaryColor }}
                    className="w-5 h-5 rounded-md opacity-80"
                  />
                )}
              </div>
              <div
                style={{
                  fontFamily: fontMeta.fontFamily,
                  color: headingColor,
                }}
                className="text-[11px] font-bold truncate"
              >
                Top Products
              </div>
              <div style={{ color: bodyColor }} className="text-[10px] mt-0.5 truncate">
                Best local rates
              </div>
            </div>

            <div
              style={{
                backgroundColor: cardBg,
                border: `1px solid ${borderColor}`,
                borderRadius: cardRadius,
                backdropFilter: hasGlassEffect ? 'blur(8px)' : undefined,
                boxShadow: hasGlassEffect
                  ? effectiveCanvasIsDark
                    ? '0 6px 16px rgba(0,0,0,0.4)'
                    : '0 6px 16px rgba(15,23,42,0.08)'
                  : undefined,
              }}
              className="p-2.5 transition-all"
            >
              <div
                style={{
                  backgroundColor: `${accentColor}22`,
                  borderRadius: cornerMeta.id === 'sharp_formal' ? '2px' : '8px',
                }}
                className="h-9 mb-2 flex items-center justify-center"
              >
                <div
                  style={{
                    backgroundColor: accentColor,
                    borderRadius: btnRadius,
                  }}
                  className="w-7 h-3"
                />
              </div>
              <div
                style={{
                  fontFamily: fontMeta.fontFamily,
                  color: headingColor,
                }}
                className="text-[11px] font-bold truncate"
              >
                Shop Location
              </div>
              <div style={{ color: bodyColor }} className="text-[10px] mt-0.5 truncate">
                Open on Google Maps
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet Unboxed Live Selection Summary */}
      <div className="mt-3.5 pt-3 border-t border-slate-200 dark:border-[#1F1F1F] space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500 dark:text-zinc-500">Color Style</span>
          <span className="font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5 truncate">
            <span
              className="w-3 h-3 rounded-full border border-slate-300 dark:border-zinc-700 shrink-0"
              style={{ backgroundColor: primaryColor }}
            />
            <span
              className="w-3 h-3 rounded-full border border-slate-300 dark:border-zinc-700 shrink-0"
              style={{ backgroundColor: accentColor }}
            />
            <span className="truncate">
              {styleConfig.useCustomColors ? 'Custom Brand Colors' : palette.name}
            </span>
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-zinc-400">
          <span>
            {fontMeta.label} <span aria-hidden="true">·</span> {cornerMeta.label}
          </span>
          <span className="text-emerald-600 dark:text-emerald-400 font-medium shrink-0">
            {styleConfig.visualStyles.length} visual{styleConfig.visualStyles.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>
    </aside>
  );
};
