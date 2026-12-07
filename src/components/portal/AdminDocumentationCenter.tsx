import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckSquare,
  Download,
  Edit3,
  Eye,
  Files,
  Layers,
  Loader2,
  Plus,
  Printer,
  Search,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import type { SubmittedClientRequest } from '../../types/portal';
import type {
  CustomDocumentSection,
  CustomDocumentTemplate,
  DocumentFilterCategory,
  DocumentPageMeta,
  DocumentPageNumber,
  EnterpriseDocCategory,
  PaperSizeId,
  PrintQualityMode,
  ProjectRecord,
  StudioProfile,
} from '../../types/studio';
import { buildPrintDocumentTitle, formatDateIN, formatINR, calculateProjectBillingSummary } from '../../utils/billing';
import {
  downloadExcelSpreadsheet,
  downloadJsonFile,
  downloadWordDocument,
  escapeHtml,
} from '../../utils/documentExport';
import {
  DOCUMENT_PRESETS,
  ENTERPRISE_DOC_CATEGORIES,
  getMergedDocumentRegistry,
  getNextAvailableCustomDocNumber,
  getPresetPages,
  MAX_ENTERPRISE_DOCUMENTS,
  togglePageSelection,
} from '../../utils/documents';
import { getPaperSizeSpec, PAPER_SIZES } from '../../utils/paperSizes';
import {
  exportDocumentSheetsToPdf,
  exportSingleDocumentToPdf,
  triggerVectorPrintToPdf,
} from '../../utils/pdfExport';
import { A4DocumentRenderer } from '../A4Documents';
import { ConfirmModal } from '../ConfirmModal';
import {
  ExportPrintStudioModal,
  type ExportPrintSelection,
} from './ExportPrintStudioModal';

