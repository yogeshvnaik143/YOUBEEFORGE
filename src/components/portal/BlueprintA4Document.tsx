import React from 'react';
import {
  YOUBEEFORGE_EULA_CLAUSES,
  YOUBEEFORGE_EULA_HEADER,
} from '../../data/clientEula';
import {
  DRIVE_ASSET_CATEGORY_OPTIONS,
  YOUBEEFORGE_INFO,
} from '../../data/portalOptions';
import type {
  ClientRequestDraft,
  GeneratedClientBrief,
  SubmittedRequestStatus,
} from '../../types/portal';
import { formatSubmissionDate } from '../../utils/clientBrief';
import { formatIndianPhoneDisplay } from '../../utils/portalStorage';
import { Document3DBorderOverlay } from '../A4DocumentPrimitives';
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

function getStatusPillColors(status: SubmittedRequestStatus | undefined): {
  bg: string;
  text: string;
  border: string;
  label: string;
} {
  switch (status) {
    case 'Completed':
      return {
        bg: '#ECFDF5',
        text: '#047857',
        border: '#A7F3D0',
        label: 'COMPLETED',
      };
    case 'Declined':
      return {
        bg: '#FEF2F2',
        text: '#B91C1C',
        border: '#FECACA',
        label: 'DECLINED',
      };
    case 'In Progress':
      return {
        bg: '#EEF2FF',
        text: '#4338CA',
        border: '#C7D2FE',
        label: 'IN PROGRESS',
      };
    case 'Quoted':
      return {
        bg: '#FFFBEB',
        text: '#B45309',
        border: '#FDE68A',
        label: 'QUOTED',
      };
    case 'Reviewed':
      return {
        bg: '#EFF6FF',
        text: '#1D4ED8',
        border: '#BFDBFE',
        label: 'REVIEWED',
      };
    case 'Awaiting Review':
      return {
        bg: '#FFFBEB',
        text: '#B45309',
        border: '#FDE68A',
        label: 'AWAITING REVIEW',
      };
    default:
      return {
        bg: '#ECFDF5',
        text: '#047857',
        border: '#A7F3D0',
        label: 'ACKNOWLEDGED',
      };
  }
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
  const statusBadge = getStatusPillColors(status);
  const formattedDate = formatSubmissionDate(submittedAt);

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

  const referenceEntries = (
    quickGlance.referenceEntries ||
    draft.referenceEntries ||
    []
  ).filter((r) => r.url.trim() || r.adoptNotes.trim());

  const driveAssetLinks = (
    quickGlance.driveAssetLinks ||
    draft.driveAssetLinks ||
    []
  ).filter((d) => d.url.trim());

  const subModeSummary = [
    quickGlance.darkSubModeLabel,
    quickGlance.lightSubModeLabel,
  ]
    .filter(Boolean)
    .join(' + ');

  return (
    <article
      data-testid="specification-blueprint-document"
      data-doc-style={docStyle}
      aria-label="Two-Page Project Specification Document and Legal Agreement"
      className="blueprint-sheet-doc max-w-[820px] mx-auto space-y-6 print:space-y-0"
    >
      {/* ====================================================================
          PAGE 1 — SUBMISSION ACKNOWLEDGEMENT & PROJECT BLUEPRINT
          (Strict 10mm Uniform Inset 3D Multi-Layered Line Border)
      ==================================================================== */}
      <section
        data-testid="blueprint-page-1"
        className="ybf-doc-page ybf-doc-page-flow ybf-doc-page-break relative bg-white text-[#0F172A] rounded-2xl print:rounded-none shadow-2xl print:shadow-none overflow-visible flex flex-col justify-between"
        style={{
          padding: '13.5mm',
        }}
      >
        <Document3DBorderOverlay insetMm={10} />

        <div className="relative z-10 flex-1 flex flex-col justify-between gap-2.5 text-[10.5px] leading-snug">
          <div className="space-y-2.5">
          {/* Executive Royal Navy + Gold Header Banner (Single-Row Desktop & Print) */}
          {showHeaderBranding && (
            <header className="space-y-1.5">
              <div
                className="rounded-lg px-3.5 py-2.5 text-white flex flex-col sm:flex-row print:flex-row items-start sm:items-center print:items-center justify-between gap-2.5"
                style={{
                  background:
                    'linear-gradient(135deg, #0F172A 0%, #1E3A8A 70%, #1D4ED8 100%)',
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-1 rounded-lg bg-white/10 border border-white/15 shrink-0">
                    <StudioLogo
                      logoDataUrl={null}
                      companyName={YOUBEEFORGE_INFO.studioName}
                      size="sm"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-[15px] font-extrabold tracking-tight text-white leading-none">
                      {YOUBEEFORGE_INFO.studioName}
                    </div>
                    <div className="text-[8.5px] font-mono font-semibold uppercase tracking-[0.12em] text-[#FCD34D] mt-1 whitespace-nowrap">
                      Submission Acknowledgement &amp; Project Blueprint
                    </div>
                  </div>
                </div>

                <div className="text-left sm:text-right print:text-right font-mono text-[9.5px] space-y-0.5 tabular-nums shrink-0">
                  <div className="flex items-center sm:justify-end print:justify-end gap-1.5">
                    <span className="font-bold text-white whitespace-nowrap">
                      REF: {requestId}
                    </span>
                    <span
                      className="px-1.5 py-0.5 rounded text-[8px] font-bold tracking-wider whitespace-nowrap"
                      style={{
                        backgroundColor: statusBadge.bg,
                        color: statusBadge.text,
                        border: `1px solid ${statusBadge.border}`,
                      }}
                    >
                      {statusBadge.label}
                    </span>
                  </div>
                  <div className="text-blue-100 whitespace-nowrap">
                    Submitted: {formattedDate}
                  </div>
                  <div className="text-blue-200/90 text-[8.5px] whitespace-nowrap">
                    {YOUBEEFORGE_INFO.phone} · {YOUBEEFORGE_INFO.email}
                  </div>
                </div>
              </div>
              <div className="h-[1.5px] w-full bg-[#D97706]" />
            </header>
          )}

          {/* 1. Client & Business Contact Profile */}
          <div className="blueprint-section grid grid-cols-1 sm:grid-cols-12 print:grid-cols-12 gap-2.5 pb-2.5 border-b border-slate-200">
            <div className="sm:col-span-8 print:col-span-8 flex items-start gap-2.5 min-w-0">
              {draft.logoDataUrl ? (
                <img
                  src={draft.logoDataUrl}
                  alt={draft.businessName || 'Brand mark'}
                  className="w-11 h-11 rounded-lg object-contain border border-[#CBD5E1] bg-white p-1 shrink-0 ybf-hires-asset"
                />
              ) : (
                <div
                  className="w-11 h-11 rounded-lg text-[#FCD34D] font-display text-base font-bold flex items-center justify-center shrink-0"
                  style={{
                    background: 'linear-gradient(135deg, #0F172A, #1E3A8A)',
                  }}
                >
                  {(draft.businessName.trim() || 'Y').charAt(0).toUpperCase()}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE] text-[8.5px] font-bold uppercase tracking-wider">
                    {quickGlance.projectType}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] text-[8.5px] font-bold uppercase tracking-wider">
                    {quickGlance.complexity} · {quickGlance.pagesList.length} Pages
                  </span>
                </div>
                <h2 className="font-display text-base font-extrabold text-[#0F172A] leading-tight mt-0.5">
                  {draft.businessName.trim() || 'Untitled Organization'}
                </h2>
                {draft.businessTagline.trim() && (
                  <p className="text-[10px] text-slate-600 mt-0.5">
                    {draft.businessTagline.trim()}
                  </p>
                )}
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[9.5px] text-slate-700">
                  <span>
                    <strong className="text-[#1E3A8A]">Contact:</strong>{' '}
                    {draft.fullName.trim() || '—'}
                  </span>
                  <span className="font-mono tabular-nums">
                    <strong className="text-[#1E3A8A]">Primary:</strong> {primaryPhone}
                  </span>
                  {altPhone && (
                    <span className="font-mono tabular-nums">
                      <strong className="text-[#1E3A8A]">Alt:</strong> {altPhone}
                    </span>
                  )}
                  {businessPhone && (
                    <span className="font-mono tabular-nums">
                      <strong className="text-[#1E3A8A]">Desk:</strong> {businessPhone}
                    </span>
                  )}
                  {draft.email.trim() && (
                    <span>
                      <strong className="text-[#1E3A8A]">Email:</strong>{' '}
                      {draft.email.trim()}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="sm:col-span-4 print:col-span-4 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF]/85 px-2.5 py-2 text-[9.5px] space-y-1">
              <div className="text-[8.5px] font-mono font-bold uppercase tracking-wider text-[#1E3A8A] border-b border-[#BFDBFE] pb-0.5">
                Commercial Parameters
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600 whitespace-nowrap">Delivery</span>
                <span className="font-bold text-[#0F172A] text-right">
                  {quickGlance.timelineLabel}
                </span>
              </div>
              {quickGlance.targetLaunchDate && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-600 whitespace-nowrap">Target Launch</span>
                  <span className="font-mono font-bold text-[#1E3A8A] tabular-nums text-right">
                    {quickGlance.targetLaunchDate}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600 whitespace-nowrap">Budget Band</span>
                <span className="font-bold text-[#047857] tabular-nums text-right">
                  {quickGlance.budgetLabel}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600 whitespace-nowrap">Motion Profile</span>
                <span className="font-bold text-[#4338CA] text-right">
                  {quickGlance.animationLevel}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Executive Scope Summary */}
          <div className="blueprint-section rounded-lg border border-[#FDE68A] border-l-[3px] border-l-[#D97706] bg-[#FFFBEB]/80 px-3 py-2">
            <div className="text-[8.5px] font-mono font-bold uppercase tracking-widest text-[#B45309] mb-0.5">
              Executive Scope Summary
            </div>
            <p
              data-testid="blueprint-executive-summary"
              className="text-[9.8px] text-slate-800 leading-snug whitespace-pre-line"
            >
              {brief.executiveSummary}
            </p>
          </div>

          {/* 3. Visual Identity & Dual-Theme Color Swatches */}
          <div className="blueprint-section space-y-1.5">
            <h3 className="text-[9.5px] font-mono font-extrabold uppercase tracking-widest text-[#1E3A8A] bg-[#EFF6FF] border-l-[3px] border-l-[#1E3A8A] px-2.5 py-1 rounded-r">
              01 · Visual Identity &amp; Dual-Theme Color Specification
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2">
              <div className="border border-[#CBD5E1] rounded-lg p-2 bg-[#F8FAFC] space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[9.5px]">
                  <span className="font-bold text-[#0F172A] whitespace-nowrap">Theme Mode</span>
                  <span className="font-semibold text-[#1E3A8A] text-right">
                    {quickGlance.themeLabel}
                  </span>
                </div>
                {subModeSummary && (
                  <div className="flex items-center justify-between gap-2 text-[9.5px]">
                    <span className="font-bold text-[#0F172A] whitespace-nowrap">Display Calibration</span>
                    <span className="font-mono text-[8.8px] font-semibold text-[#4338CA] text-right">
                      {subModeSummary}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2 text-[9.5px]">
                  <span className="font-bold text-[#0F172A] whitespace-nowrap">Color System</span>
                  <span className="text-slate-700 text-right">
                    {quickGlance.colorPaletteName}
                  </span>
                </div>

                {showColorSwatches &&
                  (quickGlance.darkSwatches && quickGlance.lightSwatches ? (
                    <div className="space-y-1 pt-1 border-t border-slate-200">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[8px] font-bold uppercase tracking-wider text-slate-500 w-10 shrink-0">
                          Dark:
                        </span>
                        {quickGlance.darkSwatches.map((swatch) => (
                          <div
                            key={`d-${swatch.label}`}
                            className="flex items-center gap-1 px-1.5 py-0.5 rounded border border-slate-200 bg-white"
                          >
                            <span
                              className="inline-block w-3 h-3 rounded-full border border-slate-500/40 shrink-0"
                              style={{ backgroundColor: swatch.hex }}
                              aria-hidden="true"
                            />
                            <span className="font-mono text-[8.5px] font-bold text-slate-900">
                              {swatch.hex}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[8px] font-bold uppercase tracking-wider text-slate-500 w-10 shrink-0">
                          Light:
                        </span>
                        {quickGlance.lightSwatches.map((swatch) => (
                          <div
                            key={`l-${swatch.label}`}
                            className="flex items-center gap-1 px-1.5 py-0.5 rounded border border-slate-200 bg-white"
                          >
                            <span
                              className="inline-block w-3 h-3 rounded-full border border-slate-500/40 shrink-0"
                              style={{ backgroundColor: swatch.hex }}
                              aria-hidden="true"
                            />
                            <span className="font-mono text-[8.5px] font-bold text-slate-900">
                              {swatch.hex}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-200">
                      {quickGlance.swatches.map((swatch) => (
                        <div
                          key={swatch.label}
                          className="flex items-center gap-1.5 px-1.5 py-0.5 rounded border border-slate-200 bg-white"
                        >
                          <span
                            className="inline-block w-3 h-3 rounded-full border border-slate-500/40 shrink-0"
                            style={{ backgroundColor: swatch.hex }}
                            aria-hidden="true"
                          />
                          <div className="leading-tight">
                            <div className="text-[7.5px] text-slate-500">
                              {swatch.label}
                            </div>
                            <div className="font-mono text-[8.5px] font-bold text-slate-900">
                              {swatch.hex}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
              </div>

              <div className="border border-[#CBD5E1] rounded-lg p-2 bg-white space-y-1 text-[9.5px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#1E3A8A] whitespace-nowrap">Typography</span>
                  <span className="text-slate-800 text-right">
                    {quickGlance.fontStyleLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#1E3A8A] whitespace-nowrap">Corner Geometry</span>
                  <span className="text-slate-800 text-right">
                    {quickGlance.cornerStyleLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#1E3A8A] whitespace-nowrap">Languages</span>
                  <span className="text-slate-800 text-right">
                    {quickGlance.languagesList.join(', ')}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#1E3A8A] whitespace-nowrap">Target Market</span>
                  <span className="text-slate-800 text-right">
                    {quickGlance.targetCustomersLabel}
                  </span>
                </div>
                <div className="pt-1 border-t border-slate-100 leading-snug">
                  <strong className="text-[#1E3A8A]">Surface System: </strong>
                  <span className="text-slate-700">
                    {quickGlance.visualStyles.length > 0
                      ? quickGlance.visualStyles.join(', ')
                      : 'Standard Enterprise UI'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Selected Pages, Ordered Layout Blueprint & Motion Choreography */}
          <div className="blueprint-section space-y-1.5">
            <h3 className="text-[9.5px] font-mono font-extrabold uppercase tracking-widest text-[#1E3A8A] bg-[#EFF6FF] border-l-[3px] border-l-[#1E3A8A] px-2.5 py-1 rounded-r">
              02 · Selected Pages, Ordered Layout Blueprint &amp; Motion Choreography
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2">
              <div className="border border-[#CBD5E1] rounded-lg overflow-hidden">
                <div className="px-2.5 py-1 bg-[#EFF6FF] border-b border-[#BFDBFE] text-[9px] font-bold uppercase tracking-wider text-[#1E3A8A]">
                  Ordered Landing Layout Blueprint ({quickGlance.layoutSequence.length})
                </div>
                <ol className="divide-y divide-slate-100">
                  {quickGlance.layoutSequence.map((block, i) => (
                    <li
                      key={block.id}
                      className={`flex items-center justify-between gap-2 px-2.5 py-[3px] text-[9.3px] ${
                        i % 2 === 1 ? 'bg-[#F8FAFC]' : 'bg-white'
                      }`}
                    >
                      <span className="text-slate-800">
                        <span className="font-mono font-bold text-[#D97706] mr-1.5 tabular-nums">
                          {String(block.order).padStart(2, '0')}.
                        </span>
                        {block.label}
                      </span>
                      {block.variantLabel && (
                        <span className="text-[8.5px] font-mono text-[#4338CA] shrink-0">
                          {block.variantLabel}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="space-y-1.5">
                <div className="border border-[#CBD5E1] rounded-lg p-2 bg-white">
                  <div className="text-[8.8px] font-bold uppercase tracking-wider text-[#1E3A8A] mb-0.5">
                    Selected Sitemap Pages ({quickGlance.pagesList.length})
                  </div>
                  <p className="text-[9.3px] text-slate-700 leading-snug">
                    {quickGlance.pagesList.join(' · ')}
                  </p>
                </div>

                <div className="border border-[#CBD5E1] rounded-lg p-2 bg-[#F8FAFC]">
                  <div className="text-[8.8px] font-bold uppercase tracking-wider text-[#047857] mb-0.5">
                    Functional Modules ({quickGlance.mustHaveFeatures.length})
                  </div>
                  <p className="text-[9.3px] text-slate-700 leading-snug">
                    {quickGlance.mustHaveFeatures.length > 0
                      ? quickGlance.mustHaveFeatures.join(' · ')
                      : 'Standard responsive architecture & contact routing'}
                  </p>
                </div>

                <div className="border border-[#CBD5E1] rounded-lg p-2 bg-white">
                  <div className="text-[8.8px] font-bold uppercase tracking-wider text-[#4338CA] mb-0.5">
                    Motion Choreography ({quickGlance.animationLevel})
                  </div>
                  <p className="text-[9.3px] text-slate-700 leading-snug">
                    {quickGlance.selectedAnimations.length > 0
                      ? quickGlance.selectedAnimations.join(' · ')
                      : 'Zero-Motion Performance Mode'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 5. Location, Infrastructure & Digital Channels */}
          <div className="blueprint-section space-y-1.5">
            <h3 className="text-[9.5px] font-mono font-extrabold uppercase tracking-widest text-[#1E3A8A] bg-[#EFF6FF] border-l-[3px] border-l-[#1E3A8A] px-2.5 py-1 rounded-r">
              03 · Location, Infrastructure &amp; Digital Presence
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2 text-[9.3px]">
              <div className="border border-[#CBD5E1] rounded-lg p-2 bg-[#F8FAFC] space-y-0.5">
                <div>
                  <strong className="text-[#1E3A8A]">Location:</strong>{' '}
                  <span className="text-slate-700">
                    {draft.cityVillageAddress.trim() || 'Not specified'}
                  </span>
                </div>
                <div>
                  <strong className="text-[#1E3A8A]">Operating Hours:</strong>{' '}
                  <span className="text-slate-700">
                    {draft.workingDaysTimings.trim() || 'Not specified'}
                  </span>
                </div>
                <div>
                  <strong className="text-[#1E3A8A]">Domain:</strong>{' '}
                  <span className="text-slate-700 font-mono">
                    {draft.hasDomain === 'yes'
                      ? draft.domainName.trim() || 'Client-owned domain'
                      : 'New domain provisioning required'}
                  </span>
                </div>
                <div>
                  <strong className="text-[#1E3A8A]">Brand Mark:</strong>{' '}
                  <span className="text-slate-700">
                    {draft.hasLogo === 'yes'
                      ? draft.logoFileName || 'Asset attached'
                      : 'Custom brand mark required'}
                  </span>
                </div>
              </div>

              <div className="border border-[#CBD5E1] rounded-lg p-2 bg-white space-y-0.5">
                {draft.businessStory.trim() && (
                  <div>
                    <strong className="text-[#1E3A8A]">Business Brief:</strong>{' '}
                    <span className="text-slate-700">
                      {draft.businessStory.trim()}
                    </span>
                  </div>
                )}
                {draft.designVisionNotes.trim() && (
                  <div>
                    <strong className="text-[#1E3A8A]">Directives:</strong>{' '}
                    <span className="text-slate-700">
                      {draft.designVisionNotes.trim()}
                    </span>
                  </div>
                )}
                {socialEntries.length > 0 ? (
                  <div>
                    <strong className="text-[#1E3A8A]">Social Profiles:</strong>{' '}
                    <span className="text-slate-700">
                      {socialEntries
                        .map((s) => `${s.label}: ${s.value.trim()}`)
                        .join(' · ')}
                    </span>
                  </div>
                ) : (
                  <div>
                    <strong className="text-[#1E3A8A]">Social Profiles:</strong>{' '}
                    <span className="text-slate-500">None linked during intake</span>
                  </div>
                )}
              </div>
            </div>

            {(referenceEntries.length > 0 || driveAssetLinks.length > 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2 text-[9.2px]">
                {referenceEntries.length > 0 && (
                  <div className="border border-[#CBD5E1] rounded-lg p-2 bg-white space-y-1">
                    <div className="text-[8.5px] font-bold uppercase tracking-wider text-[#1E3A8A]">
                      Website References ({referenceEntries.length})
                    </div>
                    {referenceEntries.map((ref) => (
                      <div key={ref.id} className="text-slate-700 leading-snug">
                        <span className="font-mono font-semibold text-[#1E3A8A] break-all">
                          {ref.url.trim() || 'Reference'}
                        </span>
                        {ref.adoptNotes.trim() && (
                          <span className="text-slate-600">
                            {' '}— {ref.adoptNotes.trim()}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {driveAssetLinks.length > 0 && (
                  <div className="border border-[#CBD5E1] rounded-lg p-2 bg-[#F8FAFC] space-y-1">
                    <div className="text-[8.5px] font-bold uppercase tracking-wider text-[#047857]">
                      Google Drive Shared Assets ({driveAssetLinks.length})
                    </div>
                    {driveAssetLinks.map((asset) => {
                      const catLabel =
                        DRIVE_ASSET_CATEGORY_OPTIONS.find(
                          (c) => c.id === asset.category
                        )?.label || asset.category;
                      return (
                        <div key={asset.id} className="text-slate-700 leading-snug">
                          <span className="font-semibold text-[#047857]">
                            [{catLabel}]
                          </span>{' '}
                          <span className="font-mono text-[#1E3A8A] break-all">
                            {asset.url.trim()}
                          </span>
                          {asset.note.trim() && (
                            <span className="text-slate-600">
                              {' '}({asset.note.trim()})
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
          </div>

          {/* Page 1 Footer Colophon (Anchored cleanly inside 10mm 3D border) */}
          <footer className="mt-auto pt-1.5 border-t border-[#CBD5E1] flex items-center justify-between text-[8.5px] font-mono text-slate-500 shrink-0">
            <span className="font-semibold text-[#1E3A8A]">
              {YOUBEEFORGE_INFO.studioName.toUpperCase()} · OFFICIAL CLIENT ACKNOWLEDGEMENT
            </span>
            <span>REF {requestId} · PAGE 1 OF 2</span>
          </footer>
        </div>
      </section>

      {/* ====================================================================
          PAGE 2 — END-USER LICENSE AGREEMENT (EULA) & CLIENT LEGAL TERMS
          (Dedicated Page Break + Strict 10mm 3D Line Border + Verification Stamp)
      ==================================================================== */}
      <section
        data-testid="blueprint-page-2"
        className="ybf-doc-page ybf-doc-page-start relative bg-white text-[#0F172A] rounded-2xl print:rounded-none shadow-2xl print:shadow-none overflow-hidden flex flex-col justify-between"
        style={{
          padding: '13.5mm',
        }}
      >
        <Document3DBorderOverlay insetMm={10} />

        <div className="relative z-10 flex-1 flex flex-col justify-between gap-2 text-[10px] leading-snug">
          <div className="space-y-2.5">
          {/* Formal Legal Header */}
          <header className="space-y-1.5">
            <div
              className="rounded-lg px-3.5 py-2.5 text-white flex flex-col sm:flex-row print:flex-row items-start sm:items-center print:items-center justify-between gap-2.5"
              style={{
                background:
                  'linear-gradient(135deg, #0F172A 0%, #1E3A8A 70%, #1D4ED8 100%)',
              }}
            >
              <div>
                <div className="text-[8.5px] font-mono font-bold uppercase tracking-[0.14em] text-[#FCD34D]">
                  {YOUBEEFORGE_EULA_HEADER.providerEntity} · Proprietor:{' '}
                  {YOUBEEFORGE_EULA_HEADER.proprietor} ·{' '}
                  {YOUBEEFORGE_EULA_HEADER.jurisdiction}
                </div>
                <h2 className="font-display text-[15px] font-extrabold tracking-tight text-white mt-0.5">
                  {YOUBEEFORGE_EULA_HEADER.documentTitle}
                </h2>
              </div>

              <div className="text-left sm:text-right print:text-right font-mono text-[9px] text-blue-100 tabular-nums shrink-0">
                <div className="font-bold text-white whitespace-nowrap">
                  REF: {requestId}
                </div>
                <div className="whitespace-nowrap">Effective: {formattedDate}</div>
              </div>
            </div>
            <div className="h-[1.5px] w-full bg-[#D97706]" />
          </header>

          {/* Preamble */}
          <div className="rounded-lg bg-[#EFF6FF]/75 border border-[#BFDBFE] px-3 py-1.5 text-[9.3px] text-slate-700 leading-snug">
            {YOUBEEFORGE_EULA_HEADER.preamble}
          </div>

          {/* 7 Authoritative Numbered Legal Clauses */}
          <div className="space-y-1.5">
            {YOUBEEFORGE_EULA_CLAUSES.map((clause, index) => (
              <div
                key={clause.number}
                className={`rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 ${
                  index % 2 === 0 ? 'bg-white' : 'bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-mono text-[8.5px] font-bold px-1.5 py-[1px] rounded bg-[#1E3A8A] text-white tabular-nums">
                    {clause.number}
                  </span>
                  <h3 className="font-display text-[10.5px] font-bold text-[#0F172A]">
                    {clause.title}
                  </h3>
                </div>
                <p className="text-[9.2px] text-slate-700 leading-snug pl-7">
                  {clause.body}
                </p>
              </div>
            ))}
          </div>

          {/* Electronic Acceptance & Verification Stamp Block */}
          <div
            data-testid="eula-verification-stamp"
            className="rounded-xl border border-[#CBD5E1] border-t-[2.5px] border-t-[#1E3A8A] bg-gradient-to-r from-[#F8FAFC] via-white to-[#FFFBEB]/60 px-3 py-2.5 flex items-center justify-between gap-3"
          >
            <div className="space-y-1 text-[9.2px] flex-1 min-w-0">
              <div className="font-mono text-[8.5px] font-bold uppercase tracking-widest text-[#1E3A8A]">
                Electronic Acceptance &amp; Verification Record
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-slate-700">
                <div>
                  <strong className="text-[#0F172A]">Reference ID:</strong>{' '}
                  <span className="font-mono font-bold text-[#1E3A8A]">
                    {requestId}
                  </span>
                </div>
                <div>
                  <strong className="text-[#0F172A]">Submission Date:</strong>{' '}
                  <span className="font-mono">{formattedDate}</span>
                </div>
                <div>
                  <strong className="text-[#0F172A]">Client / Org:</strong>{' '}
                  {draft.businessName.trim() || draft.fullName.trim() || 'Recorded'}
                </div>
                <div>
                  <strong className="text-[#0F172A]">Proprietor:</strong>{' '}
                  {YOUBEEFORGE_EULA_HEADER.proprietor}
                </div>
              </div>
              <p className="text-[8.4px] text-slate-500 pt-0.5">
                Electronically generated &amp; verified via the YouBeeForge Enterprise
                Client Portal. Valid without physical ink signature under IT Act, 2000.
              </p>
            </div>

            {/* Pure Vector Authorized Seal Emblem (Generous Padded ViewBox — Zero Clipping) */}
            <div className="shrink-0 ybf-official-seal p-0.5" data-seal="true">
              <svg
                width="76"
                height="76"
                viewBox="0 0 104 104"
                fill="none"
                overflow="visible"
                role="img"
                aria-label="YouBeeForge Authorized Verification Seal"
                shapeRendering="geometricPrecision"
              >
                <circle
                  cx="52"
                  cy="52"
                  r="47"
                  fill="#FFFBEB"
                  stroke="#D97706"
                  strokeWidth="2"
                />
                <circle
                  cx="52"
                  cy="52"
                  r="41.5"
                  stroke="#1E3A8A"
                  strokeWidth="1.2"
                />
                <circle
                  cx="52"
                  cy="52"
                  r="36"
                  stroke="#D97706"
                  strokeWidth="0.9"
                  strokeDasharray="3 2"
                />
                <text
                  x="52"
                  y="38"
                  textAnchor="middle"
                  fill="#D97706"
                  fontSize="6.5"
                  fontWeight="700"
                  letterSpacing="1.1"
                  fontFamily="Inter, Noto Sans, sans-serif"
                >
                  AUTHORIZED
                </text>
                <text
                  x="52"
                  y="52"
                  textAnchor="middle"
                  fill="#1E3A8A"
                  fontSize="8"
                  fontWeight="800"
                  letterSpacing="0.4"
                  fontFamily="Space Grotesk, Inter, sans-serif"
                >
                  YOUBEEFORGE
                </text>
                <text
                  x="52"
                  y="62"
                  textAnchor="middle"
                  fill="#0F172A"
                  fontSize="5.8"
                  fontWeight="600"
                  letterSpacing="0.6"
                  fontFamily="JetBrains Mono, monospace"
                >
                  KARNATAKA · IN
                </text>
                <text
                  x="52"
                  y="72"
                  textAnchor="middle"
                  fill="#047857"
                  fontSize="6"
                  fontWeight="700"
                  letterSpacing="0.8"
                  fontFamily="JetBrains Mono, monospace"
                >
                  VERIFIED
                </text>
              </svg>
            </div>
          </div>
          </div>

          {/* Page 2 Footer Colophon (Anchored cleanly inside 10mm 3D border) */}
          <footer className="mt-auto pt-1.5 border-t border-[#CBD5E1] flex items-center justify-between text-[8.5px] font-mono text-slate-500 shrink-0">
            <span className="font-semibold text-[#1E3A8A]">
              {YOUBEEFORGE_EULA_HEADER.providerEntity.toUpperCase()} ·{' '}
              {YOUBEEFORGE_EULA_HEADER.proprietor} ·{' '}
              {YOUBEEFORGE_EULA_HEADER.jurisdiction.toUpperCase()}
            </span>
            <span>REF {requestId} · PAGE 2 OF 2</span>
          </footer>
        </div>
      </section>
    </article>
  );
};

// Backward-compatible export alias for Admin Command Center
export const BlueprintA4Document = ProjectSpecificationDocument;
