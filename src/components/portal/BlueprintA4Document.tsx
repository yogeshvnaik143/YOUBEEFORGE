import React from 'react';
import { YOUBEEFORGE_INFO } from '../../data/portalOptions';
import type {
  ClientRequestDraft,
  GeneratedClientBrief,
  SubmittedRequestStatus,
} from '../../types/portal';
import { formatSubmissionDate } from '../../utils/clientBrief';
import { formatIndianPhoneDisplay } from '../../utils/portalStorage';
import { StudioLogo } from '../StudioLogo';

interface ProjectSpecificationDocumentProps {
  requestId: string;
  submittedAt: string;
  status?: SubmittedRequestStatus;
  draft: ClientRequestDraft;
  brief: GeneratedClientBrief;
  docStyle?: 'executive' | 'minimal' | 'compact';
  showColorSwatches?: boolean;
  showHeaderBranding?: boolean;
}

export const ProjectSpecificationDocument: React.FC<
  ProjectSpecificationDocumentProps
> = ({
  requestId,
  submittedAt,
  status,
  draft,
  brief,
  docStyle = 'executive',
  showColorSwatches = true,
  showHeaderBranding = true,
}) => {
  const { quickGlance } = brief;

  const primaryPhone =
    formatIndianPhoneDisplay(draft.mobileWhatsapp) || 'Not specified';
  const altPhone = formatIndianPhoneDisplay(draft.alternatePhone);
  const businessPhone = formatIndianPhoneDisplay(draft.businessPhone);

  const socialEntries = [
    { label: 'WhatsApp Business', value: draft.socialLinks.whatsappBusiness },
    { label: 'Instagram', value: draft.socialLinks.instagram },
    { label: 'Facebook', value: draft.socialLinks.facebook },
    { label: 'YouTube', value: draft.socialLinks.youtube },
    { label: 'LinkedIn', value: draft.socialLinks.linkedin },
    { label: 'X / Twitter', value: draft.socialLinks.twitterX },
    {
      label: 'Google Business Profile',
      value: draft.socialLinks.googleBusinessProfile,
    },
    {
      label: 'Existing Website / Catalog',
      value: draft.socialLinks.existingWebsiteOrCatalog,
    },
  ].filter((item) => item.value.trim().length > 0);

  const headerClasses =
    docStyle === 'minimal'
      ? 'px-6 sm:px-8 py-4 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-4'
      : docStyle === 'compact'
      ? 'px-5 py-3.5 border-b border-slate-900 bg-slate-50 flex flex-wrap items-center justify-between gap-3'
      : 'px-6 sm:px-8 py-5 border-b-2 border-slate-900 bg-slate-50 flex flex-wrap items-center justify-between gap-4';

  const bodySpacingClasses =
    docStyle === 'compact'
      ? 'p-5 space-y-4 text-[11px] leading-snug'
      : 'p-6 sm:p-8 space-y-6 text-xs leading-relaxed';

  return (
    <article
      data-testid="specification-blueprint-document"
      data-doc-style={docStyle}
      aria-label="Project Specification Document and Technical Blueprint"
      className="blueprint-sheet-doc bg-white text-slate-900 rounded-2xl border border-slate-300 dark:border-zinc-700 shadow-2xl overflow-hidden max-w-[820px] mx-auto"
    >
      {/* Document Header */}
      {showHeaderBranding && (
        <header className={headerClasses}>
          <div className="flex items-center gap-3 min-w-0">
            <StudioLogo
              logoDataUrl={null}
              companyName={YOUBEEFORGE_INFO.studioName}
              size="md"
            />
            <div>
              <div className="font-display text-lg font-extrabold tracking-tight text-slate-950 leading-none">
                {YOUBEEFORGE_INFO.studioName}
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-amber-700 mt-1">
                Project Specification Document · Technical Blueprint
              </div>
            </div>
          </div>

          <div className="text-left sm:text-right font-mono text-[11px] text-slate-700 space-y-0.5 tabular-nums">
            <div className="font-bold text-slate-950">Ref: {requestId}</div>
            <div>Date: {formatSubmissionDate(submittedAt)}</div>
            {status && <div>Status: {status}</div>}
            <div className="text-slate-500">
              {YOUBEEFORGE_INFO.phone} · {YOUBEEFORGE_INFO.email}
            </div>
          </div>
        </header>
      )}

      <div className={bodySpacingClasses}>
        {/* 1. Organization & Contact Summary */}
        <section className="blueprint-section pb-5 border-b border-slate-200 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0 flex-1">
            {draft.logoDataUrl ? (
              <img
                src={draft.logoDataUrl}
                alt={draft.businessName || 'Brand mark'}
                className="w-14 h-14 rounded-xl object-contain border border-slate-200 bg-white p-1.5 shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-slate-900 text-amber-400 font-display text-xl font-bold flex items-center justify-center shrink-0">
                {(draft.businessName.trim() || 'Y').charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {quickGlance.projectType}
              </div>
              <h2 className="font-display text-xl font-extrabold text-slate-950 leading-tight mt-0.5">
                {draft.businessName.trim() || 'Untitled Organization'}
              </h2>
              {draft.businessTagline.trim() && (
                <p className="text-xs text-slate-600 mt-0.5">
                  {draft.businessTagline.trim()}
                </p>
              )}
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-700">
                <span>
                  <strong>Contact:</strong> {draft.fullName.trim() || '—'}
                </span>
                <span className="font-mono tabular-nums">
                  <strong>Primary:</strong> {primaryPhone}
                </span>
                {altPhone && (
                  <span className="font-mono tabular-nums">
                    <strong>Alternate:</strong> {altPhone}
                  </span>
                )}
                {businessPhone && (
                  <span className="font-mono tabular-nums">
                    <strong>Business:</strong> {businessPhone}
                  </span>
                )}
                {draft.email.trim() && (
                  <span>
                    <strong>Email:</strong> {draft.email.trim()}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2.5 text-[11px] space-y-1 shrink-0 min-w-[200px]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500">Delivery Target</span>
              <span className="font-bold text-slate-900">
                {quickGlance.timelineLabel}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500">Budget Allocation</span>
              <span className="font-bold text-slate-900 tabular-nums">
                {quickGlance.budgetLabel}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500">Architecture Tier</span>
              <span className="font-bold text-amber-800">
                {quickGlance.complexity} ({quickGlance.pagesList.length} Pages)
              </span>
            </div>
          </div>
        </section>

        {/* 2. Executive Scope Summary */}
        <section className="blueprint-section bg-amber-50/80 border border-amber-200 rounded-xl p-4">
          <div className="text-[10px] font-bold uppercase tracking-widest text-amber-900 mb-1.5">
            Executive Scope Summary
          </div>
          <p
            data-testid="blueprint-executive-summary"
            className="text-xs text-slate-800 leading-relaxed whitespace-pre-line"
          >
            {brief.executiveSummary}
          </p>
        </section>

        {/* 3. Visual Design System & Color Tokens */}
        <section className="blueprint-section space-y-3">
          <h3 className="text-[11px] font-extrabold uppercase tracking-widest text-slate-900 border-b border-slate-200 pb-1.5">
            01. Visual Design System &amp; Color Specification
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="border border-slate-200 rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">Theme Polarity</span>
                <span className="font-semibold text-slate-700">
                  {quickGlance.themeLabel}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">Palette Config</span>
                <span className="text-slate-700 text-right">
                  {quickGlance.colorPaletteName}
                </span>
              </div>

              {showColorSwatches &&
                (quickGlance.darkSwatches && quickGlance.lightSwatches ? (
                  <div className="space-y-2 pt-1">
                    <div>
                      <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Dark Mode Tokens
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {quickGlance.darkSwatches.map((swatch) => (
                          <div
                            key={swatch.label}
                            className="flex items-center gap-1.5 px-2 py-1 rounded-md border border-slate-200 bg-slate-50"
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-sm border border-black/15 shrink-0"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <span className="font-mono text-[10px] font-bold text-slate-900">
                              {swatch.hex}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Light Mode Tokens
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {quickGlance.lightSwatches.map((swatch) => (
                          <div
                            key={swatch.label}
                            className="flex items-center gap-1.5 px-2 py-1 rounded-md border border-slate-200 bg-slate-50"
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-sm border border-black/15 shrink-0"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <span className="font-mono text-[10px] font-bold text-slate-900">
                              {swatch.hex}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {quickGlance.swatches.map((swatch) => (
                      <div
                        key={swatch.label}
                        className="flex items-center gap-1.5 px-2 py-1 rounded-md border border-slate-200 bg-slate-50"
                      >
                        <span
                          className="w-4 h-4 rounded-sm border border-black/15 shrink-0"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <div className="leading-tight">
                          <div className="text-[9px] text-slate-500">
                            {swatch.label}
                          </div>
                          <div className="font-mono text-[10px] font-bold text-slate-900">
                            {swatch.hex}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
            </div>

            <div className="border border-slate-200 rounded-xl p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">Typography</span>
                <span className="text-slate-700 text-right">
                  {quickGlance.fontStyleLabel}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">Corner Radius</span>
                <span className="text-slate-700">
                  {quickGlance.cornerStyleLabel}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">Localization</span>
                <span className="text-slate-700 text-right">
                  {quickGlance.languagesList.join(', ')}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">Market Scope</span>
                <span className="text-slate-700">
                  {quickGlance.targetCustomersLabel}
                </span>
              </div>
              <div className="pt-1 border-t border-slate-100">
                <span className="font-bold text-slate-900">
                  Surface Aesthetics:{' '}
                </span>
                <span className="text-slate-700">
                  {quickGlance.visualStyles.length > 0
                    ? quickGlance.visualStyles.join(', ')
                    : 'Standard Enterprise UI'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Information Architecture & Section Sequence */}
        <section className="blueprint-section space-y-3">
          <h3 className="text-[11px] font-extrabold uppercase tracking-widest text-slate-900 border-b border-slate-200 pb-1.5">
            02. Sitemap, Section Sequence &amp; Motion Choreography
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="border border-slate-200 rounded-xl p-3 space-y-2">
              <div className="font-bold text-slate-900">
                Landing Section Sequence (Top → Bottom)
              </div>
              <ol className="space-y-1">
                {quickGlance.layoutSequence.map((block) => (
                  <li
                    key={block.id}
                    className="flex items-center justify-between gap-2 text-[11px] py-0.5 border-b border-slate-100 last:border-b-0"
                  >
                    <span className="text-slate-800">
                      <span className="font-mono font-bold text-amber-800 mr-1.5 tabular-nums">
                        {String(block.order).padStart(2, '0')}.
                      </span>
                      {block.label}
                    </span>
                    {block.variantLabel && (
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">
                        {block.variantLabel}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-3">
              <div className="border border-slate-200 rounded-xl p-3">
                <div className="font-bold text-slate-900 mb-1">
                  Sitemap Routes ({quickGlance.pagesList.length})
                </div>
                <p className="text-[11px] text-slate-700">
                  {quickGlance.pagesList.join(' · ')}
                </p>
              </div>

              <div className="border border-slate-200 rounded-xl p-3">
                <div className="font-bold text-slate-900 mb-1">
                  Functional Modules ({quickGlance.mustHaveFeatures.length})
                </div>
                <p className="text-[11px] text-slate-700">
                  {quickGlance.mustHaveFeatures.length > 0
                    ? quickGlance.mustHaveFeatures.join(' · ')
                    : 'Standard responsive architecture & contact routing'}
                </p>
              </div>

              <div className="border border-slate-200 rounded-xl p-3">
                <div className="font-bold text-slate-900 mb-1">
                  Motion Presets ({quickGlance.animationLevel})
                </div>
                <p className="text-[11px] text-slate-700">
                  {quickGlance.selectedAnimations.length > 0
                    ? quickGlance.selectedAnimations.join(' · ')
                    : 'Zero-Motion Performance Mode'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Infrastructure, Operations & Channels */}
        <section className="blueprint-section space-y-3">
          <h3 className="text-[11px] font-extrabold uppercase tracking-widest text-slate-900 border-b border-slate-200 pb-1.5">
            03. Infrastructure, Operations &amp; Reference Notes
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
            <div className="border border-slate-200 rounded-xl p-3 space-y-1.5">
              <div>
                <strong className="text-slate-900">Address:</strong>{' '}
                <span className="text-slate-700">
                  {draft.cityVillageAddress.trim() || 'Not specified'}
                </span>
              </div>
              <div>
                <strong className="text-slate-900">Operating Hours:</strong>{' '}
                <span className="text-slate-700">
                  {draft.workingDaysTimings.trim() || 'Not specified'}
                </span>
              </div>
              <div>
                <strong className="text-slate-900">Domain:</strong>{' '}
                <span className="text-slate-700 font-mono">
                  {draft.hasDomain === 'yes'
                    ? draft.domainName.trim() || 'Client-owned domain'
                    : 'New domain provisioning required'}
                </span>
              </div>
              <div>
                <strong className="text-slate-900">Brand Mark:</strong>{' '}
                <span className="text-slate-700">
                  {draft.hasLogo === 'yes'
                    ? draft.logoFileName || 'Asset attached'
                    : 'Custom brand mark required'}
                </span>
              </div>
              {draft.googleMapsLink.trim() && (
                <div className="break-all">
                  <strong className="text-slate-900">Geolocation URL:</strong>{' '}
                  <span className="text-slate-700">
                    {draft.googleMapsLink.trim()}
                  </span>
                </div>
              )}
            </div>

            <div className="border border-slate-200 rounded-xl p-3 space-y-1.5">
              {draft.businessStory.trim() && (
                <div>
                  <strong className="text-slate-900">Business Brief:</strong>{' '}
                  <span className="text-slate-700">
                    {draft.businessStory.trim()}
                  </span>
                </div>
              )}
              {draft.designVisionNotes.trim() && (
                <div>
                  <strong className="text-slate-900">
                    Technical Directives:
                  </strong>{' '}
                  <span className="text-slate-700">
                    {draft.designVisionNotes.trim()}
                  </span>
                </div>
              )}
              {draft.referenceLinks.trim() && (
                <div className="break-all">
                  <strong className="text-slate-900">Reference URLs:</strong>{' '}
                  <span className="text-slate-700">
                    {draft.referenceLinks.trim()}
                  </span>
                </div>
              )}
              {socialEntries.length > 0 && (
                <div className="pt-1 border-t border-slate-100">
                  <strong className="text-slate-900">Digital Channels:</strong>{' '}
                  <span className="text-slate-700">
                    {socialEntries
                      .map((s) => `${s.label}: ${s.value.trim()}`)
                      .join(' · ')}
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Footer Sign-off */}
        <footer className="blueprint-section pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
          <div>
            Prepared via{' '}
            <strong className="text-slate-800">
              {YOUBEEFORGE_INFO.studioName} Client Specification Portal
            </strong>
          </div>
          <div className="font-mono tabular-nums">
            {YOUBEEFORGE_INFO.phone} · {YOUBEEFORGE_INFO.email}
          </div>
        </footer>
      </div>
    </article>
  );
};

// Backward-compatible export alias for Admin Command Center
export const BlueprintA4Document = ProjectSpecificationDocument;
