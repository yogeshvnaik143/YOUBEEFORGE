import React from 'react';
import type { VisualStyleId, WebsiteThemePreference } from '../../types/portal';

export const ThemeModeIllustration: React.FC<{
  mode: WebsiteThemePreference;
}> = ({ mode }) => {
  if (mode === 'dark') {
    return (
      <svg
        viewBox="0 0 120 68"
        className="w-full h-16 rounded-lg overflow-hidden border border-white/10"
        aria-hidden="true"
      >
        <rect width="120" height="68" fill="#050507" />
        <rect x="0" y="0" width="120" height="12" fill="#111116" />
        <circle cx="9" cy="6" r="2" fill="#F59E0B" />
        <rect x="16" y="4.5" width="22" height="3" rx="1.5" fill="#E4E4E7" />
        <rect x="92" y="4" width="20" height="4" rx="2" fill="#F59E0B" />
        <rect x="10" y="20" width="54" height="5" rx="2" fill="#FFFFFF" />
        <rect x="10" y="28" width="42" height="3" rx="1.5" fill="#71717A" />
        <rect x="10" y="36" width="24" height="7" rx="3" fill="#F59E0B" />
        <rect
          x="74"
          y="18"
          width="36"
          height="26"
          rx="4"
          fill="#141419"
          stroke="#27272A"
        />
        <circle cx="92" cy="31" r="7" fill="#F59E0B" fillOpacity="0.25" />
        <rect x="10" y="50" width="30" height="12" rx="3" fill="#141419" />
        <rect x="45" y="50" width="30" height="12" rx="3" fill="#141419" />
        <rect x="80" y="50" width="30" height="12" rx="3" fill="#141419" />
      </svg>
    );
  }

  if (mode === 'light') {
    return (
      <svg
        viewBox="0 0 120 68"
        className="w-full h-16 rounded-lg overflow-hidden border border-slate-200 dark:border-zinc-700"
        aria-hidden="true"
      >
        <rect width="120" height="68" fill="#F8FAFC" />
        <rect width="120" height="12" fill="#FFFFFF" />
        <line x1="0" y1="12" x2="120" y2="12" stroke="#E2E8F0" />
        <circle cx="9" cy="6" r="2" fill="#2563EB" />
        <rect x="16" y="4.5" width="22" height="3" rx="1.5" fill="#0F172A" />
        <rect x="92" y="4" width="20" height="4" rx="2" fill="#2563EB" />
        <rect x="10" y="20" width="54" height="5" rx="2" fill="#0F172A" />
        <rect x="10" y="28" width="42" height="3" rx="1.5" fill="#64748B" />
        <rect x="10" y="36" width="24" height="7" rx="3" fill="#2563EB" />
        <rect
          x="74"
          y="18"
          width="36"
          height="26"
          rx="4"
          fill="#FFFFFF"
          stroke="#CBD5E1"
        />
        <circle cx="92" cy="31" r="7" fill="#2563EB" fillOpacity="0.18" />
        <rect
          x="10"
          y="50"
          width="30"
          height="12"
          rx="3"
          fill="#FFFFFF"
          stroke="#E2E8F0"
        />
        <rect
          x="45"
          y="50"
          width="30"
          height="12"
          rx="3"
          fill="#FFFFFF"
          stroke="#E2E8F0"
        />
        <rect
          x="80"
          y="50"
          width="30"
          height="12"
          rx="3"
          fill="#FFFFFF"
          stroke="#E2E8F0"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 120 68"
      className="w-full h-16 rounded-lg overflow-hidden border border-amber-500/30"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="60" height="68" fill="#09090B" />
      <rect x="8" y="18" width="42" height="5" rx="2" fill="#FFFFFF" />
      <rect x="8" y="27" width="32" height="3" rx="1.5" fill="#71717A" />
      <rect x="8" y="36" width="22" height="7" rx="3" fill="#F59E0B" />
      <rect x="8" y="50" width="44" height="10" rx="3" fill="#18181B" />
      <rect x="60" y="0" width="60" height="68" fill="#F8FAFC" />
      <rect x="68" y="18" width="42" height="5" rx="2" fill="#0F172A" />
      <rect x="68" y="27" width="32" height="3" rx="1.5" fill="#64748B" />
      <rect x="68" y="36" width="22" height="7" rx="3" fill="#2563EB" />
      <rect
        x="68"
        y="50"
        width="44"
        height="10"
        rx="3"
        fill="#FFFFFF"
        stroke="#CBD5E1"
      />
      <line x1="60" y1="0" x2="60" y2="68" stroke="#F59E0B" strokeWidth="1.5" />
      <circle cx="60" cy="10" r="5" fill="#F59E0B" />
    </svg>
  );
};

export const VisualStyleIllustration: React.FC<{
  styleId: VisualStyleId;
  primary: string;
  accent: string;
}> = ({ styleId, primary, accent }) => {
  switch (styleId) {
    case 'glassmorphism':
      return (
        <svg viewBox="0 0 110 56" className="w-full h-14 rounded-lg" aria-hidden="true">
          <rect width="110" height="56" rx="8" fill="#0B1120" />
          <circle cx="32" cy="24" r="18" fill={primary} fillOpacity="0.65" />
          <circle cx="80" cy="36" r="16" fill={accent} fillOpacity="0.55" />
          <rect
            x="16"
            y="10"
            width="78"
            height="36"
            rx="8"
            fill="#FFFFFF"
            fillOpacity="0.14"
            stroke="#FFFFFF"
            strokeOpacity="0.38"
          />
          <rect x="26" y="19" width="34" height="4" rx="2" fill="#FFFFFF" />
          <rect x="26" y="27" width="52" height="3" rx="1.5" fill="#E2E8F0" fillOpacity="0.8" />
          <rect x="26" y="34" width="22" height="5" rx="2.5" fill={primary} />
        </svg>
      );

    case 'matte_3d_tactile':
      return (
        <svg viewBox="0 0 110 56" className="w-full h-14 rounded-lg" aria-hidden="true">
          <rect width="110" height="56" rx="8" fill="#09090D" />
          <rect x="14" y="12" width="82" height="36" rx="8" fill="#000000" fillOpacity="0.65" />
          <rect
            x="12"
            y="8"
            width="82"
            height="36"
            rx="8"
            fill="#16161D"
            stroke="#3F3F46"
            strokeWidth="1.2"
          />
          <line x1="20" y1="9" x2="86" y2="9" stroke={primary} strokeOpacity="0.7" strokeWidth="1.2" />
          <rect x="22" y="17" width="26" height="4" rx="2" fill="#F4F4F5" />
          <rect x="22" y="25" width="42" height="3" rx="1.5" fill="#71717A" />
          <rect x="72" y="16" width="14" height="14" rx="4" fill={primary} fillOpacity="0.9" />
        </svg>
      );

    case 'neumorphic_depth':
      return (
        <svg viewBox="0 0 110 56" className="w-full h-14 rounded-lg" aria-hidden="true">
          <rect width="110" height="56" rx="8" fill="#E2E8F0" />
          <rect x="15" y="11" width="36" height="34" rx="10" fill="#E2E8F0" stroke="#FFFFFF" strokeWidth="1.5" />
          <rect x="17" y="13" width="34" height="32" rx="9" fill="#ECF0F5" stroke="#CBD5E1" strokeWidth="1" />
          <circle cx="33" cy="28" r="7" fill={primary} fillOpacity="0.88" />
          <rect x="60" y="14" width="36" height="12" rx="6" fill="#ECF0F5" stroke="#FFFFFF" strokeWidth="1.2" />
          <rect x="66" y="18.5" width="24" height="3" rx="1.5" fill="#334155" />
          <rect x="60" y="32" width="36" height="12" rx="6" fill="#D5DEE9" stroke="#CBD5E1" />
          <rect x="68" y="36.5" width="20" height="3" rx="1.5" fill={accent} />
        </svg>
      );

    case 'bento_modular_grid':
      return (
        <svg viewBox="0 0 110 56" className="w-full h-14 rounded-lg" aria-hidden="true">
          <rect width="110" height="56" rx="8" fill="#0B0F19" />
          <rect x="8" y="8" width="46" height="24" rx="5" fill={primary} fillOpacity="0.22" stroke={primary} strokeWidth="1" />
          <rect x="58" y="8" width="44" height="15" rx="5" fill="#182132" stroke="#2D3A52" />
          <rect x="58" y="27" width="44" height="21" rx="5" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="1" />
          <rect x="8" y="36" width="21" height="12" rx="4" fill="#182132" />
          <rect x="33" y="36" width="21" height="12" rx="4" fill="#182132" />
        </svg>
      );

    case 'editorial_grid':
      return (
        <svg viewBox="0 0 110 56" className="w-full h-14 rounded-lg" aria-hidden="true">
          <rect width="110" height="56" rx="8" fill="#0F172A" />
          <line x1="36" y1="0" x2="36" y2="56" stroke="#FFFFFF" strokeOpacity="0.16" />
          <line x1="74" y1="0" x2="74" y2="56" stroke="#FFFFFF" strokeOpacity="0.16" />
          <line x1="0" y1="22" x2="110" y2="22" stroke="#FFFFFF" strokeOpacity="0.16" />
          <rect x="8" y="7" width="20" height="8" rx="1" fill={primary} />
          <rect x="42" y="8" width="26" height="4" rx="1" fill="#F8FAFC" />
          <rect x="8" y="29" width="22" height="18" rx="1" fill="#1E293B" />
          <rect x="42" y="29" width="26" height="18" rx="1" fill={accent} fillOpacity="0.32" />
          <rect x="80" y="29" width="22" height="18" rx="1" fill="#1E293B" />
        </svg>
      );

    case 'technical_blueprint':
      return (
        <svg viewBox="0 0 110 56" className="w-full h-14 rounded-lg" aria-hidden="true">
          <rect width="110" height="56" rx="8" fill="#071529" />
          <path
            d="M0 14H110M0 28H110M0 42H110M22 0V56M44 0V56M66 0V56M88 0V56"
            stroke="#38BDF8"
            strokeOpacity="0.2"
            strokeWidth="0.7"
          />
          <rect x="16" y="12" width="46" height="30" fill="none" stroke={primary} strokeWidth="1.2" strokeDasharray="3 2" />
          <circle cx="80" cy="27" r="11" fill="none" stroke={accent} strokeWidth="1.2" />
          <line x1="80" y1="12" x2="80" y2="42" stroke={accent} strokeOpacity="0.6" strokeWidth="0.8" />
          <line x1="65" y1="27" x2="95" y2="27" stroke={accent} strokeOpacity="0.6" strokeWidth="0.8" />
        </svg>
      );

    case 'mesh_gradient':
      return (
        <svg viewBox="0 0 110 56" className="w-full h-14 rounded-lg" aria-hidden="true">
          <defs>
            <radialGradient id="mesh-g1-v2" cx="25%" cy="30%" r="65%">
              <stop offset="0%" stopColor={primary} stopOpacity="0.85" />
              <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="mesh-g2-v2" cx="80%" cy="75%" r="60%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.8" />
              <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="110" height="56" rx="8" fill="#09090B" />
          <rect width="110" height="56" rx="8" fill="url(#mesh-g1-v2)" />
          <rect width="110" height="56" rx="8" fill="url(#mesh-g2-v2)" />
          <rect x="16" y="18" width="46" height="5" rx="2.5" fill="#FFFFFF" />
          <rect x="16" y="28" width="30" height="3" rx="1.5" fill="#E4E4E7" fillOpacity="0.8" />
        </svg>
      );

    case 'clay_soft_3d':
      return (
        <svg viewBox="0 0 110 56" className="w-full h-14 rounded-lg" aria-hidden="true">
          <rect width="110" height="56" rx="8" fill="#F3F0FF" />
          <rect x="14" y="12" width="42" height="32" rx="14" fill={primary} />
          <rect x="18" y="15" width="32" height="7" rx="3.5" fill="#FFFFFF" fillOpacity="0.32" />
          <circle cx="78" cy="28" r="14" fill={accent} />
          <circle cx="74" cy="23" r="4.5" fill="#FFFFFF" fillOpacity="0.35" />
        </svg>
      );

    case 'luxury_metallic_foil':
      return (
        <svg viewBox="0 0 110 56" className="w-full h-14 rounded-lg" aria-hidden="true">
          <defs>
            <linearGradient id="foil-gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="50%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
          </defs>
          <rect width="110" height="56" rx="8" fill="#090807" />
          <rect x="10" y="8" width="90" height="40" rx="5" fill="#12100E" stroke="url(#foil-gold)" strokeWidth="1.4" />
          <rect x="20" y="19" width="40" height="4" rx="2" fill="url(#foil-gold)" />
          <rect x="20" y="28" width="26" height="2.5" rx="1" fill="#A1A1AA" />
          <polygon points="82,18 90,28 82,38 74,28" fill="url(#foil-gold)" fillOpacity="0.85" />
        </svg>
      );

    case 'organic_paper_grain':
      return (
        <svg viewBox="0 0 110 56" className="w-full h-14 rounded-lg" aria-hidden="true">
          <rect width="110" height="56" rx="8" fill="#F6F1E7" />
          <rect x="10" y="10" width="90" height="36" rx="4" fill="#FCF9F2" stroke="#D6C8B4" />
          <circle cx="28" cy="28" r="9" fill={primary} fillOpacity="0.22" />
          <path d="M24 31C26 24 31 21 34 22C33 27 29 31 24 31Z" fill={primary} />
          <rect x="44" y="19" width="42" height="4" rx="2" fill="#3F3326" />
          <rect x="44" y="27" width="32" height="3" rx="1.5" fill="#8C7A65" />
          <rect x="44" y="34" width="20" height="4" rx="2" fill={accent} />
        </svg>
      );

    case 'brutalist_border':
      return (
        <svg viewBox="0 0 110 56" className="w-full h-14 rounded-lg" aria-hidden="true">
          <rect width="110" height="56" rx="4" fill="#FAFAFA" />
          <rect x="18" y="14" width="76" height="32" fill="#09090B" />
          <rect
            x="14"
            y="10"
            width="76"
            height="32"
            fill={primary}
            stroke="#09090B"
            strokeWidth="2.5"
          />
          <rect x="22" y="18" width="38" height="5" fill="#09090B" />
          <rect x="22" y="27" width="24" height="7" fill="#FFFFFF" stroke="#09090B" strokeWidth="1.5" />
        </svg>
      );

    case 'isometric_3d':
      return (
        <svg viewBox="0 0 110 56" className="w-full h-14 rounded-lg" aria-hidden="true">
          <rect width="110" height="56" rx="8" fill="#0A0F1E" />
          <polygon points="55,9 82,22 55,34 28,22" fill={primary} />
          <polygon points="28,22 55,34 55,49 28,37" fill={accent} fillOpacity="0.88" />
          <polygon points="82,22 55,34 55,49 82,37" fill="#1E293B" />
          <circle cx="20" cy="15" r="3" fill={accent} />
          <circle cx="92" cy="40" r="4" fill={primary} fillOpacity="0.5" />
        </svg>
      );

    case 'darkroom_cinematic':
      return (
        <svg viewBox="0 0 110 56" className="w-full h-14 rounded-lg" aria-hidden="true">
          <defs>
            <radialGradient id="spot-beam" cx="50%" cy="10%" r="75%">
              <stop offset="0%" stopColor={primary} stopOpacity="0.55" />
              <stop offset="100%" stopColor="#040406" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="110" height="56" rx="8" fill="#040406" />
          <rect width="110" height="56" rx="8" fill="url(#spot-beam)" />
          <rect x="25" y="17" width="60" height="22" rx="4" fill="#111116" stroke="#27272A" />
          <rect x="33" y="24" width="44" height="4" rx="2" fill="#FFFFFF" />
          <rect x="43" y="31" width="24" height="2.5" rx="1" fill={primary} />
        </svg>
      );

    case 'high_chroma_startup':
      return (
        <svg viewBox="0 0 110 56" className="w-full h-14 rounded-lg" aria-hidden="true">
          <defs>
            <linearGradient id="chroma-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={primary} />
              <stop offset="100%" stopColor={accent} />
            </linearGradient>
          </defs>
          <rect width="110" height="56" rx="8" fill="url(#chroma-grad)" />
          <rect x="14" y="12" width="82" height="32" rx="8" fill="#FFFFFF" fillOpacity="0.92" />
          <rect x="22" y="19" width="38" height="5" rx="2.5" fill="#0F172A" />
          <rect x="22" y="28" width="26" height="8" rx="4" fill={primary} />
          <circle cx="80" cy="28" r="8" fill={accent} fillOpacity="0.28" />
        </svg>
      );

    case 'minimalist_monochrome':
    default:
      return (
        <svg viewBox="0 0 110 56" className="w-full h-14 rounded-lg" aria-hidden="true">
          <rect width="110" height="56" rx="8" fill="#09090B" />
          <rect x="14" y="13" width="48" height="5" rx="1.5" fill="#FAFAFA" />
          <rect x="14" y="22" width="34" height="3" rx="1" fill="#71717A" />
          <line x1="14" y1="33" x2="96" y2="33" stroke="#27272A" />
          <rect x="14" y="39" width="24" height="7" rx="2" fill="#FAFAFA" />
          <circle cx="88" cy="18" r="4" fill={primary} />
        </svg>
      );
  }
};
