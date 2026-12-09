import React from 'react';
import {
  amountToWords,
  calculateProjectBillingSummary,
  formatDateIN,
  formatINR,
} from '../utils/billing';
import {
  calculateProjectMultiCurrencyBilling,
  formatInrPerUnit,
  formatMoney,
} from '../utils/currency';
import {
  ENTERPRISE_SLA_MATRIX,
  formatDomainDisplay,
  formatLiveUrlDisplay,
  formatProjectTitle,
  isDuplicateEntityName,
  isProductionCertified,
  normalizeUpiId,
  PENDING_PRODUCTION_LABEL,
} from '../utils/documentHelpers';
import {
  DocumentColophon,
  DualSignatureFooter,
  ExecutiveCertificateFrame,
  formatBinderPageBadge,
  LetterheadAccentRule,
  PartiesStrip,
  SignatureBlock,
  StandardDocHeader,
  type SheetProps,
} from './A4DocumentPrimitives';
import { StudioLogo } from './StudioLogo';
import { UpiQrCode } from './UpiQrCode';

/**
 * Page 1 — Website Development Agreement
 */
export const Page1Agreement: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => {
  const summary = calculateProjectBillingSummary(project);
  const effectiveTopMm = Math.max(15, stampMarginMm);
  const compact = stampMarginMm >= 55;
  const business = project.businessName.trim() || 'Client Business / Organization';
  const website = project.websiteName.trim() || 'Custom Web Application';
  const domain = formatDomainDisplay(project.domainName);
  const projectAndClient = formatProjectTitle(website, business, ' for ');

  return (
    <article
      className="doc-sheet flex flex-col justify-between text-slate-900"
      style={{
        paddingTop: `${effectiveTopMm}mm`,
        paddingLeft: '17mm',
        paddingRight: '17mm',
        paddingBottom: '14mm',
      }}
      data-page-number={1}
    >
      <div>
        <StandardDocHeader
          profile={profile}
          project={project}
          docCode="MSA-01"
          pageBadge="Instrument 01"
          binderPageIndex={binderPageIndex}
          binderTotalPages={binderTotalPages}
        />

        <div className="text-center mb-3.5">
          <h2 className="font-serif text-[21px] font-bold tracking-wide text-slate-900 uppercase">
            Master Website Development Agreement
          </h2>
          <p className="text-[10px] text-slate-600 mt-0.5">
            Executed under the laws of {profile.jurisdiction} on {formatDateIN(project.invoiceDate)}
          </p>
        </div>

        <PartiesStrip profile={profile} project={project} />

        <div className={compact ? 'space-y-2 text-[9.5px] leading-snug' : 'space-y-3 text-[10.4px] leading-[1.48]'}>
          <section className="block clear-both">
            <h3 className="font-bold text-slate-900 uppercase text-[10px] tracking-wide mb-1">
              1. Scope of Work &amp; Project Deliverables
            </h3>
            <p className="text-slate-700 mb-1.5">
              <strong>{profile.companyName}</strong> agrees to design, engineer, and deploy{' '}
              <strong>{projectAndClient}</strong> on domain{' '}
              <span className="font-mono font-semibold text-slate-900">{domain}</span> ({project.hostingProvider || 'Cloud Host'}). Key deliverables include:
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-slate-700 bg-slate-50/60 border border-slate-200/80 rounded px-3 py-2">
              {project.lineItems.slice(0, 6).map((item) => (
                <div key={item.id} className="flex items-start gap-1.5 text-[9.8px] leading-snug">
                  <span className="text-[#1E3A8A] font-bold shrink-0" aria-hidden="true">•</span>
                  <span className="break-words">
                    {item.description || 'Custom Deliverable'} (Qty: {item.quantity})
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="block clear-both pt-0.5">
            <h3 className="font-bold text-slate-900 uppercase text-[10px] tracking-wide mb-0.5">
              2. Revision Limits &amp; Client Feedback
            </h3>
            <p className="text-slate-700">
              This engagement includes up to <strong>two (2) consolidated rounds of design revisions</strong> prior to final production launch. Additional layout overhauls, new pages, or third-party integrations requested after sign-off are governed by a written Change Request Order [CRO-14].
            </p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 uppercase text-[10px] tracking-wide mb-0.5">
              3. Commercial Fees &amp; Payment Milestones
            </h3>
            <div className="grid grid-cols-4 border border-slate-300 divide-x divide-slate-300 text-center bg-white my-1">
              <div className="py-1.5 px-2">
                <div className="text-[8.5px] uppercase text-slate-500">Contract Total</div>
                <div className="font-mono font-bold text-slate-900 text-[11px] tabular-nums">
                  {formatINR(summary.grandTotal)}
                </div>
              </div>
              <div className="py-1.5 px-2">
                <div className="text-[8.5px] uppercase text-slate-500">Advance / Paid</div>
                <div className="font-mono font-bold text-emerald-700 text-[11px] tabular-nums">
                  {formatINR(summary.amountPaid)}
                </div>
              </div>
              <div className="py-1.5 px-2">
                <div className="text-[8.5px] uppercase text-slate-500">Balance Due</div>
                <div className="font-mono font-bold text-amber-700 text-[11px] tabular-nums">
                  {formatINR(summary.balanceDue)}
                </div>
              </div>
              <div className="py-1.5 px-2">
                <div className="text-[8.5px] uppercase text-slate-500">Status</div>
                <div className="font-semibold text-slate-900 text-[10px]">
                  {project.paymentStatus}
                </div>
              </div>
            </div>
            <p className="text-slate-700">
              Standard milestone schedule: 50% mobilization advance at kickoff and 50% final settlement prior to production DNS cutover and credential handover.
            </p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 uppercase text-[10px] tracking-wide mb-0.5">
              4. Ownership, Domain Renewal &amp; Governing Jurisdiction
            </h3>
            <p className="text-slate-700">
              Full rights to the bespoke website and domain <span className="font-mono">{domain}</span> ({project.registrar}) transfer to the Client upon 100% settlement, while <strong>{profile.companyName}</strong> retains perpetual rights to reusable boilerplate code and libraries. Annual domain and hosting renewals after {formatDateIN(project.expiryDate)} remain the Client&apos;s responsibility. All disputes fall under the exclusive jurisdiction of competent courts in <strong>{profile.jurisdiction}</strong>.
            </p>
          </section>
        </div>
      </div>

      <DualSignatureFooter
        profile={profile}
        project={project}
        binderPageIndex={binderPageIndex}
        binderTotalPages={binderTotalPages}
      />
    </article>
  );
};

/**
 * Page 2 — Commercial Tax Invoice (Enterprise GST, SAC Codes, Terms, Words, Multi-Currency, SBI + UPI QR)
 */
export const Page2Invoice: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => {
  const mc = calculateProjectMultiCurrencyBilling(project);
  const isForeign = mc.currencyCode !== 'INR';
  const effectiveTopMm = Math.max(13, stampMarginMm);
  const docTitle = project.documentType || 'Commercial Invoice';
  const hasGst = mc.gstRatePercent > 0 && mc.gstAmount > 0;
  const halfRate = Number((mc.gstRatePercent / 2).toFixed(2));
  const netPayableFigure = isForeign ? mc.convertedBalanceDue : mc.balanceDue;
  const grandTotalFigure = isForeign ? mc.convertedGrandTotal : mc.grandTotal;
  const wordsTargetAmount = mc.balanceDue > 0 ? netPayableFigure : grandTotalFigure;
  const wordsLabel = mc.balanceDue > 0 ? 'Net Payable in Words' : 'Total Settled in Words';
  const amountWords = amountToWords(wordsTargetAmount, mc.currencyCode);
  const pageBadge = formatBinderPageBadge('Instrument 02', binderPageIndex, binderTotalPages);

  const stampStyles =
    project.paymentStatus === 'Paid in Full'
      ? { text: 'PAID IN FULL', className: 'border-emerald-700 text-emerald-700 bg-emerald-50/40' }
      : project.paymentStatus === 'Partial / Advance Paid'
      ? { text: 'ADVANCE PAID', className: 'border-amber-700 text-amber-700 bg-amber-50/40' }
      : { text: 'PAYMENT DUE', className: 'border-rose-700 text-rose-700 bg-rose-50/40' };

  const fullAddress = [project.clientAddress, project.clientCityCountry]
    .filter(Boolean)
    .join(', ');

  return (
    <article
      className="doc-sheet flex flex-col justify-between text-slate-900"
      style={{
        paddingTop: `${effectiveTopMm}mm`,
        paddingLeft: '15mm',
        paddingRight: '15mm',
        paddingBottom: '12mm',
      }}
      data-page-number={2}
    >
      <div>
        <LetterheadAccentRule />
        <div className="flex items-start justify-between border-b border-slate-300 pb-3 mb-3.5">
          <div className="flex items-center gap-3">
            <StudioLogo
              logoDataUrl={profile.logoDataUrl}
              companyName={profile.companyName}
              size="lg"
            />
            <div>
              <div className="text-[18.5px] font-bold tracking-tight text-slate-950 leading-none">
                {profile.companyName}
              </div>
              <p className="text-[8.5px] font-semibold uppercase tracking-[0.14em] text-amber-800 mt-1">
                Web Engineering · Digital Infrastructure
              </p>
              <p className="text-[9px] text-slate-600 font-mono mt-0.5">
                {profile.jurisdiction} · {profile.phone} · {profile.email}
              </p>
            </div>
          </div>

          <div className="border border-slate-200 border-r-[3px] border-r-slate-950 bg-slate-50/90 px-3 py-1.5 text-right shrink-0">
            <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-800">
              {docTitle}
            </div>
            <div className="mt-1 font-mono text-[9px] text-slate-900 space-y-0.5">
              <div>
                <span className="text-slate-500">Doc #:</span>{' '}
                <span className="font-bold text-slate-950">{project.id}</span>
              </div>
              <div>
                <span className="text-slate-500">Issued:</span>{' '}
                <span>{formatDateIN(project.invoiceDate)}</span>
                {project.dueDate && (
                  <>
                    {' · '}
                    <span className="text-slate-500">Due:</span>{' '}
                    <span className="font-semibold text-slate-950">{formatDateIN(project.dueDate)}</span>
                  </>
                )}
              </div>
              <div className="text-[8px] text-slate-500">
                {project.paymentTerms || 'Due on Receipt'} · {mc.currencyCode} · {pageBadge}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-3.5 mb-3.5 text-[9.5px]">
          <div className="col-span-7 border border-slate-200 border-l-[3px] border-l-amber-600 bg-slate-50/50 p-2.5">
            <div className="text-[8px] font-bold uppercase tracking-[0.14em] text-amber-800 mb-0.5">
              Billed To
            </div>
            <div className="text-[13px] font-bold text-slate-950">
              {project.businessName || project.clientName || 'Valued Client'}
            </div>
            {project.clientName && project.businessName && (
              <div className="text-slate-700 font-medium mt-0.5">Attn: {project.clientName}</div>
            )}
            {project.clientTaxId && (
              <div className="text-slate-700 font-mono text-[9px] mt-0.5">
                GSTIN / Tax ID: {project.clientTaxId}
              </div>
            )}
            {fullAddress && (
              <div className="text-slate-600 mt-0.5 leading-snug">{fullAddress}</div>
            )}
            <div className="text-slate-600 font-mono text-[9px] mt-0.5">
              {[project.clientPhone, project.clientEmail].filter(Boolean).join(' · ')}
            </div>
          </div>

          <div className="col-span-5 bg-slate-50/80 border border-slate-200 border-l-[3px] border-l-slate-900 p-2.5 flex flex-col justify-between">
            <div>
              <div className="text-[8px] font-bold uppercase tracking-[0.14em] text-slate-500 mb-0.5">
                Engagement Reference
              </div>
              <div className="font-bold text-slate-950 text-[10.5px]">
                {project.websiteName || 'Enterprise Web Engineering'}
              </div>
              <div className="font-mono text-[9px] text-slate-600 mt-0.5">
                {formatDomainDisplay(project.domainName)} · {project.projectCategory || 'Web Platform'}
              </div>
              {project.linkedRequestId && (
                <div className="font-mono text-[8.5px] text-amber-800 mt-0.5">
                  Intake Ref: {project.linkedRequestId}
                </div>
              )}
            </div>
            <div className="pt-1.5 mt-1.5 border-t border-slate-200 space-y-0.5 text-[8.5px]">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">{project.paymentMode}</span>
                <span className="font-bold text-slate-950">{project.paymentStatus}</span>
              </div>
              {project.transactionRef && (
                <div className="font-mono text-slate-700 truncate">
                  UTR / Ref: <span className="font-semibold text-slate-950">{project.transactionRef}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <table className="w-full border-collapse mb-3.5 text-[9.5px]">
          <thead>
            <tr className="bg-[#1E3A8A] text-white border-b-2 border-[#D97706]">
              <th className="py-1.5 px-2 text-left font-semibold w-8">#</th>
              <th className="py-1.5 px-2 text-left font-semibold">Service / Deliverable Description</th>
              <th className="py-1.5 px-2 text-left font-semibold w-18">SAC/HSN</th>
              <th className="py-1.5 px-2 text-right font-semibold w-10">Qty</th>
              <th className="py-1.5 px-2 text-right font-semibold w-24">
                Rate ({mc.currencyCode})
              </th>
              <th className="py-1.5 px-2 text-right font-semibold w-26">
                Amount ({mc.currencyCode})
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 border-b border-slate-300">
            {project.lineItems.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-3.5 text-center text-slate-400 italic">
                  No billable line items added.
                </td>
              </tr>
            ) : (
              project.lineItems.map((item, idx) => {
                const lineInr = Math.max(0, item.quantity) * Math.max(0, item.rate);
                const rateConverted = Math.max(0, item.rate) * mc.effectiveRate;
                const amountConverted = lineInr * mc.effectiveRate;
                return (
                  <tr key={item.id} className={idx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'}>
                    <td className="py-1.5 px-2 font-mono text-slate-500 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </td>
                    <td className="py-1.5 px-2 text-slate-900 font-medium">
                      {item.description || 'Untitled Service'}
                    </td>
                    <td className="py-1.5 px-2 font-mono text-[8.5px] text-slate-600 tabular-nums">
                      {item.sacCode || '998314'}
                    </td>
                    <td className="py-1.5 px-2 text-right font-mono text-slate-700 tabular-nums">
                      {item.quantity}
                    </td>
                    <td className="py-1.5 px-2 text-right font-mono text-slate-700 tabular-nums">
                      {isForeign ? formatMoney(rateConverted, mc.currencyCode) : formatINR(item.rate)}
                    </td>
                    <td className="py-1.5 px-2 text-right font-mono font-semibold text-slate-900 tabular-nums">
                      {isForeign ? formatMoney(amountConverted, mc.currencyCode) : formatINR(lineInr)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {/* Amount in Words Strip */}
        <div className="border border-slate-200 bg-slate-50/75 px-3 py-1.5 mb-3.5 flex items-baseline justify-between gap-3 text-[9px]">
          <span className="font-bold uppercase tracking-wider text-slate-500 shrink-0">
            {wordsLabel}:
          </span>
          <span className="font-semibold text-slate-950 text-right">{amountWords}</span>
        </div>

        <div className="grid grid-cols-12 gap-3.5 items-start">
          {/* Left: Payment Status + SBI Bank & UPI Details + QR Code */}
          <div className="col-span-7 space-y-2">
            <div className="flex items-center gap-2.5">
              <div
                className={`border-2 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.16em] uppercase ${stampStyles.className}`}
              >
                {stampStyles.text}
              </div>
              {isForeign && (
                <div className="text-[8.5px] font-mono text-slate-600 leading-tight">
                  <div>Rate: 1 {mc.currencyCode} ≈ {formatInrPerUnit(mc.currencyCode, mc.baseRate)}</div>
                  {mc.markupPercent > 0 && (
                    <div>Incl. {mc.markupPercent.toFixed(1)}% FX settlement markup</div>
                  )}
                </div>
              )}
            </div>

            <div className="border border-slate-200 bg-slate-50/70 p-2.5 flex items-center justify-between gap-3">
              <div className="text-[9px] space-y-0.5 text-slate-700 min-w-0">
                <div className="text-[8px] font-bold uppercase tracking-wider text-slate-800">
                  SBI Wire &amp; UPI Settlement Coordinates
                </div>
                <div>
                  <span className="text-slate-500">Account Holder:</span>{' '}
                  <span className="font-semibold text-slate-900">
                    {profile.bankAccountHolder}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Bank:</span>{' '}
                  <span className="font-medium text-slate-900">{profile.bankName}</span>
                </div>
                <div className="font-mono text-[9px]">
                  <span className="text-slate-500">A/C No:</span>{' '}
                  <span className="font-bold text-slate-950">{profile.bankAccountNumber}</span>
                </div>
                <div className="font-mono text-[9px]">
                  <span className="text-slate-500">IFSC:</span>{' '}
                  <span className="font-bold text-slate-950">{profile.bankIfsc}</span>
                </div>
                <div className="font-mono text-[9px] pt-0.5 border-t border-slate-200">
                  <span className="text-slate-500">UPI ID:</span>{' '}
                  <span className="font-bold tracking-[0.02em] text-slate-950">{normalizeUpiId(profile.upiId)}</span>
                </div>
              </div>

              <div className="shrink-0">
                <UpiQrCode
                  upiId={normalizeUpiId(profile.upiId)}
                  payeeName={profile.bankAccountHolder || profile.authorizedSignatory}
                  uploadedQrDataUrl={profile.paymentQrDataUrl}
                  amountInr={mc.balanceDue > 0 ? mc.balanceDue : mc.grandTotal}
                  transactionNote={`Invoice ${project.id}`}
                  sizePx={80}
                />
              </div>
            </div>

            {project.notes && (
              <div className="text-[8.5px] text-slate-600 leading-relaxed">
                <span className="font-semibold text-slate-800">Commercial Notes: </span>
                {project.notes}
              </div>
            )}
          </div>

          {/* Right: Totals & Tax Breakdown Box */}
          <div className="col-span-5">
            <div className="border border-slate-200 divide-y divide-slate-200 text-[9.5px]">
              <div className="flex items-center justify-between px-2.5 py-1.5">
                <span className="text-slate-600">Gross Subtotal</span>
                <span className="font-mono font-medium text-slate-900 tabular-nums">
                  {isForeign
                    ? formatMoney(mc.convertedSubtotal, mc.currencyCode)
                    : formatINR(mc.subtotal)}
                </span>
              </div>
              {mc.discount > 0 && (
                <div className="flex items-center justify-between px-2.5 py-1.5">
                  <span className="text-slate-600">
                    Discount{project.discountType === 'percent' ? ` (${project.discount}%)` : ''}
                  </span>
                  <span className="font-mono font-medium text-emerald-700 tabular-nums">
                    -{' '}
                    {isForeign
                      ? formatMoney(mc.convertedDiscount, mc.currencyCode)
                      : formatINR(mc.discount)}
                  </span>
                </div>
              )}
              {hasGst && (
                <>
                  <div className="flex items-center justify-between px-2.5 py-1 bg-slate-50/70 text-[9px]">
                    <span className="text-slate-500">Taxable Value</span>
                    <span className="font-mono text-slate-800 tabular-nums">
                      {isForeign
                        ? formatMoney(mc.convertedTaxableAmount, mc.currencyCode)
                        : formatINR(mc.taxableAmount)}
                    </span>
                  </div>
                  {mc.gstMode === 'igst' ? (
                    <div className="flex items-center justify-between px-2.5 py-1">
                      <span className="text-slate-600">IGST ({mc.gstRatePercent}%)</span>
                      <span className="font-mono text-slate-900 tabular-nums">
                        {isForeign
                          ? formatMoney(mc.convertedIgstAmount, mc.currencyCode)
                          : formatINR(mc.igstAmount)}
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between px-2.5 py-1">
                        <span className="text-slate-600">CGST ({halfRate}%)</span>
                        <span className="font-mono text-slate-900 tabular-nums">
                          {isForeign
                            ? formatMoney(mc.convertedCgstAmount, mc.currencyCode)
                            : formatINR(mc.cgstAmount)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-2.5 py-1">
                        <span className="text-slate-600">SGST ({halfRate}%)</span>
                        <span className="font-mono text-slate-900 tabular-nums">
                          {isForeign
                            ? formatMoney(mc.convertedSgstAmount, mc.currencyCode)
                            : formatINR(mc.sgstAmount)}
                        </span>
                      </div>
                    </>
                  )}
                </>
              )}
              <div className="flex items-center justify-between px-2.5 py-1.5 bg-[#1E3A8A] text-white border-t border-[#D97706]">
                <span className="font-semibold">
                  Grand Total ({mc.currencyCode})
                </span>
                <span className="font-mono font-bold text-[11.5px] tabular-nums">
                  {isForeign
                    ? formatMoney(mc.convertedGrandTotal, mc.currencyCode)
                    : formatINR(mc.grandTotal)}
                </span>
              </div>
              {isForeign && (
                <div className="flex items-center justify-between px-2.5 py-1 bg-slate-50 text-[8.5px]">
                  <span className="text-slate-500">Base INR Ledger Value</span>
                  <span className="font-mono font-semibold text-slate-800 tabular-nums">
                    {formatINR(mc.grandTotal)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between px-2.5 py-1.5">
                <span className="text-slate-600">Advance / Received</span>
                <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                  {isForeign
                    ? formatMoney(mc.convertedAmountPaid, mc.currencyCode)
                    : formatINR(mc.amountPaid)}
                </span>
              </div>
              <div className="flex items-center justify-between px-2.5 py-1.5 bg-amber-50/80">
                <span className="font-bold text-slate-950">Net Payable</span>
                <div className="text-right">
                  <div className="font-mono font-bold text-[11.5px] text-slate-950 tabular-nums">
                    {isForeign
                      ? formatMoney(mc.convertedBalanceDue, mc.currencyCode)
                      : formatINR(mc.balanceDue)}
                  </div>
                  {isForeign && (
                    <div className="font-mono text-[8px] text-slate-600 tabular-nums">
                      ({formatINR(mc.balanceDue)} INR)
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-2.5 mt-2 border-t border-slate-200">
        <div className="flex items-end justify-between">
          <div className="text-[8.5px] text-slate-500 max-w-[330px] leading-relaxed">
            Remittance Reference: Quote <span className="font-mono font-semibold text-slate-800">{project.id}</span> during UPI, NEFT/IMPS, or SWIFT settlement to <strong className="text-slate-800">{profile.companyName}</strong>.
          </div>
          <div className="w-[215px]">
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
        <DocumentColophon
          profile={profile}
          project={project}
          binderPageIndex={binderPageIndex}
          binderTotalPages={binderTotalPages}
        />
      </div>
    </article>
  );
};

/**
 * Page 3 — Domain Registration & Ownership Record
 */
export const Page3DomainRecord: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => {
  const effectiveTopMm = Math.max(15, stampMarginMm);
  const domainDisplay = formatDomainDisplay(project.domainName);
  const liveUrl = formatLiveUrlDisplay(project.liveUrl, project.domainName);

  return (
    <article
      className="doc-sheet flex flex-col justify-between text-slate-900"
      style={{
        paddingTop: `${effectiveTopMm}mm`,
        paddingLeft: '17mm',
        paddingRight: '17mm',
        paddingBottom: '15mm',
      }}
      data-page-number={3}
    >
      <div>
        <StandardDocHeader profile={profile} project={project} docCode="DNS-03" pageBadge="Instrument 03" binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />

        <div className="mb-4">
          <h2 className="font-serif text-[22px] font-bold text-slate-900 uppercase">
            Domain Registration &amp; Ownership Record
          </h2>
          <p className="text-[10px] text-slate-600 mt-0.5">
            Official registrar, DNS routing, and beneficial registrant ledger maintained by {profile.companyName}.
          </p>
        </div>

        <table className="w-full border-collapse border border-slate-300 text-[10.5px] mb-5">
          <tbody>
            {[
              ['Registered Domain Name', domainDisplay, true],
              ['Live Production URL', liveUrl, true],
              ['Accredited Registrar', project.registrar || '—', false],
              ['Registration Date', formatDateIN(project.registrationDate), true],
              ['Expiry / Next Renewal Date', formatDateIN(project.expiryDate), true],
              ['DNS & SSL Verification', `A/CNAME Routed · ${project.sslStatus}`, false],
              ['Connected Hosting Platform', project.hostingProvider || '—', false],
              ['Beneficial Registrant / Owner', `${project.businessName || '—'} (${project.clientName || '—'})`, false],
              ['Registrant Contact Email', project.clientEmail || '—', true],
              ['Registrant Phone & Address', [project.clientPhone, project.clientAddress].filter(Boolean).join(' · ') || '—', false],
            ].map(([label, value, isMono]) => (
              <tr key={String(label)} className="border-b border-slate-200 last:border-b-0">
                <th className="w-[36%] text-left bg-slate-50 px-3.5 py-2.5 font-semibold text-slate-700 border-r border-slate-200">
                  {label}
                </th>
                <td className={`px-3.5 py-2.5 text-slate-900 ${isMono ? 'font-mono font-medium' : ''}`}>
                  {value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border border-slate-200 bg-slate-50/70 p-4 text-[10.5px] space-y-2 leading-relaxed text-slate-700">
          <h3 className="font-bold text-slate-900 uppercase text-[10px] tracking-wide">
            Domain Custody &amp; Renewal Governance
          </h3>
          <p>
            1. Upon 100% commercial settlement of Invoice <span className="font-mono font-semibold text-slate-900">{project.id}</span>, beneficial ownership and EPP/Transfer authorization rights for <span className="font-mono font-semibold text-slate-900">{domainDisplay}</span> rest solely with <strong>{project.businessName || project.clientName || 'the Client'}</strong>.
          </p>
          <p>
            2. Domain names expire strictly on the recorded expiry date ({formatDateIN(project.expiryDate)}). {profile.companyName} recommends initiating renewal at least 15 days in advance to prevent ICANN redemption penalties or downtime.
          </p>
        </div>
      </div>

      <DualSignatureFooter profile={profile} project={project} binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />
    </article>
  );
};

/**
 * Page 4 — Copyright & Intellectual Property Terms
 */
export const Page4CopyrightIP: React.FC<SheetProps> = ({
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
      data-page-number={4}
    >
      <div>
        <StandardDocHeader profile={profile} project={project} docCode="IPA-04" pageBadge="Instrument 04" binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />

        <div className="mb-4">
          <h2 className="font-serif text-[22px] font-bold text-slate-900 uppercase">
            Copyright &amp; Intellectual Property Assignment Terms
          </h2>
          <p className="text-[10px] text-slate-600 mt-0.5">
            Project: {project.websiteName || 'Custom Website'} · Domain: {formatDomainDisplay(project.domainName)}
          </p>
        </div>

        <PartiesStrip profile={profile} project={project} />

        <div className="space-y-3 text-[10.5px] leading-[1.55] text-slate-700">
          <section>
            <h3 className="font-bold text-slate-900 uppercase text-[10px] tracking-wide mb-1">
              1. Conditional Assignment Upon 100% Payment
            </h3>
            <p>
              Subject strictly to full realization of all invoiced fees under Reference <span className="font-mono font-semibold text-slate-900">{project.id}</span>, <strong>{profile.companyName}</strong> irrevocably assigns to <strong>{project.businessName || project.clientName || 'the Client'}</strong> worldwide ownership of the final custom website visual design, bespoke page templates, and compiled frontend/backend deliverables authored specifically for this project.
            </p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 uppercase text-[10px] tracking-wide mb-1">
              2. Client-Provided Content &amp; Trademarks
            </h3>
            <p>
              All brand trademarks, product photography, text copy, logos, and business data furnished by the Client remain the exclusive intellectual property of the Client at all times. The Client warrants that all supplied assets are duly licensed and free of third-party copyright infringement.
            </p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 uppercase text-[10px] tracking-wide mb-1">
              3. Studio Retention of Reusable Code &amp; Frameworks
            </h3>
            <p>
              <strong>{profile.companyName}</strong> retains full intellectual property rights and an unrestricted license to reuse pre-existing engineering modules, generic React/CSS components, build pipelines, security middleware, utility libraries, and non-proprietary design architecture across other engagements, provided no confidential Client branding or trade secrets are disclosed.
            </p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 uppercase text-[10px] tracking-wide mb-1">
              4. Open-Source Components &amp; Portfolio Attribution
            </h3>
            <p>
              Third-party open-source packages (MIT, Apache-2.0, BSD) integrated into the build remain governed by their respective permissive licenses. Unless explicitly opted out in writing, {profile.companyName} is granted permission to showcase the completed website name, domain, and visual preview in its studio portfolio.
            </p>
          </section>
        </div>
      </div>

      <DualSignatureFooter profile={profile} project={project} binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />
    </article>
  );
};

/**
 * Page 5 — Hosting & Server Setup Sheet
 */
export const Page5HostingSetup: React.FC<SheetProps> = ({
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
      data-page-number={5}
    >
      <div>
        <StandardDocHeader profile={profile} project={project} docCode="CLD-05" pageBadge="Instrument 05" binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />

        <div className="mb-4">
          <h2 className="font-serif text-[22px] font-bold text-slate-900 uppercase">
            Cloud Hosting &amp; Architecture Specification
          </h2>
          <p className="text-[10px] text-slate-600 mt-0.5">
            Production infrastructure configuration for {project.websiteName || 'Client Website'} ({formatDomainDisplay(project.domainName)})
          </p>
        </div>

        <table className="w-full border-collapse border border-slate-300 text-[10.5px] mb-5">
          <tbody>
            {[
              ['Hosting Provider / Platform', project.hostingProvider || 'Cloud Hosting'],
              ['Deployment Architecture', 'Production CDN / Edge Delivery with Automated Atomic Builds'],
              ['Primary Domain Binding', `${formatDomainDisplay(project.domainName)} (Apex + www Redirect Enabled)`],
              ['SSL / TLS Certificate Status', project.sslStatus],
              ['HTTPS Enforcement', 'Forced 301 HTTP → HTTPS Redirect & HSTS Security Headers'],
              ['Backup Schedule', 'Automated Weekly Snapshot + Pre-Release Repository Archive'],
              ['Domain Registrar', project.registrar || '—'],
              ['Current Billing Cycle Renewal', formatDateIN(project.expiryDate)],
            ].map(([label, value]) => (
              <tr key={label} className="border-b border-slate-200 last:border-b-0">
                <th className="w-[38%] text-left bg-slate-50 px-3.5 py-2.5 font-semibold text-slate-700 border-r border-slate-200">
                  {label}
                </th>
                <td className="px-3.5 py-2.5 text-slate-900 font-medium">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="grid grid-cols-2 gap-4 text-[10px]">
          <div className="border border-slate-200 p-3.5 bg-slate-50/60">
            <h3 className="font-bold text-slate-900 uppercase text-[9.5px] tracking-wide mb-1.5">
              Backup &amp; Disaster Recovery Policy
            </h3>
            <p className="text-slate-700 leading-relaxed">
              Source code and static media assets are archived at handover. Ongoing automated database/content backups operate under the selected hosting plan or active YouBeeForge AMC subscription.
            </p>
          </div>
          <div className="border border-slate-200 p-3.5 bg-slate-50/60">
            <h3 className="font-bold text-slate-900 uppercase text-[9.5px] tracking-wide mb-1.5">
              Hosting Renewal &amp; Uptime Terms
            </h3>
            <p className="text-slate-700 leading-relaxed">
              Infrastructure uptime follows the upstream SLA of {project.hostingProvider || 'the hosting provider'}. Hosting subscriptions must be renewed prior to {formatDateIN(project.expiryDate)} to preserve live service continuity.
            </p>
          </div>
        </div>
      </div>

      <DualSignatureFooter profile={profile} project={project} binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />
    </article>
  );
};

/**
 * Page 6 — Payment & Advance Receipt (with QR & SBI Bank Details)
 */
export const Page6PaymentReceipt: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => {
  const mc = calculateProjectMultiCurrencyBilling(project);
  const isForeign = mc.currencyCode !== 'INR';
  const isPaymentPending = mc.amountPaid <= 0;
  const effectiveTopMm = Math.max(15, stampMarginMm);
  const resolvedUpi = normalizeUpiId(profile.upiId);
  const domainDisplay = formatDomainDisplay(project.domainName);

  return (
    <article
      className="doc-sheet flex flex-col justify-between text-slate-900"
      style={{
        paddingTop: `${effectiveTopMm}mm`,
        paddingLeft: '17mm',
        paddingRight: '17mm',
        paddingBottom: '15mm',
      }}
      data-page-number={6}
    >
      <div>
        <StandardDocHeader profile={profile} project={project} docCode="RCP-06" pageBadge="Instrument 06" binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />

        <div className="text-center mb-4">
          <div
            data-testid="receipt-status-badge"
            className={`inline-block px-3 py-0.5 border font-mono text-[10px] font-bold uppercase tracking-[0.18em] mb-1.5 ${
              isPaymentPending
                ? 'border-amber-700 text-amber-800 bg-amber-50/70'
                : 'border-emerald-700 text-emerald-800 bg-emerald-50/50'
            }`}
          >
            {isPaymentPending
              ? 'PAYMENT PENDING — PROFORMA ACKNOWLEDGMENT'
              : 'Official Payment Receipt'}
          </div>
          <h2 className="font-serif text-[24px] font-bold text-slate-900">
            {isPaymentPending
              ? 'Proforma Settlement & Pending Balance'
              : 'Payment & Advance Acknowledgment'}
          </h2>
          <p className="text-[10px] text-slate-600 mt-0.5">
            {isPaymentPending ? 'Proforma Reference' : 'Receipt Reference'}: {project.id}-RCPT · Date: {formatDateIN(project.invoiceDate)}
          </p>
        </div>

        <div className="border border-[#BFDBFE] border-t-[2.5px] border-t-[#1E3A8A] rounded-lg p-4 mb-4 bg-[#F8FAFC]">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-3">
            <div>
              <div className="text-[9px] uppercase tracking-wider text-slate-500 font-semibold">
                {isPaymentPending
                  ? 'Billed To / Pending Settlement From'
                  : 'Received With Thanks From'}
              </div>
              <div className="text-[15px] font-bold text-slate-900 mt-0.5">
                {project.businessName || project.clientName || 'Valued Client'}
              </div>
              {project.clientName && project.businessName && (
                <div className="text-[10.5px] text-slate-600">Representative: {project.clientName}</div>
              )}
              {project.clientTaxId && (
                <div className="text-[9.5px] font-mono text-slate-500">Tax ID: {project.clientTaxId}</div>
              )}
            </div>
            <div className="text-right">
              <div className="text-[9px] uppercase tracking-wider text-slate-500 font-semibold">
                {isPaymentPending
                  ? `Amount Pending (${mc.currencyCode})`
                  : `Amount Received (${mc.currencyCode})`}
              </div>
              <div
                className={`font-mono text-[22px] font-bold tabular-nums mt-0.5 ${
                  isPaymentPending ? 'text-amber-700' : 'text-emerald-700'
                }`}
              >
                {isPaymentPending
                  ? isForeign
                    ? formatMoney(mc.convertedBalanceDue, mc.currencyCode)
                    : formatINR(mc.balanceDue)
                  : isForeign
                  ? formatMoney(mc.convertedAmountPaid, mc.currencyCode)
                  : formatINR(mc.amountPaid)}
              </div>
              {isForeign && (
                <div className="font-mono text-[9.5px] text-slate-500 tabular-nums">
                  Base INR Equivalent: {formatINR(isPaymentPending ? mc.balanceDue : mc.amountPaid)}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-[10px]">
            <div>
              <span className="text-slate-500">Against Invoice Reference:</span>{' '}
              <span className="font-mono font-semibold text-slate-900">{project.id}</span>
            </div>
            <div>
              <span className="text-slate-500">Payment Mode:</span>{' '}
              <span className="font-semibold text-slate-900">{project.paymentMode}</span>
            </div>
            <div>
              <span className="text-slate-500">Project / Domain:</span>{' '}
              <span className="font-semibold text-slate-900">
                {project.websiteName || 'Web Project'} ({domainDisplay})
              </span>
            </div>
            <div>
              <span className="text-slate-500">Payment Classification:</span>{' '}
              <span className="font-semibold text-slate-900">{project.paymentStatus}</span>
            </div>
          </div>
        </div>

        <div className="border border-slate-300 divide-y divide-slate-200 text-[10.5px] mb-4">
          <div className="flex justify-between px-4 py-2">
            <span className="text-slate-600">Total Contract / Invoiced Value</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {isForeign
                ? `${formatMoney(mc.convertedGrandTotal, mc.currencyCode)} (${formatINR(mc.grandTotal)})`
                : formatINR(mc.grandTotal)}
            </span>
          </div>
          <div className="flex justify-between px-4 py-2 bg-emerald-50/50">
            <span className="font-semibold text-emerald-900">Total Paid / Received to Date</span>
            <span className="font-mono font-bold text-emerald-700 tabular-nums">
              {isForeign
                ? `${formatMoney(mc.convertedAmountPaid, mc.currencyCode)} (${formatINR(mc.amountPaid)})`
                : formatINR(mc.amountPaid)}
            </span>
          </div>
          <div className="flex justify-between px-4 py-2 bg-amber-50/50">
            <span className="font-bold text-slate-900">Remaining Balance Due</span>
            <span className="font-mono font-bold text-slate-900 tabular-nums">
              {isForeign
                ? `${formatMoney(mc.convertedBalanceDue, mc.currencyCode)} (${formatINR(mc.balanceDue)})`
                : formatINR(mc.balanceDue)}
            </span>
          </div>
        </div>

        <div className="text-[9.5px] text-slate-600 border border-slate-200 p-3 bg-white flex items-center justify-between gap-4 leading-relaxed">
          <div className="space-y-1">
            <div className="font-bold text-slate-900 uppercase text-[8.5px] tracking-wider">
              Studio Bank &amp; UPI Payment Channel
            </div>
            <div>
              <span className="text-slate-500">Account Holder:</span>{' '}
              <span className="font-semibold text-slate-900">{profile.bankAccountHolder}</span> ({profile.bankName})
            </div>
            <div className="font-mono">
              <span className="text-slate-500">Account No:</span>{' '}
              <span className="font-bold text-slate-900">{profile.bankAccountNumber}</span> ·{' '}
              <span className="text-slate-500">IFSC:</span>{' '}
              <span className="font-bold text-slate-900">{profile.bankIfsc}</span>
            </div>
            <div className="font-mono">
              <span className="text-slate-500">UPI ID:</span>{' '}
              <span className="font-bold tracking-[0.02em] text-slate-900">{resolvedUpi}</span>
            </div>
          </div>

          <div className="shrink-0">
            <UpiQrCode
              upiId={resolvedUpi}
              payeeName={profile.bankAccountHolder || profile.authorizedSignatory}
              uploadedQrDataUrl={profile.paymentQrDataUrl}
              amountInr={mc.balanceDue > 0 ? mc.balanceDue : undefined}
              transactionNote={`Receipt ${project.id}`}
              sizePx={78}
            />
          </div>
        </div>
      </div>

      <div className="pt-3.5 mt-2 border-t border-slate-200">
        <div className="flex items-end justify-between">
          <div className="text-[9.5px] text-slate-500 max-w-[300px]">
            {isPaymentPending ? (
              <>
                <strong className="text-amber-800">Proforma Notice:</strong> Payment is currently pending against Invoice{' '}
                <span className="font-mono font-semibold text-slate-800">{project.id}</span>. This proforma schedule does not constitute receipt of realized funds.
              </>
            ) : (
              <>
                This receipt is verified by {profile.companyName} and confirms realization of the amount stated above.
                {project.transactionRef ? ` Ref: ${project.transactionRef}.` : ''}
              </>
            )}
          </div>
          <div className="w-[215px]">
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
 * Page 7 — Scope of Work & Feature Specification
 */
export const Page7ScopeOfWork: React.FC<SheetProps> = ({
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
      data-page-number={7}
    >
      <div>
        <StandardDocHeader profile={profile} project={project} docCode="SOW-07" pageBadge="Instrument 07" binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />

        <div className="mb-4">
          <h2 className="font-serif text-[22px] font-bold text-slate-900 uppercase">
            Scope of Work &amp; Feature Specification
          </h2>
          <p className="text-[10px] text-slate-600 mt-0.5">
            Functional baseline for {formatProjectTitle(project.websiteName, project.businessName, ' — ')}
          </p>
        </div>

        <div className="mb-4">
          <h3 className="font-bold text-slate-900 uppercase text-[10px] tracking-wide mb-2">
            1. Approved Deliverable Modules
          </h3>
          <table className="w-full border-collapse border border-slate-300 text-[10.5px]">
            <thead>
              <tr className="bg-[#EFF6FF] text-[#1E3A8A] border-b-2 border-[#1E3A8A]">
                <th className="py-2 px-3 text-left w-10">#</th>
                <th className="py-2 px-3 text-left">Module / Feature Description</th>
                <th className="py-2 px-3 text-right w-20">Units</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {project.lineItems.map((item, idx) => (
                <tr key={item.id}>
                  <td className="py-2 px-3 font-mono text-slate-500">{String(idx + 1).padStart(2, '0')}</td>
                  <td className="py-2 px-3 font-medium text-slate-900">{item.description || 'Custom Module'}</td>
                  <td className="py-2 px-3 text-right font-mono">{item.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-2 gap-4 text-[10px] mb-4">
          <div className="border border-slate-200 p-3.5">
            <h3 className="font-bold text-slate-900 uppercase text-[9.5px] tracking-wide mb-1.5">
              2. Included Engineering Standards
            </h3>
            <ul className="list-disc pl-4 space-y-1 text-slate-700">
              <li>Responsive desktop, tablet, and mobile layouts</li>
              <li>Semantic HTML5, performance optimization &amp; fast load assets</li>
              <li>On-page meta tags, OpenGraph previews &amp; sitemap configuration</li>
              <li>SSL/HTTPS deployment on {project.hostingProvider || 'production host'}</li>
              <li>Lead capture / contact inquiry form &amp; WhatsApp/email routing</li>
            </ul>
          </div>
          <div className="border border-slate-200 p-3.5 bg-slate-50/70">
            <h3 className="font-bold text-slate-900 uppercase text-[9.5px] tracking-wide mb-1.5">
              3. Out-of-Scope Exclusions
            </h3>
            <ul className="list-disc pl-4 space-y-1 text-slate-700">
              <li>Paid third-party SaaS subscriptions, SMS/WhatsApp API credits</li>
              <li>Commercial stock photography licensing &amp; copywriting beyond brief</li>
              <li>Custom native iOS/Android mobile apps unless itemized</li>
              <li>Unscheduled post-approval structural redesigns (quoted via Change Request Order [CRO-14])</li>
            </ul>
          </div>
        </div>
      </div>

      <DualSignatureFooter profile={profile} project={project} binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />
    </article>
  );
};

/**
 * Page 8 — Post-Launch Support & Maintenance Terms
 */
export const Page8PostLaunchSupport: React.FC<SheetProps> = ({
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
      data-page-number={8}
    >
      <div>
        <StandardDocHeader profile={profile} project={project} docCode="WRN-08" pageBadge="Instrument 08" binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />

        <div className="mb-4">
          <h2 className="font-serif text-[22px] font-bold text-slate-900 uppercase">
            Post-Launch Support &amp; Maintenance Terms
          </h2>
          <p className="text-[10px] text-slate-600 mt-0.5">
            Warranty coverage and Service Level Agreement (SLA) for {project.websiteName || 'Client Website'}
          </p>
        </div>

        <div className="space-y-3.5 text-[10.5px] leading-relaxed text-slate-700">
          <section className="border border-slate-200 bg-slate-50/60 p-3.5">
            <h3 className="font-bold text-slate-900 uppercase text-[10px] tracking-wide mb-1">
              1. Complimentary 30-Day Bug-Fix Warranty
            </h3>
            <p>
              <strong>{profile.companyName}</strong> provides a complimentary <strong>30-day post-launch warranty</strong> starting from production deployment ({formatDateIN(project.invoiceDate)}). Any technical defects, broken links, responsive display issues, or form routing bugs originating from our delivered code will be resolved at zero additional cost.
            </p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 uppercase text-[10px] tracking-wide mb-1.5">
              2. Support Response SLA Matrix
            </h3>
            <table className="w-full border-collapse border border-slate-300 text-[10px]">
              <thead>
                <tr className="bg-[#1E3A8A] text-white border-b-2 border-[#D97706]">
                  <th className="py-2 px-3 text-left">Priority Level</th>
                  <th className="py-2 px-3 text-left">Incident Scope</th>
                  <th className="py-2 px-3 text-left">Initial Response</th>
                  <th className="py-2 px-3 text-left">Target Resolution</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {ENTERPRISE_SLA_MATRIX.slice(0, 3).map((tier, idx) => (
                  <tr key={tier.code} className={idx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'}>
                    <td
                      className={`py-2 px-3 font-bold whitespace-nowrap ${
                        tier.tone === 'critical'
                          ? 'text-rose-700'
                          : tier.tone === 'high'
                          ? 'text-amber-800'
                          : 'text-slate-800'
                      }`}
                    >
                      {tier.label}
                    </td>
                    <td className="py-2 px-3">{tier.scope}</td>
                    <td className="py-2 px-3 font-mono whitespace-nowrap">{tier.initialResponse}</td>
                    <td className="py-2 px-3 font-mono whitespace-nowrap">{tier.targetResolution}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 uppercase text-[10px] tracking-wide mb-1">
              3. Ongoing Maintenance &amp; Exclusions
            </h3>
            <p>
              After the initial 30-day warranty period, routine content updates, security patching, backup verification, and uptime monitoring are available via an optional Annual Maintenance Plan [AMC-16] or billed on an ad-hoc basis. Support excludes issues caused by unauthorized third-party code edits or expired client-managed hosting/domain accounts.
            </p>
          </section>
        </div>
      </div>

      <DualSignatureFooter profile={profile} project={project} binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />
    </article>
  );
};

/**
 * Page 9 — Website Handover & Acceptance Checklist
 */
export const Page9HandoverChecklist: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => {
  const effectiveTopMm = Math.max(15, stampMarginMm);
  const domainDisplay = formatDomainDisplay(project.domainName);
  const liveUrlDisplay = formatLiveUrlDisplay(project.liveUrl, project.domainName);
  const checklistItems = [
    ['Live Domain & DNS Propagation', `Domain ${domainDisplay} resolves cleanly over primary & www routes`],
    ['HTTPS / SSL Certificate Active', `${project.sslStatus} verified with secure padlock icon`],
    ['Responsive Layout Verification', 'Tested across desktop (1440px), tablet, and mobile viewports'],
    ['Navigation & Page Links', 'All menu items, internal anchors, and footer links verified'],
    ['Inquiry Forms & Notifications', 'Contact / booking forms tested end-to-end with live delivery'],
    ['Performance & SEO Baseline', 'Page titles, meta descriptions, favicons, and compressed assets checked'],
    ['Registrar & Hosting Access', `Credentials & ownership documented for ${project.registrar || 'Registrar'} & ${project.hostingProvider || 'Host'}`],
    ['Final Backup & Source Archive', 'Production snapshot stored prior to handover sign-off'],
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
      data-page-number={9}
    >
      <div>
        <StandardDocHeader profile={profile} project={project} docCode="UAT-09" pageBadge="Instrument 09" binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />

        <div className="mb-4">
          <h2 className="font-serif text-[22px] font-bold text-slate-900 uppercase">
            Website Acceptance &amp; QA Sign-Off Checklist
          </h2>
          <p className="text-[10px] text-slate-600 mt-0.5">
            Pre-handover quality assurance log for {project.websiteName || 'Client Website'} ({liveUrlDisplay})
          </p>
        </div>

        <table className="w-full border-collapse border border-slate-300 text-[10.5px] mb-5">
          <thead>
            <tr className="bg-[#1E3A8A] text-white border-b-2 border-[#D97706]">
              <th className="py-2 px-3 text-center w-12">Check</th>
              <th className="py-2 px-3 text-left w-[36%]">Verification Item</th>
              <th className="py-2 px-3 text-left">Acceptance Standard</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {checklistItems.map(([title, detail], idx) => (
              <tr key={title} className={idx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'}>
                <td className="py-2.5 px-3 text-center">
                  <span
                    className="inline-flex items-center justify-center w-4.5 h-4.5 rounded bg-emerald-50 border border-emerald-600/40"
                    aria-label="Verified"
                  >
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 14 14"
                      fill="none"
                      shapeRendering="geometricPrecision"
                      aria-hidden="true"
                    >
                      <path
                        d="M2.5 7.4L5.6 10.4L11.5 3.8"
                        stroke="#047857"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </td>
                <td className="py-2.5 px-3 font-semibold text-slate-900">{title}</td>
                <td className="py-2.5 px-3 text-slate-700">{detail}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border border-slate-200 bg-slate-50/70 p-3.5 text-[10px] text-slate-700 leading-relaxed">
          <strong className="text-slate-900">Client Acceptance Declaration:</strong> By signing below,{' '}
          <strong>{project.clientName || 'the Client'}</strong> ({project.businessName || 'Client Organization'}) confirms that the live website has been reviewed against the approved deliverables and accepted in production-ready condition.
        </div>
      </div>

      <DualSignatureFooter profile={profile} project={project} binderPageIndex={binderPageIndex} binderTotalPages={binderTotalPages} />
    </article>
  );
};

/**
 * Page 10 — Certificate of Website Handover & Domain Ownership
 */
export const Page10HandoverCertificate: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => {
  const clientDisplay = project.clientName.trim() || 'Client Name';
  const businessDisplay = project.businessName.trim() || 'Client Organization';
  const websiteDisplay = project.websiteName.trim() || 'Official Website';
  const domainDisplay = formatDomainDisplay(project.domainName);
  const liveUrlDisplay = formatLiveUrlDisplay(project.liveUrl, project.domainName);
  const certified = isProductionCertified(project);
  const sameEntity = isDuplicateEntityName(websiteDisplay, businessDisplay);

  return (
    <ExecutiveCertificateFrame
      profile={profile}
      project={project}
      stampMarginMm={stampMarginMm}
      pageNumber={10}
      certSuffix="HANDOVER"
      sealTop={certified ? 'Verified' : 'Provisional'}
      sealMiddle={certified ? 'HANDOVER' : 'DRAFT'}
      title="Certificate of Website Handover"
      subtitle={
        certified
          ? '& Official Domain Ownership Record'
          : '& Provisional Domain Ownership Record (Pending Verification)'
      }
      provisionalWatermark={!certified}
      binderPageIndex={binderPageIndex}
      binderTotalPages={binderTotalPages}
    >
      <div className="text-center mb-4 px-4">
        <p className="text-[10.5px] uppercase tracking-[0.18em] text-slate-500 mb-1.5">
          {certified
            ? 'This is to formally certify that the digital property'
            : 'Provisional Handover Schedule Prepared For'}
        </p>
        <div className="font-serif text-[24px] font-bold text-slate-900 leading-snug">
          {websiteDisplay}
        </div>
        <p className="text-[11px] text-slate-600 mt-2 leading-relaxed max-w-[475px] mx-auto">
          {certified ? (
            <>
              has been engineered, deployed, and officially handed over by{' '}
              <strong className="text-slate-900">{profile.companyName}</strong> with full administrative control and beneficial ownership vested in:
            </>
          ) : (
            <>
              is scheduled for production engineering and formal handover by{' '}
              <strong className="text-slate-900">{profile.companyName}</strong>. Full ownership transfer executes upon final commercial settlement and live domain provisioning ({PENDING_PRODUCTION_LABEL}) for:
            </>
          )}
        </p>
        <div className="mt-2.5">
          {!sameEntity && (
            <div className="text-[17px] font-bold text-slate-900">{businessDisplay}</div>
          )}
          <div className="text-[11.5px] text-slate-600 mt-0.5">
            Represented by <span className="font-semibold text-slate-800">{clientDisplay}</span>
          </div>
        </div>
      </div>

      <table className="w-full border-collapse border border-slate-300 text-[10.5px]">
        <tbody>
          <tr className="border-b border-slate-200">
            <th className="text-left bg-slate-50 px-3.5 py-2 font-semibold text-slate-700 w-[35%] border-r border-slate-200">
              Primary Domain Name
            </th>
            <td className="px-3.5 py-2 font-mono font-semibold text-slate-900">{domainDisplay}</td>
          </tr>
          <tr className="border-b border-slate-200">
            <th className="text-left bg-slate-50 px-3.5 py-2 font-semibold text-slate-700 border-r border-slate-200">
              Live Production URL
            </th>
            <td className="px-3.5 py-2 font-mono text-slate-800">{liveUrlDisplay}</td>
          </tr>
          <tr className="border-b border-slate-200">
            <th className="text-left bg-slate-50 px-3.5 py-2 font-semibold text-slate-700 border-r border-slate-200">
              Registrar &amp; Hosting
            </th>
            <td className="px-3.5 py-2 text-slate-900 font-medium">
              {project.registrar || '—'} · {project.hostingProvider || '—'}
            </td>
          </tr>
          <tr className="border-b border-slate-200">
            <th className="text-left bg-slate-50 px-3.5 py-2 font-semibold text-slate-700 border-r border-slate-200">
              Registration &amp; Renewal
            </th>
            <td className="px-3.5 py-2 font-mono text-slate-800 tabular-nums">
              {formatDateIN(project.registrationDate)} → {formatDateIN(project.expiryDate)}
            </td>
          </tr>
          <tr>
            <th className="text-left bg-slate-50 px-3.5 py-2 font-semibold text-slate-700 border-r border-slate-200">
              Project &amp; Settlement Status
            </th>
            <td className="px-3.5 py-2 text-slate-900 font-semibold">
              {certified
                ? `${project.projectStatus} · ${project.paymentStatus}`
                : `${project.projectStatus} · ${project.paymentStatus} (${PENDING_PRODUCTION_LABEL})`}
            </td>
          </tr>
        </tbody>
      </table>
    </ExecutiveCertificateFrame>
  );
};
