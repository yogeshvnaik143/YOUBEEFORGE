import React from 'react';
import type { ProjectRecord, StudioProfile } from '../types/studio';
import { formatDateIN } from '../utils/billing';
import { StudioLogo } from './StudioLogo';

export interface SheetProps {
  profile: StudioProfile;
  project: ProjectRecord;
  stampMarginMm: number;
  binderPageIndex?: number;
  binderTotalPages?: number;
}

export function formatBinderPageBadge(
  fallbackLabel: string,
  binderPageIndex?: number,
  binderTotalPages?: number
): string {
  if (
    typeof binderPageIndex === 'number' &&
    typeof binderTotalPages === 'number' &&
    binderPageIndex > 0 &&
    binderTotalPages > 0
  ) {
    return `Page ${binderPageIndex} of ${binderTotalPages}`;
  }
  return fallbackLabel;
}

/**
 * Precision 10mm (1cm) Uniform Inset Architectural 3D Multi-Layered Line Border.
 * Pure vector CSS + SVG hairline geometry (zero thick flat black borders, zero raster blur):
 * - Outer Deep Royal Navy hairline (1pt / #1E3A8A)
 * - Raised/beveled light-slate shadow offset edge (#CBD5E1 / #94A3B8)
 * - Inner Metallic Gold hairline (0.5pt / #D97706) with crisp corner L-brackets
 */
export const Document3DBorderOverlay: React.FC<{
  insetMm?: number;
}> = ({ insetMm = 10 }) => (
  <div
    aria-hidden="true"
    data-testid="doc-3d-border-frame"
    className="ybf-doc-frame-3d pointer-events-none select-none absolute z-20"
    style={{
      top: `${insetMm}mm`,
      right: `${insetMm}mm`,
      bottom: `${insetMm}mm`,
      left: `${insetMm}mm`,
    }}
  >
    {/* Layer 1: Outer Deep Royal Navy Crisp Hairline (1pt) */}
    <div
      className="absolute inset-0"
      style={{
        border: '1pt solid #1E3A8A',
        boxSizing: 'border-box',
      }}
    />

    {/* Layer 2: Subtle 3D Beveled Light-Slate Highlight / Shadow Edge */}
    <div
      className="absolute"
      style={{
        top: '0.7mm',
        right: '0.7mm',
        bottom: '0.7mm',
        left: '0.7mm',
        borderTop: '0.6pt solid #E2E8F0',
        borderLeft: '0.6pt solid #E2E8F0',
        borderRight: '0.7pt solid #94A3B8',
        borderBottom: '0.7pt solid #94A3B8',
        boxSizing: 'border-box',
      }}
    />

    {/* Layer 3: Inner Metallic Gold Accent Frame (0.5pt) */}
    <div
      className="absolute"
      style={{
        top: '1.6mm',
        right: '1.6mm',
        bottom: '1.6mm',
        left: '1.6mm',
        border: '0.5pt solid #D97706',
        boxSizing: 'border-box',
      }}
    />

    {/* Pure Vector Architectural Corner Geometry (Top-Left, Top-Right, Bottom-Left, Bottom-Right) */}
    <svg
      className="absolute top-[1.2mm] left-[1.2mm] w-[5mm] h-[5mm]"
      viewBox="0 0 20 20"
      fill="none"
      shapeRendering="geometricPrecision"
    >
      <path d="M1 14V1H14" stroke="#1E3A8A" strokeWidth="1.4" />
      <path d="M4.5 10.5V4.5H10.5" stroke="#D97706" strokeWidth="1.1" />
    </svg>
    <svg
      className="absolute top-[1.2mm] right-[1.2mm] w-[5mm] h-[5mm]"
      viewBox="0 0 20 20"
      fill="none"
      shapeRendering="geometricPrecision"
    >
      <path d="M19 14V1H6" stroke="#1E3A8A" strokeWidth="1.4" />
      <path d="M15.5 10.5V4.5H9.5" stroke="#D97706" strokeWidth="1.1" />
    </svg>
    <svg
      className="absolute bottom-[1.2mm] left-[1.2mm] w-[5mm] h-[5mm]"
      viewBox="0 0 20 20"
      fill="none"
      shapeRendering="geometricPrecision"
    >
      <path d="M1 6V19H14" stroke="#1E3A8A" strokeWidth="1.4" />
      <path d="M4.5 9.5V15.5H10.5" stroke="#D97706" strokeWidth="1.1" />
    </svg>
    <svg
      className="absolute bottom-[1.2mm] right-[1.2mm] w-[5mm] h-[5mm]"
      viewBox="0 0 20 20"
      fill="none"
      shapeRendering="geometricPrecision"
    >
      <path d="M19 6V19H6" stroke="#1E3A8A" strokeWidth="1.4" />
      <path d="M15.5 9.5V15.5H9.5" stroke="#D97706" strokeWidth="1.1" />
    </svg>
  </div>
);

