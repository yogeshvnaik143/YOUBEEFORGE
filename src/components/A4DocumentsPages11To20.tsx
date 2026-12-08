import React from 'react';
import {
  formatDateIN,
  formatINR,
  normalizeWebsiteUrl,
} from '../utils/billing';
import {
  calculateProjectMultiCurrencyBilling,
  formatInrPerUnit,
  formatMoney,
} from '../utils/currency';
import {
  addDaysIso,
  estimateAnnualAmcFee,
  estimateDomainRenewalFee,
} from '../utils/documents';
import {
  DocumentColophon,
  DualSignatureFooter,
  ExecutiveCertificateFrame,
  PartiesStrip,
  SignatureBlock,
  StandardDocHeader,
  type SheetProps,
} from './A4DocumentPrimitives';
import { UpiQrCode } from './UpiQrCode';

/**
 * Page 11 — Project Quotation & Estimate (Multi-Currency + Bank & UPI QR)
 */
export const Page11Quotation: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => {
  const mc = calculateProjectMultiCurrencyBilling(project);
  const isForeign = mc.currencyCode !== 'INR';
  const effectiveTopMm = Math.max(15, stampMarginMm);
  const validUntil = addDaysIso(project.invoiceDate, 15);

  return (
    <article
      className="doc-sheet flex flex-col justify-between text-slate-900"
      style={{
        paddingTop: `${effectiveTopMm}mm`,
        paddingLeft: '17mm',
        paddingRight: '17mm',
        paddingBottom: '15mm',
      }}
      data-page-number={11}
    >
      <div>
        <StandardDocHeader profile={profile} project={project} docCode="PRO-11" pageBadge="Instrument 11" binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />

        <div className="flex items-end justify-between mb-3.5">
          <div>
            <h2 className="font-serif text-[21px] font-bold text-slate-900 uppercase">
              Project Quotation &amp; Commercial Estimate
            </h2>
            <p className="text-[10px] text-slate-600 mt-0.5">
              Prepared for {project.businessName || project.clientName || 'Prospective Client'} · Proposal for {project.websiteName || 'Custom Website'}
            </p>
          </div>
          <div className="text-right font-mono text-[9.5px] text-amber-800 font-semibold">
            <div>Valid Until: {formatDateIN(validUntil)}</div>
            <div className="text-slate-500 font-normal">Currency: {mc.currencyCode}</div>
          </div>
        </div>

        <table className="w-full border-collapse mb-4 text-[10px]">
          <thead>
            <tr className="bg-[#1E3A8A] text-white border-b-2 border-[#D97706]">
              <th className="py-2 px-2.5 text-left w-9">#</th>
              <th className="py-2 px-2.5 text-left">Proposed Deliverable / Service</th>
              <th className="py-2 px-2.5 text-right w-12">Qty</th>
              <th className="py-2 px-2.5 text-right w-28">Est. Rate ({mc.currencyCode})</th>
              <th className="py-2 px-2.5 text-right w-30">Subtotal ({mc.currencyCode})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 border-b border-slate-300">
            {project.lineItems.map((item, idx) => {
              const lineInr = Math.max(0, item.quantity) * Math.max(0, item.rate);
              const rateConverted = Math.max(0, item.rate) * mc.effectiveRate;
              const amountConverted = lineInr * mc.effectiveRate;
              return (
                <tr key={item.id} className={idx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'}>
                  <td className="py-1.5 px-2.5 font-mono text-slate-500">{String(idx + 1).padStart(2, '0')}</td>
                  <td className="py-1.5 px-2.5 font-medium text-slate-900">{item.description || 'Proposed Item'}</td>
                  <td className="py-1.5 px-2.5 text-right font-mono">{item.quantity}</td>
                  <td className="py-1.5 px-2.5 text-right font-mono">
                    {isForeign ? formatMoney(rateConverted, mc.currencyCode) : formatINR(item.rate)}
                  </td>
                  <td className="py-1.5 px-2.5 text-right font-mono font-semibold">
                    {isForeign ? formatMoney(amountConverted, mc.currencyCode) : formatINR(lineInr)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="grid grid-cols-12 gap-4 mb-3.5">
          <div className="col-span-7 border border-slate-200 bg-slate-50/60 p-3 text-[9.5px] space-y-1 text-slate-700">
            <div className="font-bold text-slate-900 uppercase text-[9px] tracking-wide">
              Estimated Timeline &amp; Engagement Terms
            </div>
            <div>• Estimated Delivery Window: <strong>14–21 Business Days</strong> from advance &amp; content receipt.</div>
            <div>• Booking Advance: <strong>50%</strong> to initiate UI architecture and domain setup.</div>
            <div>• Quote Validity: <strong>15 calendar days</strong> from {formatDateIN(project.invoiceDate)}.</div>
            {isForeign && (
              <div className="font-mono text-[9px] text-slate-600 pt-1">
                FX Reference: 1 {mc.currencyCode} ≈ {formatInrPerUnit(mc.currencyCode, mc.baseRate)}
                {mc.markupPercent > 0 ? ` (+${mc.markupPercent.toFixed(1)}% exchange fee)` : ''}
              </div>
            )}
          </div>
          <div className="col-span-5 border border-slate-200 divide-y divide-slate-200 text-[10px]">
            <div className="flex justify-between px-3 py-1.5">
              <span className="text-slate-600">Estimated Subtotal</span>
              <span className="font-mono font-medium">
                {isForeign
                  ? formatMoney(mc.convertedSubtotal, mc.currencyCode)
                  : formatINR(mc.subtotal)}
              </span>
            </div>
            {mc.discount > 0 && (
              <div className="flex justify-between px-3 py-1.5">
                <span className="text-slate-600">Studio Discount</span>
                <span className="font-mono text-emerald-700">
                  -{' '}
                  {isForeign
                    ? formatMoney(mc.convertedDiscount, mc.currencyCode)
                    : formatINR(mc.discount)}
                </span>
              </div>
            )}
            <div className="flex justify-between px-3 py-2 bg-[#1E3A8A] text-white border-t border-[#D97706]">
              <span className="font-semibold">Estimated Total</span>
              <span className="font-mono font-bold text-[11.5px]">
                {isForeign
                  ? formatMoney(mc.convertedGrandTotal, mc.currencyCode)
                  : formatINR(mc.grandTotal)}
              </span>
            </div>
            {isForeign && (
              <div className="flex justify-between px-3 py-1.5 bg-slate-50 text-[9px]">
                <span className="text-slate-500">Base INR Equivalent</span>
                <span className="font-mono font-semibold text-slate-800">{formatINR(mc.grandTotal)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Bank & UPI Payment Block on Quotation */}
        <div className="border border-slate-200 bg-slate-50/60 p-2.5 flex items-center justify-between gap-4 text-[9.5px] text-slate-700">
          <div className="space-y-0.5">
            <div className="font-bold text-slate-900 uppercase text-[8.5px] tracking-wider">
              Advance Booking Payment Channel
            </div>
            <div>
              {profile.bankAccountHolder} · {profile.bankName}
            </div>
            <div className="font-mono">
              A/C: <strong>{profile.bankAccountNumber}</strong> · IFSC: <strong>{profile.bankIfsc}</strong>
            </div>
            <div className="font-mono">
              UPI ID: <strong>{profile.upiId}</strong>
            </div>
          </div>
          <UpiQrCode
            upiId={profile.upiId}
            payeeName={profile.bankAccountHolder || profile.authorizedSignatory}
            uploadedQrDataUrl={profile.paymentQrDataUrl}
            transactionNote={`Quote ${project.id}`}
            sizePx={72}
          />
        </div>
      </div>

      <DualSignatureFooter profile={profile} project={project} binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />
    </article>
  );
};

/**
 * Page 12 — Domain Renewal & Expiry Notice
 */
export const Page12DomainRenewalNotice: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => {
  const effectiveTopMm = Math.max(15, stampMarginMm);
  const renewalFee = estimateDomainRenewalFee(project);
  const renewalDeadline = addDaysIso(project.expiryDate, -7);

  return (
    <article
      className="doc-sheet flex flex-col justify-between text-slate-900"
      style={{
        paddingTop: `${effectiveTopMm}mm`,
        paddingLeft: '17mm',
        paddingRight: '17mm',
        paddingBottom: '15mm',
      }}
      data-page-number={12}
    >
      <div>
        <StandardDocHeader profile={profile} project={project} docCode="RNW-12" pageBadge="Instrument 12" binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />

        <div className="border-2 border-amber-700 bg-amber-50/50 p-4 mb-5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-800">
              Official Renewal Reminder
            </div>
            <h2 className="font-serif text-[23px] font-bold text-slate-900 mt-0.5">
              Domain Renewal &amp; Expiry Notice
            </h2>
          </div>
          <div className="text-right font-mono">
            <div className="text-[9.5px] uppercase text-slate-500">Annual Renewal Fee</div>
            <div className="text-[20px] font-bold text-slate-900 tabular-nums">
              {formatINR(renewalFee)}
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-700 leading-relaxed mb-4">
          Dear <strong>{project.clientName || 'Valued Client'}</strong> ({project.businessName || 'Client Organization'}),<br />
          This notice is to inform you that your registered domain and DNS services for{' '}
          <strong>{project.websiteName || 'your website'}</strong> are approaching their scheduled annual expiry date. Please remit the renewal fee prior to the deadline below to maintain uninterrupted website and email availability.
        </p>

        <table className="w-full border-collapse border border-slate-300 text-[10.5px] mb-5">
          <tbody>
            {[
              ['Domain Name', project.domainName || '—', true],
              ['Current Registrar', project.registrar || '—', false],
              ['Hosting Provider', project.hostingProvider || '—', false],
              ['Original Registration Date', formatDateIN(project.registrationDate), true],
              ['Scheduled Expiry Date', formatDateIN(project.expiryDate), true],
              ['Recommended Payment Deadline', formatDateIN(renewalDeadline), true],
              ['Renewal Fee (1 Year Term)', formatINR(renewalFee), true],
            ].map(([label, val, mono]) => (
              <tr key={String(label)} className="border-b border-slate-200 last:border-b-0">
                <th className="w-[38%] text-left bg-slate-50 px-3.5 py-2.5 font-semibold text-slate-700 border-r border-slate-200">
                  {label}
                </th>
                <td className={`px-3.5 py-2.5 text-slate-900 ${mono ? 'font-mono font-semibold' : ''}`}>
                  {val}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border border-slate-200 bg-slate-50/70 p-4 text-[10px] space-y-1.5 text-slate-700">
          <div className="font-bold text-slate-900 uppercase text-[9.5px] tracking-wide">
            How to Renew Immediately
          </div>
          <div>
            Remit <strong>{formatINR(renewalFee)}</strong> via UPI ID{' '}
            <span className="font-mono font-semibold text-slate-900">
              {profile.upiId || 'Studio Payment Channel'}
            </span>{' '}
            and share the UTR/screenshot on WhatsApp ({profile.phone}).
          </div>
          {profile.bankDetails && (
            <div className="text-[9.5px] text-slate-600">{profile.bankDetails}</div>
          )}
        </div>
      </div>

      <div className="pt-4 mt-3 border-t border-slate-200">
        <div className="flex items-end justify-between">
          <div className="text-[9.5px] text-slate-500 max-w-[300px]">
            Failure to renew prior to {formatDateIN(project.expiryDate)} may result in registrar suspension or domain redemption fees.
          </div>
          <div className="w-[210px]">
            <SignatureBlock
              signatureDataUrl={profile.signatureDataUrl}
              stampDataUrl={profile.stampDataUrl}
              stampMultiplyBlend={profile.stampMultiplyBlend}
              signatoryName={profile.authorizedSignatory}
              roleLabel="Authorized Signatory"
              companyName={profile.companyName}
            />
          </div>
        </div>
        <DocumentColophon profile={profile} project={project} binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />
      </div>
    </article>
  );
};

/**
 * Page 13 — Non-Disclosure & Data Privacy Terms
 */
export const Page13NDA: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => {
  const effectiveTopMm = Math.max(15, stampMarginMm);

  return (
    <article
      className="doc-sheet flex flex-col justify-between text-slate-900"
      style={{
        paddingTop: `${effectiveTopMm}mm`,
        paddingLeft: '17mm',
        paddingRight: '17mm',
        paddingBottom: '15mm',
      }}
      data-page-number={13}
    >
      <div>
        <StandardDocHeader profile={profile} project={project} docCode="NDA-13" pageBadge="Instrument 13" binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />

        <div className="mb-4">
          <h2 className="font-serif text-[22px] font-bold text-slate-900 uppercase">
            Non-Disclosure &amp; Data Privacy Agreement
          </h2>
          <p className="text-[10px] text-slate-600 mt-0.5">
            Mutual confidentiality commitment governed by the laws of {profile.jurisdiction}
          </p>
        </div>

        <PartiesStrip profile={profile} project={project} />

        <div className="space-y-3 text-[10.5px] leading-[1.55] text-slate-700">
          <section>
            <h3 className="font-bold text-slate-900 uppercase text-[10px] tracking-wide mb-1">
              1. Definition of Confidential Information
            </h3>
            <p>
              Confidential Information includes all non-public business strategies, client pricing sheets, customer databases, domain/hosting credentials, API secrets, unpublished product visuals, and operational documents shared between <strong>{profile.companyName}</strong> and <strong>{project.businessName || project.clientName || 'the Client'}</strong> in connection with {project.websiteName || 'this engagement'}.
            </p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 uppercase text-[10px] tracking-wide mb-1">
              2. Non-Disclosure &amp; Protection Obligations
            </h3>
            <p>
              Both parties agree to maintain strict confidentiality, apply reasonable administrative and technical safeguards, and never sell, lease, or disclose Confidential Information or end-user inquiry records to any unauthorized third party.
            </p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 uppercase text-[10px] tracking-wide mb-1">
              3. Data Privacy &amp; Credential Hygiene
            </h3>
            <p>
              Access credentials shared during build and deployment are used solely to configure {project.domainName || 'the target domain'} and {project.hostingProvider || 'hosting infrastructure'}. Upon project handover, the Client is advised to rotate administrative passwords and enable two-factor authentication (2FA).
            </p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 uppercase text-[10px] tracking-wide mb-1">
              4. Term &amp; Jurisdiction
            </h3>
            <p>
              These confidentiality obligations remain binding for a period of <strong>three (3) years</strong> from {formatDateIN(project.invoiceDate)} and fall under the jurisdiction of courts in <strong>{profile.jurisdiction}</strong>.
            </p>
          </section>
        </div>
      </div>

      <DualSignatureFooter profile={profile} project={project} binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />
    </article>
  );
};

/**
 * Page 14 — Change Request & Extra Work Order
 */
export const Page14ChangeRequest: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => {
  const effectiveTopMm = Math.max(15, stampMarginMm);

  return (
    <article
      className="doc-sheet flex flex-col justify-between text-slate-900"
      style={{
        paddingTop: `${effectiveTopMm}mm`,
        paddingLeft: '17mm',
        paddingRight: '17mm',
        paddingBottom: '15mm',
      }}
      data-page-number={14}
    >
      <div>
        <StandardDocHeader profile={profile} project={project} docCode="CRO-14" pageBadge="Instrument 14" binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />

        <div className="mb-4">
          <h2 className="font-serif text-[22px] font-bold text-slate-900 uppercase">
            Change Request &amp; Extra Work Order
          </h2>
          <p className="text-[10px] text-slate-600 mt-0.5">
            Authorization form for mid-project scope additions, new integrations, and revised delivery dates
          </p>
        </div>

        <PartiesStrip profile={profile} project={project} />

        <table className="w-full border-collapse border border-slate-300 text-[10.5px] mb-4">
          <thead>
            <tr className="bg-[#EFF6FF] text-[#1E3A8A] border-b-2 border-[#1E3A8A]">
              <th className="py-2 px-3 text-left w-10">#</th>
              <th className="py-2 px-3 text-left">Requested Addition / Modification</th>
              <th className="py-2 px-3 text-left w-28">Est. Timeline</th>
              <th className="py-2 px-3 text-right w-28">Extra Fee (₹)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {[1, 2, 3, 4].map((row) => (
              <tr key={row} className="h-11">
                <td className="px-3 font-mono text-slate-400">0{row}</td>
                <td className="px-3 text-slate-400 italic">
                  {row === 1 ? 'Describe additional page, feature, or integration here...' : ''}
                </td>
                <td className="px-3 text-slate-400">___ days</td>
                <td className="px-3 text-right font-mono text-slate-400">₹ __________</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="grid grid-cols-2 gap-4 border border-slate-300 bg-slate-50/70 p-3.5 text-[10.5px] mb-4">
          <div>
            <div className="text-[9.5px] uppercase text-slate-500 font-semibold">Revised Delivery Target</div>
            <div className="font-mono mt-1 text-slate-800">Date: _____ / _____ / 202___</div>
          </div>
          <div className="border-l border-slate-200 pl-4">
            <div className="text-[9.5px] uppercase text-slate-500 font-semibold">Total Additional Fee (INR)</div>
            <div className="font-mono font-bold mt-1 text-slate-900">₹ ______________________</div>
          </div>
        </div>

        <p className="text-[10px] text-slate-600 leading-relaxed">
          All terms of the Master Website Development Agreement ({project.id}-AGR) apply to approved Change Requests. Work on extra scope begins upon written confirmation and 50% advance payment of the extra fee.
        </p>
      </div>

      <DualSignatureFooter profile={profile} project={project} binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />
    </article>
  );
};

/**
 * Page 15 — Website Credentials & Access Handover Sheet
 */
export const Page15CredentialsHandover: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => {
  const effectiveTopMm = Math.max(15, stampMarginMm);

  const rows = [
    ['Domain Registrar Account', project.registrar || 'Registrar Portal', project.domainName || '—', 'Account push / Admin transfer & 2FA enabled'],
    ['Web Hosting & Deployment', project.hostingProvider || 'Cloud Host', normalizeWebsiteUrl(project.liveUrl || project.domainName) || '—', 'Owner seat assigned & billing card verified'],
    ['SSL / DNS Zone Control', `${project.registrar || 'DNS'} / ${project.hostingProvider || 'Edge'}`, project.sslStatus, 'Auto-renewal enabled & A/CNAME verified'],
    ['Website Admin / CMS Panel', `${normalizeWebsiteUrl(project.liveUrl || project.domainName)}/admin`, project.clientEmail || 'Client Email', 'Temporary password rotated by Client'],
    ['Business Email / Forms', 'Form / SMTP Routing', project.clientEmail || 'Client Email', 'Live test submission confirmed'],
  ];

  return (
    <article
      className="doc-sheet flex flex-col justify-between text-slate-900"
      style={{
        paddingTop: `${effectiveTopMm}mm`,
        paddingLeft: '17mm',
        paddingRight: '17mm',
        paddingBottom: '15mm',
      }}
      data-page-number={15}
    >
      <div>
        <StandardDocHeader profile={profile} project={project} docCode="CRD-15" pageBadge="Instrument 15" binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />

        <div className="mb-4">
          <h2 className="font-serif text-[22px] font-bold text-slate-900 uppercase">
            Website Credentials &amp; Access Handover Sheet
          </h2>
          <p className="text-[10px] text-slate-600 mt-0.5">
            Structured security transfer protocol for {project.websiteName || 'Client Website'} — never store plaintext passwords in public folders.
          </p>
        </div>

        <table className="w-full border-collapse border border-slate-300 text-[10px] mb-5">
          <thead>
            <tr className="bg-[#1E3A8A] text-white border-b-2 border-[#D97706]">
              <th className="py-2 px-3 text-left">System / Asset</th>
              <th className="py-2 px-3 text-left">Provider / Console</th>
              <th className="py-2 px-3 text-left">Primary Account / Target</th>
              <th className="py-2 px-3 text-left">Transfer Verification Step</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rows.map(([asset, provider, target, step], idx) => (
              <tr key={asset} className={idx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'}>
                <td className="py-2.5 px-3 font-semibold text-slate-900">{asset}</td>
                <td className="py-2.5 px-3 text-slate-700">{provider}</td>
                <td className="py-2.5 px-3 font-mono text-slate-800 break-all">{target}</td>
                <td className="py-2.5 px-3 text-slate-700">{step}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border border-slate-200 bg-slate-50/70 p-4 text-[10px] space-y-1.5 text-slate-700 leading-relaxed">
          <div className="font-bold text-slate-900 uppercase text-[9.5px] tracking-wide">
            Post-Handover Security Checklist for Client
          </div>
          <div>1. Confirm receipt of encrypted credential transfer link or registrar ownership invitation.</div>
          <div>2. Reset all initial administrative passwords within 48 hours of handover sign-off.</div>
          <div>3. Enable two-factor authentication (2FA) on registrar ({project.registrar || 'Registrar'}) and hosting ({project.hostingProvider || 'Host'}) consoles.</div>
        </div>
      </div>

      <DualSignatureFooter profile={profile} project={project} binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />
    </article>
  );
};

/**
 * Page 16 — Annual Maintenance & Support Plan (AMC)
 */
export const Page16AMCPlan: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => {
  const effectiveTopMm = Math.max(15, stampMarginMm);
  const amcFee = estimateAnnualAmcFee(project);

  return (
    <article
      className="doc-sheet flex flex-col justify-between text-slate-900"
      style={{
        paddingTop: `${effectiveTopMm}mm`,
        paddingLeft: '17mm',
        paddingRight: '17mm',
        paddingBottom: '15mm',
      }}
      data-page-number={16}
    >
      <div>
        <StandardDocHeader profile={profile} project={project} docCode="AMC-16" pageBadge="Instrument 16" binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />

        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="font-serif text-[22px] font-bold text-slate-900 uppercase">
              Annual Maintenance &amp; Support Plan (AMC)
            </h2>
            <p className="text-[10px] text-slate-600 mt-0.5">
              12-Month technical upkeep coverage for {project.websiteName || 'Client Website'} ({project.domainName || '—'})
            </p>
          </div>
          <div className="text-right font-mono">
            <div className="text-[9px] uppercase text-slate-500">Annual AMC Fee</div>
            <div className="text-[18px] font-bold text-slate-900 tabular-nums">{formatINR(amcFee)} / yr</div>
          </div>
        </div>

        <PartiesStrip profile={profile} project={project} />

        <div className="grid grid-cols-2 gap-4 text-[10px] mb-4">
          <div className="border border-slate-200 p-3.5">
            <h3 className="font-bold text-slate-900 uppercase text-[9.5px] tracking-wide mb-1.5">
              Included Annual Coverage
            </h3>
            <ul className="list-disc pl-4 space-y-1 text-slate-700">
              <li>Monthly full-site backup &amp; recovery readiness verification</li>
              <li>Dependency, security patch &amp; SSL certificate health monitoring</li>
              <li>Up to 2 hours/month of minor text, banner, or contact updates</li>
              <li>Priority WhatsApp &amp; email technical support ({profile.phone})</li>
              <li>Domain &amp; hosting renewal reminders 30 days before expiry</li>
            </ul>
          </div>
          <div className="border border-slate-200 p-3.5 bg-slate-50/70">
            <h3 className="font-bold text-slate-900 uppercase text-[9.5px] tracking-wide mb-1.5">
              Coverage Term &amp; Renewal
            </h3>
            <div className="space-y-2 text-slate-700">
              <div>
                <span className="text-slate-500">Effective Start:</span>{' '}
                <span className="font-mono font-semibold text-slate-900">{formatDateIN(project.registrationDate)}</span>
              </div>
              <div>
                <span className="text-slate-500">Coverage Expiry:</span>{' '}
                <span className="font-mono font-semibold text-slate-900">{formatDateIN(project.expiryDate)}</span>
              </div>
              <div>
                <span className="text-slate-500">Annual Fee:</span>{' '}
                <span className="font-mono font-bold text-slate-900">{formatINR(amcFee)}</span>
              </div>
              <p className="text-[9.5px] text-slate-600 pt-1 border-t border-slate-200">
                Third-party registrar domain fees and hosting server charges are billed separately at actuals unless itemized on Invoice {project.id}.
              </p>
            </div>
          </div>
        </div>
      </div>

      <DualSignatureFooter profile={profile} project={project} binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />
    </article>
  );
};

/**
 * Page 17 — Certificate of Original Code & Copyright Compliance
 */
export const Page17OriginalCodeCert: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => (
  <ExecutiveCertificateFrame
    profile={profile}
    project={project}
    stampMarginMm={stampMarginMm}
    pageNumber={17}
    certSuffix="CODE"
    sealTop="Original"
    sealMiddle="CODE IP"
    title="Certificate of Original Code"
    subtitle="& Copyright Compliance Attestation"
    binderPageIndex={binderPageIndex}
    binderTotalPages={binderTotalPages}
  >
    <div className="text-center px-5 space-y-3">
      <p className="text-[10.5px] uppercase tracking-[0.18em] text-slate-500">
        Formal Engineering Attestation Issued To
      </p>
      <div className="font-serif text-[25px] font-bold text-slate-900">
        {project.businessName || project.clientName || 'Client Organization'}
      </div>
      <p className="text-[11px] text-slate-700 leading-relaxed max-w-[490px] mx-auto">
        <strong>{profile.companyName}</strong> hereby certifies that the web application{' '}
        <strong>{project.websiteName || 'Custom Website'}</strong> deployed at{' '}
        <span className="font-mono font-semibold text-slate-900">{project.domainName || '—'}</span>{' '}
        has been engineered with original source code and duly licensed open-source dependencies (MIT / Apache-2.0) free from pirated templates or unauthorized proprietary assets.
      </p>

      <div className="grid grid-cols-3 gap-3 pt-2 text-left text-[10px]">
        <div className="border border-slate-200 bg-slate-50/80 p-3">
          <div className="text-[9px] uppercase text-slate-500 font-semibold">Code Integrity</div>
          <div className="font-semibold text-slate-900 mt-0.5">100% Clean &amp; Auditable</div>
        </div>
        <div className="border border-slate-200 bg-slate-50/80 p-3">
          <div className="text-[9px] uppercase text-slate-500 font-semibold">Client Rights</div>
          <div className="font-semibold text-slate-900 mt-0.5">Full Commercial Usage</div>
        </div>
        <div className="border border-slate-200 bg-slate-50/80 p-3">
          <div className="text-[9px] uppercase text-slate-500 font-semibold">Reference ID</div>
          <div className="font-mono font-semibold text-slate-900 mt-0.5">{project.id}</div>
        </div>
      </div>
    </div>
  </ExecutiveCertificateFrame>
);

/**
 * Page 18 — Certificate of SSL Security & Live Deployment
 */
export const Page18SslSecurityCert: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => {
  const liveUrl = normalizeWebsiteUrl(project.liveUrl || project.domainName) || 'https://';
  return (
    <ExecutiveCertificateFrame
      profile={profile}
      project={project}
      stampMarginMm={stampMarginMm}
      pageNumber={18}
      certSuffix="SSL"
      sealTop="HTTPS"
      sealMiddle="SECURED"
      title="Certificate of SSL Security"
      subtitle="& Verified Live Production Deployment"
      binderPageIndex={binderPageIndex}
      binderTotalPages={binderTotalPages}
    >
      <div className="text-center px-4 mb-4">
        <p className="text-[10.5px] uppercase tracking-[0.18em] text-slate-500 mb-1.5">
          Production Security Verification For
        </p>
        <div className="font-serif text-[25px] font-bold text-slate-900">
          {project.websiteName || 'Official Website'}
        </div>
        <div className="font-mono text-[12px] font-semibold text-emerald-800 mt-1">
          {liveUrl}
        </div>
        <p className="text-[11px] text-slate-600 mt-2 max-w-[470px] mx-auto leading-relaxed">
          This certifies that encrypted HTTPS transport (TLS 1.2 / 1.3) and live production hosting have been provisioned and verified by <strong>{profile.companyName}</strong> for <strong>{project.businessName || project.clientName || 'Client Organization'}</strong>.
        </p>
      </div>

      <table className="w-full border-collapse border border-slate-300 text-[10.5px]">
        <tbody>
          <tr className="border-b border-slate-200">
            <th className="w-[38%] text-left bg-slate-50 px-3.5 py-2 font-semibold text-slate-700 border-r border-slate-200">
              SSL / TLS Certificate Status
            </th>
            <td className="px-3.5 py-2 font-semibold text-emerald-800">{project.sslStatus}</td>
          </tr>
          <tr className="border-b border-slate-200">
            <th className="text-left bg-slate-50 px-3.5 py-2 font-semibold text-slate-700 border-r border-slate-200">
              Production Hosting Edge
            </th>
            <td className="px-3.5 py-2 text-slate-900 font-medium">{project.hostingProvider || '—'}</td>
          </tr>
          <tr className="border-b border-slate-200">
            <th className="text-left bg-slate-50 px-3.5 py-2 font-semibold text-slate-700 border-r border-slate-200">
              Domain Registrar &amp; DNS
            </th>
            <td className="px-3.5 py-2 text-slate-900">{project.registrar || '—'} ({project.domainName || '—'})</td>
          </tr>
          <tr>
            <th className="text-left bg-slate-50 px-3.5 py-2 font-semibold text-slate-700 border-r border-slate-200">
              Verification Date
            </th>
            <td className="px-3.5 py-2 font-mono text-slate-900">{formatDateIN(project.invoiceDate)}</td>
          </tr>
        </tbody>
      </table>
    </ExecutiveCertificateFrame>
  );
};

/**
 * Page 19 — Certificate of Annual Maintenance & Support (AMC)
 */
export const Page19AmcCert: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => {
  const amcFee = estimateAnnualAmcFee(project);
  return (
    <ExecutiveCertificateFrame
      profile={profile}
      project={project}
      stampMarginMm={stampMarginMm}
      pageNumber={19}
      certSuffix="AMC"
      sealTop="Active"
      sealMiddle="AMC CARE"
      title="Certificate of Annual Maintenance"
      subtitle="& Technical Support Coverage (AMC)"
      binderPageIndex={binderPageIndex}
      binderTotalPages={binderTotalPages}
    >
      <div className="text-center px-4 mb-4">
        <p className="text-[10.5px] uppercase tracking-[0.18em] text-slate-500 mb-1.5">
          Active Technical Support Enrollment For
        </p>
        <div className="font-serif text-[25px] font-bold text-slate-900">
          {project.businessName || project.clientName || 'Client Organization'}
        </div>
        <p className="text-[11px] text-slate-600 mt-2 max-w-[475px] mx-auto leading-relaxed">
          This certifies that <strong>{project.websiteName || 'Client Website'}</strong> (
          <span className="font-mono text-slate-900">{project.domainName || '—'}</span>) is enrolled under {profile.companyName}&apos;s Annual Maintenance &amp; Support Plan covering uptime checks, backups, security patching, and priority technical assistance.
        </p>
      </div>

      <table className="w-full border-collapse border border-slate-300 text-[10.5px]">
        <tbody>
          <tr className="border-b border-slate-200">
            <th className="w-[38%] text-left bg-slate-50 px-3.5 py-2 font-semibold text-slate-700 border-r border-slate-200">
              Coverage Validity Period
            </th>
            <td className="px-3.5 py-2 font-mono font-semibold text-slate-900">
              {formatDateIN(project.registrationDate)} to {formatDateIN(project.expiryDate)}
            </td>
          </tr>
          <tr className="border-b border-slate-200">
            <th className="text-left bg-slate-50 px-3.5 py-2 font-semibold text-slate-700 border-r border-slate-200">
              Covered Digital Property
            </th>
            <td className="px-3.5 py-2 font-mono text-slate-900">{project.domainName || '—'}</td>
          </tr>
          <tr className="border-b border-slate-200">
            <th className="text-left bg-slate-50 px-3.5 py-2 font-semibold text-slate-700 border-r border-slate-200">
              Annual Plan Tariff
            </th>
            <td className="px-3.5 py-2 font-mono font-semibold text-slate-900">{formatINR(amcFee)} / Year</td>
          </tr>
          <tr>
            <th className="text-left bg-slate-50 px-3.5 py-2 font-semibold text-slate-700 border-r border-slate-200">
              Dedicated Support Desk
            </th>
            <td className="px-3.5 py-2 font-mono text-slate-800">{profile.phone} · {profile.email}</td>
          </tr>
        </tbody>
      </table>
    </ExecutiveCertificateFrame>
  );
};

/**
 * Page 20 — Certificate of Client Partnership & Appreciation
 */
export const Page20AppreciationCert: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => (
  <ExecutiveCertificateFrame
    profile={profile}
    project={project}
    stampMarginMm={stampMarginMm}
    pageNumber={20}
    certSuffix="PARTNER"
    sealTop="Official"
    sealMiddle="PARTNER"
    title="Certificate of Official Partnership"
    subtitle="& Enterprise Technology Recognition"
    binderPageIndex={binderPageIndex}
    binderTotalPages={binderTotalPages}
  >
    <div className="text-center px-6 py-4 space-y-4">
      <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">
        Proudly Presented To
      </p>
      <div>
        <div className="font-serif text-[29px] font-bold text-slate-900 leading-tight">
          {project.businessName || project.clientName || 'Valued Partner'}
        </div>
        {project.clientName && project.businessName && (
          <div className="text-[12.5px] font-medium text-amber-800 mt-1">
            {project.clientName}
          </div>
        )}
      </div>

      <div className="w-16 h-[1px] bg-slate-300 mx-auto" />

      <p className="text-[11.5px] text-slate-700 leading-[1.7] max-w-[480px] mx-auto">
        We warmly welcome you to the <strong>{profile.companyName}</strong> partner network. Thank you for entrusting us with the digital craftsmanship and online presence of{' '}
        <strong className="text-slate-900">{project.websiteName || 'your flagship website'}</strong>{' '}
        (<span className="font-mono text-slate-900">{project.domainName || '—'}</span>). We look forward to supporting your continued growth, innovation, and digital success for years to come.
      </p>

      <div className="inline-block border border-amber-700/40 bg-amber-50/40 px-5 py-2 text-[10.5px] font-medium text-slate-800">
        Partner Since {formatDateIN(project.invoiceDate)} · {profile.jurisdiction}
      </div>
    </div>
  </ExecutiveCertificateFrame>
);