interface AdminDocumentationCenterProps {
  profile: StudioProfile;
  projects: ProjectRecord[];
  activeProject: ProjectRecord;
  requests: SubmittedClientRequest[];
  customTemplates: CustomDocumentTemplate[];
  selectedPages: DocumentPageNumber[];
  stampMarginMm: number;
  paperSize: PaperSizeId;
  printQuality: PrintQualityMode;
  isSavingTemplates?: boolean;
  onSelectProject: (project: ProjectRecord) => void;
  onBindIntakeRequest: (request: SubmittedClientRequest) => void;
  onChangeSelectedPages: (pages: DocumentPageNumber[]) => void;
  onChangeStampMarginMm: (mm: number) => void;
  onChangePaperSize: (size: PaperSizeId) => void;
  onChangePrintQuality: (quality: PrintQualityMode) => void;
  onSaveCustomTemplates: (templates: CustomDocumentTemplate[]) => Promise<void> | void;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

const TOKEN_SNIPPETS: ReadonlyArray<{ token: string; label: string }> = [
  { token: '{{BUSINESS_NAME}}', label: 'Business Name' },
  { token: '{{CLIENT_NAME}}', label: 'Client Name' },
  { token: '{{DOMAIN}}', label: 'Domain' },
  { token: '{{WEBSITE_NAME}}', label: 'Project Name' },
  { token: '{{GRAND_TOTAL}}', label: 'Contract Value' },
  { token: '{{ISSUE_DATE}}', label: 'Issue Date' },
  { token: '{{COMPANY_NAME}}', label: 'Studio Name' },
  { token: '{{SIGNATORY}}', label: 'Signatory' },
];

const INPUT_CLASS =
  'w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-amber-500 transition-colors';

const LABEL_CLASS =
  'block text-[11px] font-medium text-slate-600 dark:text-zinc-400 mb-1';

interface EditorSectionDraft extends CustomDocumentSection {
  _key: string;
}

interface TemplateEditorDraft {
  id: string | null;
  pageNumber: number;
  docCode: string;
  title: string;
  shortTitle: string;
  enterpriseCategory: EnterpriseDocCategory;
  subtitle: string;
  summary: string;
  layoutStyle: 'standard_contract' | 'certificate';
  includeDualSignature: boolean;
  sections: EditorSectionDraft[];
}

function createNewTemplateDraft(nextSlot: number): TemplateEditorDraft {
  return {
    id: null,
    pageNumber: nextSlot,
    docCode: `CUST-${String(nextSlot).padStart(3, '0')}`,
    title: '',
    shortTitle: '',
    enterpriseCategory: 'agreements',
    subtitle: 'Executed between {{COMPANY_NAME}} and {{BUSINESS_NAME}} on {{ISSUE_DATE}}',
    summary: '',
    layoutStyle: 'standard_contract',
    includeDualSignature: true,
    sections: [
      {
        _key: `sec-${Date.now()}-1`,
        heading: 'Purpose & Applicability',
        body: 'This formal instrument governs the engagement between {{COMPANY_NAME}} and {{BUSINESS_NAME}} for {{WEBSITE_NAME}} ({{DOMAIN}}).',
      },
      {
        _key: `sec-${Date.now()}-2`,
        heading: 'Binding Covenants & Sign-Off',
        body: 'Both parties confirm accuracy of all technical and commercial commitments recorded under Reference {{PROJECT_ID}} (Contract Value: {{GRAND_TOTAL}}).',
      },
    ],
  };
}

export const AdminDocumentationCenter: React.FC<AdminDocumentationCenterProps> = ({
  profile,
  projects,
  activeProject,
  requests,
  customTemplates,
  selectedPages,
  stampMarginMm,
  paperSize,
  printQuality,
  isSavingTemplates = false,
  onSelectProject,
  onBindIntakeRequest,
  onChangeSelectedPages,
  onChangeStampMarginMm,
  onChangePaperSize,
  onChangePrintQuality,
  onSaveCustomTemplates,
  onNotify,
}) => {
  const [activeCategory, setActiveCategory] = useState<DocumentFilterCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [previewMode, setPreviewMode] = useState<'single' | 'binder'>('single');
  const [focusedPage, setFocusedPage] = useState<DocumentPageNumber>(1);

  // Print & Export state
  const [singlePrintPage, setSinglePrintPage] = useState<DocumentPageNumber | null>(null);
  const [exportingDocNum, setExportingDocNum] = useState<number | null>(null);
  const [isExportingBinder, setIsExportingBinder] = useState<boolean>(false);
  const [binderExportProgress, setBinderExportProgress] = useState<string>('');
  const binderHiddenExportRef = useRef<HTMLDivElement>(null);

  // Unified Export & Print Studio Modal state
  const [exportModalOpen, setExportModalOpen] = useState<boolean>(false);
  const [exportModalMode, setExportModalMode] = useState<'print' | 'export'>('export');
  const [exportModalDoc, setExportModalDoc] = useState<DocumentPageMeta | null>(null);

  // Live Preview container scaling
  const previewWrapRef = useRef<HTMLDivElement>(null);
  const [previewWidth, setPreviewWidth] = useState<number>(540);

  // Custom Template Modal state
  const [templateModalOpen, setTemplateModalOpen] = useState<boolean>(false);
  const [templateDraft, setTemplateDraft] = useState<TemplateEditorDraft | null>(null);
  const [deleteTemplateTarget, setDeleteTemplateTarget] =
    useState<CustomDocumentTemplate | null>(null);

  useEffect(() => {
    const node = previewWrapRef.current;
    if (!node) return;
    const update = () => {
      if (node.clientWidth > 120) setPreviewWidth(node.clientWidth);
    };
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  const registry = useMemo(
    () => getMergedDocumentRegistry(customTemplates),
    [customTemplates]
  );

  const customTemplateByPage = useMemo(() => {
    const map = new Map<number, CustomDocumentTemplate>();
    for (const t of customTemplates) {
      map.set(t.pageNumber, t);
    }
    return map;
  }, [customTemplates]);

  const categoryCounts = useMemo(() => {
    const counts: Record<DocumentFilterCategory, number> = {
      all: registry.length,
      agreements: 0,
      commercial: 0,
      infrastructure: 0,
      support_sla: 0,
      certificates: 0,
    };
    for (const doc of registry) {
      counts[doc.enterpriseCategory] += 1;
    }
    return counts;
  }, [registry]);

  const visibleDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return registry.filter((doc) => {
      if (activeCategory !== 'all' && doc.enterpriseCategory !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.shortTitle.toLowerCase().includes(q) ||
        doc.docCode.toLowerCase().includes(q) ||
        doc.summary.toLowerCase().includes(q) ||
        String(doc.pageNumber).includes(q)
      );
    });
  }, [registry, activeCategory, searchQuery]);

  const selectedSet = useMemo(() => new Set(selectedPages), [selectedPages]);
  const validSelectedPages = useMemo(() => {
    const validNums = new Set(registry.map((d) => d.pageNumber));
    return selectedPages.filter((n) => validNums.has(n)).sort((a, b) => a - b);
  }, [registry, selectedPages]);

  const paperSpec = useMemo(() => getPaperSizeSpec(paperSize), [paperSize]);
  const previewScale = useMemo(() => {
    const avail = Math.max(260, previewWidth - 20);
    return Math.min(0.78, avail / paperSpec.layoutWidthPx);
  }, [previewWidth, paperSpec.layoutWidthPx]);

  const previewPages = useMemo(() => {
    if (previewMode === 'binder') {
      return validSelectedPages.length > 0 ? validSelectedPages : [focusedPage];
    }
    return [focusedPage];
  }, [previewMode, validSelectedPages, focusedPage]);

  const printPages = useMemo(() => {
    if (singlePrintPage !== null) return [singlePrintPage];
    return validSelectedPages.length > 0 ? validSelectedPages : [focusedPage];
  }, [singlePrintPage, validSelectedPages, focusedPage]);

  // Category-level selection helpers
  const handleSelectAllInCategory = () => {
    const next = new Set(validSelectedPages);
    for (const doc of visibleDocuments) {
      next.add(doc.pageNumber);
    }
    const merged = Array.from(next).sort((a, b) => a - b);
    onChangeSelectedPages(merged);
    onNotify(`Selected all ${visibleDocuments.length} instruments in current view.`);
  };

  const handleClearSelection = () => {
    onChangeSelectedPages([]);
    onNotify('Cleared Executive Dossier selection.');
  };

  const handleApplyPreset = (presetId: (typeof DOCUMENT_PRESETS)[number]['id']) => {
    const pages = getPresetPages(presetId);
    onChangeSelectedPages(pages);
    setPreviewMode('binder');
    onNotify(`Loaded ${pages.length}-page dossier pack.`);
  };

  const openDocExportPrintModal = (
    mode: 'print' | 'export',
    singleDoc: DocumentPageMeta | null
  ) => {
    if (!singleDoc && validSelectedPages.length === 0) {
      onNotify('Select at least one document instrument first.', 'error');
      return;
    }
    setExportModalDoc(singleDoc);
    setExportModalMode(mode);
    setExportModalOpen(true);
  };

  const handleConfirmDocExport = async (selection: ExportPrintSelection) => {
    setExportModalOpen(false);
    onChangePaperSize(selection.paperSize);
    if (typeof selection.stampMarginMm === 'number') {
      onChangeStampMarginMm(selection.stampMarginMm);
    }

    const base = buildPrintDocumentTitle(activeProject, profile.companyName);
    const targetDoc = exportModalDoc;
    const summary = calculateProjectBillingSummary(activeProject);

    if (
      selection.mode === 'print' ||
      (selection.format === 'pdf' && selection.dpi === 1200)
    ) {
      const singlePage = targetDoc ? targetDoc.pageNumber : null;
      const vectorTitle =
        singlePage !== null
          ? `${base}-Instrument-${String(singlePage).padStart(2, '0')}`
          : `${base}-Executive-Dossier-${validSelectedPages.length}p`;
      await triggerVectorPrintToPdf({
        documentTitle: vectorTitle,
        paperSize: selection.paperSize,
        orientation: selection.orientation,
        docStyle: selection.docStyle,
        hideSeal: !selection.includeSeal,
        dpi: selection.dpi,
        onBeforePrint: () => setSinglePrintPage(singlePage),
        onAfterPrint: () => setSinglePrintPage(null),
      });
      if (selection.mode === 'export') {
        onNotify('Opened 1200 DPI Vector Save-as-PDF dossier.');
      }
      return;
    }

    if (selection.format === 'pdf') {
      if (targetDoc) {
        if (exportingDocNum !== null || isExportingBinder) return;
        setExportingDocNum(targetDoc.pageNumber);
        try {
          const res = await exportSingleDocumentToPdf({
            pageNumber: targetDoc.pageNumber,
            docLabel: `${targetDoc.docCode}-${targetDoc.shortTitle}`,
            project: activeProject,
            profile,
            customTemplates,
            stampMarginMm: selection.stampMarginMm ?? stampMarginMm,
            paperSize: selection.paperSize,
            orientation: selection.orientation,
            quality: printQuality,
            dpi: selection.dpi,
          });
          onNotify(`Exported ${res.filename} (${selection.dpi} DPI).`);
        } catch (err) {
          onNotify(
            err instanceof Error ? err.message : 'Could not export document PDF.',
            'error'
          );
        } finally {
          setExportingDocNum(null);
        }
      } else {
        if (isExportingBinder || exportingDocNum !== null) return;
        const container = binderHiddenExportRef.current;
        if (!container) return;
        setIsExportingBinder(true);
        setBinderExportProgress(`0 / ${validSelectedPages.length}`);
        try {
          const count = await exportDocumentSheetsToPdf({
            container,
            filename: `${base}-Executive-Dossier-${validSelectedPages.length}-Pages.pdf`,
            paperSize: selection.paperSize,
            orientation: selection.orientation,
            quality: printQuality,
            dpi: selection.dpi,
            onProgress: (curr, total) => setBinderExportProgress(`${curr} / ${total}`),
          });
          onNotify(`Exported ${count}-page Executive Dossier PDF (${selection.dpi} DPI).`);
        } catch (err) {
          onNotify(
            err instanceof Error ? err.message : 'Executive Dossier PDF export failed.',
            'error'
          );
        } finally {
          setIsExportingBinder(false);
          setBinderExportProgress('');
        }
      }
      return;
    }

    const includedDocs = targetDoc
      ? [targetDoc]
      : registry.filter((d) => validSelectedPages.includes(d.pageNumber));

    if (selection.format === 'json') {
      downloadJsonFile(`${base}-dossier-manifest`, {
        exportedAt: new Date().toISOString(),
        studio: profile.companyName,
        project: activeProject,
        instruments: includedDocs,
      });
      onNotify(`Exported ${includedDocs.length} document manifest (JSON).`);
      return;
    }

    if (selection.format === 'excel') {
      downloadExcelSpreadsheet(
        `${base}-dossier-index`,
        'Document Dossier',
        ['Instrument #', 'Code', 'Title', 'Category', 'Summary'],
        includedDocs.map((d) => [
          d.pageNumber,
          d.docCode,
          d.title,
          d.enterpriseCategory,
          d.summary,
        ])
      );
      onNotify(`Exported dossier index spreadsheet (.xls).`);
      return;
    }

    if (selection.format === 'word') {
      const listHtml = includedDocs
        .map(
          (d) =>
            `<tr><td>${d.pageNumber}</td><td>${escapeHtml(d.docCode)}</td><td><strong>${escapeHtml(d.title)}</strong></td><td>${escapeHtml(d.summary)}</td></tr>`
        )
        .join('');
      const bodyHtml = `
        <h1>${escapeHtml(profile.companyName)} — Official Documentation Dossier</h1>
        <p class="meta">Engagement: ${escapeHtml(activeProject.id)} · ${escapeHtml(activeProject.businessName || activeProject.clientName)} &nbsp;·&nbsp; Contract Value: ${escapeHtml(formatINR(summary.grandTotal))} &nbsp;·&nbsp; Date: ${escapeHtml(formatDateIN(activeProject.invoiceDate))}</p>
        <h2>Included Instruments (${includedDocs.length})</h2>
        <table>
          <tr><th>#</th><th>Code</th><th>Instrument Title</th><th>Scope Summary</th></tr>
          ${listHtml}
        </table>
      `;
      downloadWordDocument(
        `${base}-dossier`,
        `${activeProject.id} Official Dossier`,
        bodyHtml,
        selection.paperSize,
        selection.orientation
      );
      onNotify(`Exported documentation dossier (.doc).`);
    }
  };

  // Custom Document Template Manager (Slots 26–100)
  const handleOpenCreateTemplate = () => {
    const nextSlot = getNextAvailableCustomDocNumber(customTemplates);
    if (nextSlot === null) {
      onNotify(`Maximum registry capacity (${MAX_ENTERPRISE_DOCUMENTS} instruments) reached.`, 'error');
      return;
    }
    setTemplateDraft(createNewTemplateDraft(nextSlot));
    setTemplateModalOpen(true);
  };

  const handleOpenEditTemplate = (tpl: CustomDocumentTemplate) => {
    setTemplateDraft({
      id: tpl.id,
      pageNumber: tpl.pageNumber,
      docCode: tpl.docCode,
      title: tpl.title,
      shortTitle: tpl.shortTitle,
      enterpriseCategory: tpl.enterpriseCategory,
      subtitle: tpl.subtitle,
      summary: tpl.summary,
      layoutStyle: tpl.layoutStyle,
      includeDualSignature: tpl.includeDualSignature,
      sections: tpl.sections.map((s, idx) => ({
        _key: `sec-edit-${idx}-${Date.now()}`,
        heading: s.heading,
        body: s.body,
      })),
    });
    setTemplateModalOpen(true);
  };

  const handleSaveTemplateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateDraft) return;
    const cleanTitle = templateDraft.title.trim();
    if (!cleanTitle) {
      onNotify('Enter an official document title.', 'error');
      return;
    }
    const validSections: CustomDocumentSection[] = templateDraft.sections
      .map((s, idx) => ({
        heading: s.heading.trim() || `Clause ${idx + 1}`,
        body: s.body.trim(),
      }))
      .filter((s) => s.body.length > 0);

