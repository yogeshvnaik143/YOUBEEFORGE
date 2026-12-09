import React from 'react';
import type { CustomDocumentTemplate } from '../types/studio';
import {
  formatDateIN,
  formatINR,
} from '../utils/billing';
import {
  calculateProjectMultiCurrencyBilling,
  formatMoney,
} from '../utils/currency';
import {
  ENTERPRISE_SLA_MATRIX,
  formatDomainDisplay,
  formatLiveUrlDisplay,
  isProductionCertified,
  normalizeUpiId,
  PENDING_PRODUCTION_LABEL,
} from '../utils/documentHelpers';
import {
  addDaysIso,
  interpolateDocumentText,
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

/**
 * Page 21 — Data Processing & Privacy Addendum (DPDP Act Compliance)
 */
export const Page21DataProcessingAddendum: React.FC<SheetProps> = ({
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
      data-page-number={21}
    >
      <div>
        <StandardDocHeader
          profile={profile}
          project={project}
          docCode="DPA-21"
          pageBadge="Instrument 21"
          binderPageIndex={binderPageIndex}
          binderTotalPages={binderTotalPages}
        />

        <div className="mb-3.5">
          <h2 className="font-serif text-[21px] font-bold text-slate-900 uppercase">
            Data Processing &amp; Privacy Addendum
          </h2>
          <p className="text-[10px] text-slate-600 mt-0.5">
            DPDP Act (India) &amp; enterprise information security governance for {project.websiteName || 'Client Platform'}
          </p>
        </div>

        <PartiesStrip profile={profile} project={project} />

        <div className="space-y-2.5 text-[10px] leading-[1.5] text-slate-700">
          <section>
            <h3 className="font-bold text-slate-900 uppercase text-[9.5px] tracking-wide mb-0.5">
              1. Roles, Scope &amp; Lawful Processing
            </h3>
            <p>
              For the purposes of the Digital Personal Data Protection Act, 2023 (India) and applicable international privacy regulations, <strong>{project.businessName || project.clientName || 'the Client'}</strong> acts as the <em>Data Fiduciary / Controller</em> and <strong>{profile.companyName}</strong> acts strictly as the <em>Data Processor</em> solely to engineer, configure, host, and maintain the digital platform at{' '}
              <span className="font-mono font-semibold text-slate-900">{formatDomainDisplay(project.domainName)}</span>.
            </p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 uppercase text-[9.5px] tracking-wide mb-0.5">
              2. Technical &amp; Organizational Security Safeguards
            </h3>
            <div className="grid grid-cols-2 gap-3 mt-1">
              <div className="border border-slate-200 bg-slate-50/60 p-2.5">
                <div className="font-bold text-slate-900 text-[9px] uppercase mb-1">Transport &amp; Access Controls</div>
                <ul className="list-disc pl-4 space-y-0.5 text-[9.5px]">
                  <li>Mandatory TLS 1.2/1.3 HTTPS encryption in transit</li>
                  <li>Parameterized database queries &amp; input sanitization</li>
                  <li>Role-scoped administrative access with 2FA enforcement</li>
                </ul>
              </div>
              <div className="border border-slate-200 bg-slate-50/60 p-2.5">
                <div className="font-bold text-slate-900 text-[9px] uppercase mb-1">Sub-Processors &amp; Data Isolation</div>
                <ul className="list-disc pl-4 space-y-0.5 text-[9.5px]">
                  <li>Hosting infrastructure: {project.hostingProvider || 'Managed Cloud Edge'}</li>
                  <li>Domain/DNS authority: {project.registrar || 'Accredited Registrar'}</li>
                  <li>Zero resale or unauthorized third-party data sharing</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 uppercase text-[9.5px] tracking-wide mb-0.5">
              3. Security Incident &amp; Breach Notification Protocol
            </h3>
            <p>
              In the event of a confirmed personal data breach affecting systems managed by {profile.companyName}, written notice shall be transmitted to the Client&apos;s designated contact ({project.clientEmail || 'Client Email'}) within <strong>48 hours</strong> of confirmation, detailing incident scope, containment actions, and remediation steps.
            </p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 uppercase text-[9.5px] tracking-wide mb-0.5">
              4. Data Retention, Return &amp; Erasure on Handover
            </h3>
            <p>
              Upon completion of the engagement or written termination notice, {profile.companyName} shall export and transfer all Client-owned operational datasets and purge transient staging copies within <strong>14 calendar days</strong>, retaining only statutory commercial accounting records required under Indian law.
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
 * Page 22 — Payment Milestone Schedule
 */
export const Page22PaymentMilestoneSchedule: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => {
  const effectiveTopMm = Math.max(15, stampMarginMm);
  const mc = calculateProjectMultiCurrencyBilling(project);
  const isForeign = mc.currencyCode !== 'INR';
  const totalInr = mc.grandTotal;
  const totalDisplay = isForeign ? mc.convertedGrandTotal : mc.grandTotal;

  const isSplit5050 = project.paymentTerms === '50/50 Milestone';
  const milestones = isSplit5050
    ? [
        {
          code: 'M1',
          stage: 'Mobilization & Architecture Kickoff',
          trigger: 'Agreement execution & project initiation',
          pct: 50,
          due: project.invoiceDate,
        },
        {
          code: 'M2',
          stage: 'Final Production Launch & Handover',
          trigger: 'UAT approval prior to DNS cutover & credential transfer',
          pct: 50,
          due: project.dueDate || addDaysIso(project.invoiceDate, 15),
        },
      ]
    : [
        {
          code: 'M1',
          stage: 'Mobilization Advance & Discovery',
          trigger: 'Contract execution & environment provisioning',
          pct: 50,
          due: project.invoiceDate,
        },
        {
          code: 'M2',
          stage: 'Staging Build & Interactive Review',
          trigger: 'Completion of core engineering & staging preview link',
          pct: 30,
          due: addDaysIso(project.invoiceDate, 10),
        },
        {
          code: 'M3',
          stage: 'Production Go-Live & Final Settlement',
          trigger: 'QA sign-off, SSL verification & handover dossier release',
          pct: 20,
          due: project.dueDate || addDaysIso(project.invoiceDate, 20),
        },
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
      data-page-number={22}
    >
      <div>
        <StandardDocHeader
          profile={profile}
          project={project}
          docCode="PMS-22"
          pageBadge="Instrument 22"
          binderPageIndex={binderPageIndex}
          binderTotalPages={binderTotalPages}
        />

        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="font-serif text-[21px] font-bold text-slate-900 uppercase">
              Payment Milestone Schedule
            </h2>
            <p className="text-[10px] text-slate-600 mt-0.5">
              Commercial tranche disbursement schedule for {project.websiteName || 'Enterprise Web Project'} ({project.paymentTerms || '50/50 Milestone'})
            </p>
          </div>
          <div className="text-right font-mono">
            <div className="text-[8.5px] uppercase text-slate-500">Contract Gross Value</div>
            <div className="text-[16px] font-bold text-slate-950 tabular-nums">
              {isForeign ? formatMoney(totalDisplay, mc.currencyCode) : formatINR(totalInr)}
            </div>
          </div>
        </div>

        <PartiesStrip profile={profile} project={project} />

        <table className="w-full border-collapse border border-slate-300 text-[10px] mb-4">
          <thead>
            <tr className="bg-[#1E3A8A] text-white border-b-2 border-[#D97706]">
              <th className="py-2 px-2.5 text-left w-12">Tranche</th>
              <th className="py-2 px-2.5 text-left">Deliverable Stage &amp; Release Trigger</th>
              <th className="py-2 px-2.5 text-right w-14">Share</th>
              <th className="py-2 px-2.5 text-left w-24">Target Date</th>
              <th className="py-2 px-2.5 text-right w-28">Amount ({mc.currencyCode})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {milestones.map((m, idx) => {
              const amountForeign = (totalDisplay * m.pct) / 100;
              const amountInr = Math.round((totalInr * m.pct) / 100);
              return (
                <tr key={m.code} className={idx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'}>
                  <td className="py-2.5 px-2.5 font-mono font-bold text-slate-900">{m.code}</td>
                  <td className="py-2.5 px-2.5">
                    <div className="font-semibold text-slate-900">{m.stage}</div>
                    <div className="text-[9px] text-slate-600 mt-0.5">{m.trigger}</div>
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono font-semibold text-slate-800">
                    {m.pct}%
                  </td>
                  <td className="py-2.5 px-2.5 font-mono text-slate-700">{formatDateIN(m.due)}</td>
                  <td className="py-2.5 px-2.5 text-right font-mono font-bold text-slate-950 tabular-nums">
                    {isForeign ? formatMoney(amountForeign, mc.currencyCode) : formatINR(amountInr)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="grid grid-cols-3 border border-slate-300 divide-x divide-slate-300 text-center bg-slate-50/70 mb-4">
          <div className="py-2 px-3">
            <div className="text-[8.5px] uppercase text-slate-500 font-semibold">Total Realized</div>
            <div className="font-mono font-bold text-emerald-700 text-[12px] tabular-nums mt-0.5">
              {isForeign ? formatMoney(mc.convertedAmountPaid, mc.currencyCode) : formatINR(mc.amountPaid)}
            </div>
          </div>
          <div className="py-2 px-3">
            <div className="text-[8.5px] uppercase text-slate-500 font-semibold">Outstanding Balance</div>
            <div className="font-mono font-bold text-amber-800 text-[12px] tabular-nums mt-0.5">
              {isForeign ? formatMoney(mc.convertedBalanceDue, mc.currencyCode) : formatINR(mc.balanceDue)}
            </div>
          </div>
          <div className="py-2 px-3">
            <div className="text-[8.5px] uppercase text-slate-500 font-semibold">Settlement Status</div>
            <div className="font-semibold text-slate-950 text-[11px] mt-0.5">{project.paymentStatus}</div>
          </div>
        </div>

        <div className="border border-slate-200 bg-slate-50/70 p-3.5 text-[9.5px] text-slate-700 space-y-1">
          <div className="font-bold text-slate-900 uppercase text-[9px] tracking-wide">
            Designated Remittance Coordinates
          </div>
          <div>
            <strong>{profile.bankAccountHolder}</strong> · {profile.bankName} · A/C:{' '}
            <span className="font-mono font-bold text-slate-950">{profile.bankAccountNumber}</span> · IFSC:{' '}
            <span className="font-mono font-bold text-slate-950">{profile.bankIfsc}</span> · UPI:{' '}
            <span className="font-mono font-bold tracking-[0.02em] text-slate-950">{normalizeUpiId(profile.upiId)}</span>
          </div>
          <div className="text-slate-600">
            Source code repository transfer, registrar push, and production DNS cutover execute immediately upon clearance of the final tranche.
          </div>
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
 * Page 23 — SSL/TLS Security & Deployment Log
 */
export const Page23SslDeploymentLog: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => {
  const effectiveTopMm = Math.max(15, stampMarginMm);
  const domainDisplay = formatDomainDisplay(project.domainName);
  const liveUrl = formatLiveUrlDisplay(project.liveUrl, project.domainName);
  const certified = isProductionCertified(project);

  const auditRows: Array<[string, React.ReactNode, string]> = [
    [
      'Production Live Endpoint',
      <span key="url" className="break-words">{liveUrl}</span>,
      certified ? 'VERIFIED LIVE' : 'PENDING',
    ],
    [
      'Primary & Canonical Domain',
      <span key="dom" className="break-words">{domainDisplay}</span>,
      certified ? 'DNS PROPAGATED' : 'PENDING',
    ],
    [
      'TLS / SSL Certificate Authority',
      <span key="ssl">{certified ? project.sslStatus || 'Active SSL / HTTPS' : PENDING_PRODUCTION_LABEL}</span>,
      certified ? 'TLS 1.2 / 1.3 ACTIVE' : 'PENDING',
    ],
    [
      'Forced HTTPS & HSTS Policy',
      <span key="hsts" className="leading-snug">
        301 Permanent Redirect (<span className="whitespace-nowrap">HTTP → HTTPS</span>) +{' '}
        <span className="whitespace-nowrap">Strict-Transport-Security</span>
      </span>,
      certified ? 'ENFORCED' : 'SPECIFIED',
    ],
    [
      'Hosting & Edge Deployment',
      <span key="host">{project.hostingProvider || 'Cloud Edge Platform'}</span>,
      certified ? 'ATOMIC BUILD OK' : 'SCHEDULED',
    ],
    [
      'Domain Registrar Authority',
      <span key="reg">{project.registrar || 'Accredited Registrar'}</span>,
      certified ? 'WHOIS VERIFIED' : 'PENDING',
    ],
    [
      'Security Response Headers',
      <span key="hdr" className="leading-snug">
        <span className="whitespace-nowrap">X-Content-Type-Options</span>,{' '}
        <span className="whitespace-nowrap">Referrer-Policy</span>, Frame Protections
      </span>,
      certified ? 'CONFIGURED' : 'SPECIFIED',
    ],
    [
      'Certificate Renewal Mode',
      <span key="rnw">Automated Zero-Downtime ACME / Edge Auto-Renewal</span>,
      certified ? 'ACTIVE' : 'SPECIFIED',
    ],
  ];

  return (
    <article
      className="doc-sheet flex flex-col justify-between text-slate-900 relative"
      style={{
        paddingTop: `${effectiveTopMm}mm`,
        paddingLeft: '17mm',
        paddingRight: '17mm',
        paddingBottom: '15mm',
      }}
      data-page-number={23}
    >
      {!certified && (
        <div
          aria-hidden="true"
          data-testid="provisional-watermark"
          className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-20"
        >
          <div className="-rotate-24 border-[2.5px] border-amber-700/25 px-8 py-2.5 rounded-lg bg-amber-50/15">
            <div className="font-mono text-[26px] font-extrabold tracking-[0.26em] text-amber-800/25 uppercase whitespace-nowrap">
              DRAFT / PROVISIONAL
            </div>
          </div>
        </div>
      )}

      <div className="relative z-10">
        <StandardDocHeader
          profile={profile}
          project={project}
          docCode="SSL-23"
          pageBadge="Instrument 23"
          binderPageIndex={binderPageIndex}
          binderTotalPages={binderTotalPages}
        />

        <div className="mb-4">
          <h2 className="font-serif text-[21px] font-bold text-slate-900 uppercase">
            SSL/TLS Security &amp; Deployment Log
          </h2>
          <p className="text-[10px] text-slate-600 mt-0.5">
            Cryptographic transport audit and production build record for {project.websiteName || 'Client Platform'}
          </p>
        </div>

        <table className="w-full border-collapse border border-slate-300 text-[10px] mb-5">
          <thead>
            <tr className="bg-[#1E3A8A] text-white border-b-2 border-[#D97706]">
              <th className="py-2 px-3 text-left w-[29%]">Control Domain</th>
              <th className="py-2 px-3 text-left">Configured Specification</th>
              <th className="py-2 px-3 text-right w-32">Verification</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {auditRows.map(([domain, spec, status], idx) => (
              <tr key={domain} className={idx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'}>
                <td className="py-2 px-3 font-semibold text-slate-900">{domain}</td>
                <td className="py-2 px-3 font-mono text-[9.3px] text-slate-700">{spec}</td>
                <td
                  className={`py-2 px-3 text-right font-mono text-[9px] font-bold whitespace-nowrap ${
                    certified ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border border-slate-200 bg-slate-50/70 p-3.5 text-[10px] text-slate-700 space-y-1.5 leading-relaxed">
          <div className="font-bold text-slate-900 uppercase text-[9.5px] tracking-wide">
            {certified ? 'Deployment Integrity Statement' : 'Provisional Deployment Audit Notice'}
          </div>
          <p>
            {certified ? (
              <>
                <strong>{profile.companyName}</strong> confirms that the production deployment for{' '}
                <strong>{project.businessName || project.clientName || 'the Client'}</strong> passed cryptographic handshake validation, clean asset bundling, and zero mixed-content checks on{' '}
                <span className="font-mono font-semibold text-slate-900">{formatDateIN(project.invoiceDate)}</span>.
              </>
            ) : (
              <>
                <strong className="text-amber-800">{PENDING_PRODUCTION_LABEL}:</strong> This provisional security baseline outlines the target HTTPS/TLS architecture for{' '}
                <strong>{project.businessName || project.clientName || 'the Client'}</strong>. Live verification completes upon domain provisioning, final settlement, and production cutover.
              </>
            )}
          </p>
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
 * Page 24 — Service Level Agreement (SLA) Matrix
 */
export const Page24SlaMatrix: React.FC<SheetProps> = ({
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
      data-page-number={24}
    >
      <div>
        <StandardDocHeader
          profile={profile}
          project={project}
          docCode="SLA-24"
          pageBadge="Instrument 24"
          binderPageIndex={binderPageIndex}
          binderTotalPages={binderTotalPages}
        />

        <div className="mb-4">
          <h2 className="font-serif text-[21px] font-bold text-slate-900 uppercase">
            Service Level Agreement (SLA) Matrix
          </h2>
          <p className="text-[10px] text-slate-600 mt-0.5">
            Availability commitments, incident severity definitions, and response targets for {formatDomainDisplay(project.domainName)}
          </p>
        </div>

        <PartiesStrip profile={profile} project={project} />

        <table className="w-full border-collapse border border-slate-300 text-[10px] mb-4">
          <thead>
            <tr className="bg-[#1E3A8A] text-white border-b-2 border-[#D97706]">
              <th className="py-2 px-2.5 text-left w-28">Severity</th>
              <th className="py-2 px-2.5 text-left">Operational Impact Definition</th>
              <th className="py-2 px-2.5 text-left w-28">Initial Response</th>
              <th className="py-2 px-2.5 text-left w-32">Target Resolution</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {ENTERPRISE_SLA_MATRIX.map((tier, idx) => (
              <tr key={tier.code} className={idx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'}>
                <td
                  className={`py-2 px-2.5 font-mono font-bold whitespace-nowrap ${
                    tier.tone === 'critical'
                      ? 'text-rose-700'
                      : tier.tone === 'high'
                      ? 'text-amber-800'
                      : tier.tone === 'normal'
                      ? 'text-slate-800'
                      : 'text-slate-600'
                  }`}
                >
                  {tier.severityLabel}
                </td>
                <td className="py-2 px-2.5 text-slate-700">{tier.scope}</td>
                <td className="py-2 px-2.5 font-mono whitespace-nowrap">{tier.initialResponse}</td>
                <td className="py-2 px-2.5 font-mono whitespace-nowrap">{tier.targetResolution}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="grid grid-cols-2 gap-4 text-[9.5px]">
          <div className="border border-slate-200 bg-slate-50/60 p-3">
            <div className="font-bold text-slate-900 uppercase text-[9px] tracking-wide mb-1">
              Target Platform Availability
            </div>
            <p className="text-slate-700 leading-relaxed">
              Target monthly edge uptime of <strong>99.9%</strong> (excluding scheduled maintenance windows notified 24 hours in advance and upstream registrar/ISP outages outside studio control).
            </p>
          </div>
          <div className="border border-slate-200 bg-slate-50/60 p-3">
            <div className="font-bold text-slate-900 uppercase text-[9px] tracking-wide mb-1">
              Support Desk &amp; Escalation Path
            </div>
            <p className="text-slate-700 leading-relaxed">
              Primary Desk: <span className="font-mono font-semibold">{profile.email}</span> · Priority Line:{' '}
              <span className="font-mono font-semibold">{profile.phone}</span> (Mon–Sat, 09:30–19:30 IST). Critical P1 escalations route directly to {profile.authorizedSignatory}.
            </p>
          </div>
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
 * Page 25 — Incident & Emergency Support Policy
 */
export const Page25IncidentSupportPolicy: React.FC<SheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
}) => {
  const effectiveTopMm = Math.max(15, stampMarginMm);

  const phases = [
    [
      '01 · Detection & Triage',
      'Client reports anomaly via dedicated WhatsApp/email desk or automated uptime monitor triggers alert. Severity (P1–P4) is assigned and logged with incident reference ID.',
    ],
    [
      '02 · Containment & Stabilization',
      'Engineering team isolates faulty deployment, DNS record, or compromised credential. If immediate patch exceeds 2 hours on P1 outages, last known-good production snapshot is restored via atomic rollback.',
    ],
    [
      '03 · Emergency Hotfix & Verification',
      'Root fix is validated in staging, promoted to production over encrypted CI/CD, and verified across HTTPS endpoints, contact forms, and mobile viewports.',
    ],
    [
      '04 · Post-Incident Root Cause Analysis (RCA)',
      'For all P1/P2 incidents, a concise written RCA summary documenting cause, timeline, and preventive hardening measures is delivered to the Client within 48 hours of resolution.',
    ],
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
      data-page-number={25}
    >
      <div>
        <StandardDocHeader
          profile={profile}
          project={project}
          docCode="IRP-25"
          pageBadge="Instrument 25"
          binderPageIndex={binderPageIndex}
          binderTotalPages={binderTotalPages}
        />

        <div className="mb-4">
          <h2 className="font-serif text-[21px] font-bold text-slate-900 uppercase">
            Incident &amp; Emergency Support Policy
          </h2>
          <p className="text-[10px] text-slate-600 mt-0.5">
            Rapid response, disaster rollback, and recovery protocol for {project.websiteName || 'Client Digital Assets'}
          </p>
        </div>

        <PartiesStrip profile={profile} project={project} />

        <div className="space-y-2.5 mb-4">
          {phases.map(([title, body]) => (
            <div key={title} className="border border-slate-200 bg-slate-50/60 p-3">
              <div className="font-mono text-[9.5px] font-bold uppercase tracking-wide text-slate-950 mb-1">
                {title}
              </div>
              <p className="text-[10px] text-slate-700 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>

        <div className="border border-slate-300 bg-white p-3 text-[9.5px] text-slate-700 flex items-center justify-between gap-4">
          <div>
            <div className="font-bold text-slate-950 uppercase text-[9px] tracking-wide">
              Emergency Contact Coordinates
            </div>
            <div className="mt-0.5">
              Lead Engineer: <strong>{profile.authorizedSignatory}</strong> · Phone/WhatsApp:{' '}
              <span className="font-mono font-semibold text-slate-900">{profile.phone}</span> · Email:{' '}
              <span className="font-mono font-semibold text-slate-900">{profile.email}</span>
            </div>
          </div>
          <div className="font-mono text-[9px] text-right shrink-0 text-slate-500">
            <div>Asset: {formatDomainDisplay(project.domainName)}</div>
            <div>Host: {project.hostingProvider || 'Cloud Edge'}</div>
          </div>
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
 * Dynamic Renderer for Custom Enterprise Document Templates (Slots 26–100)
 */
export interface CustomSheetProps extends SheetProps {
  template: CustomDocumentTemplate;
}

export const CustomEnterpriseDocumentSheet: React.FC<CustomSheetProps> = ({
  profile,
  project,
  stampMarginMm,
  binderPageIndex,
  binderTotalPages,
  template,
}) => {
  const resolvedTitle = interpolateDocumentText(template.title, profile, project);
  const resolvedSubtitle = interpolateDocumentText(
    template.subtitle || template.summary,
    profile,
    project
  );

  if (template.layoutStyle === 'certificate') {
    return (
      <ExecutiveCertificateFrame
        profile={profile}
        project={project}
        stampMarginMm={stampMarginMm}
        pageNumber={template.pageNumber}
        certSuffix={template.docCode || `CUST${template.pageNumber}`}
        sealTop="Official"
        sealMiddle="ATTESTED"
        title={resolvedTitle}
        subtitle={resolvedSubtitle || 'Formal Enterprise Attestation'}
        binderPageIndex={binderPageIndex}
        binderTotalPages={binderTotalPages}
      >
        <div className="text-center px-5 space-y-3">
          <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">
            Issued To Commissioning Organization
          </p>
          <div className="font-serif text-[24px] font-bold text-slate-950">
            {project.businessName || project.clientName || 'Client Organization'}
          </div>
          <div className="space-y-2.5 text-left max-w-[520px] mx-auto pt-2">
            {template.sections.map((section, idx) => (
              <div key={idx} className="border border-slate-200 bg-white/80 p-3">
                <div className="font-bold text-slate-900 uppercase text-[9.5px] tracking-wide mb-0.5">
                  {interpolateDocumentText(section.heading, profile, project)}
                </div>
                <p className="text-[10.5px] text-slate-700 leading-relaxed whitespace-pre-line">
                  {interpolateDocumentText(section.body, profile, project)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </ExecutiveCertificateFrame>
    );
  }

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
      data-page-number={template.pageNumber}
    >
      <div>
        <StandardDocHeader
          profile={profile}
          project={project}
          docCode={template.docCode || `CUST-${template.pageNumber}`}
          pageBadge={`Instrument ${String(template.pageNumber).padStart(2, '0')}`}
          binderPageIndex={binderPageIndex}
          binderTotalPages={binderTotalPages}
        />

        <div className="mb-4">
          <h2 className="font-serif text-[21px] font-bold text-slate-950 uppercase">
            {resolvedTitle}
          </h2>
          {resolvedSubtitle && (
            <p className="text-[10px] text-slate-600 mt-0.5">{resolvedSubtitle}</p>
          )}
        </div>

        <PartiesStrip profile={profile} project={project} />

        <div className="space-y-3 text-[10.4px] leading-[1.55] text-slate-700">
          {template.sections.map((section, idx) => (
            <section key={idx}>
              <h3 className="font-bold text-slate-950 uppercase text-[10px] tracking-wide mb-1">
                {idx + 1}. {interpolateDocumentText(section.heading, profile, project)}
              </h3>
              <p className="whitespace-pre-line">
                {interpolateDocumentText(section.body, profile, project)}
              </p>
            </section>
          ))}
        </div>
      </div>

      {template.includeDualSignature ? (
        <DualSignatureFooter
          profile={profile}
          project={project}
          binderPageIndex={binderPageIndex}
          binderTotalPages={binderTotalPages}
        />
      ) : (
        <div className="pt-3.5 mt-3 border-t border-slate-200">
          <div className="flex items-end justify-between">
            <div className="text-[9.5px] text-slate-500 max-w-[300px]">
              Issued officially by <strong className="text-slate-800">{profile.companyName}</strong>{' '}
              under reference <span className="font-mono font-semibold text-slate-800">{project.id}</span>.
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
      )}
    </article>
  );
};
