import React from 'react';
import { ArrowLeftRight, Check, Moon, Sun } from 'lucide-react';
import { WIZARD_STEPS, YOUBEEFORGE_INFO } from '../../data/portalOptions';
import type { PortalThemeMode, WizardStepNumber } from '../../types/portal';
import { StudioLogo } from '../StudioLogo';

interface ClientTopBarProps {
  theme: PortalThemeMode;
  currentStep: WizardStepNumber;
  completedSteps: Record<WizardStepNumber, boolean>;
  savedTimeLabel?: string | null;
  onSelectStep: (step: WizardStepNumber) => void;
  onReturnHome?: () => void;
  onSwitchTrack?: () => void;
  onToggleTheme: () => void;
}

export const ClientTopBar: React.FC<ClientTopBarProps> = ({
  theme,
  currentStep,
  completedSteps,
  savedTimeLabel,
  onSelectStep,
  onReturnHome,
  onSwitchTrack,
  onToggleTheme,
}) => {
  return (
    <header
      data-testid="express-top-bar"
      className="no-print sticky top-0 z-40 border-b border-slate-200/80 dark:border-white/[0.08] bg-white/85 dark:bg-black/80 backdrop-blur-xl"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        {/* Brand Mark */}
        <button
          type="button"
          onClick={() => (onReturnHome ? onReturnHome() : onSelectStep(1))}
          data-testid="express-home-btn"
          title="Return to Welcome Launchpad"
          className="flex items-center gap-2.5 text-left min-w-0 shrink-0 group focus:outline-none"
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

        {/* Step Navigation (01–05) */}
        <nav
          aria-label="Express specification workflow progress"
          className="flex items-center gap-1 sm:gap-1.5 min-w-0"
        >
          <div className="hidden md:flex items-center gap-1 bg-slate-100/90 dark:bg-[#0B0B0E] border border-slate-200/80 dark:border-white/[0.08] rounded-xl p-1">
            {WIZARD_STEPS.map((item) => {
              const isActive = currentStep === item.step;
              const isDone = completedSteps[item.step] && !isActive;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => onSelectStep(item.step)}
                  data-testid={`nav-step-${item.step}`}
                  aria-current={isActive ? 'step' : undefined}
                  title={`Step 0${item.step}: ${item.shortLabel}`}
                  className={`ybf-btn-tactile h-7 px-2.5 rounded-lg text-[11px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap ${
                    isActive
                      ? 'bg-emerald-500 text-black font-semibold shadow-sm'
                      : isDone
                      ? 'text-emerald-700 dark:text-emerald-400 hover:bg-slate-200/70 dark:hover:bg-white/[0.05]'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <span className="font-mono text-[10px] tabular-nums">
                    {isDone ? <Check className="w-3 h-3" /> : `0${item.step}`}
                  </span>
                  <span>{item.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Mobile Compact Step Counter */}
          <div className="flex md:hidden items-center gap-2 bg-slate-100/90 dark:bg-[#0B0B0E] border border-slate-200/80 dark:border-white/[0.08] rounded-xl px-2.5 py-1.5">
            <span
              data-testid="mobile-step-counter"
              className="font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap"
            >
              0{currentStep} / 05
            </span>
            <div className="flex items-center gap-1">
              {WIZARD_STEPS.map((item) => {
                const isActive = currentStep === item.step;
                const isDone = completedSteps[item.step] && !isActive;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => onSelectStep(item.step)}
                    aria-label={`Step 0${item.step}: ${item.shortLabel}`}
                    className={`h-1.5 rounded-full transition-all ${
                      isActive
                        ? 'w-4 bg-emerald-500'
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

        {/* Utility Controls: Autosave + Switch Track + Theme Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          {savedTimeLabel && (
            <span
              data-testid="express-autosave-indicator"
              className="hidden sm:inline font-mono text-[10.5px] tabular-nums text-emerald-700 dark:text-emerald-400 whitespace-nowrap"
            >
              Saved · {savedTimeLabel}
            </span>
          )}

          {onSwitchTrack && (
            <button
              type="button"
              onClick={onSwitchTrack}
              data-testid="switch-track-btn"
              aria-label="Switch to Enterprise Custom (10-Step)"
              title="Switch to Enterprise Custom (10-Step)"
              className="ybf-icon-btn h-9 w-9 rounded-xl bg-slate-100 dark:bg-[#0D0D10] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-200 hover:border-amber-500/60 hover:text-amber-500 shrink-0"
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
