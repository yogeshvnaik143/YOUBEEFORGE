import React from 'react';
import type { HomeSectionBlockId, WebsitePageId } from '../../types/portal';

interface PageWireframeIconProps {
  id: WebsitePageId;
  active: boolean;
}

export const PageWireframeIcon: React.FC<PageWireframeIconProps> = ({
  id,
  active,
}) => {
  const accent = active ? '#10B981' : '#F59E0B';
  const muted = active ? 'rgba(16, 185, 129, 0.22)' : 'rgba(245, 158, 11, 0.16)';

  return (
    <svg
      viewBox="0 0 56 44"
      className="w-14 h-11 shrink-0 rounded-lg border border-slate-200 dark:border-[#262626] bg-white dark:bg-[#09090B]"
      aria-hidden="true"
    >
      {/* Mini browser top strip */}
      <rect x="0" y="0" width="56" height="8" fill={muted} />
      <circle cx="5" cy="4" r="1.2" fill={accent} />
      <circle cx="9" cy="4" r="1.2" fill={accent} opacity="0.6" />
      <rect x="38" y="2.8" width="13" height="2.4" rx="1.2" fill={accent} />

      {id === 'home' && (
        <>
          <rect x="5" y="12" width="46" height="12" rx="2.5" fill={muted} stroke={accent} strokeWidth="1.2" />
          <rect x="9" y="16" width="18" height="2.4" rx="1.2" fill={accent} />
          <rect x="9" y="20" width="10" height="2" rx="1" fill={accent} opacity="0.6" />
          <rect x="5" y="28" width="13.5" height="10" rx="2" fill={muted} />
          <rect x="21.25" y="28" width="13.5" height="10" rx="2" fill={muted} />
          <rect x="37.5" y="28" width="13.5" height="10" rx="2" fill={muted} />
        </>
      )}

      {id === 'about' && (
        <>
          <rect x="5" y="12" width="19" height="26" rx="2.5" fill={muted} stroke={accent} strokeWidth="1.1" />
          <circle cx="14.5" cy="21" r="4" fill={accent} opacity="0.7" />
          <path d="M9.5 32c1-3.5 9-3.5 10 0" fill={accent} opacity="0.5" />
          <rect x="28" y="14" width="21" height="3" rx="1.5" fill={accent} />
          <rect x="28" y="20" width="22" height="2.2" rx="1.1" fill={accent} opacity="0.45" />
          <rect x="28" y="25" width="18" height="2.2" rx="1.1" fill={accent} opacity="0.45" />
          <rect x="28" y="31" width="14" height="5" rx="2" fill={muted} />
        </>
      )}

      {id === 'services_products' && (
        <>
          <rect x="5" y="12" width="21" height="12" rx="2" fill={muted} stroke={accent} strokeWidth="1" />
          <rect x="30" y="12" width="21" height="12" rx="2" fill={muted} stroke={accent} strokeWidth="1" />
          <rect x="5" y="27" width="21" height="12" rx="2" fill={muted} />
          <rect x="30" y="27" width="21" height="12" rx="2" fill={muted} />
          <rect x="8" y="19" width="11" height="2" rx="1" fill={accent} />
          <rect x="33" y="19" width="11" height="2" rx="1" fill={accent} />
        </>
      )}

      {id === 'gallery' && (
        <>
          <rect x="5" y="12" width="14" height="12" rx="2" fill={muted} stroke={accent} strokeWidth="1" />
          <rect x="21" y="12" width="14" height="12" rx="2" fill={muted} />
          <rect x="37" y="12" width="14" height="12" rx="2" fill={muted} />
          <rect x="5" y="26" width="22" height="12" rx="2" fill={muted} />
          <rect x="29" y="26" width="22" height="12" rx="2" fill={muted} stroke={accent} strokeWidth="1" />
          <circle cx="10" cy="16" r="1.6" fill={accent} />
          <path d="M7 22l4-4 3 2.5 2-1.5 2 3H7z" fill={accent} opacity="0.6" />
        </>
      )}

      {id === 'contact_map' && (
        <>
          <rect x="5" y="12" width="22" height="26" rx="2" fill={muted} stroke={accent} strokeWidth="1.1" />
          <path d="M16 18a4 4 0 014 4c0 3-4 7-4 7s-4-4-4-7a4 4 0 014-4z" fill={accent} />
          <circle cx="16" cy="22" r="1.4" fill="#FFFFFF" />
          <rect x="31" y="13" width="20" height="5" rx="1.5" fill={muted} />
          <rect x="31" y="20" width="20" height="5" rx="1.5" fill={muted} />
          <rect x="31" y="27" width="20" height="5" rx="1.5" fill={muted} />
          <rect x="31" y="34" width="12" height="4" rx="2" fill={accent} />
        </>
      )}

      {id === 'pricing_packages' && (
        <>
          <rect x="5" y="13" width="13.5" height="25" rx="2" fill={muted} />
          <rect x="21.25" y="11" width="13.5" height="28" rx="2" fill={muted} stroke={accent} strokeWidth="1.2" />
          <rect x="37.5" y="13" width="13.5" height="25" rx="2" fill={muted} />
          <rect x="24" y="15" width="8" height="2.6" rx="1.3" fill={accent} />
          <rect x="24" y="32" width="8" height="3.5" rx="1.5" fill={accent} />
        </>
      )}

      {id === 'faq' && (
        <>
          <rect x="5" y="12" width="46" height="6.5" rx="2" fill={muted} stroke={accent} strokeWidth="1" />
          <rect x="5" y="21.5" width="46" height="6.5" rx="2" fill={muted} />
          <rect x="5" y="31" width="46" height="6.5" rx="2" fill={muted} />
          <rect x="9" y="14.5" width="22" height="2" rx="1" fill={accent} />
          <path d="M44 14.5l2 2 2-2" stroke={accent} strokeWidth="1.3" fill="none" strokeLinecap="round" />
        </>
      )}

      {id === 'reviews' && (
        <>
          <rect x="5" y="12" width="46" height="12" rx="2.5" fill={muted} stroke={accent} strokeWidth="1.1" />
          <circle cx="11" cy="18" r="2.8" fill={accent} />
          <rect x="17" y="15" width="18" height="2.2" rx="1" fill={accent} />
          <rect x="17" y="19.5" width="26" height="2" rx="1" fill={accent} opacity="0.45" />
          <rect x="5" y="27" width="46" height="11" rx="2.5" fill={muted} />
          <circle cx="11" cy="32.5" r="2.5" fill={accent} opacity="0.7" />
          <rect x="17" y="31" width="22" height="2.2" rx="1" fill={accent} opacity="0.55" />
        </>
      )}

      {id === 'blog_offers' && (
        <>
          <rect x="5" y="12" width="28" height="26" rx="2.5" fill={muted} stroke={accent} strokeWidth="1.1" />
          <rect x="8" y="15" width="22" height="10" rx="1.5" fill={accent} opacity="0.35" />
          <rect x="8" y="28" width="16" height="2.4" rx="1" fill={accent} />
          <rect x="8" y="32.5" width="20" height="2" rx="1" fill={accent} opacity="0.45" />
          <rect x="36" y="12" width="15" height="11.5" rx="2" fill={muted} />
          <rect x="36" y="26.5" width="15" height="11.5" rx="2" fill={muted} />
        </>
      )}

      {id === 'privacy_terms' && (
        <>
          <rect x="12" y="11" width="32" height="28" rx="2.5" fill={muted} stroke={accent} strokeWidth="1.1" />
          <path d="M28 15l5 2v4c0 3-2 5.2-5 6.4-3-1.2-5-3.4-5-6.4v-4l5-2z" fill={accent} opacity="0.85" />
          <rect x="18" y="30" width="20" height="2" rx="1" fill={accent} opacity="0.6" />
          <rect x="21" y="34" width="14" height="2" rx="1" fill={accent} opacity="0.45" />
        </>
      )}
    </svg>
  );
};

