import React from 'react';
import { ArrowLeftRight, Check, Moon, Sun } from 'lucide-react';
import { DISCOVERY_STEPS } from '../../data/discoveryCatalog';
import { YOUBEEFORGE_INFO } from '../../data/portalOptions';
import type {
  DiscoveryComponentSpec,
  DiscoveryStepNumber,
} from '../../types/discovery';
import type { PortalThemeMode } from '../../types/portal';
import { StudioLogo } from '../StudioLogo';

interface DiscoveryProgressBarProps {
  theme: PortalThemeMode;
  activeSpec: DiscoveryComponentSpec;
  completedSteps: Record<DiscoveryStepNumber, boolean>;
  savedTimeLabel: string | null;
  onSelectStep: (step: DiscoveryStepNumber) => void;
  onReturnHome: () => void;
  onSwitchTrack?: () => void;
  onToggleTheme: () => void;
}

export const DiscoveryProgressBar: React.FC<DiscoveryProgressBarProps> = ({
  theme,
  activeSpec,
  completedSteps,
  savedTimeLabel,
  onSelectStep,
  onReturnHome,
  onSwitchTrack,
  onToggleTheme,
}) => {
  const stepNumPadded = String(activeSpec.step).padStart(2, '0');

  return (
    <header
      data-testid="discovery-top-bar"
      className="no-print sticky top-0 z-40 border-b border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-black/85 backdrop-blur-xl"
    >
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-4">
        {/* Zone 1: Brand Lockup (Returns to 3D Launchpad Homepage) */}
        <button
          type="button"
          onClick={onReturnHome}
          data-testid="discovery-home-btn"
          title="Return to Welcome Launchpad"
          className="flex items-center gap-2 text-left shrink-0 group focus:outline-none"
        >
          <StudioLogo
            logoDataUrl={null}
            companyName={YOUBEEFORGE_INFO.studioName}
            size="sm"
          />
          <span className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-amber-500 transition-colors whitespace-nowrap">
            {YOUBEEFORGE_INFO.studioName}
          </span>
        </button>

        {/* Zone 2: 10-Step Progress Rail (01–10) */}
        <nav
          aria-label="10-Step discovery progress"
          data-testid="discovery-progress-rail"
          className="flex items-center min-w-0"
        >
          {/* Desktop / Tablet 10-Step Rail */}
          <div className="hidden lg:flex items-center gap-1 bg-slate-100/90 dark:bg-[#0B0B0E] border border-slate-200/80 dark:border-white/[0.08] rounded-xl p-1">
            {DISCOVERY_STEPS.map((item) => {
              const isActive = activeSpec.step === item.step;
              const isDone = completedSteps[item.step] && !isActive;
              const numLabel = String(item.step).padStart(2, '0');
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => onSelectStep(item.step)}
                  data-testid={`rail-step-${item.step}`}
                  aria-current={isActive ? 'step' : undefined}
                  title={`Step ${numLabel}: ${item.title}`}
                  className={`ybf-btn-tactile h-7 px-2 rounded-lg text-[11px] font-mono tabular-nums inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-amber-500 text-black font-bold shadow-sm'
                      : isDone
                      ? 'text-emerald-700 dark:text-emerald-400 hover:bg-slate-200/70 dark:hover:bg-white/[0.06]'
                      : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  {isDone ? (
                    <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <span>{numLabel}</span>
                  )}
                  {isActive && (
                    <span className="font-sans text-[11px] font-semibold">
                      {item.shortLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Mobile / Compact 10-Step Rail */}
          <div className="flex lg:hidden items-center gap-2 bg-slate-100/90 dark:bg-[#0B0B0E] border border-slate-200/80 dark:border-white/[0.08] rounded-xl px-2.5 py-1.5">
            <span
              data-testid="mobile-step-subcounter"
              className="font-mono text-[10.5px] font-bold text-amber-600 dark:text-amber-400 tabular-nums whitespace-nowrap"
            >
              STEP {stepNumPadded} · {activeSpec.indexInStep}/{activeSpec.totalInStep}
            </span>
            <div className="hidden sm:flex items-center gap-1">
              {DISCOVERY_STEPS.map((item) => {
                const isActive = activeSpec.step === item.step;
                const isDone = completedSteps[item.step] && !isActive;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => onSelectStep(item.step)}
                    aria-label={`Step ${String(item.step).padStart(2, '0')}: ${item.shortLabel}`}
                    className={`h-1.5 rounded-full transition-all ${
                      isActive
                        ? 'w-4 bg-amber-500'
                        : isDone
                        ? 'w-1.5 bg-emerald-500'
                        : 'w-1.5 bg-slate-300 dark:bg-zinc-700'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </nav>

        {/* Zone 3: Step Sub-Counter (Desktop), Autosave Status, Theme Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden lg:flex items-center gap-2 text-[11px] font-mono tabular-nums whitespace-nowrap">
            <span
              data-testid="step-subcounter"
              className="font-semibold text-slate-700 dark:text-zinc-200"
            >
              STEP {stepNumPadded} · {activeSpec.indexInStep} OF{' '}
              {activeSpec.totalInStep}
            </span>
            {savedTimeLabel && (
              <>
                <span className="text-slate-300 dark:text-zinc-700" aria-hidden="true">
                  |
                </span>
                <span
                  data-testid="autosave-indicator"
                  className="text-emerald-700 dark:text-emerald-400"
                >
                  Saved · {savedTimeLabel}
                </span>
              </>
            )}
          </div>

          {savedTimeLabel && (
            <span
              data-testid="autosave-indicator-mobile"
              className="lg:hidden font-mono text-[10px] tabular-nums text-emerald-700 dark:text-emerald-400 whitespace-nowrap"
            >
              Saved · {savedTimeLabel}
            </span>
          )}

          {onSwitchTrack && (
            <button
              type="button"
              onClick={onSwitchTrack}
              data-testid="switch-track-btn"
              aria-label="Switch to Express Discovery (5-Step)"
              title="Switch to Express Discovery (5-Step)"
              className="ybf-icon-btn h-9 w-9 rounded-xl bg-slate-100 dark:bg-[#0D0D10] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-200 hover:border-emerald-500/60 hover:text-emerald-500 shrink-0"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            data-testid="theme-toggle-btn"
            aria-label={
              theme === 'dark' ? 'Switch to Light Mode' : 'Switch to OLED Dark Mode'
            }
            title={
              theme === 'dark' ? 'Switch to Light Mode' : 'Switch to OLED Dark Mode'
            }
            className="ybf-icon-btn h-9 w-9 rounded-xl bg-slate-100 dark:bg-[#0D0D10] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-200 hover:border-amber-500/50 shrink-0"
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
  );
};
