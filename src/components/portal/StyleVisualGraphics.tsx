import React from 'react';
import type {
  CornerStyleId,
  VisualStyleId,
  WebsiteThemePreference,
} from '../../types/portal';

interface ThemeMockupGraphicProps {
  mode: WebsiteThemePreference;
  active: boolean;
}

export const ThemeMockupGraphic: React.FC<ThemeMockupGraphicProps> = ({
  mode,
  active,
}) => {
  const accent = active ? '#F59E0B' : '#94A3B8';

  if (mode === 'light') {
    return (
      <svg
        viewBox="0 0 120 72"
        className="w-full h-[76px] rounded-xl border border-slate-200 dark:border-[#262626]"
        aria-hidden="true"
      >
        <rect width="120" height="72" rx="10" fill="#F8FAFC" />
        <rect x="0" y="0" width="120" height="14" fill="#FFFFFF" />
        <line x1="0" y1="14" x2="120" y2="14" stroke="#E2E8F0" strokeWidth="1" />
        <circle cx="9" cy="7" r="2.2" fill="#CBD5E1" />
        <rect x="15" y="5.5" width="22" height="3" rx="1.5" fill="#0F172A" />
        <rect x="92" y="5" width="20" height="4" rx="2" fill={accent} />

        <rect x="10" y="21" width="52" height="5" rx="2" fill="#0F172A" />
        <rect x="10" y="29" width="40" height="3" rx="1.5" fill="#64748B" />
        <rect x="10" y="36" width="24" height="7" rx="3.5" fill={accent} />

        <rect
          x="74"
          y="21"
          width="36"
          height="22"
          rx="5"
          fill="#FFFFFF"
          stroke="#E2E8F0"
          strokeWidth="1"
        />
        <circle cx="92" cy="30" r="4.5" fill="#FDE68A" />
        <path d="M80 39l6-6 5 4 4-3 9 5H80z" fill="#CBD5E1" />

        <rect x="10" y="50" width="46" height="14" rx="4" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="64" y="50" width="46" height="14" rx="4" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="15" y="55" width="20" height="3" rx="1.5" fill="#334155" />
        <rect x="69" y="55" width="20" height="3" rx="1.5" fill="#334155" />
      </svg>
    );
  }

  if (mode === 'dark') {
    return (
      <svg
        viewBox="0 0 120 72"
        className="w-full h-[76px] rounded-xl border border-slate-300 dark:border-[#262626]"
        aria-hidden="true"
      >
        <rect width="120" height="72" rx="10" fill="#050505" />
        <rect x="0" y="0" width="120" height="14" fill="#0E0E10" />
        <line x1="0" y1="14" x2="120" y2="14" stroke="#222225" strokeWidth="1" />
        <circle cx="9" cy="7" r="2.2" fill="#3F3F46" />
        <rect x="15" y="5.5" width="22" height="3" rx="1.5" fill="#F4F4F5" />
        <rect x="92" y="5" width="20" height="4" rx="2" fill={accent} />

        <rect x="10" y="21" width="52" height="5" rx="2" fill="#FFFFFF" />
        <rect x="10" y="29" width="40" height="3" rx="1.5" fill="#71717A" />
        <rect x="10" y="36" width="24" height="7" rx="3.5" fill={accent} />

        <rect
          x="74"
          y="21"
          width="36"
          height="22"
          rx="5"
          fill="#121214"
          stroke="#27272A"
          strokeWidth="1"
        />
        <circle cx="92" cy="30" r="4.5" fill="#F59E0B" fillOpacity="0.35" />
        <path d="M80 39l6-6 5 4 4-3 9 5H80z" fill="#3F3F46" />

        <rect x="10" y="50" width="46" height="14" rx="4" fill="#111113" stroke="#27272A" />
        <rect x="64" y="50" width="46" height="14" rx="4" fill="#111113" stroke="#27272A" />
        <rect x="15" y="55" width="20" height="3" rx="1.5" fill="#D4D4D8" />
        <rect x="69" y="55" width="20" height="3" rx="1.5" fill="#D4D4D8" />
      </svg>
    );
  }

  // Split Day + Night preview
  return (
    <svg
      viewBox="0 0 120 72"
      className="w-full h-[76px] rounded-xl border border-slate-200 dark:border-[#262626]"
      aria-hidden="true"
    >
      {/* Left Light Half */}
      <rect x="0" y="0" width="60" height="72" fill="#F8FAFC" />
      <rect x="0" y="0" width="60" height="14" fill="#FFFFFF" />
      <line x1="0" y1="14" x2="60" y2="14" stroke="#E2E8F0" strokeWidth="1" />
      <rect x="8" y="5.5" width="18" height="3" rx="1.5" fill="#0F172A" />
      <rect x="8" y="21" width="40" height="4.5" rx="2" fill="#0F172A" />
      <rect x="8" y="29" width="32" height="3" rx="1.5" fill="#64748B" />
      <rect x="8" y="36" width="24" height="7" rx="3.5" fill={accent} />
      <rect x="8" y="50" width="44" height="14" rx="4" fill="#FFFFFF" stroke="#E2E8F0" />

      {/* Right Dark Half */}
      <rect x="60" y="0" width="60" height="72" fill="#050505" />
      <rect x="60" y="0" width="60" height="14" fill="#111113" />
      <line x1="60" y1="14" x2="120" y2="14" stroke="#27272A" strokeWidth="1" />
      <rect x="92" y="5" width="20" height="4" rx="2" fill={accent} />
      <rect x="68" y="21" width="40" height="4.5" rx="2" fill="#FFFFFF" />
      <rect x="68" y="29" width="32" height="3" rx="1.5" fill="#71717A" />
      <rect x="68" y="36" width="24" height="7" rx="3.5" fill={accent} />
      <rect x="68" y="50" width="44" height="14" rx="4" fill="#121214" stroke="#27272A" />

      {/* Center split seam with toggle knob */}
      <line x1="60" y1="0" x2="60" y2="72" stroke="#F59E0B" strokeWidth="1.5" />
      <circle cx="60" cy="36" r="7" fill="#F59E0B" />
      <circle cx="58" cy="36" r="2.2" fill="#FFFFFF" />
      <path d="M62.5 33.8a2.3 2.3 0 100 4.4 1.8 1.8 0 010-4.4z" fill="#09090B" />
    </svg>
  );
};

