import React, { useCallback, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Cpu,
  Layers,
  Moon,
  Sun,
  Zap,
} from 'lucide-react';
import { YOUBEEFORGE_INFO } from '../../data/portalOptions';
import type { IntakeTrackMode, PortalThemeMode } from '../../types/portal';
import { StudioLogo } from '../StudioLogo';

interface DiscoveryModeGatewayProps {
  theme: PortalThemeMode;
  hasExpressDraft: boolean;
  hasEnterpriseDraft: boolean;
  onToggleTheme: () => void;
  onBackToWelcome: () => void;
  onSelectTrack: (track: IntakeTrackMode) => void;
}

interface TiltState {
  rx: number;
  ry: number;
  gx: number;
  gy: number;
  active: boolean;
}

const IDLE_TILT: TiltState = { rx: 0, ry: 0, gx: 50, gy: 35, active: false };

interface Track3DCardProps {
  testId: string;
  enterClass: string;
  track: IntakeTrackMode;
  badgeText: string;
  title: string;
  description: string;
  specItems: string[];
  hasSavedDraft: boolean;
  footerRightText: string;
  onSelect: () => void;
}

const Track3DCard: React.FC<Track3DCardProps> = ({
  testId,
  enterClass,
  track,
  badgeText,
  title,
  description,
  specItems,
  hasSavedDraft,
  footerRightText,
  onSelect,
}) => {
  const [tilt, setTilt] = useState<TiltState>(IDLE_TILT);
  const cardRef = useRef<HTMLButtonElement | null>(null);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.pointerType !== 'mouse' || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      const ry = (px - 0.5) * 9.5;
      const rx = (0.5 - py) * 8;
      setTilt({
        rx,
        ry,
        gx: Math.round(px * 100),
        gy: Math.round(py * 100),
        active: true,
      });
    },
    []
  );

  const handlePointerLeave = useCallback(() => {
    setTilt(IDLE_TILT);
  }, []);

  const isExpress = track === 'express';
  const borderHover = isExpress
    ? 'hover:border-emerald-500/75 dark:hover:border-emerald-400/65'
    : 'hover:border-amber-500/75 dark:hover:border-amber-400/65';
  const sheenColor = isExpress
    ? 'rgba(16, 185, 129, 0.22)'
    : 'rgba(245, 158, 11, 0.22)';
  const edgeGlow = isExpress
    ? 'rgba(16, 185, 129, 0.5)'
    : 'rgba(245, 158, 11, 0.5)';

  return (
    <div
      className={`${enterClass} h-full min-h-0`}
      style={{ perspective: '1200px' }}
    >
      <button
        ref={cardRef}
        type="button"
        onClick={onSelect}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        data-testid={testId}
        style={{
          transform: tilt.active
            ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-3px)`
            : 'rotateX(0deg) rotateY(0deg) translateY(0px)',
          transformStyle: 'preserve-3d',
          transition: tilt.active
            ? 'transform 90ms ease-out, border-color 200ms ease, box-shadow 220ms ease'
            : 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1), border-color 200ms ease, box-shadow 220ms ease',
        }}
        className={`ybf-launchpad-carbon ybf-launchpad-brushed group relative w-full h-full min-h-0 rounded-2xl sm:rounded-3xl border border-slate-300/80 dark:border-white/[0.12] ${borderHover} text-left flex flex-col justify-between p-4 sm:p-7 lg:p-9 overflow-hidden active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 ${
          isExpress
            ? 'focus-visible:ring-emerald-500'
            : 'focus-visible:ring-amber-500'
        }`}
      >
        {/* Top metallic inner bevel highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-0 h-[1px]"
          style={{
            background: `linear-gradient(90deg, transparent, ${edgeGlow}, transparent)`,
          }}
        />

        {/* Cursor-reactive specular sheen layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0.35,
            background: `radial-gradient(circle 360px at ${tilt.gx}% ${tilt.gy}%, ${sheenColor}, transparent 68%)`,
          }}
        />

        {/* Architectural precision corner ticks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3 w-3 h-3 border-t border-r border-slate-400/35 dark:border-white/[0.16]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-3 w-3 h-3 border-b border-l border-slate-400/35 dark:border-white/[0.16]"
        />

        {/* Top row: 3D Icon + Isometric Emblem + Arrow */}
        <div
          className="relative z-10 flex items-start justify-between gap-3"
          style={{ transform: 'translateZ(20px)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${
                isExpress
                  ? 'bg-gradient-to-br from-emerald-400 to-cyan-600 text-black shadow-lg shadow-emerald-500/25'
                  : 'bg-gradient-to-br from-amber-400 to-amber-600 text-black shadow-lg shadow-amber-500/30'
              }`}
            >
              {isExpress ? (
                <Zap className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.4]" />
              ) : (
                <Cpu className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
              )}
            </div>
            <div className="min-w-0">
              <div
                className={`font-mono text-[10px] sm:text-[11px] font-bold tracking-[0.14em] uppercase truncate ${
                  isExpress
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {badgeText}
              </div>
              {hasSavedDraft && (
                <div
                  data-testid={`gateway-resume-dot-${track}`}
                  className="mt-1 inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300"
                >
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      isExpress ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                  />
                  <span>Resume Draft</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* 3D Isometric Emblem (Desktop & Tablet) */}
            <div className="hidden sm:block ybf-3d-emblem-float opacity-85 group-hover:opacity-100 transition-opacity">
              {isExpress ? (
                <svg
                  viewBox="0 0 84 64"
                  className="w-20 h-14 lg:w-24 lg:h-16"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="10"
                    y="12"
                    width="64"
                    height="40"
                    rx="7"
                    fill="rgba(16,185,129,0.1)"
                    stroke="#10B981"
                    strokeWidth="1.2"
                  />
                  <line
                    x1="10"
                    y1="22"
                    x2="74"
                    y2="22"
                    stroke="rgba(16,185,129,0.5)"
                    strokeWidth="1"
                  />
                  <rect
                    x="17"
                    y="28"
                    width="22"
                    height="17"
                    rx="3"
                    fill="rgba(6,182,212,0.18)"
                    stroke="#22D3EE"
                    strokeWidth="1"
                  />
                  <line
                    x1="45"
                    y1="31"
                    x2="66"
                    y2="31"
                    stroke="#6EE7B7"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <line
                    x1="45"
                    y1="38"
                    x2="61"
                    y2="38"
                    stroke="rgba(110,231,183,0.6)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <circle cx="17" cy="17" r="1.8" fill="#34D399" />
                  <circle cx="23" cy="17" r="1.8" fill="#22D3EE" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 84 64"
                  className="w-20 h-14 lg:w-24 lg:h-16"
                  fill="none"
                  aria-hidden="true"
                >
                  <polygon
                    points="42,5 76,20 42,35 8,20"
                    fill="rgba(245,158,11,0.16)"
                    stroke="#F59E0B"
                    strokeWidth="1.2"
                  />
                  <polygon
                    points="8,31 42,46 76,31"
                    fill="none"
                    stroke="rgba(129,140,248,0.65)"
                    strokeWidth="1.2"
                  />
                  <polygon
                    points="8,42 42,57 76,42"
                    fill="rgba(245,158,11,0.08)"
                    stroke="rgba(245,158,11,0.6)"
                    strokeWidth="1.2"
                  />
                  <circle cx="42" cy="20" r="3.5" fill="#FBBF24" />
                </svg>
              )}
            </div>

            <div
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-slate-100/90 dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.1] flex items-center justify-center text-slate-500 dark:text-zinc-400 transition-colors ${
                isExpress
                  ? 'group-hover:text-emerald-500 group-hover:border-emerald-500/45'
                  : 'group-hover:text-amber-500 group-hover:border-amber-500/45'
              }`}
            >
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>
        </div>

        {/* Center content */}
        <div
          className="relative z-10 my-auto py-2 sm:py-4 space-y-2 sm:space-y-3"
          style={{ transform: 'translateZ(28px)' }}
        >
          <h2
            className={`font-display text-lg sm:text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white transition-colors ${
              isExpress
                ? 'group-hover:text-emerald-600 dark:group-hover:text-emerald-400'
                : 'group-hover:text-amber-600 dark:group-hover:text-amber-400'
            }`}
          >
            {title}
          </h2>
          <p className="text-xs sm:text-sm lg:text-[15px] text-slate-600 dark:text-zinc-400 leading-snug sm:leading-relaxed max-w-lg line-clamp-2 sm:line-clamp-3">
            {description}
          </p>

          {/* Clean Spec Capabilities Strip */}
          <div className="pt-1 sm:pt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-xs font-mono text-slate-700 dark:text-zinc-300">
            {specItems.map((item, idx) => (
              <React.Fragment key={item}>
                <span className="whitespace-nowrap">{item}</span>
                {idx < specItems.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={
                      isExpress
                        ? 'text-emerald-500/70'
                        : 'text-amber-500/70'
                    }
                  >
                    ·
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Bottom metadata bar */}
        <div
          className="relative z-10 pt-2.5 sm:pt-4 border-t border-slate-200/80 dark:border-white/[0.09] flex items-center justify-between gap-2 text-[11px] sm:text-xs"
          style={{ transform: 'translateZ(18px)' }}
        >
          <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-zinc-400 truncate">
            <Layers
              className={`w-3.5 h-3.5 shrink-0 ${
                isExpress ? 'text-emerald-500' : 'text-amber-500'
              }`}
            />
            <span className="truncate">
              {hasSavedDraft
                ? 'Saved progress ready to continue'
                : isExpress
                ? 'Best for SMB websites & rapid launches'
                : 'Best for portals, SaaS & custom engineering'}
            </span>
          </span>
          <span
            className={`font-mono text-[11px] sm:text-xs font-semibold shrink-0 transition-transform duration-200 group-hover:translate-x-1 ${
              isExpress
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-amber-600 dark:text-amber-400'
            }`}
          >
            {footerRightText}
          </span>
        </div>
      </button>
    </div>
  );
};

export const DiscoveryModeGateway: React.FC<DiscoveryModeGatewayProps> = ({
  theme,
  hasExpressDraft,
  hasEnterpriseDraft,
  onToggleTheme,
  onBackToWelcome,
  onSelectTrack,
}) => {
  return (
    <div
      data-testid="discovery-mode-gateway"
      style={{ height: '100dvh', width: '100%', overflow: 'hidden' }}
      className="relative flex flex-col bg-slate-50 dark:bg-black text-slate-900 dark:text-zinc-100 select-none"
    >
      {/* Ambient Radial Lighting & Precision Technical Grid (Matches Homepage) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="ybf-welcome-ring absolute -top-36 left-1/2 -translate-x-1/2 w-[820px] h-[440px] rounded-full blur-[115px]"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(ellipse at center, rgba(16,185,129,0.16) 0%, rgba(245,158,11,0.15) 46%, transparent 72%)'
                : 'radial-gradient(ellipse at center, rgba(16,185,129,0.13) 0%, rgba(245,158,11,0.13) 46%, transparent 72%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.38] dark:opacity-[0.22]"
          style={{
            backgroundImage:
              theme === 'dark'
                ? 'linear-gradient(to right, rgba(255,255,255,0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.032) 1px, transparent 1px)'
                : 'linear-gradient(to right, rgba(15,23,42,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.04) 1px, transparent 1px)',
            backgroundSize: '42px 42px',
            maskImage:
              'radial-gradient(ellipse 80% 70% at 50% 42%, black 20%, transparent 85%)',
          }}
        />
      </div>

      {/* Slim Docked Top Bar with Icon-Only Back Button + YouBeeForge Lockup */}
      <header
        data-testid="gateway-top-bar"
        className="relative z-20 shrink-0 w-full border-b border-slate-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-black/80 backdrop-blur-xl"
      >
        <div className="w-full max-w-[94vw] xl:max-w-[1440px] mx-auto px-2 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToWelcome}
              data-testid="gateway-back-btn"
              aria-label="Back to Welcome Homepage"
              title="Back to Homepage"
              className="ybf-icon-btn h-9 w-9 rounded-xl bg-white/90 dark:bg-[#0E0E12] border border-slate-200/90 dark:border-white/[0.12] text-slate-700 dark:text-zinc-200 hover:border-amber-500/60 shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <StudioLogo
              logoDataUrl={null}
              companyName={YOUBEEFORGE_INFO.studioName}
              size="sm"
            />
            <div className="min-w-0">
              <div className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white leading-none truncate">
                {YOUBEEFORGE_INFO.studioName}
              </div>
              <div className="font-mono text-[10px] text-amber-600 dark:text-amber-400 tracking-wider uppercase truncate mt-0.5">
                Select Discovery Track
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden md:inline font-mono text-[11px] text-slate-500 dark:text-zinc-400">
              Dual-Track Specification Gateway
            </span>
            <button
              type="button"
              onClick={onToggleTheme}
              data-testid="gateway-theme-toggle-btn"
              aria-label={
                theme === 'dark' ? 'Switch to Light Mode' : 'Switch to OLED Dark Mode'
              }
              title={
                theme === 'dark' ? 'Switch to Light Mode' : 'Switch to OLED Dark Mode'
              }
              className="ybf-icon-btn h-9 w-9 rounded-xl bg-white/90 dark:bg-[#0E0E12] border border-slate-200/90 dark:border-white/[0.12] text-slate-700 dark:text-zinc-200 hover:border-amber-500/60"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main 50/50 Dual-Track 3D Cards Strictly Inside 100dvh */}
      <main className="relative z-10 flex-1 min-h-0 w-full max-w-[94vw] xl:max-w-[1440px] mx-auto px-2 sm:px-4 py-3 sm:py-6 lg:py-8 flex flex-col justify-center">
        <section
          aria-label="Choose specification intake track"
          className="w-full h-full max-h-[620px] min-h-0 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5 lg:gap-7"
        >
          <Track3DCard
            testId="gateway-card-express"
            enterClass="ybf-launchpad-card-enter-1"
            track="express"
            badgeText="5 STEPS · FAST TRACK"
            title="Express Discovery"
            description="Streamlined visual intake wizard tailored for small & medium businesses, rapid launches, calibrated palettes, and instant blueprint delivery."
            specItems={[
              'Visual Scope',
              'Smart Palettes',
              'Wireframe',
              'Instant Blueprint',
            ]}
            hasSavedDraft={hasExpressDraft}
            footerRightText={hasExpressDraft ? 'Resume Express →' : 'Start Express →'}
            onSelect={() => onSelectTrack('express')}
          />

          <Track3DCard
            testId="gateway-card-enterprise"
            enterClass="ybf-launchpad-card-enter-2"
            track="enterprise"
            badgeText="10 STEPS · FULL ARCHITECTURE"
            title="Enterprise Custom"
            description="Comprehensive 50-screen guided specification engine covering database design, authentication, third-party APIs, security compliance, and SLA handover."
            specItems={[
              '50 Guided Screens',
              'DB & Auth',
              'APIs & Security',
              'Full Technical Spec',
            ]}
            hasSavedDraft={hasEnterpriseDraft}
            footerRightText={
              hasEnterpriseDraft ? 'Resume Enterprise →' : 'Start Enterprise →'
            }
            onSelect={() => onSelectTrack('enterprise')}
          />
        </section>
      </main>

      {/* Compact Single-Line Footer Pinned Inside 100dvh */}
      <footer className="relative z-10 shrink-0 border-t border-slate-200/75 dark:border-white/[0.07] bg-white/60 dark:bg-black/60 backdrop-blur-md">
        <div className="w-full max-w-[94vw] xl:max-w-[1440px] mx-auto px-2 sm:px-4 h-10 sm:h-11 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] text-slate-500 dark:text-zinc-500">
          <div className="truncate">
            <span className="font-semibold text-slate-700 dark:text-zinc-300">
              {YOUBEEFORGE_INFO.studioName}
            </span>
            <span className="hidden sm:inline">
              {' '}
              · Independent drafts saved automatically per track
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 font-mono tabular-nums shrink-0">
            <a
              href={`tel:${YOUBEEFORGE_INFO.phone.replace(/\s+/g, '')}`}
              className="hover:text-amber-500 transition-colors"
            >
              {YOUBEEFORGE_INFO.phone}
            </a>
            <span className="hidden sm:inline">·</span>
            <a
              href={`mailto:${YOUBEEFORGE_INFO.email}`}
              className="hidden sm:inline hover:text-amber-500 transition-colors"
            >
              {YOUBEEFORGE_INFO.email}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
