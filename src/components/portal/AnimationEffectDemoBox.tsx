import React, { useEffect, useState } from 'react';
import { Sparkles, Zap } from 'lucide-react';
import type { AnimationEffectId } from '../../types/portal';

interface AnimationEffectDemoBoxProps {
  id: AnimationEffectId;
  active: boolean;
}

const TYPING_WORDS = ['Fresh Spices', 'Fast Delivery', 'Best Quality'];

export const AnimationEffectDemoBox: React.FC<AnimationEffectDemoBoxProps> = ({
  id,
  active,
}) => {
  // Live counter loop strictly for the "Animated Number Counters" mini demo
  const [counterVal, setCounterVal] = useState(0);
  // Live typing headline loop strictly for the "Animated Typing Headline" mini demo
  const [typedText, setTypedText] = useState('Fresh Spices');

  useEffect(() => {
    if (id !== 'number_counters') return;
    let current = 0;
    const timer = window.setInterval(() => {
      current = current >= 500 ? 0 : current + 25;
      setCounterVal(current);
    }, 110);
    return () => window.clearInterval(timer);
  }, [id]);

  useEffect(() => {
    if (id !== 'typing_headline') return;
    let wordIdx = 0;
    let charIdx = 0;
    let pauseTicks = 0;

    const timer = window.setInterval(() => {
      const target = TYPING_WORDS[wordIdx];
      if (charIdx < target.length) {
        charIdx += 1;
        setTypedText(target.slice(0, charIdx));
      } else if (pauseTicks < 8) {
        pauseTicks += 1;
      } else {
        pauseTicks = 0;
        charIdx = 0;
        wordIdx = (wordIdx + 1) % TYPING_WORDS.length;
        setTypedText('');
      }
    }, 130);

    return () => window.clearInterval(timer);
  }, [id]);

  const accentHex = active ? '#10B981' : '#F59E0B';

  return (
    <div
      aria-hidden="true"
      className="w-full h-[76px] rounded-xl overflow-hidden relative flex items-center justify-center border border-slate-200 dark:border-[#242424] bg-slate-100 dark:bg-[#09090B]"
    >
      {id === 'fade_slide_in' && (
        <div className="w-full px-4 space-y-1.5">
          <div
            className="demo-fade-slide h-4 w-3/4 rounded-md"
            style={{ backgroundColor: `${accentHex}45` }}
          />
          <div
            className="demo-fade-slide-delay h-3 w-1/2 rounded-md"
            style={{ backgroundColor: `${accentHex}28` }}
          />
        </div>
      )}

      {id === 'card_hover_tilt_3d' && (
        <div
          className="demo-card-tilt w-28 h-12 rounded-lg border flex flex-col justify-center px-2.5 shadow-md"
          style={{
            borderColor: accentHex,
            background: `linear-gradient(135deg, ${accentHex}25, transparent)`,
          }}
        >
          <div className="h-2 w-12 rounded" style={{ backgroundColor: accentHex }} />
          <div className="h-1.5 w-16 rounded bg-slate-400/50 mt-1.5" />
        </div>
      )}

      {id === 'parallax_depth' && (
        <div className="w-full h-full relative overflow-hidden flex items-center justify-center">
          <div
            className="demo-parallax-bg absolute inset-0 opacity-45"
            style={{
              backgroundImage: `radial-gradient(circle at 25% 30%, ${accentHex}66 0%, transparent 45%), radial-gradient(circle at 80% 70%, #38BDF866 0%, transparent 45%)`,
            }}
          />
          <div className="demo-parallax-fg relative z-10 px-3 py-1.5 rounded-lg bg-white/90 dark:bg-black/80 border border-slate-200 dark:border-zinc-700 text-[10px] font-bold text-slate-900 dark:text-white shadow-sm">
            Layered Depth
          </div>
        </div>
      )}

      {id === 'glassmorphism' && (
        <div className="w-full h-full relative overflow-hidden flex items-center justify-center">
          <div
            className="w-12 h-12 rounded-full absolute -left-2 top-1 blur-md opacity-70"
            style={{ backgroundColor: accentHex }}
          />
          <div className="w-12 h-12 rounded-full absolute right-2 -bottom-2 bg-sky-500 blur-md opacity-60" />
          <div className="relative z-10 w-32 h-11 rounded-xl bg-white/45 dark:bg-white/10 backdrop-blur-md border border-white/50 dark:border-white/20 flex items-center justify-center text-[10px] font-bold text-slate-900 dark:text-white shadow-sm">
            Frosted Glass
          </div>
        </div>
      )}

      {id === 'floating_elements' && (
        <div className="flex items-center gap-3">
          <div
            className="demo-float-bob w-9 h-9 rounded-xl flex items-center justify-center shadow-sm"
            style={{ backgroundColor: `${accentHex}26`, color: accentHex }}
          >
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="space-y-1.5">
            <div className="h-2 w-16 rounded bg-slate-300 dark:bg-zinc-700" />
            <div className="h-2 w-10 rounded bg-slate-200 dark:bg-zinc-800" />
          </div>
        </div>
      )}

      {id === 'typing_headline' && (
        <div className="px-3 text-xs font-bold text-slate-900 dark:text-white font-mono flex items-center">
          <span>{typedText || '\u00A0'}</span>
          <span
            className="demo-cursor-blink inline-block w-0.5 h-3.5 ml-0.5"
            style={{ backgroundColor: accentHex }}
          />
        </div>
      )}

      {id === 'number_counters' && (
        <div className="text-center">
          <div
            className="text-xl font-bold font-mono tabular-nums leading-none"
            style={{ color: accentHex }}
          >
            {counterVal}+
          </div>
          <div className="text-[10px] text-slate-500 dark:text-zinc-400 mt-1">
            Happy Customers
          </div>
        </div>
      )}

      {id === 'shimmer_buttons' && (
        <div
          className="relative overflow-hidden px-4 py-2 rounded-lg text-[11px] font-bold text-black shadow-sm"
          style={{ backgroundColor: accentHex }}
        >
          <span className="relative z-10">WhatsApp Us</span>
          <span className="demo-shimmer-sweep absolute inset-y-0 left-0 w-10 bg-white/55 pointer-events-none" />
        </div>
      )}

      {id === 'gradient_wave' && (
        <div className="w-full h-full relative overflow-hidden flex items-center justify-center">
          <div
            className="demo-gradient-shift absolute inset-0"
            style={{
              background: `linear-gradient(120deg, ${accentHex}45, #0EA5E940, #A855F738)`,
            }}
          />
          <span className="relative z-10 text-[10px] font-bold text-slate-900 dark:text-white">
            Soft Color Flow
          </span>
        </div>
      )}

      {id === 'ultra_fast_no_heavy' && (
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
          <Zap className="w-5 h-5" />
          <div className="text-left">
            <div className="text-xs font-bold leading-none">Instant Load</div>
            <div className="text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5">
              Works great on 3G / 4G
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
