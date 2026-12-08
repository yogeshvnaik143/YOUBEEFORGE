export interface EulaClause {
  number: string;
  title: string;
  body: string;
}

export const YOUBEEFORGE_EULA_HEADER = {
  documentTitle: 'End-User License Agreement (EULA) & Client Legal Terms',
  providerEntity: 'YouBeeForge',
  proprietor: 'YOGESH V NAIK',
  jurisdiction: 'Karnataka, India',
  governingCourt: 'Courts of Karnataka, India',
  preamble:
    'This End-User License Agreement and Client Legal Terms ("Agreement") governs the electronic submission, technical evaluation, and subsequent commercial engagement between the commissioning Client identified in Page 1 ("Client") and YouBeeForge, represented by Proprietor YOGESH V NAIK, operating in Karnataka, India ("YouBeeForge"). By transmitting this Project Specification Document, the Client electronically acknowledges and agrees to the terms below.',
} as const;

export const YOUBEEFORGE_EULA_CLAUSES: readonly EulaClause[] = [
  {
    number: '01',
    title: 'Scope of Submission & Non-Binding Intake Terms',
    body: 'Submission of this Project Specification Document establishes an official technical intake record under the assigned Reference ID and serves as the architectural baseline for commercial estimation. Intake submission alone does not constitute a binding development contract, price lock, or guaranteed delivery schedule until YouBeeForge issues a formal Commercial Quotation/Proposal and receives the agreed mobilization advance.',
  },
  {
    number: '02',
    title: 'End-User License & Intellectual Property Rights',
    body: 'Upon receipt of full and final commercial settlement for the contracted engagement, YouBeeForge grants and assigns to the Client full commercial usage and ownership rights to the bespoke website deliverables, custom visual layouts, and Client-specific source code produced under this specification. YouBeeForge strictly retains all intellectual property rights, title, and interest in its proprietary base engineering architecture, internal tooling, build frameworks, and reusable component libraries, granting the Client a perpetual, non-exclusive, royalty-free end-user license to operate them within the delivered project.',
  },
  {
    number: '03',
    title: 'Client Content Warranty & Acceptable Use',
    body: 'The Client warrants that all brand assets, logos, copy, photographs, domain names, trademarks, and business representations supplied to YouBeeForge are lawfully owned or properly licensed and do not infringe upon third-party intellectual property, privacy, or statutory rights. YouBeeForge reserves the absolute right to decline or suspend engagements involving unlawful, deceptive, defamatory, or policy-violating commercial activity.',
  },
  {
    number: '04',
    title: 'Specification Modification Policy',
    body: 'Clients may retrieve and revise submitted technical specifications through the YouBeeForge Self-Service Revision Portal using their verified Reference ID, registered email address, and +91 mobile number. Self-service modifications remain permitted solely while the specification is in active intake review and are permanently locked once YouBeeForge Administration marks the project status as "Completed" or "Declined".',
  },
  {
    number: '05',
    title: 'Confidentiality & Data Handling',
    body: 'YouBeeForge treats all submitted organization profiles, contact credentials, commercial notes, and architectural briefs as strictly confidential client records. Submitted data is persisted securely within YouBeeForge infrastructure solely for technical scoping, commercial billing, project engineering, and direct client communication, and is never sold or disclosed to unauthorized third parties.',
  },
  {
    number: '06',
    title: 'Third-Party Infrastructure Dependencies',
    body: 'Production web deployments may rely on external third-party infrastructure providers including domain registrars, DNS networks, cloud hosting platforms, SSL authorities, payment gateways, and external APIs. YouBeeForge is not liable for third-party service outages, registrar policy changes, renewal lapses not covered under an active Annual Maintenance Contract (AMC), or external API deprecation.',
  },
  {
    number: '07',
    title: 'Limitation of Liability & Governing Jurisdiction',
    body: 'To the fullest extent permitted by applicable Indian law, YouBeeForge and Proprietor YOGESH V NAIK shall not be liable for indirect, incidental, consequential, or lost-profit damages arising from intake evaluation or project execution; total aggregate liability under any resulting engagement shall not exceed the commercial fees actually paid by the Client for the specific deliverable. This Agreement is governed by the laws of India, with exclusive jurisdiction vested in the competent Courts of Karnataka, India.',
  },
] as const;
