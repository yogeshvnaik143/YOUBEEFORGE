import React from 'react';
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

export const ClientWelcomeLanding: React.FC<ClientWelcomeLandingProps> = ({
  theme,
  hasSavedDraft,
  onToggleTheme,
  onSelectNewRequest,
  onSelectModifyRequest,
}) => {
  return (
    <div
      data-testid="client-welcome-landing"
      className="min-h-screen flex flex-col bg-slate-50 dark:bg-black text-slate-900 dark:text-zinc-100 relative overflow-hidden"
    >
      {/* Ambient Radial Architectural Glow Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div
          className="ybf-welcome-ring absolute -top-44 left-1/2 -translate-x-1/2 w-[780px] h-[460px] rounded-full blur-[110px]"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(ellipse at center, rgba(245,158,11,0.18) 0%, rgba(16,185,129,0.08) 45%, transparent 72%)'
                : 'radial-gradient(ellipse at center, rgba(245,158,11,0.15) 0%, rgba(16,185,129,0.06) 45%, transparent 72%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.35] dark:opacity-[0.22]"
          style={{
            backgroundImage:
              theme === 'dark'
                ? 'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)'
                : 'linear-gradient(to right, rgba(15,23,42,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.04) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            maskImage:
              'radial-gradient(ellipse 70% 60% at 50% 28%, black 15%, transparent 80%)',
          }}
        />
      </div>

      {/* Minimalist Top Bar (Brand + Icon-Only Theme Toggle) */}
      <header className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <StudioLogo
            logoDataUrl={null}
            companyName={YOUBEEFORGE_INFO.studioName}
            size="sm"
          />
          <span className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
            {YOUBEEFORGE_INFO.studioName}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          data-testid="welcome-theme-toggle-btn"
          aria-label={
            theme === 'dark' ? 'Switch to Light Mode' : 'Switch to OLED Dark Mode'
          }
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to OLED Dark Mode'}
          className="ybf-icon-btn h-9 w-9 rounded-xl bg-white/80 dark:bg-[#0D0D10]/90 backdrop-blur-xl border border-slate-200/80 dark:border-white/[0.1] text-slate-700 dark:text-zinc-200 hover:border-amber-500/50"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-700" />
          )}
        </button>
      </header>

      {/* Main Welcome Choreography & Two Elevated Interactive Entry Cards */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
        <div className="w-full max-w-4xl mx-auto space-y-10 sm:space-y-12">
          {/* Precision Emblem Reveal + Architectural Hero */}
          <section className="text-center flex flex-col items-center">
            <div className="flex items-center justify-center gap-4 sm:gap-6 mb-6">
              <div className="animate-ybf-line-left w-14 sm:w-24 h-[1px] bg-gradient-to-r from-transparent via-amber-500/70 to-amber-500" />
              <div className="ybf-welcome-emblem relative">
                <div
                  aria-hidden="true"
                  className="absolute -inset-2 rounded-3xl bg-amber-500/15 blur-xl"
                />
                <div className="relative p-1.5 rounded-2xl bg-white/90 dark:bg-[#0C0C0F]/95 border border-slate-200/90 dark:border-white/[0.12] shadow-xl">
                  <StudioLogo
                    logoDataUrl={null}
                    companyName={YOUBEEFORGE_INFO.studioName}
                    size="md"
                  />
                </div>
              </div>
              <div className="animate-ybf-line-right w-14 sm:w-24 h-[1px] bg-gradient-to-l from-transparent via-amber-500/70 to-amber-500" />
            </div>

            <div className="ybf-welcome-hero-up space-y-3 max-w-2xl">
              <p className="font-mono text-[11px] font-semibold tracking-[0.2em] uppercase text-amber-600 dark:text-amber-400">
                {YOUBEEFORGE_INFO.studioName} · Client Specification Portal
              </p>
              <h1
                className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08]"
                style={{ textWrap: 'balance' }}
              >
                Architect Your Digital Platform
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed">
                Configure your technical blueprint, visual design system, and delivery
                scope with direct cloud synchronization to YouBeeForge engineering.
              </p>
            </div>
          </section>

          {/* Two Elevated Interactive Entry Cards */}
          <section
            aria-label="Client portal entry options"
            className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5"
          >
            {/* Card 1: Initiate New Request */}
            <button
              type="button"
              onClick={onSelectNewRequest}
              data-testid="welcome-card-new-request"
              className="ybf-welcome-card-1 ybf-btn-tactile group text-left relative rounded-2xl p-6 sm:p-7 bg-white/90 dark:bg-[#09090C]/90 backdrop-blur-xl border border-slate-200/90 dark:border-white/[0.1] hover:border-amber-500/70 shadow-sm hover:shadow-2xl hover:shadow-amber-500/10 flex flex-col justify-between gap-7 overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 w-48 h-48 rounded-full bg-amber-500/10 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              />

              <div className="relative space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-amber-500 text-black flex items-center justify-center shadow-lg shadow-amber-500/25 group-hover:scale-105 transition-transform">
                    <Plus className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-center text-slate-500 dark:text-zinc-400 group-hover:text-amber-500 group-hover:border-amber-500/40 transition-colors">
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="font-mono text-[11px] text-amber-600 dark:text-amber-400">
                    01 · 5-Step Specification Wizard
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                    Initiate New Request
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                    Define your organization profile, industry-tailored features, dual-theme
                    color system, and interactive page structure.
                  </p>
                </div>
              </div>

              <div className="relative pt-4 border-t border-slate-200/70 dark:border-white/[0.07] flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-zinc-400">
                  <Layers className="w-3.5 h-3.5 text-amber-500" />
                  <span>
                    {hasSavedDraft
                      ? 'Resume saved draft or start fresh'
                      : 'Instant blueprint PDF & cloud sync'}
                  </span>
                </span>
                <span className="font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                  Begin →
                </span>
              </div>
            </button>

            {/* Card 2: Modify Existing Request */}
            <button
              type="button"
              onClick={onSelectModifyRequest}
              data-testid="welcome-card-modify-request"
              className="ybf-welcome-card-2 ybf-btn-tactile group text-left relative rounded-2xl p-6 sm:p-7 bg-white/90 dark:bg-[#09090C]/90 backdrop-blur-xl border border-slate-200/90 dark:border-white/[0.1] hover:border-emerald-500/65 shadow-sm hover:shadow-2xl hover:shadow-emerald-500/10 flex flex-col justify-between gap-7 overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 w-48 h-48 rounded-full bg-emerald-500/10 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              />

              <div className="relative space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-slate-900 dark:bg-[#141418] border border-slate-800 dark:border-white/[0.12] text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <FileEdit className="w-5 h-5" />
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-center text-slate-500 dark:text-zinc-400 group-hover:text-emerald-500 group-hover:border-emerald-500/40 transition-colors">
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                    02 · Self-Service Revision Portal
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    Modify Existing Request
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                    Verify your Reference ID, registered email, and +91 mobile number to
                    retrieve and push revisions to an active specification.
                  </p>
                </div>
              </div>

              <div className="relative pt-4 border-t border-slate-200/70 dark:border-white/[0.07] flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-zinc-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>3-factor credential verification</span>
                </span>
                <span className="font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Verify →
                </span>
              </div>
            </button>
          </section>
        </div>
      </main>

      {/* Quiet Enterprise Footer */}
      <footer className="relative z-10 border-t border-slate-200/70 dark:border-white/[0.06] py-4">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-zinc-500">
          <div>
            <span className="font-semibold text-slate-700 dark:text-zinc-300">
              {YOUBEEFORGE_INFO.studioName}
            </span>{' '}
            · {YOUBEEFORGE_INFO.tagline}
          </div>
          <div className="flex items-center gap-3 font-mono tabular-nums">
            <a
              href={`tel:${YOUBEEFORGE_INFO.phone.replace(/\s+/g, '')}`}
              className="hover:text-amber-500 transition-colors"
            >
              {YOUBEEFORGE_INFO.phone}
            </a>
            <span>·</span>
            <a
              href={`mailto:${YOUBEEFORGE_INFO.email}`}
              className="hover:text-amber-500 transition-colors"
            >
              {YOUBEEFORGE_INFO.email}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
