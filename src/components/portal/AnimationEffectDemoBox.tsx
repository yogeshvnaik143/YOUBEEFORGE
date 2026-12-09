import React, { useEffect, useState } from 'react';
import { ChevronDown, Sparkles, Zap } from 'lucide-react';
import type { AnimationEffectId } from '../../types/portal';

interface AnimationEffectDemoBoxProps {
  effectId: AnimationEffectId;
}

const TYPING_WORDS = ['Enterprise UI', 'High Velocity', 'Cloud Ready'];

export const AnimationEffectDemoBox: React.FC<AnimationEffectDemoBoxProps> = ({
  effectId,
}) => {
  const [counterVal, setCounterVal] = useState(120);
  const [typedText, setTypedText] = useState('Enterprise UI');

  useEffect(() => {
    if (effectId !== 'number_counters') return;
    let current = 120;
    const timer = window.setInterval(() => {
      current += 35;
      if (current > 500) current = 120;
      setCounterVal(current);
    }, 180);
    return () => window.clearInterval(timer);
  }, [effectId]);

  useEffect(() => {
    if (effectId !== 'typing_headline') return;
    let wordIdx = 0;
    let charIdx = 3;
    const timer = window.setInterval(() => {
      const target = TYPING_WORDS[wordIdx];
      charIdx += 1;
      if (charIdx > target.length + 5) {
        wordIdx = (wordIdx + 1) % TYPING_WORDS.length;
        charIdx = 1;
      }
      setTypedText(target.slice(0, Math.min(charIdx, target.length)));
    }, 130);
    return () => window.clearInterval(timer);
  }, [effectId]);

  return (
    <div
      aria-hidden="true"
      className="relative w-full h-16 rounded-lg overflow-hidden bg-slate-900 dark:bg-black border border-slate-700/60 dark:border-white/[0.1] flex items-center justify-center px-3 select-none"
    >
      {effectId === 'fade_slide_in' && (
        <div className="w-full flex items-center justify-center gap-2">
          <div className="demo-fade-slide w-12 h-8 rounded-md bg-amber-500/20 border border-amber-500/50 flex items-center justify-center">
            <div className="w-6 h-1.5 rounded bg-amber-400" />
          </div>
          <div className="demo-fade-slide-delay w-12 h-8 rounded-md bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center">
            <div className="w-6 h-1.5 rounded bg-emerald-400" />
          </div>
        </div>
      )}

      {effectId === 'card_hover_tilt_3d' && (
        <div className="demo-card-tilt w-24 h-10 rounded-lg bg-gradient-to-br from-amber-500/30 to-zinc-800 border border-amber-400/50 shadow-lg flex items-center justify-between px-2.5">
          <div className="space-y-1">
            <div className="w-9 h-1.5 rounded bg-white" />
            <div className="w-6 h-1 rounded bg-zinc-400" />
          </div>
          <div className="w-4 h-4 rounded bg-amber-400" />
        </div>
      )}

      {effectId === 'parallax_depth' && (
        <div className="relative w-full h-full flex items-center justify-center">
          <div className="demo-parallax-bg absolute inset-x-3 top-2 bottom-2 rounded bg-gradient-to-r from-indigo-500/30 via-sky-500/25 to-emerald-500/30 border border-white/10" />
          <div className="demo-parallax-fg relative z-10 px-2.5 py-1 rounded bg-black/80 border border-amber-500/60 text-[10px] font-bold text-white shadow">
            Depth Layer
          </div>
        </div>
      )}

      {effectId === 'glassmorphism' && (
        <div className="relative w-full h-full flex items-center justify-center">
          <span className="w-9 h-9 rounded-full bg-amber-500/70 blur-[3px] absolute left-6" />
          <span className="w-8 h-8 rounded-full bg-emerald-500/70 blur-[3px] absolute right-6" />
          <div className="relative z-10 px-3 py-1.5 rounded-lg bg-white/15 backdrop-blur-md border border-white/30 text-[10px] font-semibold text-white">
            Backdrop Blur
          </div>
        </div>
      )}

      {effectId === 'magnetic_glow' && (
        <div className="relative w-full h-full flex items-center justify-center">
          <span className="demo-magnetic-orbit w-12 h-12 rounded-full bg-amber-500/45 blur-md absolute" />
          <div className="relative z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900/90 border border-amber-400/50 text-[10px] font-semibold text-white">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Magnetic Pull</span>
          </div>
        </div>
      )}

      {effectId === 'typing_headline' && (
        <div className="font-mono text-[11px] font-bold text-amber-400 flex items-center">
          <span>{typedText}</span>
          <span className="demo-cursor-blink inline-block w-0.5 h-3.5 bg-amber-400 ml-0.5" />
        </div>
      )}

      {effectId === 'number_counters' && (
        <div className="text-center">
          <div className="font-mono text-base font-bold text-emerald-400 tabular-nums leading-none">
            {counterVal}+
          </div>
          <div className="text-[9px] text-zinc-400 mt-0.5">Active Clients</div>
        </div>
      )}

      {effectId === 'shimmer_buttons' && (
        <div className="relative overflow-hidden px-3.5 py-1.5 rounded-lg bg-amber-500 text-black text-[10px] font-bold">
          <span>Primary Action</span>
          <span className="demo-shimmer-sweep absolute inset-y-0 w-7 bg-white/55 pointer-events-none" />
        </div>
      )}

      {effectId === 'gradient_wave' && (
        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
          <div className="demo-gradient-shift absolute inset-0 bg-gradient-to-r from-amber-500/45 via-rose-500/40 to-indigo-500/45 blur-sm" />
          <span className="relative z-10 text-[10px] font-bold text-white">
            Mesh Chromatic
          </span>
        </div>
      )}

      {effectId === 'section_crossfade' && (
        <div className="relative w-24 h-9">
          <div className="demo-crossfade-a absolute inset-0 rounded-md bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-[10px] font-mono font-bold text-amber-300">
            View A
          </div>
          <div className="demo-crossfade-b absolute inset-0 rounded-md bg-sky-500/20 border border-sky-400/50 flex items-center justify-center text-[10px] font-mono font-bold text-sky-300">
            View B
          </div>
        </div>
      )}

      {effectId === 'accordion_kinetic' && (
        <div className="w-32 rounded-md bg-zinc-900 border border-white/15 px-2 py-1">
          <div className="flex items-center justify-between text-[9px] font-semibold text-white">
            <span>Spec Details</span>
            <ChevronDown className="w-3 h-3 text-amber-400" />
          </div>
          <div className="demo-accordion-expand">
            <div className="pt-1 text-[8px] text-zinc-400 leading-tight">
              Spring-damped height transition
            </div>
          </div>
        </div>
      )}

      {effectId === 'horizontal_marquee' && (
        <div className="w-full overflow-hidden">
          <div className="demo-marquee-scroll flex items-center gap-2 w-max">
            {['ISO', 'FAST', 'CLOUD', 'SECURE', 'ISO', 'FAST', 'CLOUD', 'SECURE'].map(
              (tag, idx) => (
                <span
                  key={`${tag}-${idx}`}
                  className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 font-mono text-[9px] font-bold text-amber-300"
                >
                  {tag}
                </span>
              )
            )}
          </div>
        </div>
      )}

      {effectId === 'sticky_scroll_reveal' && (
        <div className="w-full flex items-center justify-center gap-2.5">
          <div className="w-10 h-10 rounded-md bg-amber-500/25 border border-amber-400/60 flex items-center justify-center text-[8px] font-mono text-amber-300 font-bold shrink-0">
            PIN
          </div>
          <div className="h-10 overflow-hidden flex flex-col justify-center">
            <div className="demo-sticky-scroll space-y-1">
              <div className="w-16 h-2.5 rounded bg-zinc-700" />
              <div className="w-14 h-2.5 rounded bg-emerald-500/50" />
              <div className="w-16 h-2.5 rounded bg-zinc-700" />
            </div>
          </div>
        </div>
      )}

      {effectId === 'spotlight_hover_glow' && (
        <div className="relative w-32 h-10 rounded-lg p-[1px] overflow-hidden bg-zinc-800">
          <div className="demo-spotlight-sweep absolute -inset-4 bg-[radial-gradient(circle,rgba(245,158,11,0.9)_0%,transparent_55%)]" />
          <div className="relative w-full h-full rounded-[7px] bg-zinc-950 flex items-center justify-center text-[9px] font-mono font-bold text-amber-300">
            Spotlight Edge
          </div>
        </div>
      )}

      {effectId === 'elastic_micro_bounce' && (
        <div className="demo-elastic-press px-3.5 py-1.5 rounded-lg bg-emerald-500 text-black text-[10px] font-bold shadow-md shadow-emerald-500/25">
          Tactile Tap
        </div>
      )}

      {effectId === 'text_split_reveal' && (
        <div className="overflow-hidden h-6 flex items-center gap-1.5 font-display text-xs font-bold text-white">
          <span className="demo-split-word-1 inline-block text-amber-400">Build</span>
          <span className="demo-split-word-2 inline-block">Faster</span>
          <span className="demo-split-word-3 inline-block text-emerald-400">Now</span>
        </div>
      )}

      {effectId === 'floating_3d_drift' && (
        <div className="demo-float-3d w-12 h-10 rounded-lg bg-gradient-to-tr from-indigo-500 via-sky-400 to-emerald-400 p-[1px] shadow-xl">
          <div className="w-full h-full rounded-[7px] bg-zinc-950/90 flex items-center justify-center">
            <div className="w-4 h-4 rounded-sm bg-gradient-to-br from-amber-400 to-emerald-400 rotate-45" />
          </div>
        </div>
      )}

      {effectId === 'ken_burns_zoom' && (
        <div className="relative w-32 h-11 rounded-md overflow-hidden border border-white/15">
          <div className="demo-ken-burns w-full h-full bg-[radial-gradient(circle_at_30%_35%,#F59E0B_0%,#1E293B_55%,#020617_100%)]" />
          <span className="absolute bottom-1 left-1.5 font-mono text-[8px] font-bold text-white/90">
            PAN · 1.18x
          </span>
        </div>
      )}

      {effectId === 'morphing_pill_nav' && (
        <div className="relative w-36 h-7 rounded-full bg-zinc-900 border border-white/15 p-0.5 grid grid-cols-3 items-center text-[8px] font-mono font-bold text-zinc-300">
          <div className="demo-pill-slide absolute left-0.5 top-0.5 bottom-0.5 w-[calc(33.33%-2px)] rounded-full bg-amber-500/85" />
          <span className="relative z-10 text-center">Home</span>
          <span className="relative z-10 text-center">Work</span>
          <span className="relative z-10 text-center">Docs</span>
        </div>
      )}

      {effectId === 'ultra_fast_no_heavy' && (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold">
          <Zap className="w-3.5 h-3.5" />
          <span>0ms Static Paint</span>
        </div>
      )}
    </div>
  );
};
