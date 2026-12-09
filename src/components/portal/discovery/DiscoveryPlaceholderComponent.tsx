import React from 'react';
import { CheckCircle2, FastForward, Layers } from 'lucide-react';
import type {
  DiscoveryComponentSpec,
  DiscoveryIntakeData,
} from '../../../types/discovery';
import type {
  ClientRequestDraft,
  ClientRevisionSession,
  WizardStepNumber,
} from '../../../types/portal';
import { Step5PreviewSend } from '../Step5PreviewSend';

interface DiscoveryPlaceholderComponentProps {
  spec: DiscoveryComponentSpec;
  discovery: DiscoveryIntakeData;
  draft: ClientRequestDraft;
  revisionSession: ClientRevisionSession | null;
  onChangeDraft: (updater: (prev: ClientRequestDraft) => ClientRequestDraft) => void;
  onJumpToComponent: (componentId: number) => void;
  onSubmitSuccessAndRedirect: (requestId: string, isRevision: boolean) => void;
  onNotify: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

export const DiscoveryPlaceholderComponent: React.FC<
  DiscoveryPlaceholderComponentProps
> = ({
  spec,
  discovery,
  draft,
  revisionSession,
  onChangeDraft,
  onJumpToComponent,
  onSubmitSuccessAndRedirect,
  onNotify,
}) => {
  const isSkipped = Boolean(discovery.skippedComponents[spec.id]?.skipped);

  // Component 50 bridges cleanly into the live 1200 DPI Blueprint Review & Cloud Submission engine
  if (spec.id === 50) {
    return (
      <div data-testid="component-panel-50" className="space-y-4">
        <Step5PreviewSend
          draft={draft}
          revisionSession={revisionSession}
          onChangeDraft={onChangeDraft}
          onBackToStep={(legacyStep: WizardStepNumber) => {
            const mapStepToComponent: Record<WizardStepNumber, number> = {
              1: 1,
              2: 4,
              3: 22,
              4: 26,
              5: 50,
            };
            onJumpToComponent(mapStepToComponent[legacyStep] || 1);
          }}
          onSubmitSuccessAndRedirect={onSubmitSuccessAndRedirect}
          onNotify={onNotify}
        />
      </div>
    );
  }

  return (
    <div
      data-testid={`component-placeholder-${String(spec.id).padStart(2, '0')}`}
      className="space-y-5"
    >
      <div className="rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-slate-50/80 dark:bg-[#0B0B0E] p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/12 border border-amber-500/30 text-amber-600 dark:text-amber-400 inline-flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-white/[0.08] text-slate-700 dark:text-zinc-300">
                Pass {spec.implementedInPass} Module Slot
              </span>
              {isSkipped && (
                <span
                  data-testid={`component-skipped-badge-${spec.id}`}
                  className="inline-flex items-center gap-1 font-mono text-[10.5px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-200 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300"
                >
                  <FastForward className="w-3 h-3" />
                  Skipped
                </span>
              )}
            </div>
            <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
              Component {String(spec.id).padStart(2, '0')}: {spec.title}
            </h3>
            <p className="text-xs sm:text-[13px] text-slate-600 dark:text-zinc-400 leading-relaxed">
              {spec.subtitle}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/[0.12] bg-white/70 dark:bg-black/60 p-4 text-xs text-slate-600 dark:text-zinc-400 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            This structured component slot is registered in the 10-step sequential engine and scheduled for detailed fields in Pass {spec.implementedInPass}. Use{' '}
            <strong className="text-slate-800 dark:text-zinc-200">Next</strong>
            {!spec.mandatory ? (
              <>
                {' '}or{' '}
                <strong className="text-slate-800 dark:text-zinc-200">Skip</strong>
              </>
            ) : null}{' '}
            to continue through the flow, or jump directly to any completed step in the progress rail.
          </p>
        </div>
      </div>
    </div>
  );
};
