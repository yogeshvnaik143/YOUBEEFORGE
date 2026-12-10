import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  FileEdit,
  Layers,
  Moon,
  Plus,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { YOUBEEFORGE_INFO } from '../../data/portalOptions';
import type { PortalThemeMode } from '../../types/portal';
import { StudioLogo } from '../StudioLogo';

interface ClientWelcomeLandingProps {
  theme: PortalThemeMode;
  hasSavedDraft: boolean;
  onToggleTheme: () => void;
  onSelectNewRequest: () => void;
  onSelectModifyRequest: () => void;
}

interface TiltState {
  rx: number;
  ry: number;
  gx: number;
  gy: number;
  active: boolean;
}

const IDLE_TILT: TiltState = { rx: 0, ry: 0, gx: 50, gy: 35, active: false };

interface Tactile3DCardProps {
  testId: string;
  enterClass: string;
  accent: 'amber' | 'emerald';
  indexLabel: string;
  title: string;
  description: string;
  footerLeftIcon: React.ReactNode;
  footerLeftText: string;
  footerRightText: string;
  emblemVariant: 'new' | 'modify';
  onClick: () => void;
}

const Tactile3DActionBlock: React.FC<Tactile3DCardProps> = ({
  testId,
  enterClass,
  accent,
  indexLabel,
  title,
  description,
  footerLeftIcon,
  footerLeftText,
  footerRightText,
  emblemVariant,
  onClick,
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

  const isAmber = accent === 'amber';
  const borderHover = isAmber
    ? 'hover:border-amber-500/75 dark:hover:border-amber-400/65'
    : 'hover:border-emerald-500/75 dark:hover:border-emerald-400/65';
  const sheenColor = isAmber
    ? 'rgba(245, 158, 11, 0.22)'
    : 'rgba(16, 185, 129, 0.22)';
  const edgeGlow = isAmber
    ? 'rgba(245, 158, 11, 0.45)'
    : 'rgba(16, 185, 129, 0.45)';

  return (
    <div
      className={`${enterClass} h-full min-h-0`}
      style={{ perspective: '1200px' }}
    >
      <button
        ref={cardRef}
        type="button"
        onClick={onClick}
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
        className={`ybf-launchpad-carbon ybf-launchpad-brushed group relative w-full h-full min-h-0 rounded-2xl sm:rounded-3xl border border-slate-300/80 dark:border-white/[0.12] ${borderHover} text-left flex flex-col justify-between p-4 sm:p-7 lg:p-9 overflow-hidden active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500`}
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
            background: `radial-gradient(circle 340px at ${tilt.gx}% ${tilt.gy}%, ${sheenColor}, transparent 68%)`,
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

        {/* Top row: 3D Icon + Floating 3D Geometric Vector Emblem + Arrow */}
        <div
          className="relative z-10 flex items-start justify-between gap-3"
          style={{ transform: 'translateZ(20px)' }}
        >
          <div
            className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${
              isAmber
                ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-black shadow-lg shadow-amber-500/30'
                : 'bg-gradient-to-br from-slate-800 to-slate-950 dark:from-[#161B1A] dark:to-[#0A0E0D] border border-emerald-500/40 text-emerald-400 shadow-lg shadow-emerald-500/15'
            }`}
          >
            {emblemVariant === 'new' ? (
              <Plus className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
            ) : (
              <FileEdit className="w-5 h-5 sm:w-6 sm:h-6" />
            )}
          </div>

          {/* 3D Isometric Wireframe Emblem (Desktop & Tablet visual depth anchor) */}
          <div className="hidden sm:flex items-center gap-3">
            <div className="ybf-3d-emblem-float opacity-85 group-hover:opacity-100 transition-opacity">
              {emblemVariant === 'new' ? (
                <svg
                  viewBox="0 0 84 64"
                  className="w-20 h-14 lg:w-24 lg:h-16"
                  fill="none"
                  aria-hidden="true"
                >
                  <polygon
                    points="42,6 76,22 42,38 8,22"
                    fill="rgba(245,158,11,0.16)"
                    stroke="#F59E0B"
                    strokeWidth="1.2"
                  />
                  <polygon
                    points="8,22 42,38 42,58 8,42"
                    fill="rgba(245,158,11,0.08)"
                    stroke="rgba(245,158,11,0.55)"
                    strokeWidth="1"
                  />
                  <polygon
                    points="76,22 42,38 42,58 76,42"
                    fill="rgba(16,185,129,0.12)"
                    stroke="rgba(245,158,11,0.45)"
                    strokeWidth="1"
                  />
                  <path
                    d="M42 15V29M35 22H49"
                    stroke="#FBBF24"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 84 64"
                  className="w-20 h-14 lg:w-24 lg:h-16"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="14"
                    y="10"
                    width="44"
                    height="36"
                    rx="6"
                    fill="rgba(16,185,129,0.1)"
                    stroke="#10B981"
                    strokeWidth="1.2"
                  />
                  <rect
                    x="24"
                    y="18"
                    width="44"
                    height="36"
                    rx="6"
                    fill="rgba(16,185,129,0.16)"
                    stroke="#34D399"
                    strokeWidth="1.2"
                  />
                  <line
                    x1="32"
                    y1="30"
                    x2="58"
                    y2="30"
                    stroke="#6EE7B7"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <line
                    x1="32"
                    y1="38"
                    x2="50"
                    y2="38"
                    stroke="rgba(110,231,183,0.65)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <circle cx="58" cy="44" r="4" fill="#10B981" />
                </svg>
              )}
            </div>

            <div
              className={`w-9 h-9 rounded-xl bg-slate-100/90 dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.1] flex items-center justify-center text-slate-500 dark:text-zinc-400 transition-colors ${
                isAmber
                  ? 'group-hover:text-amber-500 group-hover:border-amber-500/45'
                  : 'group-hover:text-emerald-500 group-hover:border-emerald-500/45'
              }`}
            >
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>

          <div
            className={`sm:hidden w-8 h-8 rounded-lg bg-slate-100/90 dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.1] flex items-center justify-center text-slate-500 dark:text-zinc-400 ${
              isAmber ? 'group-hover:text-amber-500' : 'group-hover:text-emerald-500'
            }`}
          >
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

        {/* Center content */}
        <div
          className="relative z-10 my-auto py-2 sm:py-4 space-y-1.5 sm:space-y-2.5"
          style={{ transform: 'translateZ(28px)' }}
        >
          <div
            className={`font-mono text-[10px] sm:text-xs font-semibold tracking-wider uppercase ${
              isAmber
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {indexLabel}
          </div>
          <h2
            className={`font-display text-lg sm:text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white transition-colors ${
              isAmber
                ? 'group-hover:text-amber-600 dark:group-hover:text-amber-400'
                : 'group-hover:text-emerald-600 dark:group-hover:text-emerald-400'
            }`}
          >
            {title}
          </h2>
          <p className="text-xs sm:text-sm lg:text-[15px] text-slate-600 dark:text-zinc-400 leading-snug sm:leading-relaxed max-w-lg line-clamp-2 sm:line-clamp-3">
            {description}
          </p>
        </div>

        {/* Bottom metadata bar */}
        <div
          className="relative z-10 pt-2.5 sm:pt-4 border-t border-slate-200/80 dark:border-white/[0.09] flex items-center justify-between gap-2 text-[11px] sm:text-xs"
          style={{ transform: 'translateZ(18px)' }}
        >
          <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-zinc-400 truncate">
            {footerLeftIcon}
            <span className="truncate">{footerLeftText}</span>
          </span>
          <span
            className={`font-mono text-[11px] sm:text-xs font-semibold shrink-0 transition-transform duration-200 group-hover:translate-x-1 ${
              isAmber
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {footerRightText}
          </span>
        </div>
      </button>
    </div>
  );
};

export const ClientWelcomeLanding: React.FC<ClientWelcomeLandingProps> = ({
  theme,
  hasSavedDraft,
  onToggleTheme,
  onSelectNewRequest,
  onSelectModifyRequest,
}) => {
  const [docked, setDocked] = useState<boolean>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (docked) return;
    const timer = window.setTimeout(() => {
      setDocked(true);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [docked]);

  return (
    <div
      data-testid="client-welcome-landing"
      data-welcome-docked={docked ? 'true' : 'false'}
      style={{ height: '100dvh', width: '100%', overflow: 'hidden' }}
      className="relative flex flex-col bg-slate-50 dark:bg-black text-slate-900 dark:text-zinc-100 select-none"
    >
      {/* Ambient Radial Lighting & Precision Technical Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="ybf-welcome-ring absolute -top-36 left-1/2 -translate-x-1/2 w-[820px] h-[440px] rounded-full blur-[115px] transition-opacity duration-700"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(ellipse at center, rgba(245,158,11,0.2) 0%, rgba(16,185,129,0.09) 46%, transparent 72%)'
                : 'radial-gradient(ellipse at center, rgba(245,158,11,0.16) 0%, rgba(16,185,129,0.07) 46%, transparent 72%)',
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

      {/* ====================================================================
          PHASE 1 (0–1500ms) -> PHASE 2 (DOCKED): MORPHING WELCOME HEADER BAR
         ==================================================================== */}
      <header
        data-testid="welcome-docked-header"
        style={{
          transition:
            'transform 640ms cubic-bezier(0.16, 1, 0.3, 1), opacity 500ms ease',
          transform: docked ? 'translate3d(0, 0, 0)' : 'translate3d(0, -16px, 0)',
          opacity: docked ? 1 : 0,
        }}
        className="relative z-20 shrink-0 w-full border-b border-slate-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-black/80 backdrop-blur-xl"
      >
        <div className="w-full max-w-[94vw] xl:max-w-[1440px] mx-auto px-2 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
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
                Client Specification Launchpad
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden md:inline font-mono text-[11px] text-slate-500 dark:text-zinc-400">
              Architect Your Digital Platform
            </span>
            <button
              type="button"
              onClick={onToggleTheme}
              data-testid="welcome-theme-toggle-btn"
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

      {/* Center Welcome Intro Overlay (0ms..1500ms) — shrinks upward smoothly to dock */}
      <div
        aria-hidden={docked}
        data-testid="welcome-intro-stage"
        style={{
          transition:
            'transform 660ms cubic-bezier(0.16, 1, 0.3, 1), opacity 520ms cubic-bezier(0.16, 1, 0.3, 1)',
          transform: docked
            ? 'translate3d(0, -44vh, 0) scale(0.56)'
            : 'translate3d(0, 0, 0) scale(1)',
          opacity: docked ? 0 : 1,
          pointerEvents: docked ? 'none' : 'auto',
        }}
        className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center"
      >
        <div className="flex items-center justify-center gap-4 sm:gap-7 mb-5">
          <div className="animate-ybf-line-left w-14 sm:w-28 h-[1px] bg-gradient-to-r from-transparent via-amber-500/80 to-amber-500" />
          <div className="ybf-welcome-emblem relative">
            <div
              aria-hidden="true"
              className="absolute -inset-4 rounded-3xl bg-amber-500/20 blur-2xl"
            />
            <div className="relative p-2 rounded-2xl bg-white/95 dark:bg-[#0D0D11] border border-slate-200 dark:border-white/[0.14] shadow-2xl">
              <StudioLogo
                logoDataUrl={null}
                companyName={YOUBEEFORGE_INFO.studioName}
                size="md"
              />
            </div>
          </div>
          <div className="animate-ybf-line-right w-14 sm:w-28 h-[1px] bg-gradient-to-l from-transparent via-amber-500/80 to-amber-500" />
        </div>

        <div className="ybf-welcome-hero-up space-y-2.5 max-w-2xl">
          <p className="font-mono text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-amber-600 dark:text-amber-400">
            {YOUBEEFORGE_INFO.studioName} · Engineering Portal
          </p>
          <h1
            className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.06]"
            style={{ textWrap: 'balance' }}
          >
            Architect Your Digital Platform
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 max-w-md mx-auto">
            Initializing 3D specification workspace...
          </p>
        </div>
      </div>

      {/* ====================================================================
          PHASE 2: FULL-WIDTH 50/50 3D ACTION BLOCKS (FITS STRICTLY IN 100dvh)
         ==================================================================== */}
      <main className="relative z-10 flex-1 min-h-0 w-full max-w-[94vw] xl:max-w-[1440px] mx-auto px-2 sm:px-4 py-3 sm:py-6 lg:py-8 flex flex-col justify-center">
        {docked && (
          <section
            aria-label="Client portal entry options"
            className="w-full h-full max-h-[620px] min-h-0 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5 lg:gap-7"
          >
            <Tactile3DActionBlock
              testId="welcome-card-new-request"
              enterClass="ybf-launchpad-card-enter-1"
              accent="amber"
              indexLabel="01 · Dual-Track Specification Gateway"
              title="Initiate New Request"
              description="Choose Express Discovery (5-step fast track) or Enterprise Custom (10-step full architecture) with calibrated palettes and instant 1200 DPI blueprint delivery."
              footerLeftIcon={
                <Layers className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              }
              footerLeftText={
                hasSavedDraft
                  ? 'Resume saved track draft or start fresh'
                  : 'Instant 1200 DPI blueprint PDF & cloud sync'
              }
              footerRightText="Choose Track →"
              emblemVariant="new"
              onClick={onSelectNewRequest}
            />

            <Tactile3DActionBlock
              testId="welcome-card-modify-request"
              enterClass="ybf-launchpad-card-enter-2"
              accent="emerald"
              indexLabel="02 · Self-Service Revision Portal"
              title="Modify Existing Request"
              description="Verify your Reference ID, registered email, and +91 mobile number to retrieve and push updates to an active cloud specification."
              footerLeftIcon={
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              }
              footerLeftText="3-factor credential verification"
              footerRightText="Verify & Edit →"
              emblemVariant="modify"
              onClick={onSelectModifyRequest}
            />
          </section>
        )}
      </main>

      {/* Compact Single-Line Footer Pinned Inside 100dvh */}
      <footer
        style={{
          transition: 'opacity 500ms ease',
          opacity: docked ? 1 : 0,
        }}
        className="relative z-10 shrink-0 border-t border-slate-200/75 dark:border-white/[0.07] bg-white/60 dark:bg-black/60 backdrop-blur-md"
      >
        <div className="w-full max-w-[94vw] xl:max-w-[1440px] mx-auto px-2 sm:px-4 h-10 sm:h-11 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] text-slate-500 dark:text-zinc-500">
          <div className="truncate">
            <span className="font-semibold text-slate-700 dark:text-zinc-300">
              {YOUBEEFORGE_INFO.studioName}
            </span>
            <span className="hidden sm:inline"> · {YOUBEEFORGE_INFO.tagline}</span>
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
