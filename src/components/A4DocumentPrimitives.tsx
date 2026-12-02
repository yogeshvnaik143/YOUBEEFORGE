import React from 'react';
import type { ProjectRecord, StudioProfile } from '../types/studio';
import { formatDateIN } from '../utils/billing';
import { StudioLogo } from './StudioLogo';

export interface SheetProps {
  profile: StudioProfile;
  project: ProjectRecord;
  stampMarginMm: number;
}

export const SignatureBlock: React.FC<{
  signatureDataUrl: string | null;
  signatoryName: string;
  roleLabel: string;
  companyName: string;
}> = ({ signatureDataUrl, signatoryName, roleLabel, companyName }) => (
  <div className="flex flex-col justify-end">
    <div className="h-11 flex items-end mb-1.5">
      {signatureDataUrl ? (
        <img
          src={signatureDataUrl}
          alt={`${signatoryName} digital signature`}
          referrerPolicy="no-referrer"
          className="max-h-11 max-w-[160px] object-contain"
        />
      ) : (
        <div className="font-serif italic text-[18px] text-slate-800 tracking-wide select-none">
          {signatoryName}
        </div>
      )}
    </div>
    <div className="border-t border-slate-800 pt-1.5">
      <div className="text-[10.5px] font-bold text-slate-900 uppercase tracking-wide">
        {signatoryName}
      </div>
      <div className="text-[9.5px] text-slate-600">
        {roleLabel}, {companyName}
      </div>
    </div>
  </div>
);

