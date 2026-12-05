import React from 'react';
import { CheckSquare, Globe, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { YOUBEEFORGE_INFO } from '../../data/portalOptions';
import type {
  ClientRequestDraft,
  GeneratedClientBrief,
  SubmittedRequestStatus,
} from '../../types/portal';
import { formatSubmissionDate } from '../../utils/clientBrief';
import { StudioLogo } from '../StudioLogo';

interface BlueprintA4DocumentProps {
  requestId: string;
  submittedAt: string;
  status?: SubmittedRequestStatus | 'Preview Draft';
  draft: ClientRequestDraft;
  brief: GeneratedClientBrief;
}

export const BlueprintA4Document: React.FC<BlueprintA4DocumentProps> = ({
  requestId,
  submittedAt,
  status = 'Preview Draft',
  draft,
  brief,
}) => {
  const { quickGlance, executiveSummary } = brief;

  const socialEntries: Array<{ label: string; value: string }> = [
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

  const referenceLines = draft.referenceLinks
    .split(/\n|,/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <article
      aria-label="A4 Website Design and Development Request Blueprint"
      data-testid="blueprint-a4-document"
      className="blueprint-a4-doc w-full max-w-[210mm] mx-auto bg-white text-slate-900 border border-slate-300 dark:border-zinc-700 shadow-2xl print:shadow-none print:border-0"
    >
      {/* Top Executive Accent Hairline */}
      <div
        className="h-1.5 w-full bg-slate-900 flex"
        style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }}
      >
        <div className="w-1/3 bg-amber-500 h-full" />
        <div className="w-1/6 bg-emerald-500 h-full" />
        <div className="flex-1 bg-slate-900 h-full" />
      </div>

      <div className="p-5 sm:p-8 md:p-10 print:px-1 print:py-3 space-y-6 print:space-y-5">
        {/* DOCUMENT HEADER */}
        <header className="blueprint-section pb-5 border-b-2 border-slate-900 flex flex-col sm:flex-row print:flex-row sm:items-start print:items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="shrink-0 mt-0.5">
              <StudioLogo
                logoDataUrl={null}
                companyName={YOUBEEFORGE_INFO.studioName}
                size="md"
              />
            </div>
            <div className="min-w-0">
              <div className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-950 leading-none">
                {YOUBEEFORGE_INFO.studioName}
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-700 mt-1">
                Web Design &amp; Digital Engineering Studio
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 font-mono">
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3 h-3 text-slate-500 shrink-0" />
                  {YOUBEEFORGE_INFO.phone}
                </span>
                <span className="inline-flex items-center gap-1 break-all">
                  <Mail className="w-3 h-3 text-slate-500 shrink-0" />
                  {YOUBEEFORGE_INFO.email}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                  {YOUBEEFORGE_INFO.location}
                </span>
              </div>
            </div>
          </div>

          <div className="sm:text-right print:text-right shrink-0 bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-lg">
            <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Request ID
            </div>
            <div
              data-testid="blueprint-request-id"
              className="text-sm sm:text-base font-extrabold font-mono text-slate-950 tracking-tight tabular-nums"
            >
              {requestId}
            </div>
            <div className="mt-1.5 flex sm:justify-end print:justify-end items-center gap-2 text-[11px] text-slate-600">
              <span>Date: {formatSubmissionDate(submittedAt)}</span>
              <span className="text-slate-300">|</span>
              <span className="font-semibold text-emerald-700">{status}</span>
            </div>
          </div>
        </header>

        {/* DOCUMENT TITLE BANNER */}
        <div className="blueprint-section bg-slate-900 text-white px-4 py-3 rounded-lg flex flex-col sm:flex-row print:flex-row sm:items-center print:items-center justify-between gap-2">
          <div>
            <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.12em] text-amber-400">
              WEBSITE DESIGN &amp; DEVELOPMENT REQUEST BLUEPRINT
            </h2>
            <p className="text-[11px] text-slate-300 mt-0.5">
              Client Specification Sheet · Prepared for {YOUBEEFORGE_INFO.ownerName} ({YOUBEEFORGE_INFO.studioName})
            </p>
          </div>
          <div className="text-[11px] font-mono text-slate-200 sm:text-right print:text-right shrink-0">
            Scope: {quickGlance.complexity} Tier · {quickGlance.pagesList.length} Pages ·{' '}
            {quickGlance.layoutSequence.length} Blocks
          </div>
        </div>

        {/* SECTION 1: CLIENT & BUSINESS PROFILE */}
        <section className="blueprint-section space-y-3">
          <div className="flex items-center justify-between border-b border-slate-300 pb-1.5">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.12em] text-slate-900">
              01 · Client &amp; Business Profile
            </h3>
            <span className="text-[11px] font-medium text-slate-500">
              Preferred Contact: {quickGlance.preferredContactLabel}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-4 items-start">
            <div
              className={
                draft.logoDataUrl
                  ? 'md:col-span-9 print:col-span-9'
                  : 'md:col-span-12 print:col-span-12'
              }
            >
              <table className="w-full text-xs border-collapse border border-slate-200">
                <tbody>
                  <tr className="border-b border-slate-200">
                    <th className="w-1/3 bg-slate-50 px-3 py-2 text-left font-semibold text-slate-600 align-top">
                      Client Full Name
                    </th>
                    <td className="px-3 py-2 font-bold text-slate-950 break-words">
                      {draft.fullName.trim() || '— Not provided —'}
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <th className="bg-slate-50 px-3 py-2 text-left font-semibold text-slate-600 align-top">
                      Business / Shop Name
                    </th>
                    <td className="px-3 py-2 text-slate-950 break-words">
                      <span className="font-bold">
                        {draft.businessName.trim() || '— Not provided —'}
                      </span>
                      {draft.businessTagline.trim() && (
                        <span className="block text-[11px] text-slate-600 mt-0.5">
                          Tagline: &ldquo;{draft.businessTagline.trim()}&rdquo;
                        </span>
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <th className="bg-slate-50 px-3 py-2 text-left font-semibold text-slate-600 align-top">
                      Phone / WhatsApp
                    </th>
                    <td className="px-3 py-2 font-mono text-slate-900 break-words">
                      {draft.mobileWhatsapp.trim() || '— Not provided —'}
                      {draft.alternatePhone.trim() && (
                        <span className="text-slate-500 ml-2">
                          (Alt: {draft.alternatePhone.trim()})
                        </span>
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <th className="bg-slate-50 px-3 py-2 text-left font-semibold text-slate-600 align-top">
                      Email Address
                    </th>
                    <td className="px-3 py-2 text-slate-900 break-all">
                      {draft.email.trim() || 'Not provided'}
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <th className="bg-slate-50 px-3 py-2 text-left font-semibold text-slate-600 align-top">
                      Address &amp; Timings
                    </th>
                    <td className="px-3 py-2 text-slate-900 break-words">
                      <div>
                        {draft.cityVillageAddress.trim() || 'Not provided'}
                      </div>
                      {draft.workingDaysTimings.trim() && (
                        <div className="text-[11px] text-slate-600 mt-0.5">
                          Timings: {draft.workingDaysTimings.trim()}
                        </div>
                      )}
                      {draft.googleMapsLink.trim() && (
                        <div className="text-[11px] text-blue-700 font-mono mt-0.5 break-all">
                          Google Maps: {draft.googleMapsLink.trim()}
                        </div>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <th className="bg-slate-50 px-3 py-2 text-left font-semibold text-slate-600 align-top">
                      Domain &amp; Logo Status
                    </th>
                    <td className="px-3 py-2 text-slate-900">
                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        <span>
                          <strong>Domain:</strong>{' '}
                          {draft.hasDomain === 'yes'
                            ? draft.domainName.trim() || 'Yes (Owned)'
                            : 'No — Needs new domain'}
                        </span>
                        <span>
                          <strong>Logo:</strong>{' '}
                          {draft.hasLogo === 'yes'
                            ? draft.logoDataUrl
                              ? 'Yes (Uploaded)'
                              : 'Yes (Will share)'
                            : 'No — Needs logo design'}
                        </span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {draft.logoDataUrl && (
              <div className="md:col-span-3 print:col-span-3 border border-slate-200 rounded-lg p-3 bg-slate-50 flex flex-col items-center justify-center text-center">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Client Logo
                </div>
                <img
                  src={draft.logoDataUrl}
                  alt={`${draft.businessName || 'Client'} uploaded logo`}
                  className="max-h-24 max-w-full object-contain rounded bg-white p-1 border border-slate-200"
                />
              </div>
            )}
          </div>

          {socialEntries.length > 0 && (
            <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/70">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1.5">
                <Globe className="w-3 h-3 text-slate-500" />
                Social Media &amp; Online Links
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
                {socialEntries.map((item) => (
                  <div key={item.label} className="break-all">
                    <span className="font-semibold text-slate-700">
                      {item.label}:{' '}
                    </span>
                    <span className="text-slate-900 font-mono">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* SECTION 2: BUSINESS VISION & AUTO-GENERATED EXECUTIVE SUMMARY */}
        <section className="blueprint-section space-y-3">
          <div className="flex items-center justify-between border-b border-slate-300 pb-1.5">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.12em] text-slate-900">
              02 · Business Vision &amp; Executive Summary
            </h3>
            <span className="text-[11px] font-medium text-slate-500">
              Auto-Compiled Studio Brief
            </span>
          </div>

          {/* Auto-Generated Executive Summary Box */}
          <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-amber-800 mb-1">
              Executive Brief Summary
            </div>
            <p className="text-xs leading-relaxed text-slate-800">
              {executiveSummary}
            </p>
          </div>

          {/* Structured Key Facts Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3 text-xs">
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Website Category
              </div>
              <div className="font-bold text-slate-950 mt-0.5">
                {quickGlance.projectType}
              </div>
            </div>
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Target Customers &amp; Languages
              </div>
              <div className="font-bold text-slate-950 mt-0.5">
                {quickGlance.targetCustomersLabel} ·{' '}
                {quickGlance.languagesList.join(', ')}
              </div>
            </div>
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Expected Launch Timeline
              </div>
              <div className="font-bold text-slate-950 mt-0.5">
                {quickGlance.timelineLabel}
              </div>
            </div>
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Budget Comfort Range
              </div>
              <div className="font-bold text-emerald-800 mt-0.5">
                {quickGlance.budgetLabel}
              </div>
            </div>
          </div>

          {(draft.businessStory.trim() ||
            draft.designVisionNotes.trim() ||
            referenceLines.length > 0) && (
            <div className="border border-slate-200 rounded-lg p-3.5 space-y-2.5 text-xs">
              {draft.businessStory.trim() && (
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Client&rsquo;s Business Description
                  </div>
                  <p className="text-slate-800 mt-0.5 leading-relaxed whitespace-pre-line">
                    {draft.businessStory.trim()}
                  </p>
                </div>
              )}
              {draft.designVisionNotes.trim() && (
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Design Vision &amp; Inspiration Notes
                  </div>
                  <p className="text-slate-800 mt-0.5 leading-relaxed whitespace-pre-line">
                    {draft.designVisionNotes.trim()}
                  </p>
                </div>
              )}
              {referenceLines.length > 0 && (
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Reference Website Links
                  </div>
                  <ul className="mt-1 space-y-0.5 font-mono text-[11px] text-blue-800 break-all">
                    {referenceLines.map((link, idx) => (
                      <li key={idx}>• {link}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>

        {/* SECTION 3: VISUAL IDENTITY & COLOR PALETTE */}
        <section className="blueprint-section space-y-3">
          <div className="flex items-center justify-between border-b border-slate-300 pb-1.5">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.12em] text-slate-900">
              03 · Visual Identity &amp; Color Palette
            </h3>
            <span className="text-[11px] font-medium text-slate-500">
              {quickGlance.colorPaletteName}
            </span>
          </div>

          {/* Color Swatch Row with Real Rendered Swatch Circles + Hex Codes */}
          <div className="grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 gap-2.5">
            {quickGlance.swatches.map((swatch) => (
              <div
                key={`${swatch.label}-${swatch.hex}`}
                className="border border-slate-200 rounded-lg p-2.5 flex items-center gap-2.5 bg-slate-50/50"
              >
                <span
                  className="w-8 h-8 rounded-full border border-slate-300 shrink-0 shadow-inner"
                  style={{
                    backgroundColor: swatch.hex,
                    printColorAdjust: 'exact',
                    WebkitPrintColorAdjust: 'exact',
                  }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold text-slate-500 truncate">
                    {swatch.label}
                  </div>
                  <div className="text-xs font-extrabold font-mono text-slate-950">
                    {swatch.hex}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-2.5 text-xs">
            <div className="border border-slate-200 rounded-lg p-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Website Theme Mode
              </div>
              <div className="font-bold text-slate-950 mt-0.5">
                {quickGlance.themeLabel}
              </div>
            </div>
            <div className="border border-slate-200 rounded-lg p-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Typography / Font Vibe
              </div>
              <div className="font-bold text-slate-950 mt-0.5">
                {quickGlance.fontStyleLabel}
              </div>
            </div>
            <div className="border border-slate-200 rounded-lg p-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Button &amp; Card Corners
              </div>
              <div className="font-bold text-slate-950 mt-0.5">
                {quickGlance.cornerStyleLabel}
              </div>
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg p-2.5 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mr-2">
              Visual &amp; Graphic Style:
            </span>
            <span className="font-semibold text-slate-900">
              {quickGlance.visualStyles.length > 0
                ? quickGlance.visualStyles.join(' · ')
                : 'Standard clean studio photography & icons'}
            </span>
          </div>
        </section>

        {/* SECTION 4: SELECTED PAGES, ROUGH LAYOUT BLUEPRINT & ANIMATIONS */}
        <section className="blueprint-section space-y-3">
          <div className="flex items-center justify-between border-b border-slate-300 pb-1.5">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.12em] text-slate-900">
              04 · Selected Pages, Home Page Blueprint &amp; Features
            </h3>
            <span className="text-[11px] font-medium text-slate-500 tabular-nums">
              {quickGlance.pagesList.length} Pages ·{' '}
              {quickGlance.layoutSequence.length} Home Blocks ·{' '}
              {quickGlance.animationLevel} Motion
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-4 items-start">
            {/* Ordered Top-to-Bottom Home Page Wireframe Sequence */}
            <div className="border border-slate-200 rounded-lg p-3.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Home Page Section Order (Top → Bottom)
              </div>
              <ol className="space-y-1.5 text-xs">
                {quickGlance.layoutSequence.map((block) => (
                  <li
                    key={block.id}
                    className="flex items-start gap-2 pb-1.5 border-b border-slate-100 last:border-b-0 last:pb-0"
                  >
                    <span className="w-5 h-5 rounded bg-slate-900 text-white text-[10px] font-bold font-mono flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                      {block.order}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-950 leading-snug">
                        {block.label}
                      </div>
                      {block.variantLabel && (
                        <div className="text-[10px] font-medium text-amber-800">
                          Style: {block.variantLabel}
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Right Column: Pages + Features + Animations */}
            <div className="space-y-3">
              {/* Pages Included */}
              <div className="border border-slate-200 rounded-lg p-3.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Selected Website Pages ({quickGlance.pagesList.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {quickGlance.pagesList.map((pageName) => (
                    <span
                      key={pageName}
                      className="inline-block px-2 py-0.5 text-[11px] font-semibold bg-slate-100 text-slate-900 border border-slate-200 rounded"
                    >
                      {pageName}
                    </span>
                  ))}
                </div>
              </div>

              {/* Must-Have Features Checklist */}
              <div className="border border-slate-200 rounded-lg p-3.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Must-Have Features Checklist (
                  {quickGlance.mustHaveFeatures.length})
                </div>
                {quickGlance.mustHaveFeatures.length > 0 ? (
                  <ul className="space-y-1 text-xs">
                    {quickGlance.mustHaveFeatures.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-1.5 text-slate-900"
                      >
                        <CheckSquare className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">
                    Standard business contact &amp; information setup.
                  </p>
                )}
              </div>

              {/* Animations & Motion Preferences */}
              <div className="border border-slate-200 rounded-lg p-3.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Selected Animations &amp; Effects ({quickGlance.animationLevel}{' '}
                  Tier)
                </div>
                <div className="text-xs text-slate-900 leading-relaxed">
                  {quickGlance.selectedAnimations.length > 0
                    ? quickGlance.selectedAnimations.join(' · ')
                    : 'No special animations requested (Ultra-Fast clean loading)'}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DOCUMENT FOOTER */}
        <footer className="blueprint-section pt-4 border-t border-slate-300 flex flex-col sm:flex-row print:flex-row sm:items-center print:items-center justify-between gap-2 text-[11px] text-slate-600">
          <div className="flex items-center gap-1.5 font-semibold text-slate-800">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>
              {YOUBEEFORGE_INFO.studioName} · {YOUBEEFORGE_INFO.websiteUrl}
            </span>
          </div>
          <div className="font-mono text-[10px] text-slate-500">
            {requestId} · {YOUBEEFORGE_INFO.phone} · {YOUBEEFORGE_INFO.email}
          </div>
        </footer>
      </div>
    </article>
  );
};
