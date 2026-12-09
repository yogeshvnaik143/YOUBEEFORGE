import React from 'react';
import { ArrowLeft, ArrowRight, FastForward } from 'lucide-react';
import type { DiscoveryComponentSpec } from '../../types/discovery';

interface DiscoveryStickyFooterProps {
  spec: DiscoveryComponentSpec;
  canGoBack: boolean;
  canContinue: boolean;
  isLastComponent: boolean;
  missingHint?: string;
  onBack: () => void;
  onSkip: () => void;
  onNext: () => void;
}

export const DiscoveryStickyFooter: React.FC<DiscoveryStickyFooterProps> = ({
  spec,
  canGoBack,
  canContinue,
  isLastComponent,
  missingHint,
  onBack,
  onSkip,
  onNext,
}) => {
  return (
    <div
      data-testid="discovery-sticky-footer"
      className="no-print sticky bottom-0 z-30 border-t border-slate-200/80 dark:border-white/[0.08] bg-white/92 dark:bg-black/90 backdrop-blur-xl"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        {/* Back Button */}
        <button
          type="button"
          onClick={onBack}
          data-testid="discovery-back-btn"
          className="ybf-btn-tactile min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 dark:border-white/[0.12] bg-white dark:bg-[#0D0D10] text-slate-700 dark:text-zinc-200 hover:border-amber-500/50 text-xs sm:text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>{canGoBack ? 'Back' : 'Launchpad'}</span>
        </button>

        {/* Subtle unmet required hint on desktop when Next is disabled */}
        {!canContinue && missingHint && (
          <p
            data-testid="discovery-footer-hint"
            className="hidden md:block text-xs text-slate-500 dark:text-zinc-400 truncate px-2"
          >
            {missingHint}
          </p>
        )}

        {/* Right Actions: Dedicated Skip (Optional only) + Next / Continue */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {!spec.mandatory && (
            <button
              type="button"
              onClick={onSkip}
              data-testid="discovery-skip-btn"
              className="ybf-btn-tactile min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl border border-slate-300 dark:border-white/[0.12] bg-slate-100/80 dark:bg-[#111116] text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-400 dark:hover:border-white/25 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>Skip</span>
              <FastForward className="w-3.5 h-3.5 shrink-0" />
            </button>
          )}

          <button
            type="button"
            onClick={onNext}
            disabled={!canContinue}
            data-testid="discovery-next-btn"
            aria-disabled={!canContinue}
            className="ybf-btn-tactile min-h-[42px] px-5 sm:px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-200 dark:disabled:bg-zinc-900 disabled:text-slate-400 dark:disabled:text-zinc-600 disabled:cursor-not-allowed text-black text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 shadow-[0_0_20px_rgba(245,158,11,0.18)] disabled:shadow-none"
          >
            <span>
              {isLastComponent
                ? 'Review & Submit'
                : spec.indexInStep === spec.totalInStep
                ? `Continue to Step ${String(spec.step + 1).padStart(2, '0')}`
                : 'Next'}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