export const DualSignatureFooter: React.FC<{
  profile: StudioProfile;
  project: ProjectRecord;
}> = ({ profile, project }) => {
  const clientDisplay = project.clientName.trim() || 'Client Authorized Signatory';
  const businessDisplay = project.businessName.trim() || 'Client Business / Organization';

  return (
    <div className="pt-3.5 mt-3 border-t border-slate-200">
      <div className="grid grid-cols-2 gap-12">
        <SignatureBlock
          signatureDataUrl={profile.signatureDataUrl}
          signatoryName={profile.authorizedSignatory}
          roleLabel="Authorized Signatory"
          companyName={profile.companyName}
        />
        <div className="flex flex-col justify-end">
          <div className="h-11 flex items-end mb-1.5">
            <span className="text-[9.5px] text-slate-400 italic">
              Client Signature, Date &amp; Stamp
            </span>
          </div>
          <div className="border-t border-slate-800 pt-1.5">
            <div className="text-[10.5px] font-bold text-slate-900 uppercase tracking-wide">
              {clientDisplay}
            </div>
            <div className="text-[9.5px] text-slate-600">{businessDisplay}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const StandardDocHeader: React.FC<{
  profile: StudioProfile;
  project: ProjectRecord;
  docCode: string;
  pageBadge: string;
}> = ({ profile, project, docCode, pageBadge }) => (
  <div className="flex items-start justify-between border-b-2 border-slate-900 pb-3 mb-4">
    <div className="flex items-center gap-3">
      <StudioLogo
        logoDataUrl={profile.logoDataUrl}
        companyName={profile.companyName}
        size="md"
      />
      <div>
        <div className="text-[16.5px] font-bold tracking-tight text-slate-900 leading-tight">
          {profile.companyName}
        </div>
        <p className="text-[9.5px] text-slate-600 mt-0.5">
          Web Engineering &amp; Digital Infrastructure Studio · {profile.jurisdiction}
        </p>
      </div>
    </div>
    <div className="text-right text-[9.5px] text-slate-600 leading-relaxed font-mono">
      <div className="font-semibold text-slate-900">
        Ref: {project.id}-{docCode} · {pageBadge}
      </div>
      <div>Date: {formatDateIN(project.invoiceDate)}</div>
      <div>
        {profile.phone} · {profile.email}
      </div>
    </div>
  </div>
);

export const PartiesStrip: React.FC<{
  profile: StudioProfile;
  project: ProjectRecord;
}> = ({ profile, project }) => {
  const clientDisplay = project.clientName.trim() || 'Client Authorized Signatory';
  const businessDisplay = project.businessName.trim() || 'Client Organization';

  return (
    <div className="grid grid-cols-2 gap-4 mb-4 border border-slate-300 bg-slate-50/70 p-2.5 text-[10px]">
      <div>
        <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-500 mb-0.5">
          Service Provider
        </div>
        <div className="font-bold text-slate-900">{profile.companyName}</div>
        <div className="text-slate-700">Rep: {profile.authorizedSignatory}</div>
        <div className="text-slate-600">{profile.jurisdiction}</div>
      </div>
      <div className="border-l border-slate-200 pl-4">
        <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-500 mb-0.5">
          Client / Commissioning Party
        </div>
        <div className="font-bold text-slate-900">{clientDisplay}</div>
        <div className="text-slate-700">{businessDisplay}</div>
        <div className="text-slate-600 truncate">
          {project.clientAddress || project.clientEmail || 'On Studio Record'}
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
  children,
}) => {
  const effectiveTopMm = Math.max(14, stampMarginMm);

  return (
    <article
      className="a4-sheet flex flex-col text-slate-900"
      style={{
        paddingTop: `${effectiveTopMm}mm`,
        paddingLeft: '14mm',
        paddingRight: '14mm',
        paddingBottom: '14mm',
      }}
      data-page-number={pageNumber}
    >
      <div className="flex-1 border-[3px] border-slate-900 p-1.5 flex flex-col">
        <div className="flex-1 border border-amber-700/75 px-9 py-7 flex flex-col justify-between relative">
          <span className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-slate-900" aria-hidden="true" />
          <span className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-slate-900" aria-hidden="true" />
          <span className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-slate-900" aria-hidden="true" />
          <span className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-slate-900" aria-hidden="true" />

          {/* Header Crest */}
          <div className="text-center">
            <div className="flex flex-col items-center justify-center gap-1.5 mb-3">
              <StudioLogo
                logoDataUrl={profile.logoDataUrl}
                companyName={profile.companyName}
                size="lg"
              />
              <div className="text-[11.5px] font-bold uppercase tracking-[0.26em] text-slate-700">
                {profile.companyName}
              </div>
            </div>
            <div className="w-24 h-[1.5px] bg-amber-700 mx-auto mb-3.5" />
            <h2 className="font-serif text-[30px] font-bold text-slate-900 leading-tight tracking-wide">
              {title}
            </h2>
            <p className="font-serif italic text-[16px] text-amber-800 mt-1">
              {subtitle}
            </p>
            <div className="mt-2 font-mono text-[9.5px] text-slate-500">
              Certificate No: {project.id}-{certSuffix} · Issued {formatDateIN(project.invoiceDate)} · Page {pageNumber}
            </div>
          </div>

          {/* Main Certificate Body */}
          <div className="my-3">{children}</div>

          {/* Official Seal & Signatory Footer */}
          <div className="pt-4 mt-2 flex items-end justify-between gap-6">
            <div className="text-[9.5px] text-slate-600 leading-relaxed max-w-[220px]">
              <div className="font-semibold text-slate-900">{profile.companyName}</div>
              <div>{profile.jurisdiction}</div>
              <div className="font-mono">{profile.phone}</div>
              <div className="font-mono">{profile.email}</div>
            </div>

            <div className="flex flex-col items-center shrink-0">
              <div className="w-20 h-20 rounded-full border-2 border-amber-700 flex items-center justify-center p-1">
                <div className="w-full h-full rounded-full border border-dashed border-amber-700/80 flex flex-col items-center justify-center text-center px-1">
                  <span className="text-[7px] font-bold uppercase tracking-widest text-amber-800">
                    {sealTop}
                  </span>
                  <span className="text-[8.5px] font-bold text-slate-900 leading-tight my-0.5">
                    {sealMiddle}
                  </span>
                  <span className="text-[7px] font-mono text-slate-600">
                    {project.invoiceDate ? project.invoiceDate.slice(0, 4) : '2026'}
                  </span>
                </div>
              </div>
            </div>

            <div className="w-[210px]">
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
    </article>
  );
};
