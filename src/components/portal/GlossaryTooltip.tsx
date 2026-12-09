import React, { useEffect, useId, useRef, useState } from 'react';
import { Info } from 'lucide-react';
import { PLAIN_LANGUAGE_GLOSSARY } from '../../data/glossary';
import type { GlossaryTermKey } from '../../types/discovery';

interface GlossaryTooltipProps {
  term: GlossaryTermKey;
  label?: string;
  inlineText?: boolean;
}

/**
 * Compact (i) plain-language hover/tap tooltip component.
 * Supports desktop hover, keyboard focus, and mobile tap with click-outside dismiss.
 */
export const GlossaryTooltip: React.FC<GlossaryTooltipProps> = ({
  term,
  label,
  inlineText = false,
}) => {
  const entry = PLAIN_LANGUAGE_GLOSSARY[term];
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const tooltipId = useId();

  useEffect(() => {
    if (!open && !pinned) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setPinned(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setPinned(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, pinned]);

  if (!entry) return null;

  const isVisible = open || pinned;

  return (
    <span
      ref={containerRef}
      className="relative inline-flex items-center gap-1 align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => {
        if (!pinned) setOpen(false);
      }}
    >
      {inlineText && (
        <span className="text-slate-800 dark:text-zinc-200 font-medium">
          {label || entry.term}
        </span>
      )}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setPinned((prev) => !prev);
          setOpen((prev) => !prev);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          if (!pinned) setOpen(false);
        }}
        aria-label={`Explain ${entry.term}`}
        aria-expanded={isVisible}
        aria-describedby={isVisible ? tooltipId : undefined}
        data-testid={`glossary-trigger-${entry.term.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
        className="inline-flex items-center justify-center w-5 h-5 rounded-full text-slate-400 hover:text-amber-500 dark:text-zinc-500 dark:hover:text-amber-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 transition-colors cursor-pointer shrink-0"
      >
        <Info className="w-3.5 h-3.5" aria-hidden="true" />
      </button>

      {isVisible && (
        <span
          id={tooltipId}
          role="tooltip"
          data-testid={`glossary-popover-${entry.term.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
          className="absolute top-full left-0 mt-2 z-50 w-64 max-w-[82vw] rounded-xl bg-slate-900 dark:bg-[#141418] text-slate-100 dark:text-zinc-100 border border-slate-700 dark:border-white/[0.14] shadow-2xl px-3 py-2.5 text-left pointer-events-auto"
        >
          <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-amber-400 mb-1">
            {entry.term}
          </span>
          <span className="block text-[11.5px] leading-relaxed font-normal text-slate-200 dark:text-zinc-300">
            {entry.definition}
          </span>
        </span>
      )}
    </span>
  );
};

interface GlossaryBarProps {
  terms?: GlossaryTermKey[];
}

export const ComponentGlossaryStrip: React.FC<GlossaryBarProps> = ({
  terms,
}) => {
  if (!terms || terms.length === 0) return null;
  return (
    <div
      data-testid="component-glossary-strip"
      className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-slate-500 dark:text-zinc-400 pt-1"
    >
      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 dark:text-zinc-500">
        Terms:
      </span>
      {terms.map((term) => (
        <GlossaryTooltip key={term} term={term} inlineText />
      ))}
    </div>
  );
};
