import React from 'react';
import type {
  DocumentPageNumber,
  PaperSizeId,
  ProjectRecord,
  StudioProfile,
} from '../types/studio';
import {
  Page10HandoverCertificate,
  Page1Agreement,
  Page2Invoice,
  Page3DomainRecord,
  Page4CopyrightIP,
  Page5HostingSetup,
  Page6PaymentReceipt,
  Page7ScopeOfWork,
  Page8PostLaunchSupport,
  Page9HandoverChecklist,
} from './A4DocumentsPages1To10';
import {
  Page11Quotation,
  Page12DomainRenewalNotice,
  Page13NDA,
  Page14ChangeRequest,
  Page15CredentialsHandover,
  Page16AMCPlan,
  Page17OriginalCodeCert,
  Page18SslSecurityCert,
  Page19AmcCert,
  Page20AppreciationCert,
} from './A4DocumentsPages11To20';
import type { SheetProps } from './A4DocumentPrimitives';

const PAGE_COMPONENT_MAP: Record<DocumentPageNumber, React.FC<SheetProps>> = {
  1: Page1Agreement,
  2: Page2Invoice,
  3: Page3DomainRecord,
  4: Page4CopyrightIP,
  5: Page5HostingSetup,
  6: Page6PaymentReceipt,
  7: Page7ScopeOfWork,
  8: Page8PostLaunchSupport,
  9: Page9HandoverChecklist,
  10: Page10HandoverCertificate,
  11: Page11Quotation,
  12: Page12DomainRenewalNotice,
  13: Page13NDA,
  14: Page14ChangeRequest,
  15: Page15CredentialsHandover,
  16: Page16AMCPlan,
  17: Page17OriginalCodeCert,
  18: Page18SslSecurityCert,
  19: Page19AmcCert,
  20: Page20AppreciationCert,
};

interface A4DocumentRendererProps {
  selectedPages: DocumentPageNumber[];
  profile: StudioProfile;
  project: ProjectRecord;
  stampMarginMm: number;
  paperSize?: PaperSizeId;
}

export const A4DocumentRenderer: React.FC<A4DocumentRendererProps> = React.memo(
  ({ selectedPages, profile, project, stampMarginMm, paperSize = 'a4' }) => {
    const ordered = [...selectedPages].sort((a, b) => a - b);

    return (
      <div
        className="a4-preview-stack"
        data-testid="a4-document-stack"
        data-paper-size={paperSize}
      >
        {ordered.map((pageNum) => {
          const PageComponent = PAGE_COMPONENT_MAP[pageNum];
          return (
            <div
              key={pageNum}
              className="paper-sheet-frame"
              data-paper-size={paperSize}
            >
              <PageComponent
                profile={profile}
                project={project}
                stampMarginMm={stampMarginMm}
              />
            </div>
          );
        })}
      </div>
    );
  }
);
A4DocumentRenderer.displayName = 'A4DocumentRenderer';
