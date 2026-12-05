import React from 'react';
import { Check, Moon, Sun } from 'lucide-react';
import { WIZARD_STEPS, YOUBEEFORGE_INFO } from '../../data/portalOptions';
import type { PortalThemeMode, WizardStepNumber } from '../../types/portal';
import { StudioLogo } from '../StudioLogo';

interface ClientTopBarProps {
  theme: PortalThemeMode;
  currentStep: WizardStepNumber;
  completedSteps: Record<WizardStepNumber, boolean>;
  onSelectStep: (step: WizardStepNumber) => void;
  onToggleTheme: () => void;
}

export const ClientTopBar: React.FC<ClientTopBarProps> = ({
  theme,
  currentStep,
  completedSteps,
  onSelectStep,
  onToggleTheme,
}) => {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-black/75 backdrop-blur-xl">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        {/* Zone 1: Brand Mark */}
        <button
          type="button"
          onClick={() => onSelectStep(1)}
          className="flex items-center gap-2.5 text-left min-w-0 shrink-0 group focus:outline-none"
        >
          <StudioLogo
            logoDataUrl={null}
            companyName={YOUBEEFORGE_INFO.studioName}
            size="sm"
          />
          <span className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-amber-500 transition-colors">
            {YOUBEEFORGE_INFO.studioName}
          </span>
        </button>

        {/* Zone 2: Compact Step Progress Indicator (01–05) */}
        <nav
          aria-label="Website designer progress"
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
                  className={`h-7 px-2.5 rounded-lg text-[11px] font-medium inline-flex items-center gap-1.5 transition-all ease-precision whitespace-nowrap ${
                    isActive
                      ? 'bg-amber-500 text-black font-semibold shadow-sm'
                      : isDone
                      ? 'text-emerald-700 dark:text-emerald-400 hover:bg-slate-200/70 dark:hover:bg-white/[0.05]'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <span className="font-mono text-[10px] tabular-nums">
                    {isDone ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      `0${item.step}`
                    )}
                  </span>
                  <span>{item.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Mobile Compact Step Counter + Interactive Dots */}
          <div className="flex md:hidden items-center gap-2 bg-slate-100/90 dark:bg-[#0B0B0E] border border-slate-200/80 dark:border-white/[0.08] rounded-xl px-2.5 py-1.5">
            <span
              data-testid="mobile-step-counter"
              className="font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-400 tabular-nums"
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
                    aria-label={`Go to step ${item.step}: ${item.shortLabel}`}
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

        {/* Zone 3: Light / OLED Mode Toggle Only */}
        <button
          type="button"
          onClick={onToggleTheme}
          data-testid="theme-toggle-btn"
          aria-label={
            theme === 'dark' ? 'Switch to Light Mode' : 'Switch to OLED Dark Mode'
          }
          title={theme === 'dark' ? 'Light Mode' : 'OLED Dark Mode'}
          className="h-9 px-2.5 sm:px-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 dark:bg-[#0D0D10] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-200 hover:border-amber-500/50 transition-colors shrink-0"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline text-xs font-medium">Light</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-slate-700" />
              <span className="hidden sm:inline text-xs font-medium">OLED</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
