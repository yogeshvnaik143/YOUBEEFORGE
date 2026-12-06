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
            <span>Glow Field</span>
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

      {effectId === 'ultra_fast_no_heavy' && (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold">
          <Zap className="w-3.5 h-3.5" />
          <span>0ms Static Paint</span>
        </div>
      )}
    </div>
  );
};
