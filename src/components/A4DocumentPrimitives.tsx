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
 * Crisp dual-tone executive letterhead bar (deep obsidian + burnished gold hairline).
 * Positioned inside the document flow so it respects e-Stamp top margins cleanly.
 */
export const LetterheadAccentRule: React.FC = () => (
  <div className="mb-3" aria-hidden="true">
    <div className="h-[3px] w-full bg-slate-950" />
    <div className="h-[1.5px] w-full bg-amber-600 mt-[2px]" />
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
    <div className="mt-2.5 pt-1.5 border-t border-slate-200/80 flex items-center justify-between text-[8px] font-mono text-slate-400 tracking-wide">
      <span>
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
          <div className="font-serif italic text-[18px] text-slate-900 tracking-wide select-none truncate">
            {signatoryName}
          </div>
        )}
      </div>
      {stampDataUrl && (
        <img
          src={stampDataUrl}
          alt={`${companyName} official rubber stamp`}
          referrerPolicy="no-referrer"
          data-seal="true"
          className={`h-12 w-12 object-contain shrink-0 ybf-official-seal ybf-hires-asset ${
            stampMultiplyBlend ? 'mix-blend-multiply' : ''
          }`}
        />
      )}
    </div>
    <div className="border-t-[1.5px] border-slate-900 pt-1.5">
      <div className="text-[10.5px] font-bold text-slate-950 uppercase tracking-wider">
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
          <div className="border-t-[1.5px] border-slate-900 pt-1.5">
            <div className="text-[10.5px] font-bold text-slate-950 uppercase tracking-wider">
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
      <div className="flex items-center justify-between gap-4 border-b border-slate-300 pb-3">
        <div className="flex items-center gap-3">
          <StudioLogo
            logoDataUrl={profile.logoDataUrl}
            companyName={profile.companyName}
            size="md"
          />
          <div>
            <div className="text-[17px] font-bold tracking-tight text-slate-950 leading-none">
              {profile.companyName}
            </div>
            <p className="text-[8.5px] font-semibold uppercase tracking-[0.14em] text-amber-800 mt-1">
              Web Engineering · Digital Infrastructure
            </p>
            <p className="text-[9px] text-slate-500 mt-0.5">
              {profile.jurisdiction} · {profile.phone}
            </p>
          </div>
        </div>

        <div className="border border-slate-200 border-r-[3px] border-r-slate-900 bg-slate-50/90 px-3 py-1.5 text-right text-[9px] text-slate-600 leading-relaxed font-mono shrink-0">
          <div className="font-bold text-slate-950 tracking-tight">
            {project.id}-{docCode} · {resolvedBadge}
          </div>
          <div>Issued: {formatDateIN(project.invoiceDate)}</div>
          <div className="text-[8.5px] text-slate-500">{profile.email}</div>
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
    <div className="grid grid-cols-2 gap-4 mb-4 border border-slate-200 border-l-[3px] border-l-amber-600 bg-slate-50/75 px-3 py-2.5 text-[10px]">
      <div>
        <div className="text-[8.5px] font-bold uppercase tracking-[0.14em] text-amber-800 mb-0.5">
          Service Provider
        </div>
        <div className="font-bold text-slate-950">{profile.companyName}</div>
        <div className="text-slate-700">Rep: {profile.authorizedSignatory}</div>
        <div className="text-slate-500 text-[9.5px]">{profile.jurisdiction}</div>
      </div>
      <div className="border-l border-slate-200 pl-4">
        <div className="text-[8.5px] font-bold uppercase tracking-[0.14em] text-amber-800 mb-0.5">
          Client / Commissioning Party
        </div>
        <div className="font-bold text-slate-950">{clientDisplay}</div>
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
  binderPageIndex,
  binderTotalPages,
  children,
}) => {
  const effectiveTopMm = Math.max(13, stampMarginMm);
  const pageLabel = formatBinderPageBadge(
    `Instrument ${String(pageNumber).padStart(2, '0')}`,
    binderPageIndex,
    binderTotalPages
  );

  return (
    <article
      className="doc-sheet flex flex-col text-slate-900"
      style={{
        paddingTop: `${effectiveTopMm}mm`,
        paddingLeft: '13mm',
        paddingRight: '13mm',
        paddingBottom: '13mm',
      }}
      data-page-number={pageNumber}
    >
      {/* Triple-layer Engraved Frame */}
      <div className="flex-1 border-[3.5px] border-slate-950 p-[4px] flex flex-col bg-white">
        <div className="flex-1 border border-slate-300 p-[3px] flex flex-col">
          <div className="flex-1 border-[1.5px] border-amber-700/85 bg-[#FFFEFA] px-9 py-7 flex flex-col justify-between relative overflow-hidden">
            {/* Subtle Architectural Corner Brackets & Gold Diamond Studs */}
            <span className="absolute top-2.5 left-2.5 w-5 h-5 border-t-2 border-l-2 border-slate-950" aria-hidden="true" />
            <span className="absolute top-2.5 right-2.5 w-5 h-5 border-t-2 border-r-2 border-slate-950" aria-hidden="true" />
            <span className="absolute bottom-2.5 left-2.5 w-5 h-5 border-b-2 border-l-2 border-slate-950" aria-hidden="true" />
            <span className="absolute bottom-2.5 right-2.5 w-5 h-5 border-b-2 border-r-2 border-slate-950" aria-hidden="true" />

            <span className="absolute top-4 left-4 w-1.5 h-1.5 rotate-45 bg-amber-700" aria-hidden="true" />
            <span className="absolute top-4 right-4 w-1.5 h-1.5 rotate-45 bg-amber-700" aria-hidden="true" />
            <span className="absolute bottom-4 left-4 w-1.5 h-1.5 rotate-45 bg-amber-700" aria-hidden="true" />
            <span className="absolute bottom-4 right-4 w-1.5 h-1.5 rotate-45 bg-amber-700" aria-hidden="true" />

            {/* Subtle Centered Watermark Emblem */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-0 flex items-center justify-center opacity-[0.03]"
            >
              <div className="text-center">
                <div className="font-serif text-[72px] font-bold tracking-[0.18em] text-slate-950 uppercase">
                  {profile.companyName}
                </div>
              </div>
            </div>

            {/* Header Crest */}
            <div className="text-center relative z-10">
              <div className="flex flex-col items-center justify-center gap-1.5 mb-2.5">
                <StudioLogo
                  logoDataUrl={profile.logoDataUrl}
                  companyName={profile.companyName}
                  size="lg"
                />
                <div className="text-[11px] font-bold uppercase tracking-[0.28em] text-slate-800">
                  {profile.companyName}
                </div>
              </div>

              {/* Gold Rule with Diamond Stud */}
              <div className="flex items-center justify-center gap-2.5 my-2.5" aria-hidden="true">
                <span className="w-20 h-[1px] bg-amber-700/80" />
                <span className="w-2 h-2 rotate-45 bg-amber-700" />
                <span className="w-20 h-[1px] bg-amber-700/80" />
              </div>

              <h2 className="font-serif text-[31px] font-bold text-slate-950 leading-tight tracking-wide">
                {title}
              </h2>
              <p className="font-serif italic text-[16px] text-amber-800 mt-1">
                {subtitle}
              </p>
              <div className="mt-2 font-mono text-[9px] text-slate-500 tracking-wide">
                Certificate No: {project.id}-{certSuffix} · Issued {formatDateIN(project.invoiceDate)} · {pageLabel}
              </div>
            </div>

            {/* Main Certificate Body */}
            <div className="my-3 relative z-10">{children}</div>

            {/* Official Seal & Signatory Footer */}
            <div className="pt-4 mt-2 border-t border-amber-700/25 flex items-end justify-between gap-6 relative z-10">
              <div className="text-[9px] text-slate-600 leading-relaxed max-w-[220px]">
                <div className="font-bold text-slate-950 uppercase tracking-wider text-[9.5px]">
                  {profile.companyName}
                </div>
                <div>{profile.jurisdiction}</div>
                <div className="font-mono">{profile.phone}</div>
                <div className="font-mono">{profile.email}</div>
              </div>

              <div className="flex flex-col items-center shrink-0 ybf-official-seal" data-seal="true">
                {profile.stampDataUrl ? (
                  <img
                    src={profile.stampDataUrl}
                    alt={`${profile.companyName} official seal`}
                    referrerPolicy="no-referrer"
                    data-seal="true"
                    className={`w-22 h-22 object-contain ybf-official-seal ybf-hires-asset ${
                      profile.stampMultiplyBlend ? 'mix-blend-multiply' : ''
                    }`}
                  />
                ) : (
                  <div className="w-22 h-22 rounded-full border-[2px] border-amber-700 bg-amber-50/40 flex items-center justify-center p-1">
                    <div className="w-full h-full rounded-full border border-slate-900 flex items-center justify-center p-0.5">
                      <div className="w-full h-full rounded-full border border-dashed border-amber-700 flex flex-col items-center justify-center text-center px-1">
                        <span className="text-[6.5px] font-bold uppercase tracking-[0.16em] text-amber-800">
                          {sealTop}
                        </span>
                        <span className="text-[8.5px] font-bold text-slate-950 leading-tight my-0.5">
                          {sealMiddle}
                        </span>
                        <span className="text-[7px] font-mono font-semibold text-slate-700">
                          {project.invoiceDate ? project.invoiceDate.slice(0, 4) : '2026'}
                        </span>
                      </div>
                    </div>
                  </div>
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
        </div>
      </div>
    </article>
  );
};
