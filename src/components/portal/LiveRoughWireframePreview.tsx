import React, { useState } from 'react';
import {
  ChevronDown,
  MapPin,
  MessageCircle,
  Monitor,
  Phone,
  Play,
  Smartphone,
  Star,
} from 'lucide-react';
import {
  COLOR_PALETTE_OPTIONS,
  CORNER_STYLE_OPTIONS,
  FONT_STYLE_OPTIONS,
  WEBSITE_PAGE_OPTIONS,
} from '../../data/portalOptions';
import type { ClientRequestDraft, HomeSectionBlockId } from '../../types/portal';
import {
  getReadableTextOnHex,
  isHexColorDark,
} from '../../utils/portalStorage';

interface LiveRoughWireframePreviewProps {
  draft: ClientRequestDraft;
}

export const LiveRoughWireframePreview: React.FC<
  LiveRoughWireframePreviewProps
> = ({ draft }) => {
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>(
    'desktop'
  );
  const { styleConfig, layoutConfig } = draft;

  const isDual = styleConfig.themePreference === 'both';
  const paletteId = isDual ? styleConfig.darkPaletteId : styleConfig.paletteId;
  const palette =
    COLOR_PALETTE_OPTIONS.find((p) => p.id === paletteId) ||
    COLOR_PALETTE_OPTIONS[0];
  const fontMeta =
    FONT_STYLE_OPTIONS.find((f) => f.id === styleConfig.fontStyle) ||
    FONT_STYLE_OPTIONS[0];
  const cornerMeta =
    CORNER_STYLE_OPTIONS.find((c) => c.id === styleConfig.cornerStyle) ||
    CORNER_STYLE_OPTIONS[2];

  const useCustom = isDual
    ? styleConfig.useCustomDarkColors
    : styleConfig.useCustomColors;
  const customSet = isDual
    ? styleConfig.customDarkColors
    : styleConfig.customColors;

  const primaryColor = useCustom ? customSet.primary : palette.primary;
  const accentColor = useCustom ? customSet.accent : palette.accent;
  const isDarkCanvas = useCustom
    ? isHexColorDark(customSet.backgroundTint)
    : styleConfig.themePreference !== 'light';

  const canvasBg = useCustom
    ? customSet.backgroundTint
    : isDarkCanvas
    ? palette.darkBg
    : palette.lightBg;

  const headingColor = isDarkCanvas ? '#FFFFFF' : '#0F172A';
  const mutedColor = isDarkCanvas ? '#A1A1AA' : '#475569';
  const borderColor = isDarkCanvas
    ? 'rgba(255,255,255,0.12)'
    : 'rgba(15,23,42,0.10)';
  const cardBg = isDarkCanvas ? 'rgba(255,255,255,0.05)' : '#FFFFFF';
  const primaryBtnText = getReadableTextOnHex(primaryColor);
  const accentBtnText = getReadableTextOnHex(accentColor);

  const btnRadius = `${cornerMeta.buttonRadiusPx}px`;
  const cardRadius = `${Math.min(cornerMeta.cardRadiusPx, 16)}px`;

  const orgName = draft.businessName.trim() || 'Enterprise Brand';
  const orgTagline =
    draft.businessTagline.trim() ||
    'Structured digital architecture and client conversion workflow.';
  const domainLabel =
    draft.hasDomain === 'yes' && draft.domainName.trim()
      ? draft.domainName.trim().replace(/^https?:\/\//i, '')
      : `${
          orgName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '')
            .slice(0, 14) || 'organization'
        }.in`;

  const enabledSections = layoutConfig.sections.filter((s) => s.enabled);
  const hasFloatingWhatsapp = enabledSections.some(
    (s) => s.id === 'floating_whatsapp_call'
  );
  const stackableSections = enabledSections.filter(
    (s) => s.id !== 'floating_whatsapp_call'
  );

  const navPageLabels = layoutConfig.selectedPages
    .slice(0, viewportMode === 'mobile' ? 2 : 4)
    .map(
      (id) =>
        WEBSITE_PAGE_OPTIONS.find((p) => p.id === id)?.label.split(' ')[0] ||
        'Home'
    );

  const isMobileFrame = viewportMode === 'mobile';

  const renderBlock = (id: HomeSectionBlockId) => {
    switch (id) {
      case 'announcement_bar':
        return (
          <div
            key={id}
            data-testid="wireframe-block-announcement_bar"
            style={{ backgroundColor: accentColor, color: accentBtnText }}
            className="px-3 py-1 text-center text-[10px] font-bold truncate"
          >
            Notice Banner · Priority Client Support Active
          </div>
        );

      case 'header_nav': {
        const isCentered = layoutConfig.headerStyle === 'centered_logo';
        const isFloating = layoutConfig.headerStyle === 'sticky_floating';
        return (
          <div
            key={id}
            data-testid="wireframe-block-header_nav"
            className={isFloating ? 'px-2.5 pt-2' : ''}
          >
            <div
              style={{
                backgroundColor: isDarkCanvas
                  ? 'rgba(0,0,0,0.55)'
                  : 'rgba(255,255,255,0.92)',
                borderColor,
                borderRadius: isFloating ? btnRadius : '0px',
              }}
              className={`px-3 py-2 border-b ${
                isFloating ? 'border shadow-sm' : ''
              } flex ${
                isCentered
                  ? 'flex-col items-center gap-1.5 text-center'
                  : 'items-center justify-between gap-2'
              }`}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                {draft.logoDataUrl ? (
                  <img
                    src={draft.logoDataUrl}
                    alt={orgName}
                    className="w-5 h-5 object-contain rounded bg-white p-0.5 shrink-0"
                  />
                ) : (
                  <span
                    style={{
                      backgroundColor: primaryColor,
                      color: primaryBtnText,
                    }}
                    className="w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold shrink-0"
                  >
                    {orgName.charAt(0).toUpperCase()}
                  </span>
                )}
                <span
                  style={{ fontFamily: fontMeta.fontFamily, color: headingColor }}
                  className="text-[11px] font-bold truncate"
                >
                  {orgName}
                </span>
              </div>

              <div
                style={{ color: mutedColor }}
                className="flex items-center gap-2 text-[9px] shrink-0"
              >
                {navPageLabels.map((lbl) => (
                  <span key={lbl}>{lbl}</span>
                ))}
                <span
                  style={{
                    backgroundColor: primaryColor,
                    color: primaryBtnText,
                    borderRadius: btnRadius,
                  }}
                  className="px-2 py-0.5 font-bold"
                >
                  Enquire
                </span>
              </div>
            </div>
          </div>
        );
      }

      case 'hero_banner': {
        const isBigPhoto = layoutConfig.heroStyle === 'big_photo';
        const isVideo = layoutConfig.heroStyle === 'video_slider';
        return (
          <div
            key={id}
            data-testid="wireframe-block-hero_banner"
            style={{
              background: isBigPhoto
                ? `linear-gradient(135deg, ${primaryColor}33, ${accentColor}22)`
                : undefined,
              borderBottom: `1px solid ${borderColor}`,
            }}
            className="px-3.5 py-4"
          >
            <div
              className={`grid gap-3 items-center ${
                isMobileFrame || isBigPhoto ? 'grid-cols-1' : 'grid-cols-12'
              }`}
            >
              <div className={isMobileFrame || isBigPhoto ? '' : 'col-span-7'}>
                <div
                  style={{
                    fontFamily: fontMeta.fontFamily,
                    fontWeight: fontMeta.headingWeight,
                    color: headingColor,
                  }}
                  data-testid="wireframe-hero-business-name"
                  className="text-base leading-tight"
                >
                  {orgName}
                </div>
                <p
                  style={{ color: mutedColor }}
                  className="text-[10px] mt-1 leading-relaxed line-clamp-2"
                >
                  {orgTagline}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <span
                    style={{
                      backgroundColor: primaryColor,
                      color: primaryBtnText,
                      borderRadius: btnRadius,
                    }}
                    className="px-2.5 py-1 text-[10px] font-bold"
                  >
                    Primary CTA
                  </span>
                  <span
                    style={{
                      border: `1px solid ${borderColor}`,
                      color: headingColor,
                      borderRadius: btnRadius,
                    }}
                    className="px-2 py-1 text-[10px] font-semibold"
                  >
                    Overview
                  </span>
                </div>
              </div>

              {!isBigPhoto && (
                <div
                  style={{
                    backgroundColor: `${primaryColor}20`,
                    border: `1px solid ${borderColor}`,
                    borderRadius: cardRadius,
                  }}
                  className={`${
                    isMobileFrame ? 'h-16' : 'col-span-5 h-20'
                  } flex flex-col items-center justify-center gap-1`}
                >
                  {isVideo ? (
                    <>
                      <span
                        style={{
                          backgroundColor: primaryColor,
                          color: primaryBtnText,
                        }}
                        className="w-7 h-7 rounded-full flex items-center justify-center"
                      >
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      </span>
                      <span style={{ color: mutedColor }} className="text-[9px]">
                        Media Reel
                      </span>
                    </>
                  ) : (
                    <span
                      style={{ color: mutedColor }}
                      className="text-[10px] font-medium"
                    >
                      Hero Visual
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'trust_numbers':
        return (
          <div
            key={id}
            data-testid="wireframe-block-trust_numbers"
            style={{ borderBottom: `1px solid ${borderColor}` }}
            className="px-3.5 py-2.5 grid grid-cols-3 gap-2 text-center"
          >
            {[
              { num: '500+', label: 'Clients' },
              { num: '10+ Yrs', label: 'Operations' },
              { num: '4.9 ★', label: 'Rating' },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  backgroundColor: cardBg,
                  border: `1px solid ${borderColor}`,
                  borderRadius: cardRadius,
                }}
                className="py-1.5 px-1"
              >
                <div
                  style={{ color: primaryColor }}
                  className="text-xs font-bold tabular-nums"
                >
                  {stat.num}
                </div>
                <div style={{ color: mutedColor }} className="text-[9px]">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        );

      case 'services_products_grid':
        return (
          <div
            key={id}
            data-testid="wireframe-block-services_products_grid"
            style={{ borderBottom: `1px solid ${borderColor}` }}
            className="px-3.5 py-3"
          >
            <div
              style={{ fontFamily: fontMeta.fontFamily, color: headingColor }}
              className="text-xs font-bold mb-2"
            >
              Offerings &amp; Solutions
            </div>
            <div
              className={`grid gap-2 ${
                isMobileFrame ? 'grid-cols-2' : 'grid-cols-3'
              }`}
            >
              {['Module 01', 'Module 02', 'Module 03']
                .slice(0, isMobileFrame ? 2 : 3)
                .map((item) => (
                  <div
                    key={item}
                    style={{
                      backgroundColor: cardBg,
                      border: `1px solid ${borderColor}`,
                      borderRadius: cardRadius,
                    }}
                    className="p-2"
                  >
                    <div
                      style={{ backgroundColor: `${primaryColor}20` }}
                      className="h-8 rounded mb-1.5"
                    />
                    <div
                      style={{ color: headingColor }}
                      className="text-[10px] font-semibold truncate"
                    >
                      {item}
                    </div>
                    <div
                      style={{ color: accentColor }}
                      className="text-[9px] font-bold mt-0.5"
                    >
                      Details →
                    </div>
                  </div>
                ))}
            </div>
          </div>
        );

      case 'about_story_split':
        return (
          <div
            key={id}
            data-testid="wireframe-block-about_story_split"
            style={{ borderBottom: `1px solid ${borderColor}` }}
            className={`px-3.5 py-3 grid gap-2.5 items-center ${
              isMobileFrame ? 'grid-cols-1' : 'grid-cols-12'
            }`}
          >
            <div
              style={{
                backgroundColor: `${accentColor}20`,
                border: `1px solid ${borderColor}`,
                borderRadius: cardRadius,
              }}
              className={`${
                isMobileFrame ? 'h-12' : 'col-span-5 h-16'
              } flex items-center justify-center text-[9px]`}
            >
              <span style={{ color: mutedColor }}>Profile Media</span>
            </div>
            <div className={isMobileFrame ? '' : 'col-span-7'}>
              <div
                style={{ fontFamily: fontMeta.fontFamily, color: headingColor }}
                className="text-xs font-bold"
              >
                About {orgName}
              </div>
              <div
                style={{ color: mutedColor }}
                className="text-[9px] mt-1 leading-relaxed line-clamp-2"
              >
                {draft.businessStory.trim() ||
                  'Enterprise overview, credentials, and operational standards.'}
              </div>
            </div>
          </div>
        );

      case 'pricing_offers_table':
        return (
          <div
            key={id}
            data-testid="wireframe-block-pricing_offers_table"
            style={{ borderBottom: `1px solid ${borderColor}` }}
            className="px-3.5 py-3"
          >
            <div
              style={{ fontFamily: fontMeta.fontFamily, color: headingColor }}
              className="text-xs font-bold mb-2"
            >
              Pricing &amp; Packages
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { name: 'Standard Tier', price: '₹999' },
                { name: 'Enterprise Tier', price: '₹1,999', featured: true },
              ].map((plan) => (
                <div
                  key={plan.name}
                  style={{
                    backgroundColor: cardBg,
                    border: `1px solid ${
                      plan.featured ? primaryColor : borderColor
                    }`,
                    borderRadius: cardRadius,
                  }}
                  className="p-2 text-center"
                >
                  <div
                    style={{ color: headingColor }}
                    className="text-[10px] font-bold"
                  >
                    {plan.name}
                  </div>
                  <div
                    style={{ color: primaryColor }}
                    className="text-xs font-bold tabular-nums mt-0.5"
                  >
                    {plan.price}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'photo_gallery_grid':
        return (
          <div
            key={id}
            data-testid="wireframe-block-photo_gallery_grid"
            style={{ borderBottom: `1px solid ${borderColor}` }}
            className="px-3.5 py-3"
          >
            <div
              style={{ fontFamily: fontMeta.fontFamily, color: headingColor }}
              className="text-xs font-bold mb-2"
            >
              Visual Showcase
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  style={{
                    backgroundColor:
                      n % 2 === 0 ? `${accentColor}22` : `${primaryColor}22`,
                    borderRadius: cardRadius,
                  }}
                  className="h-10"
                />
              ))}
            </div>
          </div>
        );

      case 'reviews_carousel':
        return (
          <div
            key={id}
            data-testid="wireframe-block-reviews_carousel"
            style={{ borderBottom: `1px solid ${borderColor}` }}
            className="px-3.5 py-3"
          >
            <div
              style={{
                backgroundColor: cardBg,
                border: `1px solid ${borderColor}`,
                borderRadius: cardRadius,
              }}
              className="p-2.5"
            >
              <div className="flex items-center gap-0.5 mb-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className="w-2.5 h-2.5 fill-amber-400 text-amber-400"
                  />
                ))}
              </div>
              <p
                style={{ color: headingColor }}
                className="text-[10px] leading-snug"
              >
                “Consistent execution and responsive technical support.”
              </p>
              <div style={{ color: mutedColor }} className="text-[9px] mt-1">
                — Verified Client Review
              </div>
            </div>
          </div>
        );

      case 'faq_accordion':
        return (
          <div
            key={id}
            data-testid="wireframe-block-faq_accordion"
            style={{ borderBottom: `1px solid ${borderColor}` }}
            className="px-3.5 py-3 space-y-1.5"
          >
            <div
              style={{ fontFamily: fontMeta.fontFamily, color: headingColor }}
              className="text-xs font-bold"
            >
              FAQ Accordion
            </div>
            {[
              'Standard service hours & SLA?',
              'Supported digital payment modes?',
            ].map((q) => (
              <div
                key={q}
                style={{
                  backgroundColor: cardBg,
                  border: `1px solid ${borderColor}`,
                  borderRadius: cardRadius,
                }}
                className="px-2.5 py-1.5 flex items-center justify-between text-[10px]"
              >
                <span style={{ color: headingColor }} className="truncate">
                  {q}
                </span>
                <ChevronDown
                  className="w-3 h-3 shrink-0"
                  style={{ color: mutedColor }}
                />
              </div>
            ))}
          </div>
        );

      case 'contact_map_form':
        return (
          <div
            key={id}
            data-testid="wireframe-block-contact_map_form"
            style={{ borderBottom: `1px solid ${borderColor}` }}
            className={`px-3.5 py-3 grid gap-2 ${
              isMobileFrame ? 'grid-cols-1' : 'grid-cols-2'
            }`}
          >
            <div
              style={{
                backgroundColor: `${primaryColor}18`,
                border: `1px solid ${borderColor}`,
                borderRadius: cardRadius,
              }}
              className="p-2.5 flex flex-col items-center justify-center text-center min-h-[56px]"
            >
              <MapPin
                className="w-4 h-4 mb-0.5"
                style={{ color: primaryColor }}
              />
              <span
                style={{ color: headingColor }}
                className="text-[10px] font-semibold"
              >
                Map Viewport
              </span>
            </div>
            <div
              style={{
                backgroundColor: cardBg,
                border: `1px solid ${borderColor}`,
                borderRadius: cardRadius,
              }}
              className="p-2 space-y-1.5"
            >
              <div
                style={{ border: `1px solid ${borderColor}` }}
                className="h-4 rounded px-1.5 flex items-center text-[9px]"
              >
                <span style={{ color: mutedColor }}>Name &amp; +91 Mobile</span>
              </div>
              <div
                style={{
                  backgroundColor: primaryColor,
                  color: primaryBtnText,
                  borderRadius: btnRadius,
                }}
                className="py-1 text-center text-[9px] font-bold"
              >
                Submit Inquiry
              </div>
            </div>
          </div>
        );

      case 'footer_section': {
        const isSimple = layoutConfig.footerStyle === 'simple_one_row';
        return (
          <div
            key={id}
            data-testid="wireframe-block-footer_section"
            style={{
              backgroundColor: isDarkCanvas
                ? 'rgba(0,0,0,0.65)'
                : 'rgba(15,23,42,0.05)',
            }}
            className="px-3.5 py-3"
          >
            {isSimple ? (
              <div className="flex items-center justify-between gap-2 text-[9px]">
                <span
                  style={{ color: headingColor }}
                  className="font-bold truncate"
                >
                  {orgName}
                </span>
                <span style={{ color: mutedColor }} className="shrink-0">
                  © {new Date().getFullYear()}
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 text-[9px]">
                <div>
                  <div
                    style={{ color: headingColor }}
                    className="font-bold truncate"
                  >
                    {orgName}
                  </div>
                  <div style={{ color: mutedColor }} className="mt-0.5">
                    Address &amp; Hours
                  </div>
                </div>
                <div>
                  <div
                    style={{ color: headingColor }}
                    className="font-semibold"
                  >
                    Navigation
                  </div>
                  <div style={{ color: mutedColor }} className="mt-0.5">
                    Home · Scope · Map
                  </div>
                </div>
                <div>
                  <div
                    style={{ color: headingColor }}
                    className="font-semibold"
                  >
                    Channels
                  </div>
                  <div style={{ color: accentColor }} className="mt-0.5">
                    WA · LI · Maps
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <aside
      aria-label="Live structural wireframe preview"
      data-testid="live-rough-wireframe"
      className="oled-card rounded-2xl p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
            Live Structural Wireframe
          </h3>
          <p className="font-mono text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
            {enabledSections.length} active sections · ordered stack
          </p>
        </div>

        <div
          role="group"
          aria-label="Wireframe viewport"
          className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-black border border-slate-200 dark:border-white/[0.1]"
        >
          <button
            type="button"
            onClick={() => setViewportMode('desktop')}
            aria-pressed={viewportMode === 'desktop'}
            data-testid="wireframe-view-desktop"
            className={`min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              viewportMode === 'desktop'
                ? 'bg-amber-500 text-black'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setViewportMode('mobile')}
            aria-pressed={viewportMode === 'mobile'}
            data-testid="wireframe-view-mobile"
            className={`min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              viewportMode === 'mobile'
                ? 'bg-amber-500 text-black'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile</span>
          </button>
        </div>
      </div>

      <div className="flex justify-center">
        <div
          data-testid="wireframe-screen-frame"
          data-viewport-mode={viewportMode}
          className={`w-full transition-all duration-200 rounded-2xl overflow-hidden border border-slate-300 dark:border-white/[0.12] shadow-sm ${
            isMobileFrame ? 'max-w-[260px]' : 'max-w-full'
          }`}
        >
          <div className="px-3 py-2 bg-slate-100 dark:bg-[#141418] border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-2">
            {isMobileFrame ? (
              <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-zinc-600 mx-auto" />
            ) : (
              <>
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-zinc-600" />
                  <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-zinc-600" />
                  <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-zinc-600" />
                </div>
                <span className="text-[10px] font-mono text-slate-500 dark:text-zinc-400 truncate">
                  https://{domainLabel}
                </span>
                <span className="text-[10px] font-mono text-slate-400 dark:text-zinc-500 shrink-0">
                  {isDarkCanvas ? 'Dark' : 'Light'}
                </span>
              </>
            )}
          </div>

          <div
            style={{ backgroundColor: canvasBg }}
            className="relative max-h-[540px] overflow-y-auto"
          >
            {stackableSections.length === 0 ? (
              <div
                style={{ color: mutedColor }}
                className="p-8 text-center text-xs"
              >
                Enable layout sections to preview wireframe sequence.
              </div>
            ) : (
              <div>{stackableSections.map((block) => renderBlock(block.id))}</div>
            )}

            {hasFloatingWhatsapp && (
              <div
                data-testid="wireframe-floating-wa"
                className="sticky bottom-2.5 flex justify-end px-2.5 pointer-events-none"
              >
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-emerald-500 text-black text-[10px] font-bold shadow-lg">
                  <MessageCircle className="w-3 h-3" />
                  <Phone className="w-2.5 h-2.5" />
                  <span>Direct Desk</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};