    if (validSections.length === 0) {
      onNotify('Add at least one clause or section body.', 'error');
      return;
    }

    const now = new Date().toISOString();
    const record: CustomDocumentTemplate = {
      id: templateDraft.id || `tpl-${Date.now()}`,
      pageNumber: templateDraft.pageNumber,
      docCode:
        templateDraft.docCode.trim().toUpperCase() ||
        `CUST-${String(templateDraft.pageNumber).padStart(3, '0')}`,
      title: cleanTitle,
      shortTitle: (templateDraft.shortTitle.trim() || cleanTitle).slice(0, 60),
      enterpriseCategory: templateDraft.enterpriseCategory,
      subtitle: templateDraft.subtitle.trim(),
      summary:
        templateDraft.summary.trim() ||
        validSections[0].body.slice(0, 140),
      layoutStyle: templateDraft.layoutStyle,
      includeDualSignature: templateDraft.includeDualSignature,
      sections: validSections,
      updatedAt: now,
    };

    const exists = customTemplates.some((t) => t.id === record.id);
    const nextList = exists
      ? customTemplates.map((t) => (t.id === record.id ? record : t))
      : [...customTemplates, record];

    await onSaveCustomTemplates(nextList);
    setFocusedPage(record.pageNumber);
    setPreviewMode('single');
    if (!selectedSet.has(record.pageNumber)) {
      onChangeSelectedPages([...validSelectedPages, record.pageNumber].sort((a, b) => a - b));
    }
    setTemplateModalOpen(false);
    setTemplateDraft(null);
  };

  const handleConfirmDeleteTemplate = async () => {
    if (!deleteTemplateTarget) return;
    const nextList = customTemplates.filter((t) => t.id !== deleteTemplateTarget.id);
    await onSaveCustomTemplates(nextList);
    onChangeSelectedPages(
      validSelectedPages.filter((n) => n !== deleteTemplateTarget.pageNumber)
    );
    if (focusedPage === deleteTemplateTarget.pageNumber) {
      setFocusedPage(1);
    }
    setDeleteTemplateTarget(null);
  };

  const handleInsertTokenIntoSection = (sectionKey: string, token: string) => {
    if (!templateDraft) return;
    setTemplateDraft({
      ...templateDraft,
      sections: templateDraft.sections.map((s) =>
        s._key === sectionKey
          ? { ...s, body: `${s.body}${s.body.endsWith(' ') || !s.body ? '' : ' '}${token}` }
          : s
      ),
    });
  };

  const focusedMeta = registry.find((d) => d.pageNumber === focusedPage) ?? registry[0];

  return (
    <div data-testid="admin-documentation-center" className="w-full">
      {/* Main Interactive Workspace (hidden during native browser print) */}
      <div className="no-print max-w-[1600px] mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
        {/* Executive Header Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/[0.08]">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-amber-600 dark:text-amber-400">
              Enterprise Document &amp; Legal Instrument Engine · {registry.length} / {MAX_ENTERPRISE_DOCUMENTS} Capacity
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-0.5">
              Documentation &amp; Certification Suite
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Switch Active Engagement / Project */}
            <select
              aria-label="Select active client engagement"
              data-testid="doc-select-project"
              value={activeProject.id}
              onChange={(e) => {
                const found = projects.find((p) => p.id === e.target.value);
                if (found) onSelectProject(found);
              }}
              className="h-9 px-3 rounded-lg bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs font-medium text-slate-800 dark:text-zinc-200 max-w-[230px]"
            >
              {!projects.some((p) => p.id === activeProject.id) && (
                <option value={activeProject.id}>
                  {activeProject.id} · {activeProject.businessName || 'Active Draft'}
                </option>
              )}
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} · {p.businessName || p.clientName || 'Untitled'}
                </option>
              ))}
            </select>

            {/* Populate live data directly from Synced Dashboard Intake */}
            <select
              aria-label="Load client data from synced intake"
              value=""
              onChange={(e) => {
                const found = requests.find((r) => r.requestId === e.target.value);
                if (found) onBindIntakeRequest(found);
              }}
              className="h-9 px-3 rounded-lg bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-700 dark:text-zinc-300 max-w-[220px]"
            >
              <option value="">Sync Client Intake ({requests.length})…</option>
              {requests.map((r) => (
                <option key={r.requestId} value={r.requestId}>
                  {r.requestId} · {r.payload.businessName || r.payload.fullName}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleOpenCreateTemplate}
              data-testid="doc-create-custom-template-btn"
              title="Create Custom Document Template"
              aria-label="Create Custom Document Template"
              className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-amber-500 hover:bg-amber-400 text-black shadow-sm shrink-0"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Multi-Category Navigation Tabs (All 6 Views) */}
        <div
          role="tablist"
          aria-label="Document categories"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {ENTERPRISE_DOC_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`doc-cat-tab-${cat.id}`}
                onClick={() => setActiveCategory(cat.id)}
                className={`h-9 px-3.5 inline-flex items-center gap-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap border ${
                  active
                    ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-black border-slate-900 dark:border-amber-500'
                    : 'bg-white dark:bg-[#09090B] text-slate-600 dark:text-zinc-400 border-slate-200 dark:border-white/[0.08] hover:border-amber-500/40 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>{cat.id === 'all' ? cat.label : cat.shortLabel}</span>
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.2 rounded tabular-nums ${
                    active
                      ? 'bg-white/20 dark:bg-black/20 text-white dark:text-black'
                      : 'bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-zinc-400'
                  }`}
                >
                  {categoryCounts[cat.id]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Executive Dossier Compiler & Print Settings Bar */}
        <div className="p-3.5 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[210px] flex-1 sm:flex-none sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                data-testid="doc-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search code, title, clause…"
                className={`${INPUT_CLASS} pl-8`}
              />
            </div>

            <button
              type="button"
              onClick={handleSelectAllInCategory}
              data-testid="doc-select-all-category-btn"
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/50 text-xs font-semibold text-slate-800 dark:text-zinc-200"
            >
              <CheckSquare className="w-3.5 h-3.5 text-amber-500" />
              <span>Select All in Category</span>
            </button>

            <button
              type="button"
              onClick={handleClearSelection}
              data-testid="doc-clear-selection-btn"
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-rose-500/40 text-xs font-medium text-slate-600 dark:text-zinc-400"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Clear Selection</span>
            </button>

            <select
              aria-label="Apply executive dossier preset"
              value=""
              onChange={(e) => {
                if (e.target.value) {
                  handleApplyPreset(e.target.value as (typeof DOCUMENT_PRESETS)[number]['id']);
                }
              }}
              className="h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-700 dark:text-zinc-300"
            >
              <option value="">Quick Dossier Packs…</option>
              {DOCUMENT_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} ({p.pages.length})
                </option>
              ))}
            </select>
          </div>

          {/* Right: Sheet Format, Stamp Margin & Binder Export */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Sheet print format"
              value={paperSize}
              onChange={(e) => onChangePaperSize(e.target.value as PaperSizeId)}
              className="h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-700 dark:text-zinc-300"
            >
              {PAPER_SIZES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>

            <select
              aria-label="PDF print quality"
              value={printQuality}
              onChange={(e) => onChangePrintQuality(e.target.value as PrintQualityMode)}
              className="h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-700 dark:text-zinc-300"
            >
              <option value="ultra">Ultra 300 DPI</option>
              <option value="standard">Standard 200 DPI</option>
            </select>

            <label className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-[11px] font-mono text-slate-600 dark:text-zinc-400">
              <span>Stamp</span>
              <input
                type="number"
                min={0}
                max={95}
                value={stampMarginMm}
                onChange={(e) =>
                  onChangeStampMarginMm(Math.max(0, Math.min(95, Number(e.target.value) || 0)))
                }
                className="w-10 bg-transparent text-right text-slate-900 dark:text-white font-semibold focus:outline-none tabular-nums"
              />
              <span>mm</span>
            </label>

            <button
              type="button"
              onClick={() => openDocExportPrintModal('print', null)}
              data-testid="doc-print-dossier-btn"
              title={`Compile & Print Dossier (${validSelectedPages.length} selected)`}
              aria-label="Compile and Print Dossier"
              className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black hover:opacity-90"
            >
              <Printer className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => openDocExportPrintModal('export', null)}
              disabled={isExportingBinder || validSelectedPages.length === 0}
              data-testid="doc-export-dossier-pdf-btn"
              title={
                isExportingBinder
                  ? `Exporting PDF ${binderExportProgress}`
                  : `Export Dossier (${validSelectedPages.length} selected — PDF / Word / Excel / JSON)`
              }
              aria-label="Export Dossier"
              className="ybf-icon-btn h-9 w-9 inline-flex items-center justify-center rounded-xl bg-amber-500 hover:bg-amber-400 text-black disabled:opacity-50 shadow-sm"
            >
              {isExportingBinder ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Main Two-Column Split: Instrument Registry Grid + Live Executive Dossier Preview */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left 7 Columns: Structured Document Cards */}
          <div className="xl:col-span-7 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 px-0.5">
              <span>
                Showing <strong className="text-slate-900 dark:text-white font-mono">{visibleDocuments.length}</strong>{' '}
                {visibleDocuments.length === 1 ? 'instrument' : 'instruments'}
              </span>
              <span className="font-mono text-[11px]">
                Dossier Binder: <strong className="text-amber-600 dark:text-amber-400">{validSelectedPages.length}</strong> selected
              </span>
            </div>

            {visibleDocuments.length === 0 ? (
              <div className="p-10 rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] text-center text-xs text-slate-500 dark:text-zinc-400">
                No document instruments match your search criteria.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {visibleDocuments.map((doc) => {
                  const isSelected = selectedSet.has(doc.pageNumber);
                  const isFocused = previewMode === 'single' && focusedPage === doc.pageNumber;
                  const customTpl = doc.isCustom
                    ? customTemplateByPage.get(doc.pageNumber)
                    : undefined;
                  const catMeta = ENTERPRISE_DOC_CATEGORIES.find(
                    (c) => c.id === doc.enterpriseCategory
                  );

                  return (
                    <div
                      key={doc.pageNumber}
                      data-testid={`doc-card-${doc.pageNumber}`}
                      className={`p-4 rounded-xl bg-white dark:bg-[#09090B] border transition-colors flex flex-col justify-between gap-3 ${
                        isFocused
                          ? 'border-amber-500'
                          : isSelected
                          ? 'border-slate-400 dark:border-amber-500/40'
                          : 'border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/[0.16]'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              data-testid={`doc-checkbox-${doc.pageNumber}`}
                              onChange={() =>
                                onChangeSelectedPages(
                                  togglePageSelection(validSelectedPages, doc.pageNumber)
                                )
                              }
                              className="w-4 h-4 rounded border-slate-300 dark:border-zinc-700 accent-amber-500"
                            />
                            <span className="font-mono text-[11px] font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                              {String(doc.pageNumber).padStart(2, '0')} · {doc.docCode}
                            </span>
                          </label>
                          <span className="text-[10px] font-mono text-slate-500 dark:text-zinc-500">
                            {doc.isCustom ? 'Custom Template' : catMeta?.shortLabel}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                            {doc.title}
                          </h3>
                          <p className="text-[11.5px] text-slate-500 dark:text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                            {doc.summary}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setFocusedPage(doc.pageNumber);
                              setPreviewMode('single');
                            }}
                            data-testid={`doc-preview-btn-${doc.pageNumber}`}
                            title={`Preview ${doc.shortTitle}`}
                            aria-label={`Preview ${doc.shortTitle}`}
                            className={`ybf-icon-btn h-7 w-7 inline-flex items-center justify-center rounded-md transition-colors ${
                              isFocused
                                ? 'bg-amber-500 text-black'
                                : 'bg-slate-100 dark:bg-[#141418] text-slate-700 dark:text-zinc-200 hover:bg-slate-200 dark:hover:bg-white/[0.1]'
                            }`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => openDocExportPrintModal('print', doc)}
                            title={`Print ${doc.shortTitle}`}
                            aria-label={`Print ${doc.shortTitle}`}
                            className="ybf-icon-btn h-7 w-7 inline-flex items-center justify-center rounded-md bg-slate-100 dark:bg-[#141418] text-slate-700 dark:text-zinc-200 hover:text-amber-500"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => openDocExportPrintModal('export', doc)}
                            disabled={exportingDocNum === doc.pageNumber}
                            title={`Export ${doc.shortTitle} (PDF / Word / Excel / JSON)`}
                            aria-label={`Export ${doc.shortTitle}`}
                            className="ybf-icon-btn h-7 w-7 inline-flex items-center justify-center rounded-md bg-slate-100 dark:bg-[#141418] text-slate-700 dark:text-zinc-200 hover:text-emerald-500 disabled:opacity-40"
                          >
                            {exportingDocNum === doc.pageNumber ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Download className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        {customTpl && (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenEditTemplate(customTpl)}
                              title="Edit custom template"
                              className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08]"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTemplateTarget(customTpl)}
                              title="Delete custom template"
                              className="p-1.5 rounded-md text-slate-500 hover:text-rose-500 hover:bg-rose-500/10"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right 5 Columns: Live Executive Dossier Preview Viewport */}
          <div className="xl:col-span-5">
            <div className="rounded-xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] overflow-hidden sticky top-20">
              <div className="px-4 py-2.5 border-b border-slate-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-[#141418] border border-slate-200 dark:border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('single')}
                    className={`h-7 px-2.5 inline-flex items-center gap-1 rounded-md text-[11px] font-semibold transition-colors ${
                      previewMode === 'single'
                        ? 'bg-white dark:bg-amber-500 text-slate-900 dark:text-black shadow-xs'
                        : 'text-slate-600 dark:text-zinc-400'
                    }`}
                  >
                    <Layers className="w-3 h-3" />
                    <span>Focused Sheet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('binder')}
                    className={`h-7 px-2.5 inline-flex items-center gap-1 rounded-md text-[11px] font-semibold transition-colors ${
                      previewMode === 'binder'
                        ? 'bg-white dark:bg-amber-500 text-slate-900 dark:text-black shadow-xs'
                        : 'text-slate-600 dark:text-zinc-400'
                    }`}
                  >
                    <Files className="w-3 h-3" />
                    <span>Binder ({validSelectedPages.length})</span>
                  </button>
                </div>

                <div className="text-[10.5px] font-mono text-slate-500 dark:text-zinc-400 truncate max-w-[200px]">
                  {previewMode === 'single'
                    ? `${focusedMeta?.docCode || 'DOC'} · ${Math.round(previewScale * 100)}%`
                    : `${previewPages.length} pages · ${paperSpec.shortLabel}`}
                </div>
              </div>

              <div
                ref={previewWrapRef}
                className="p-3 bg-slate-200/80 dark:bg-[#050507] max-h-[78vh] overflow-y-auto flex flex-col items-center gap-4"
              >
                {previewPages.map((pg, idx) => (
                  <div
                    key={`${previewMode}-${pg}`}
                    style={{
                      width: `${paperSpec.layoutWidthPx * previewScale}px`,
                      height: `${paperSpec.layoutHeightPx * previewScale}px`,
                      position: 'relative',
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        width: `${paperSpec.layoutWidthPx}px`,
                        height: `${paperSpec.layoutHeightPx}px`,
                        transform: `scale(${previewScale})`,
                        transformOrigin: 'top left',
                      }}
                      className="shadow-xl"
                    >
                      <A4DocumentRenderer
                        selectedPages={[pg]}
                        profile={profile}
                        project={activeProject}
                        stampMarginMm={stampMarginMm}
                        paperSize={paperSize}
                        customTemplates={customTemplates}
                      />
                    </div>
                    {previewMode === 'binder' && (
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/75 text-white font-mono text-[10px]">
                        Sheet {idx + 1} of {previewPages.length}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Off-Screen Full-Resolution Binder Renderer for Multi-Page PDF Export */}
      <div
        ref={binderHiddenExportRef}
        aria-hidden="true"
        className="no-print"
        style={{
          position: 'fixed',
          left: '-12000px',
          top: 0,
          width: `${paperSpec.layoutWidthPx}px`,
          pointerEvents: 'none',
          opacity: 0,
        }}
      >
        <A4DocumentRenderer
          selectedPages={validSelectedPages}
          profile={profile}
          project={activeProject}
          stampMarginMm={stampMarginMm}
          paperSize={paperSize}
          customTemplates={customTemplates}
        />
      </div>

      {/* Print-Only Executive Dossier Output Root (with running Page X of Y) */}
      <div className="hidden print:block">
        <A4DocumentRenderer
          selectedPages={printPages}
          profile={profile}
          project={activeProject}
          stampMarginMm={stampMarginMm}
          paperSize={paperSize}
          customTemplates={customTemplates}
        />
      </div>

      {/* Unified Export & Print Studio Modal */}
      <ExportPrintStudioModal
        open={exportModalOpen}
        context="admin"
        mode={exportModalMode}
        title={
          exportModalDoc
            ? `${exportModalDoc.docCode} · ${exportModalDoc.shortTitle}`
            : `Executive Dossier (${validSelectedPages.length} sheets)`
        }
        subtitle={`${activeProject.id} · ${activeProject.businessName || activeProject.clientName}`}
        initialPaperSize={paperSize}
        initialStampMarginMm={stampMarginMm}
        showStampMarginControl
        onClose={() => setExportModalOpen(false)}
        onConfirm={(sel) => void handleConfirmDocExport(sel)}
      />

      {/* "+ Create Custom Document Template" Modal (Slots 26–100) */}
      {templateModalOpen && templateDraft && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="custom-template-modal"
          className="no-print fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <form
            onSubmit={(e) => void handleSaveTemplateDraft(e)}
            className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] p-5 sm:p-6 space-y-4 shadow-2xl my-auto max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-white/[0.08]">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Cloud Template Registry · Instrument Slot {templateDraft.pageNumber} of {MAX_ENTERPRISE_DOCUMENTS}
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  {templateDraft.id
                    ? 'Edit Custom Enterprise Document Template'
                    : 'Create Custom Document Template'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTemplateModalOpen(false);
                  setTemplateDraft(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-6">
                <label className={LABEL_CLASS}>Official Instrument Title *</label>
                <input
                  type="text"
                  required
                  data-testid="custom-tpl-title-input"
                  value={templateDraft.title}
                  onChange={(e) =>
                    setTemplateDraft({ ...templateDraft, title: e.target.value })
                  }
                  placeholder="e.g. Source Code Escrow & Handover Addendum"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-3">
                <label className={LABEL_CLASS}>Document Code</label>
                <input
                  type="text"
                  value={templateDraft.docCode}
                  onChange={(e) =>
                    setTemplateDraft({ ...templateDraft, docCode: e.target.value })
                  }
                  placeholder="ESC-026"
                  className={`${INPUT_CLASS} font-mono uppercase`}
                />
              </div>
              <div className="sm:col-span-3">
                <label className={LABEL_CLASS}>Category</label>
                <select
                  value={templateDraft.enterpriseCategory}
                  onChange={(e) =>
                    setTemplateDraft({
                      ...templateDraft,
                      enterpriseCategory: e.target.value as EnterpriseDocCategory,
                    })
                  }
                  className={INPUT_CLASS}
                >
                  {ENTERPRISE_DOC_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.shortLabel}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-6">
                <label className={LABEL_CLASS}>Subtitle / Legal Preamble</label>
                <input
                  type="text"
                  value={templateDraft.subtitle}
                  onChange={(e) =>
                    setTemplateDraft({ ...templateDraft, subtitle: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-3">
                <label className={LABEL_CLASS}>Sheet Layout Style</label>
                <select
                  value={templateDraft.layoutStyle}
                  onChange={(e) =>
                    setTemplateDraft({
                      ...templateDraft,
                      layoutStyle: e.target.value as 'standard_contract' | 'certificate',
                    })
                  }
                  className={INPUT_CLASS}
                >
                  <option value="standard_contract">Legal Contract Sheet</option>
                  <option value="certificate">Engraved Certificate</option>
                </select>
              </div>
              <div className="sm:col-span-3 flex items-end pb-1">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-zinc-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={templateDraft.includeDualSignature}
                    onChange={(e) =>
                      setTemplateDraft({
                        ...templateDraft,
                        includeDualSignature: e.target.checked,
                      })
                    }
                    className="rounded accent-amber-500"
                  />
                  <span>Dual Signatory Block</span>
                </label>
              </div>

              <div className="sm:col-span-12">
                <label className={LABEL_CLASS}>Registry Summary (1-line card description)</label>
                <input
                  type="text"
                  value={templateDraft.summary}
                  onChange={(e) =>
                    setTemplateDraft({ ...templateDraft, summary: e.target.value })
                  }
                  placeholder="Concise summary displayed in the Master Index"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            {/* Dynamic Clause / Section Builder */}
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-white/[0.08]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  Formal Clauses &amp; Body Sections ({templateDraft.sections.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setTemplateDraft({
                      ...templateDraft,
                      sections: [
                        ...templateDraft.sections,
                        {
                          _key: `sec-${Date.now()}`,
                          heading: `Clause ${templateDraft.sections.length + 1}`,
                          body: '',
                        },
                      ],
                    })
                  }
                  className="h-7 px-2.5 inline-flex items-center gap-1 rounded-md bg-amber-500/15 border border-amber-500/35 text-amber-700 dark:text-amber-400 text-[11px] font-semibold"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Clause</span>
                </button>
              </div>

              {templateDraft.sections.map((sec, idx) => (
                <div
                  key={sec._key}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-black border border-slate-200 dark:border-white/[0.08] space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-slate-400">
                      0{idx + 1}
                    </span>
                    <input
                      type="text"
                      value={sec.heading}
                      onChange={(e) =>
                        setTemplateDraft({
                          ...templateDraft,
                          sections: templateDraft.sections.map((s) =>
                            s._key === sec._key ? { ...s, heading: e.target.value } : s
                          ),
                        })
                      }
                      placeholder="Clause heading"
                      className={INPUT_CLASS}
                    />
                    {templateDraft.sections.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setTemplateDraft({
                            ...templateDraft,
                            sections: templateDraft.sections.filter((s) => s._key !== sec._key),
                          })
                        }
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={3}
                    value={sec.body}
                    onChange={(e) =>
                      setTemplateDraft({
                        ...templateDraft,
                        sections: templateDraft.sections.map((s) =>
                          s._key === sec._key ? { ...s, body: e.target.value } : s
                        ),
                      })
                    }
                    placeholder="Authoritative IT contract language… Use variable tokens below for automatic live client binding."
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex flex-wrap items-center gap-1">
                    {TOKEN_SNIPPETS.map((tk) => (
                      <button
                        key={tk.token}
                        type="button"
                        onClick={() => handleInsertTokenIntoSection(sec._key, tk.token)}
                        className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-white/[0.06] hover:bg-amber-500/20 text-[10px] font-mono text-slate-700 dark:text-zinc-300 transition-colors"
                      >
                        +{tk.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => {
                  setTemplateModalOpen(false);
                  setTemplateDraft(null);
                }}
                className="h-9 px-3.5 rounded-lg bg-slate-100 dark:bg-[#141418] text-xs font-semibold text-slate-700 dark:text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingTemplates}
                data-testid="custom-tpl-save-btn"
                className="h-9 px-4 inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold disabled:opacity-50"
              >
                {isSavingTemplates && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Template to Cloud</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Custom Template Confirmation */}
      <ConfirmModal
        open={Boolean(deleteTemplateTarget)}
        title="Delete Custom Template?"
        description={`Permanently delete custom template "${deleteTemplateTarget?.title || ''}" (${deleteTemplateTarget?.docCode || ''}) from the cloud registry?`}
        confirmLabel="Delete Template"
        destructive
        onCancel={() => setDeleteTemplateTarget(null)}
        onConfirm={() => void handleConfirmDeleteTemplate()}
      />
    </div>
  );
};