/**
 * Executive corporate dual-tone letterhead accent rule:
 * Deep Royal Navy (#0F172A -> #1E3A8A) + Metallic Gold (#D97706) hairline.
 */
export const LetterheadAccentRule: React.FC = () => (
  <div className="mb-3" aria-hidden="true">
    <div
      className="h-[3px] w-full rounded-full"
      style={{
        background: 'linear-gradient(90deg, #0F172A 0%, #1E3A8A 55%, #3B82F6 100%)',
      }}
    />
    <div className="h-[1px] w-full bg-[#D97706] mt-[2px]" />
  </div>
);

/**
 * Corporate press colophon printed at the base of standard documents with running pagination.
 */
export const DocumentColophon: React.FC<{
  profile: StudioProfile;
  project: ProjectRecord;
  binderPageIndex?: number;
  binderTotalPages?: number;
}> = ({ profile, project, binderPageIndex, binderTotalPages }) => {
  const pageLabel =
    typeof binderPageIndex === 'number' &&
    typeof binderTotalPages === 'number' &&
    binderTotalPages > 0
      ? `PAGE ${binderPageIndex} OF ${binderTotalPages}`
      : 'VERIFIED CLIENT RECORD';

  return (
    <div className="mt-2.5 pt-1.5 border-t border-slate-200 flex items-center justify-between text-[8px] font-mono text-slate-500 tracking-wide">
      <span className="text-[#1E3A8A] font-semibold">
        {profile.companyName.toUpperCase()} · {profile.jurisdiction}
      </span>
      <span>
        REF {project.id} · {pageLabel}
      </span>
    </div>
  );
};

export const SignatureBlock: React.FC<{
  signatureDataUrl: string | null;
  stampDataUrl?: string | null;
  stampMultiplyBlend?: boolean;
  signatoryName: string;
  roleLabel: string;
  companyName: string;
}> = ({
  signatureDataUrl,
  stampDataUrl,
  stampMultiplyBlend = true,
  signatoryName,
  roleLabel,
  companyName,
}) => (
  <div className="flex flex-col justify-end relative">
    <div className="h-12 flex items-end justify-between gap-2 mb-1.5 relative">
      <div className="flex items-end min-w-0">
        {signatureDataUrl ? (
          <img
            src={signatureDataUrl}
            alt={`${signatoryName} digital signature`}
            referrerPolicy="no-referrer"
            className="max-h-11 max-w-[144px] object-contain mix-blend-multiply ybf-hires-asset"
          />
        ) : (
          <svg
            width="118"
            height="32"
            viewBox="0 0 130 36"
            fill="none"
            aria-hidden="true"
            className="text-[#0F172A] opacity-85 select-none"
            shapeRendering="geometricPrecision"
          >
            <path
              d="M6 26C14 14 21 7 26 9C30 10.5 22 26 29 25C36 24 44 12 49 14C53 15.5 48 24 55 23C62 22 70 14 78 16C84 17.5 88 22 98 20C106 18.5 114 15 123 16"
              stroke="#0F172A"
              strokeWidth="1.55"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M14 31C42 27.5 78 26.5 116 28.5"
              stroke="#1E3A8A"
              strokeWidth="0.9"
              strokeLinecap="round"
              opacity="0.6"
            />
          </svg>
        )}
      </div>
      {stampDataUrl && (
        <img
          src={stampDataUrl}
          alt={`${companyName} official rubber stamp`}
          referrerPolicy="no-referrer"
          data-seal="true"
          className={`h-14 w-14 p-0.5 object-contain shrink-0 ybf-official-seal ybf-hires-asset ${
            stampMultiplyBlend ? 'mix-blend-multiply' : ''
          }`}
        />
      )}
    </div>
    <div className="border-t border-[#1E3A8A] pt-1.5">
      <div className="text-[10.5px] font-bold text-[#0F172A] uppercase tracking-wider">
        {signatoryName}
      </div>
      <div className="text-[9px] text-slate-600 mt-0.5">
        {roleLabel}, {companyName}
      </div>
    </div>
  </div>
);

