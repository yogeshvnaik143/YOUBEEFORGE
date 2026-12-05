import React, { useState } from 'react';
import { BookOpen, HelpCircle } from 'lucide-react';
import { ANATOMY_ZONE_OPTIONS } from '../../data/portalOptions';
import type { AnatomyZoneId } from '../../types/portal';

interface WebsiteAnatomyDiagramProps {
  businessName: string;
}

export const WebsiteAnatomyDiagram: React.FC<WebsiteAnatomyDiagramProps> = ({
  businessName,
}) => {
  const [activeZone, setActiveZone] = useState<AnatomyZoneId>('hero_banner');
  const currentMeta =
    ANATOMY_ZONE_OPTIONS.find((z) => z.id === activeZone) ||
    ANATOMY_ZONE_OPTIONS[0];
  const displayShop = businessName.trim() || 'Your Business';

  const zoneRing = (id: AnatomyZoneId) => {
    const selected = activeZone === id;
    return selected
      ? 'ring-2 ring-amber-500 border-amber-500 bg-amber-500/12 dark:bg-amber-500/15'
      : 'border-slate-200 dark:border-white/[0.08] hover:border-amber-500/60 bg-white dark:bg-[#111114]';
  };

  return (
    <section
      aria-labelledby="s4-anatomy-heading"
      data-testid="step4-anatomy-section"
      className="oled-card rounded-2xl p-5 sm:p-6"
    >
      <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <BookOpen className="w-4 h-4" />
        </div>
        <div>
          <h2
            id="s4-anatomy-heading"
            className="font-display text-base font-bold text-slate-900 dark:text-white"
          >
            Website Anatomy
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Tap any section to see what it does
          </p>
        </div>
      </div>

      {/* Quick Zone Tabs */}
      <div
        role="tablist"
        aria-label="Website parts guide"
        className="flex flex-wrap gap-1.5 mb-4"
      >
        {ANATOMY_ZONE_OPTIONS.map((zone) => {
          const active = activeZone === zone.id;
          return (
            <button
              key={zone.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveZone(zone.id)}
              onMouseEnter={() => setActiveZone(zone.id)}
              data-testid={`anatomy-tab-${zone.id}`}
              className={`h-8 px-3 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                active
                  ? 'bg-amber-500 text-black border-amber-500'
                  : 'bg-slate-50 dark:bg-[#111114] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50'
              }`}
            >
              {zone.shortLabel}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Interactive Mini-Browser */}
        <div className="lg:col-span-7">
          <div
            onClick={() => setActiveZone('index_home')}
            className={`rounded-xl border p-3 transition-all cursor-pointer ${
              activeZone === 'index_home'
                ? 'ring-2 ring-amber-500 border-amber-500 bg-amber-500/5'
                : 'border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-black'
            }`}
          >
            <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-200 dark:border-white/[0.08]">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-zinc-600" />
                <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-zinc-600" />
                <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-zinc-600" />
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveZone('index_home');
                }}
                data-testid="anatomy-zone-index_home"
                className="text-[11px] font-mono text-slate-600 dark:text-zinc-300 hover:text-amber-500 truncate px-2"
              >
                yourbusiness.in
              </button>
              <span className="font-mono text-[10px] text-amber-600 dark:text-amber-400 shrink-0">
                TAP
              </span>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveZone('header_menu');
                }}
                onMouseEnter={() => setActiveZone('header_menu')}
                data-testid="anatomy-zone-header_menu"
                className={`w-full text-left px-3 py-2 rounded-lg border transition-all flex items-center justify-between gap-2 ${zoneRing('header_menu')}`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-5 h-5 rounded bg-amber-500 text-black text-[10px] font-bold flex items-center justify-center shrink-0">
                    {displayShop.charAt(0).toUpperCase()}
                  </span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    Header &amp; Menu
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold shrink-0">
                  Call
                </span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveZone('hero_banner');
                }}
                onMouseEnter={() => setActiveZone('hero_banner')}
                data-testid="anatomy-zone-hero_banner"
                className={`w-full text-left p-3 rounded-lg border transition-all grid grid-cols-12 gap-3 items-center ${zoneRing('hero_banner')}`}
              >
                <div className="col-span-7 space-y-1.5">
                  <div className="font-mono text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                    HERO BANNER
                  </div>
                  <div className="font-display text-sm font-bold text-slate-900 dark:text-white leading-tight truncate">
                    {displayShop}
                  </div>
                  <div className="inline-flex items-center px-2.5 py-1 rounded bg-amber-500 text-black text-[10px] font-bold">
                    WhatsApp
                  </div>
                </div>
                <div className="col-span-5 h-14 rounded-md bg-slate-200/80 dark:bg-[#1B1B1F] border border-slate-300/60 dark:border-white/[0.08] flex items-center justify-center text-[10px] text-slate-500 dark:text-zinc-400 font-medium">
                  Hero Visual
                </div>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveZone('content_sections');
                }}
                onMouseEnter={() => setActiveZone('content_sections')}
                data-testid="anatomy-zone-content_sections"
                className={`w-full text-left p-2.5 rounded-lg border transition-all ${zoneRing('content_sections')}`}
              >
                <div className="grid grid-cols-3 gap-2">
                  {['Products', 'Prices', 'Reviews'].map((item) => (
                    <div
                      key={item}
                      className="rounded-md p-2 bg-slate-100 dark:bg-black border border-slate-200 dark:border-white/[0.08] text-center"
                    >
                      <div className="h-2 w-8 mx-auto rounded bg-slate-300 dark:bg-zinc-700 mb-1" />
                      <div className="text-[10px] font-medium text-slate-700 dark:text-zinc-300">
                        {item}
                      </div>
                    </div>
                  ))}
                </div>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveZone('cta_strip');
                }}
                onMouseEnter={() => setActiveZone('cta_strip')}
                data-testid="anatomy-zone-cta_strip"
                className={`w-full text-left px-3 py-2 rounded-lg border transition-all flex items-center justify-between gap-2 ${zoneRing('cta_strip')}`}
              >
                <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  CTA Strip
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500 text-black text-[10px] font-bold shrink-0">
                  Book Now
                </span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveZone('footer_box');
                }}
                onMouseEnter={() => setActiveZone('footer_box')}
                data-testid="anatomy-zone-footer_box"
                className={`w-full text-left px-3 py-2 rounded-lg border transition-all flex items-center justify-between gap-2 ${zoneRing('footer_box')}`}
              >
                <span className="text-[11px] font-semibold text-slate-800 dark:text-zinc-200">
                  Footer
                </span>
                <span className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                  Address · Map · Social
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Concise Explanation Callout */}
        <div
          data-testid="anatomy-callout-box"
          className="lg:col-span-5 flex flex-col justify-between oled-surface-2 rounded-xl p-4 sm:p-5"
        >
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-400 uppercase">
              <HelpCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Selected Zone</span>
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-2">
              {currentMeta.title}
            </h3>
            <p className="text-sm text-slate-700 dark:text-zinc-200 mt-1.5 leading-relaxed">
              {currentMeta.plainExplanation}
            </p>
            <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-white/[0.08]">
              <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                {currentMeta.exampleTip}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
