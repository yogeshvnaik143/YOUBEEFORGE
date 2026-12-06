import React, { useState } from 'react';
import {
  ANATOMY_ZONE_OPTIONS,
  type AnatomyZoneId,
} from '../../data/portalOptions';

export const WebsiteAnatomyDiagram: React.FC = () => {
  const [activeZoneId, setActiveZoneId] = useState<AnatomyZoneId>('hero_section');

  const activeZone =
    ANATOMY_ZONE_OPTIONS.find((z) => z.id === activeZoneId) ||
    ANATOMY_ZONE_OPTIONS[0];

  const zoneBtnClass = (id: AnatomyZoneId) => {
    const active = activeZoneId === id;
    return `w-full text-left transition-all rounded-lg border px-2.5 py-2 cursor-pointer ${
      active
        ? 'bg-amber-500/15 border-amber-500 text-slate-900 dark:text-white shadow-sm'
        : 'bg-white dark:bg-[#111114] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 hover:border-amber-500/50'
    }`;
  };

  return (
    <section
      aria-label="Structural layout anatomy reference"
      className="oled-card rounded-2xl p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Page Structural Zones
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-zinc-500">
          Interactive Reference
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-7 p-3 rounded-xl bg-slate-100 dark:bg-black border border-slate-200 dark:border-white/[0.08] space-y-2">
          <button
            type="button"
            onClick={() => setActiveZoneId('top_nav')}
            aria-pressed={activeZoneId === 'top_nav'}
            data-testid="anatomy-zone-top_nav"
            className={zoneBtnClass('top_nav')}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] font-bold text-amber-600 dark:text-amber-400">
                  01
                </span>
                <span className="text-[11px] font-semibold">
                  Navigation Header
                </span>
              </div>
              <div className="flex items-center gap-1" aria-hidden="true">
                <span className="w-6 h-1.5 rounded bg-slate-300 dark:bg-zinc-700" />
                <span className="w-6 h-1.5 rounded bg-slate-300 dark:bg-zinc-700" />
                <span className="w-9 h-2.5 rounded bg-amber-500/80" />
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveZoneId('hero_section')}
            aria-pressed={activeZoneId === 'hero_section'}
            data-testid="anatomy-zone-hero_section"
            className={zoneBtnClass('hero_section')}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] font-bold text-amber-600 dark:text-amber-400">
                    02
                  </span>
                  <span className="text-[11px] font-semibold">
                    Above-the-Fold Hero
                  </span>
                </div>
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-16 h-2 rounded bg-slate-300 dark:bg-zinc-700" />
                  <span className="w-10 h-3 rounded bg-amber-500" />
                </div>
              </div>
              <div
                aria-hidden="true"
                className="w-14 h-9 rounded bg-slate-200 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 shrink-0"
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveZoneId('cards_grid')}
            aria-pressed={activeZoneId === 'cards_grid'}
            data-testid="anatomy-zone-cards_grid"
            className={zoneBtnClass('cards_grid')}
          >
            <div className="flex items-center gap-1.5 mb-1.5">
              <span className="font-mono text-[10px] font-bold text-amber-600 dark:text-amber-400">
                03
              </span>
              <span className="text-[11px] font-semibold">Offerings Grid</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
              <div className="h-5 rounded bg-slate-200 dark:bg-zinc-800" />
              <div className="h-5 rounded bg-slate-200 dark:bg-zinc-800" />
              <div className="h-5 rounded bg-slate-200 dark:bg-zinc-800" />
            </div>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setActiveZoneId('trust_reviews')}
              aria-pressed={activeZoneId === 'trust_reviews'}
              data-testid="anatomy-zone-trust_reviews"
              className={zoneBtnClass('trust_reviews')}
            >
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] font-bold text-amber-600 dark:text-amber-400">
                  04
                </span>
                <span className="text-[11px] font-semibold truncate">
                  Proof &amp; Metrics
                </span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setActiveZoneId('contact_map')}
              aria-pressed={activeZoneId === 'contact_map'}
              data-testid="anatomy-zone-contact_map"
              className={zoneBtnClass('contact_map')}
            >
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] font-bold text-amber-600 dark:text-amber-400">
                  05
                </span>
                <span className="text-[11px] font-semibold truncate">
                  Contact &amp; Map
                </span>
              </div>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setActiveZoneId('footer_bar')}
            aria-pressed={activeZoneId === 'footer_bar'}
            data-testid="anatomy-zone-footer_bar"
            className={zoneBtnClass('footer_bar')}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] font-bold text-amber-600 dark:text-amber-400">
                  06
                </span>
                <span className="text-[11px] font-semibold">Global Footer</span>
              </div>
              <span className="text-[9px] font-mono text-slate-400 dark:text-zinc-500">
                Routes · Legal · Contact
              </span>
            </div>
          </button>
        </div>

        <div
          data-testid="anatomy-explanation-box"
          className="md:col-span-5 p-4 rounded-xl bg-amber-500/8 border border-amber-500/30 space-y-2.5"
        >
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-amber-500 text-black font-mono text-xs font-bold flex items-center justify-center shrink-0">
              {activeZone.stepNum}
            </span>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {activeZone.name}
            </h3>
          </div>
          <p className="text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
            {activeZone.plainExplanation}
          </p>
          <div className="pt-2 border-t border-amber-500/20 flex flex-wrap gap-1.5">
            {ANATOMY_ZONE_OPTIONS.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => setActiveZoneId(z.id)}
                className={`px-2 py-1 text-[10px] font-mono font-semibold rounded-md transition-colors ${
                  activeZoneId === z.id
                    ? 'bg-amber-500 text-black'
                    : 'bg-white/80 dark:bg-black/60 text-slate-600 dark:text-zinc-400 hover:text-amber-500'
                }`}
              >
                {z.stepNum}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