export const DualSignatureFooter: React.FC<{
  profile: StudioProfile;
  project: ProjectRecord;
  binderPageIndex?: number;
  binderTotalPages?: number;
}> = ({ profile, project, binderPageIndex, binderTotalPages }) => {
  const clientDisplay = project.clientName.trim() || 'Client Authorized Signatory';
  const businessDisplay = project.businessName.trim() || 'Client Business / Organization';

  return (
    <div className="pt-3 mt-3 border-t border-slate-200">
      <div className="grid grid-cols-2 gap-12">
        <SignatureBlock
          signatureDataUrl={profile.signatureDataUrl}
          stampDataUrl={profile.stampDataUrl}
          stampMultiplyBlend={profile.stampMultiplyBlend}
          signatoryName={profile.authorizedSignatory}
          roleLabel="Authorized Signatory"
          companyName={profile.companyName}
        />
        <div className="flex flex-col justify-end">
          <div className="h-12 flex items-end mb-1.5">
            <span className="text-[9px] text-slate-400 italic">
              Client Signature, Date &amp; Company Seal
            </span>
          </div>
          <div className="border-t border-[#1E3A8A] pt-1.5">
            <div className="text-[10.5px] font-bold text-[#0F172A] uppercase tracking-wider">
              {clientDisplay}
            </div>
            <div className="text-[9px] text-slate-600 mt-0.5">{businessDisplay}</div>
          </div>
        </div>
      </div>
      <DocumentColophon
        profile={profile}
        project={project}
        binderPageIndex={binderPageIndex}
        binderTotalPages={binderTotalPages}
      />
    </div>
  );
};

export const StandardDocHeader: React.FC<{
  profile: StudioProfile;
  project: ProjectRecord;
  docCode: string;
  pageBadge: string;
  binderPageIndex?: number;
  binderTotalPages?: number;
}> = ({ profile, project, docCode, pageBadge, binderPageIndex, binderTotalPages }) => {
  const resolvedBadge = formatBinderPageBadge(pageBadge, binderPageIndex, binderTotalPages);
  return (
    <div className="mb-4">
      <LetterheadAccentRule />
      <div className="flex items-center justify-between gap-4 border-b border-[#CBD5E1] pb-3">
        <div className="flex items-center gap-3">
          <StudioLogo
            logoDataUrl={profile.logoDataUrl}
            companyName={profile.companyName}
            size="md"
          />
          <div>
            <div className="text-[17px] font-bold tracking-tight text-[#0F172A] leading-none">
              {profile.companyName}
            </div>
            <p className="text-[8.5px] font-semibold uppercase tracking-[0.14em] text-[#D97706] mt-1">
              Web Engineering · Digital Infrastructure
            </p>
            <p className="text-[9px] text-slate-600 mt-0.5">
              {profile.jurisdiction} · {profile.phone}
            </p>
          </div>
        </div>

        <div className="border border-[#BFDBFE] border-r-[3px] border-r-[#1E3A8A] bg-[#EFF6FF] rounded-r-md px-3 py-1.5 text-right text-[9px] text-slate-700 leading-relaxed font-mono shrink-0">
          <div className="font-bold text-[#1E3A8A] tracking-tight">
            {project.id}-{docCode} · {resolvedBadge}
          </div>
          <div>Issued: {formatDateIN(project.invoiceDate)}</div>
          <div className="text-[8.5px] text-slate-600">{profile.email}</div>
        </div>
      </div>
    </div>
  );
};

export const PartiesStrip: React.FC<{
  profile: StudioProfile;
  project: ProjectRecord;
}> = ({ profile, project }) => {
  const clientDisplay = project.clientName.trim() || 'Client Authorized Signatory';
  const businessDisplay = project.businessName.trim() || 'Client Organization';
  const addressLine = [project.clientAddress, project.clientCityCountry]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="grid grid-cols-2 gap-4 mb-4 border border-[#DBEAFE] border-l-[3px] border-l-[#D97706] bg-[#F8FAFC] rounded-r-md px-3 py-2.5 text-[10px]">
      <div>
        <div className="text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#1E3A8A] mb-0.5">
          Service Provider
        </div>
        <div className="font-bold text-[#0F172A]">{profile.companyName}</div>
        <div className="text-slate-700">Rep: {profile.authorizedSignatory}</div>
        <div className="text-slate-500 text-[9.5px]">{profile.jurisdiction}</div>
      </div>
      <div className="border-l border-[#CBD5E1] pl-4">
        <div className="text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#D97706] mb-0.5">
          Client / Commissioning Party
        </div>
        <div className="font-bold text-[#0F172A]">{clientDisplay}</div>
        <div className="text-slate-700">
          {businessDisplay}
          {project.clientTaxId ? ` · Tax ID: ${project.clientTaxId}` : ''}
        </div>
        <div className="text-slate-500 text-[9.5px] truncate">
          {addressLine || project.clientEmail || 'On Studio Record'}
        </div>
      </div>
    </div>
  );
};

