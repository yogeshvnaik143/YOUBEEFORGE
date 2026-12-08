import React from 'react';
import type {
  CustomDocumentTemplate,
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
import {
  CustomEnterpriseDocumentSheet,
  Page21DataProcessingAddendum,
  Page22PaymentMilestoneSchedule,
  Page23SslDeploymentLog,
  Page24SlaMatrix,
  Page25IncidentSupportPolicy,
} from './EnterpriseDocumentsExtra';
import { Document3DBorderOverlay, type SheetProps } from './A4DocumentPrimitives';

const BUILTIN_PAGE_COMPONENT_MAP: Record<number, React.FC<SheetProps>> = {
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
  21: Page21DataProcessingAddendum,
  22: Page22PaymentMilestoneSchedule,
  23: Page23SslDeploymentLog,
  24: Page24SlaMatrix,
  25: Page25IncidentSupportPolicy,
};

interface A4DocumentRendererProps {
  selectedPages: DocumentPageNumber[];
  profile: StudioProfile;
  project: ProjectRecord;
  stampMarginMm: number;
  paperSize?: PaperSizeId;
  customTemplates?: CustomDocumentTemplate[];
}

export const A4DocumentRenderer: React.FC<A4DocumentRendererProps> = React.memo(
  ({
    selectedPages,
    profile,
    project,
    stampMarginMm,
    paperSize = 'iso',
    customTemplates = [],
  }) => {
    const customMap = React.useMemo(() => {
      const m = new Map<number, CustomDocumentTemplate>();
      for (const tpl of customTemplates) {
        m.set(tpl.pageNumber, tpl);
      }
      return m;
    }, [customTemplates]);

    const ordered = [...selectedPages]
      .filter((n) => Boolean(BUILTIN_PAGE_COMPONENT_MAP[n] || customMap.has(n)))
      .sort((a, b) => a - b);

    const totalPages = ordered.length;

    return (
      <div
        className="doc-preview-stack"
        data-testid="document-sheet-stack"
        data-paper-size={paperSize}
      >
        {ordered.map((pageNum, idx) => {
          const BuiltInComponent = BUILTIN_PAGE_COMPONENT_MAP[pageNum];
          const customTemplate = customMap.get(pageNum);

          if (BuiltInComponent) {
            return (
              <div
                key={pageNum}
                className="paper-sheet-frame"
                data-paper-size={paperSize}
              >
                <Document3DBorderOverlay insetMm={10} />
                <BuiltInComponent
                  profile={profile}
                  project={project}
                  stampMarginMm={stampMarginMm}
                  binderPageIndex={idx + 1}
                  binderTotalPages={totalPages}
                />
              </div>
            );
          }

          if (customTemplate) {
            return (
              <div
                key={pageNum}
                className="paper-sheet-frame"
                data-paper-size={paperSize}
              >
                <Document3DBorderOverlay insetMm={10} />
                <CustomEnterpriseDocumentSheet
                  profile={profile}
                  project={project}
                  stampMarginMm={stampMarginMm}
                  binderPageIndex={idx + 1}
                  binderTotalPages={totalPages}
                  template={customTemplate}
                />
              </div>
            );
          }

          return null;
        })}
      </div>
    );
  }
);
A4DocumentRenderer.displayName = 'A4DocumentRenderer';