interface VisualStyleIllustrationProps {
  id: VisualStyleId;
  active: boolean;
}

export const VisualStyleIllustration: React.FC<VisualStyleIllustrationProps> = ({
  id,
  active,
}) => {
  const stroke = active ? '#10B981' : '#F59E0B';
  const softFill = active ? 'rgba(16, 185, 129, 0.16)' : 'rgba(245, 158, 11, 0.14)';

  switch (id) {
    case 'real_business_photos':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="11" fill={softFill} />
          <path
            d="M12 19a3 3 0 013-3h3l2-3h8l2 3h3a3 3 0 013 3v13a3 3 0 01-3 3H15a3 3 0 01-3-3V19z"
            fill="none"
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="25.5" r="5" fill="none" stroke={stroke} strokeWidth="2.2" />
          <circle cx="31.5" cy="20.5" r="1.3" fill={stroke} />
        </svg>
      );
    case 'stock_photos':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="11" fill={softFill} />
          <rect
            x="11"
            y="13"
            width="26"
            height="22"
            rx="3.5"
            fill="none"
            stroke={stroke}
            strokeWidth="2.2"
          />
          <circle cx="19" cy="20" r="2.6" fill={stroke} />
          <path
            d="M12 31l7-7 5 5 4-4 8 6"
            fill="none"
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case '3d_graphics_icons':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="11" fill={softFill} />
          <path
            d="M24 11l12 6.5v13L24 37l-12-6.5v-13L24 11z"
            fill="none"
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M12 17.5L24 24l12-6.5" fill="none" stroke={stroke} strokeWidth="2" />
          <path d="M24 24v13" fill="none" stroke={stroke} strokeWidth="2" />
          <path d="M24 11l12 6.5-12 6.5-12-6.5L24 11z" fill={stroke} fillOpacity="0.22" />
        </svg>
      );
    case 'flat_minimal_illustrations':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="11" fill={softFill} />
          <circle cx="19" cy="22" r="7" fill={stroke} fillOpacity="0.24" stroke={stroke} strokeWidth="2" />
          <rect
            x="22"
            y="19"
            width="14"
            height="14"
            rx="2.5"
            fill="none"
            stroke={stroke}
            strokeWidth="2.2"
          />
          <path d="M13 35h22" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'indian_festive_touch':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="11" fill={softFill} />
          {/* Traditional lotus / diya geometric motif */}
          <path
            d="M24 12c3.5 4.2 5 8.5 0 13-5-4.5-3.5-8.8 0-13z"
            fill={stroke}
            fillOpacity="0.28"
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M24 25c-4.8-1.8-9.5-1-11.5 2.5 3.5 2.5 7.8 2 11.5-2.5z"
            fill="none"
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M24 25c4.8-1.8 9.5-1 11.5 2.5-3.5 2.5-7.8 2-11.5-2.5z"
            fill="none"
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M15 31h18c-1.8 3.2-5 5-9 5s-7.2-1.8-9-5z"
            fill="none"
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'clean_glass_cards':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="11" fill={softFill} />
          <rect
            x="16"
            y="12"
            width="20"
            height="18"
            rx="4"
            fill="none"
            stroke={stroke}
            strokeWidth="1.8"
            strokeOpacity="0.55"
          />
          <rect
            x="11"
            y="18"
            width="22"
            height="18"
            rx="4.5"
            fill={stroke}
            fillOpacity="0.2"
            stroke={stroke}
            strokeWidth="2.2"
          />
          <line x1="15" y1="24" x2="27" y2="24" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <line x1="15" y1="29" x2="23" y2="29" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
};

interface CornerStyleGraphicProps {
  id: CornerStyleId;
  active: boolean;
}

export const CornerStyleGraphic: React.FC<CornerStyleGraphicProps> = ({
  id,
  active,
}) => {
  const rxCard = id === 'sharp_formal' ? 2 : id === 'soft_rounded' ? 8 : 13;
  const rxBtn = id === 'sharp_formal' ? 2 : id === 'soft_rounded' ? 6 : 11;
  const fill = active ? '#F59E0B' : '#94A3B8';

  return (
    <svg viewBox="0 0 112 48" className="w-full h-12" aria-hidden="true">
      <rect
        x="2"
        y="4"
        width="56"
        height="40"
        rx={rxCard}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeOpacity="0.45"
      />
      <rect x="10" y="14" width="28" height="4" rx="2" fill="currentColor" fillOpacity="0.5" />
      <rect x="10" y="23" width="38" height="3" rx="1.5" fill="currentColor" fillOpacity="0.25" />

      <rect x="66" y="13" width="44" height="22" rx={rxBtn} fill={fill} />
      <rect
        x="76"
        y="22.5"
        width="24"
        height="3.2"
        rx="1.6"
        fill={active ? '#09090B' : '#FFFFFF'}
      />
    </svg>
  );
};