export const ExecutiveCertificateFrame: React.FC<{
  profile: StudioProfile;
  project: ProjectRecord;
  stampMarginMm: number;
  pageNumber: number;
  certSuffix: string;
  sealTop: string;
  sealMiddle: string;
  title: string;
  subtitle: string;
  provisionalWatermark?: boolean;
  provisionalLabel?: string;
  binderPageIndex?: number;
  binderTotalPages?: number;
  children: React.ReactNode;
}> = ({
  profile,
  project,
  stampMarginMm,
  pageNumber,
  certSuffix,
  sealTop,
  sealMiddle,
  title,
  subtitle,
  provisionalWatermark = false,
  provisionalLabel = 'DRAFT / PROVISIONAL',
  binderPageIndex,
  binderTotalPages,
  children,
}) => {
  const effectiveTopMm = Math.max(15, stampMarginMm);
  const pageLabel = formatBinderPageBadge(
    `Instrument ${String(pageNumber).padStart(2, '0')}`,
    binderPageIndex,
    binderTotalPages
  );

  return (
    <article
      className="doc-sheet flex flex-col text-slate-900 relative"
      style={{
        paddingTop: `${effectiveTopMm}mm`,
        paddingLeft: '15mm',
        paddingRight: '15mm',
        paddingBottom: '15mm',
      }}
      data-page-number={pageNumber}
    >
      {/* Refined Executive Certificate Interior Panel (Paired with Outer 10mm 3D Line Border) */}
      <div className="flex-1 bg-gradient-to-b from-[#FFFEFA] via-white to-[#F8FAFC] px-8 py-6 flex flex-col justify-between relative overflow-hidden border border-[#E2E8F0]">
        {/* Gold Diamond Corner Studs */}
        <span className="absolute top-3 left-3 w-1.5 h-1.5 rotate-45 bg-[#D97706]" aria-hidden="true" />
        <span className="absolute top-3 right-3 w-1.5 h-1.5 rotate-45 bg-[#D97706]" aria-hidden="true" />
        <span className="absolute bottom-3 left-3 w-1.5 h-1.5 rotate-45 bg-[#D97706]" aria-hidden="true" />
        <span className="absolute bottom-3 right-3 w-1.5 h-1.5 rotate-45 bg-[#D97706]" aria-hidden="true" />

        {/* Subtle Centered Watermark Emblem */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 flex items-center justify-center opacity-[0.035]"
        >
          <div className="text-center">
            <div className="font-serif text-[70px] font-bold tracking-[0.18em] text-[#1E3A8A] uppercase">
              {profile.companyName}
            </div>
          </div>
        </div>

        {/* Provisional / Draft Diagonal Legal Safety Watermark */}
        {provisionalWatermark && (
          <div
            aria-hidden="true"
            data-testid="provisional-watermark"
            className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-20"
          >
            <div className="-rotate-24 border-[2.5px] border-amber-700/25 px-8 py-2.5 rounded-lg bg-amber-50/15">
              <div className="font-mono text-[26px] font-extrabold tracking-[0.26em] text-amber-800/25 uppercase whitespace-nowrap">
                {provisionalLabel}
              </div>
            </div>
          </div>
        )}

        {/* Header Crest */}
        <div className="text-center relative z-10">
          <div className="flex flex-col items-center justify-center gap-1.5 mb-2">
            <StudioLogo
              logoDataUrl={profile.logoDataUrl}
              companyName={profile.companyName}
              size="lg"
            />
            <div className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#1E3A8A]">
              {profile.companyName}
            </div>
          </div>

          {/* Royal Navy & Metallic Gold Crest Divider */}
          <div className="flex items-center justify-center gap-2.5 my-2.5" aria-hidden="true">
            <span className="w-20 h-[1px] bg-gradient-to-r from-transparent via-[#1E3A8A] to-[#D97706]" />
            <span className="w-2 h-2 rotate-45 bg-[#D97706]" />
            <span className="w-20 h-[1px] bg-gradient-to-l from-transparent via-[#1E3A8A] to-[#D97706]" />
          </div>

          <h2 className="font-serif text-[30px] font-bold text-[#0F172A] leading-tight tracking-wide">
            {title}
          </h2>
          <p className="font-serif italic text-[15.5px] text-[#D97706] mt-1">
            {subtitle}
          </p>
          <div className="mt-2 inline-block px-3 py-0.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] font-mono text-[9px] text-[#1E3A8A] font-semibold tracking-wide">
            Certificate No: {project.id}-{certSuffix} · Issued {formatDateIN(project.invoiceDate)} · {pageLabel}
          </div>
        </div>

        {/* Main Certificate Body */}
        <div className="my-3 relative z-10">{children}</div>

        {/* Official Seal & Signatory Footer */}
        <div className="pt-4 mt-2 border-t border-[#D97706]/35 flex items-end justify-between gap-6 relative z-10">
          <div className="text-[9px] text-slate-600 leading-relaxed max-w-[220px]">
            <div className="font-bold text-[#1E3A8A] uppercase tracking-wider text-[9.5px]">
              {profile.companyName}
            </div>
            <div>{profile.jurisdiction}</div>
            <div className="font-mono">{profile.phone}</div>
            <div className="font-mono">{profile.email}</div>
          </div>

          <div className="flex flex-col items-center shrink-0 ybf-official-seal p-1" data-seal="true">
            {profile.stampDataUrl ? (
              <img
                src={profile.stampDataUrl}
                alt={`${profile.companyName} official seal`}
                referrerPolicy="no-referrer"
                data-seal="true"
                className={`w-24 h-24 p-1 object-contain ybf-official-seal ybf-hires-asset ${
                  profile.stampMultiplyBlend ? 'mix-blend-multiply' : ''
                }`}
              />
            ) : (
              <svg
                width="96"
                height="96"
                viewBox="0 0 112 112"
                fill="none"
                overflow="visible"
                role="img"
                aria-label={`${profile.companyName} official seal`}
                shapeRendering="geometricPrecision"
              >
                <circle
                  cx="56"
                  cy="56"
                  r="50"
                  fill="#FFFBEB"
                  stroke="#D97706"
                  strokeWidth="2"
                />
                <circle
                  cx="56"
                  cy="56"
                  r="44"
                  stroke="#1E3A8A"
                  strokeWidth="1.25"
                />
                <circle
                  cx="56"
                  cy="56"
                  r="38"
                  stroke="#D97706"
                  strokeWidth="0.9"
                  strokeDasharray="3 2"
                />
                <text
                  x="56"
                  y="36"
                  textAnchor="middle"
                  fill="#D97706"
                  fontSize="6.5"
                  fontWeight="700"
                  letterSpacing="1.2"
                  fontFamily="Inter, Noto Sans, sans-serif"
                >
                  {sealTop.toUpperCase()}
                </text>
                <text
                  x="56"
                  y="51"
                  textAnchor="middle"
                  fill="#1E3A8A"
                  fontSize="8.8"
                  fontWeight="800"
                  letterSpacing="0.5"
                  fontFamily="Space Grotesk, Inter, sans-serif"
                >
                  {sealMiddle.toUpperCase()}
                </text>
                <text
                  x="56"
                  y="64"
                  textAnchor="middle"
                  fill="#0F172A"
                  fontSize="6.4"
                  fontWeight="700"
                  letterSpacing="0.6"
                  fontFamily="Space Grotesk, Inter, sans-serif"
                >
                  {profile.companyName.toUpperCase()}
                </text>
                <text
                  x="56"
                  y="76"
                  textAnchor="middle"
                  fill="#475569"
                  fontSize="6.5"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {project.invoiceDate ? project.invoiceDate.slice(0, 4) : '2026'}
                </text>
              </svg>
            )}
          </div>

          <div className="w-[215px]">
            <SignatureBlock
              signatureDataUrl={profile.signatureDataUrl}
              signatoryName={profile.authorizedSignatory}
              roleLabel="Founder & Authorized Signatory"
              companyName={profile.companyName}
            />
          </div>
        </div>
      </div>
    </article>
  );
};