interface SectionBlockMiniDiagramProps {
  id: HomeSectionBlockId;
  enabled: boolean;
}

export const SectionBlockMiniDiagram: React.FC<SectionBlockMiniDiagramProps> = ({
  id,
  enabled,
}) => {
  const accent = enabled ? '#10B981' : '#71717A';
  const soft = enabled ? 'rgba(16, 185, 129, 0.2)' : 'rgba(113, 113, 122, 0.16)';

  return (
    <svg
      viewBox="0 0 52 34"
      className="w-[52px] h-[34px] shrink-0 rounded-lg border border-slate-200 dark:border-[#262626] bg-white dark:bg-[#09090B]"
      aria-hidden="true"
    >
      {id === 'announcement_bar' && (
        <>
          <rect x="3" y="4" width="46" height="8" rx="2" fill={accent} />
          <rect x="14" y="7" width="24" height="2" rx="1" fill="#09090B" />
          <rect x="3" y="16" width="46" height="14" rx="2" fill={soft} />
        </>
      )}

      {id === 'header_nav' && (
        <>
          <rect x="3" y="4" width="46" height="10" rx="2" fill={soft} stroke={accent} strokeWidth="1" />
          <circle cx="8" cy="9" r="2.2" fill={accent} />
          <rect x="14" y="8" width="8" height="2" rx="1" fill={accent} opacity="0.6" />
          <rect x="24" y="8" width="8" height="2" rx="1" fill={accent} opacity="0.6" />
          <rect x="38" y="6.8" width="8" height="4.4" rx="2" fill={accent} />
          <rect x="3" y="18" width="46" height="12" rx="2" fill={soft} opacity="0.5" />
        </>
      )}

      {id === 'hero_banner' && (
        <>
          <rect x="3" y="4" width="46" height="26" rx="3" fill={soft} stroke={accent} strokeWidth="1.1" />
          <rect x="7" y="9" width="20" height="3" rx="1.5" fill={accent} />
          <rect x="7" y="14" width="16" height="2" rx="1" fill={accent} opacity="0.55" />
          <rect x="7" y="19" width="12" height="5" rx="2.5" fill={accent} />
          <rect x="31" y="8" width="14" height="18" rx="2" fill={accent} opacity="0.3" />
        </>
      )}

      {id === 'trust_numbers' && (
        <>
          <rect x="3" y="8" width="13.5" height="18" rx="2" fill={soft} stroke={accent} strokeWidth="1" />
          <rect x="19.25" y="8" width="13.5" height="18" rx="2" fill={soft} stroke={accent} strokeWidth="1" />
          <rect x="35.5" y="8" width="13.5" height="18" rx="2" fill={soft} stroke={accent} strokeWidth="1" />
          <rect x="6" y="13" width="7.5" height="3" rx="1" fill={accent} />
          <rect x="22.25" y="13" width="7.5" height="3" rx="1" fill={accent} />
          <rect x="38.5" y="13" width="7.5" height="3" rx="1" fill={accent} />
        </>
      )}

      {id === 'services_products_grid' && (
        <>
          <rect x="4" y="4" width="20" height="12" rx="2" fill={soft} stroke={accent} strokeWidth="1" />
          <rect x="28" y="4" width="20" height="12" rx="2" fill={soft} stroke={accent} strokeWidth="1" />
          <rect x="4" y="18" width="20" height="12" rx="2" fill={soft} />
          <rect x="28" y="18" width="20" height="12" rx="2" fill={soft} />
          <rect x="7" y="11" width="10" height="2" rx="1" fill={accent} />
          <rect x="31" y="11" width="10" height="2" rx="1" fill={accent} />
        </>
      )}

      {id === 'about_story_split' && (
        <>
          <rect x="4" y="5" width="19" height="24" rx="2.5" fill={soft} stroke={accent} strokeWidth="1" />
          <circle cx="13.5" cy="14" r="3.5" fill={accent} opacity="0.7" />
          <rect x="27" y="7" width="18" height="3" rx="1.5" fill={accent} />
          <rect x="27" y="13" width="20" height="2" rx="1" fill={accent} opacity="0.5" />
          <rect x="27" y="18" width="16" height="2" rx="1" fill={accent} opacity="0.5" />
          <rect x="27" y="23" width="11" height="4" rx="2" fill={accent} opacity="0.8" />
        </>
      )}

      {id === 'pricing_offers_table' && (
        <>
          <rect x="4" y="7" width="13" height="22" rx="2" fill={soft} />
          <rect x="19.5" y="4" width="13" height="26" rx="2" fill={soft} stroke={accent} strokeWidth="1.2" />
          <rect x="35" y="7" width="13" height="22" rx="2" fill={soft} />
          <rect x="22" y="8" width="8" height="2.4" rx="1" fill={accent} />
          <rect x="22" y="23" width="8" height="3.5" rx="1.5" fill={accent} />
        </>
      )}

      {id === 'photo_gallery_grid' && (
        <>
          <rect x="4" y="5" width="13.5" height="11" rx="2" fill={soft} stroke={accent} strokeWidth="1" />
          <rect x="19.25" y="5" width="13.5" height="11" rx="2" fill={soft} />
          <rect x="34.5" y="5" width="13.5" height="11" rx="2" fill={soft} />
          <rect x="4" y="18" width="21" height="11" rx="2" fill={soft} />
          <rect x="27" y="18" width="21" height="11" rx="2" fill={soft} stroke={accent} strokeWidth="1" />
        </>
      )}

      {id === 'reviews_carousel' && (
        <>
          <rect x="6" y="6" width="40" height="22" rx="3" fill={soft} stroke={accent} strokeWidth="1" />
          <circle cx="14" cy="14" r="3" fill={accent} />
          <rect x="20" y="11" width="18" height="2.5" rx="1" fill={accent} />
          <rect x="20" y="16" width="22" height="2" rx="1" fill={accent} opacity="0.5" />
          <circle cx="22" cy="24" r="1.4" fill={accent} />
          <circle cx="26" cy="24" r="1.4" fill={accent} opacity="0.4" />
          <circle cx="30" cy="24" r="1.4" fill={accent} opacity="0.4" />
        </>
      )}

      {id === 'faq_accordion' && (
        <>
          <rect x="5" y="4" width="42" height="7" rx="2" fill={soft} stroke={accent} strokeWidth="1" />
          <rect x="5" y="13.5" width="42" height="7" rx="2" fill={soft} />
          <rect x="5" y="23" width="42" height="7" rx="2" fill={soft} />
          <rect x="9" y="6.6" width="18" height="2" rx="1" fill={accent} />
        </>
      )}

      {id === 'contact_map_form' && (
        <>
          <rect x="4" y="5" width="20" height="24" rx="2" fill={soft} stroke={accent} strokeWidth="1" />
          <circle cx="14" cy="15" r="3.2" fill={accent} />
          <rect x="27" y="6" width="21" height="5" rx="1.5" fill={soft} />
          <rect x="27" y="13" width="21" height="5" rx="1.5" fill={soft} />
          <rect x="27" y="21" width="13" height="6" rx="2" fill={accent} />
        </>
      )}

      {id === 'floating_whatsapp_call' && (
        <>
          <rect x="4" y="4" width="44" height="26" rx="3" fill={soft} opacity="0.5" />
          <rect x="8" y="9" width="22" height="2.5" rx="1" fill={accent} opacity="0.4" />
          <rect x="8" y="14" width="16" height="2" rx="1" fill={accent} opacity="0.3" />
          <circle cx="40" cy="22" r="5.5" fill={accent} />
          <path
            d="M38 22.3l1.3 1.3 2.7-2.7"
            stroke="#09090B"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}

      {id === 'footer_section' && (
        <>
          <rect x="3" y="4" width="46" height="10" rx="2" fill={soft} opacity="0.45" />
          <rect x="3" y="17" width="46" height="13" rx="2" fill={soft} stroke={accent} strokeWidth="1.1" />
          <rect x="7" y="21" width="11" height="2" rx="1" fill={accent} />
          <rect x="21" y="21" width="10" height="2" rx="1" fill={accent} opacity="0.6" />
          <rect x="34" y="21" width="11" height="2" rx="1" fill={accent} opacity="0.6" />
          <rect x="7" y="25.5" width="22" height="1.8" rx="0.9" fill={accent} opacity="0.45" />
        </>
      )}
    </svg>
  );
};
