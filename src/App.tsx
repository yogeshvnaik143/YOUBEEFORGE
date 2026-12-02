import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Download,
  FileDown,
  FilePlus2,
  Lock,
  Printer,
  RotateCcw,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { A4DocumentRenderer } from './components/A4Documents';
import { AdminLockScreen } from './components/AdminLockScreen';
import { ConfirmModal } from './components/ConfirmModal';
import { DocumentStudioView } from './components/DocumentStudioView';
import { DropdownMenu } from './components/DropdownMenu';
import { PortfolioView } from './components/PortfolioView';
import { PrintPreviewModal } from './components/PrintPreviewModal';
import { RevenueDashboardView } from './components/RevenueDashboardView';
import { StudioLogo } from './components/StudioLogo';
import { StudioSettingsModal } from './components/StudioSettingsModal';
import { createBlankProject, DEFAULT_STUDIO_PROFILE } from './data/defaults';
import type {
  ActiveTab,
  BackupPayload,
  DocumentPageNumber,
  ProjectRecord,
  StudioProfile,
} from './types/studio';
import {
  buildPrintDocumentTitle,
  calculateBillingSummary,
  generateProjectId,
  validateBackupPayload,
} from './utils/billing';
import { getPresetPages } from './utils/documents';
import {
  clearAllStudioStorage,
  clearCustomPinHash,
  loadCustomPinHash,
  loadProjects,
  loadStudioProfile,
  saveCustomPinHash,
  saveProjects,
  saveStudioProfile,
} from './utils/storage';

interface ToastState {
  message: string;
  tone: 'success' | 'error';
}

const DEFAULT_DOCUMENT_TITLE =
  'YouBeeForge Studio — Documents, Invoices, Portfolio & Revenue';

export default function App() {
  const initialProjectsRef = useRef<ProjectRecord[] | null>(null);
  if (initialProjectsRef.current === null) {
    initialProjectsRef.current = loadProjects();
  }

  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [customPinHash, setCustomPinHash] = useState<string | null>(() =>
    loadCustomPinHash()
  );
  const [studioProfile, setStudioProfile] = useState<StudioProfile>(() =>
    loadStudioProfile()
  );
  const [projects, setProjects] = useState<ProjectRecord[]>(
    () => initialProjectsRef.current ?? []
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('studio');
  const [selectedPages, setSelectedPages] = useState<DocumentPageNumber[]>(() =>
    getPresetPages('starter')
  );
  const [stampMarginMm, setStampMarginMm] = useState<number>(0);

  // Secondary modals & overlays
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmDeleteActiveOpen, setConfirmDeleteActiveOpen] = useState(false);
  const [confirmResetAllOpen, setConfirmResetAllOpen] = useState(false);
  const [isExportingInvoice, setIsExportingInvoice] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const [activeProject, setActiveProject] = useState<ProjectRecord>(() => {
    const existing = initialProjectsRef.current ?? [];
    if (existing.length > 0) return existing[0];
    return createBlankProject(generateProjectId([]));
  });

  const importInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const isFirstProfileRender = useRef(true);
  const isFirstProjectsRender = useRef(true);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'error' = 'success') => {
      setToast({ message, tone });
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3600);
    },
    []
  );

  useEffect(() => {
    if (isFirstProfileRender.current) {
      isFirstProfileRender.current = false;
      return;
    }
    const res = saveStudioProfile(studioProfile);
    if (!res.ok && res.error) {
      showToast(res.error, 'error');
    }
  }, [studioProfile, showToast]);

  useEffect(() => {
    if (isFirstProjectsRender.current) {
      isFirstProjectsRender.current = false;
      return;
    }
    const res = saveProjects(projects);
    if (!res.ok && res.error) {
      showToast(res.error, 'error');
    }
  }, [projects, showToast]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const isCurrentProjectSaved = useMemo(
    () => projects.some((p) => p.id === activeProject.id),
    [projects, activeProject.id]
  );

  if (!isUnlocked) {
    return (
      <AdminLockScreen
        profile={studioProfile}
        customPinHash={customPinHash}
        onUnlock={() => setIsUnlocked(true)}
      />
    );
  }

  const handleSaveProjectToDatabase = () => {
    const stamped: ProjectRecord = {
      ...activeProject,
      updatedAt: new Date().toISOString(),
    };
    setActiveProject(stamped);
    setProjects((prev) => {
      const exists = prev.some((p) => p.id === stamped.id);
      if (exists) {
        return prev.map((p) => (p.id === stamped.id ? stamped : p));
      }
      return [stamped, ...prev];
    });
    showToast(
      `Saved "${stamped.websiteName || stamped.businessName || stamped.id}".`
    );
  };

  const handleCreateNewProject = () => {
    const nextId = generateProjectId(projects);
    setActiveProject(createBlankProject(nextId));
    setActiveTab('studio');
    showToast(`Created new project draft (${nextId}).`);
  };

  const handleLoadIntoStudio = (project: ProjectRecord) => {
    setActiveProject({ ...project });
    setActiveTab('studio');
    showToast(
      `Opened "${project.websiteName || project.businessName || project.id}".`
    );
  };

  const handleDeleteProject = (projectId: string) => {
    const target = projects.find((p) => p.id === projectId);
    const remaining = projects.filter((p) => p.id !== projectId);
    setProjects(remaining);
    if (activeProject.id === projectId) {
      setActiveProject(
        remaining[0] ?? createBlankProject(generateProjectId(remaining))
      );
    }
    showToast(
      `Deleted "${target?.websiteName || target?.businessName || projectId}".`
    );
  };

  const handleDeleteAllProjects = () => {
    const count = projects.length;
    setProjects([]);
    setActiveProject(createBlankProject(generateProjectId([])));
    showToast(
      `Cleared ${count} saved ${count === 1 ? 'project' : 'projects'}.`
    );
  };

  const handleResetCurrentDraft = () => {
    setActiveProject(createBlankProject(activeProject.id));
    showToast(`Cleared form fields for ${activeProject.id}.`);
  };

  const handleResetAllData = () => {
    clearAllStudioStorage();
    setStudioProfile({ ...DEFAULT_STUDIO_PROFILE });
    setProjects([]);
    setCustomPinHash(null);
    setActiveProject(createBlankProject(generateProjectId([])));
    setSelectedPages(getPresetPages('starter'));
    setStampMarginMm(0);
    setSettingsOpen(false);
    setPrintPreviewOpen(false);
    setConfirmDeleteActiveOpen(false);
    setConfirmResetAllOpen(false);
    setActiveTab('studio');
    showToast('Workspace data reset to default settings.');
  };

  const handleMarkPaid = (projectId: string) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;

    const summary = calculateBillingSummary(
      target.lineItems,
      target.discount,
      target.amountPaid
    );
    const updatedRecord: ProjectRecord = {
      ...target,
      amountPaid: summary.grandTotal,
      paymentStatus: 'Paid in Full',
      updatedAt: new Date().toISOString(),
    };

    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? updatedRecord : p))
    );
    if (activeProject.id === projectId) {
      setActiveProject(updatedRecord);
    }
    showToast(`Marked ${projectId} as Paid in Full.`);
  };

  const handleExportBackup = () => {
    const payload: BackupPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      studioProfile,
      projects,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `youbeeforge-backup-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported data backup (${projects.length} projects).`);
  };

  const handleImportBackup = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      showToast('Backup file exceeds 4 MB limit.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      showToast('Unable to read the selected backup file.', 'error');
    };
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const validation = validateBackupPayload(parsed);
        if (!validation.valid || !validation.payload) {
          showToast(validation.error || 'Invalid backup file.', 'error');
          return;
        }
        setStudioProfile(validation.payload.studioProfile);
        setProjects(validation.payload.projects);
        if (validation.payload.projects.length > 0) {
          setActiveProject({ ...validation.payload.projects[0] });
        }
        showToast(
          `Imported ${validation.payload.projects.length} projects and studio preferences.`
        );
      } catch {
        showToast('Could not parse JSON backup file.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadInvoiceOnly = async () => {
    if (isExportingInvoice) return;
    setIsExportingInvoice(true);
    try {
      const { exportCurrentInvoiceToPdf } = await import('./utils/pdfExport');
      const result = await exportCurrentInvoiceToPdf({
        project: activeProject,
        profile: studioProfile,
        stampMarginMm,
      });
      showToast(`Downloaded invoice PDF (${result.filename}).`);
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Unable to export invoice PDF.',
        'error'
      );
    } finally {
      setIsExportingInvoice(false);
    }
  };

  const handleUpdateCustomPin = (pinHash: string | null) => {
    if (pinHash) {
      const res = saveCustomPinHash(pinHash);
      if (!res.ok && res.error) {
        showToast(res.error, 'error');
        return;
      }
      setCustomPinHash(pinHash);
      showToast('Updated Admin PIN.');
    } else {
      clearCustomPinHash();
      setCustomPinHash(null);
      showToast('Restored default Admin PIN.');
    }
  };

  const handlePrint = () => {
    if (!isUnlocked || selectedPages.length === 0) return;

    const prevTitle = document.title || DEFAULT_DOCUMENT_TITLE;
    document.title = buildPrintDocumentTitle(
      activeProject,
      studioProfile.companyName
    );

    const restoreTitle = () => {
      document.title = prevTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };
    window.addEventListener('afterprint', restoreTitle);
    window.print();
    window.setTimeout(restoreTitle, 1500);
  };

  const handleLockApp = () => {
    setSettingsOpen(false);
    setPrintPreviewOpen(false);
    setConfirmDeleteActiveOpen(false);
    setConfirmResetAllOpen(false);
    setToast(null);
    setIsUnlocked(false);
  };

  const navTabs: ReadonlyArray<{ id: ActiveTab; label: string }> = [
    { id: 'studio', label: 'Workspace' },
    { id: 'portfolio', label: 'Portfolio' },
    { id: 'ledger', label: 'Finance' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6F8] text-slate-900">
      {/* Hidden Backup File Input */}
      <input
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportBackup}
        className="hidden"
      />

      {/* Minimal Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5 shrink-0 min-w-0">
            <StudioLogo
              logoDataUrl={studioProfile.logoDataUrl}
              companyName={studioProfile.companyName}
              size="sm"
            />
            <span className="text-sm sm:text-base font-semibold tracking-tight text-slate-900 truncate">
              {studioProfile.companyName}
            </span>
          </div>

          {/* Primary Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden sm:flex items-center gap-6 h-full"
          >
            {navTabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative h-full inline-flex items-center text-[13.5px] transition-colors whitespace-nowrap ${
                    active
                      ? 'text-slate-900 font-semibold'
                      : 'text-slate-500 hover:text-slate-900 font-medium'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <span
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-900"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Single Organized Actions Dropdown Menu */}
          <div className="shrink-0">
            <DropdownMenu
              trigger={
                <>
                  <span>Actions</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                </>
              }
              triggerAriaLabel="Open workspace actions menu"
              triggerTestId="header-actions-menu-btn"
              menuWidthClass="w-60"
              sections={[
                {
                  id: 'documents',
                  heading: 'Documents',
                  items: [
                    {
                      id: 'print-preview',
                      label: 'Print / Save PDF',
                      icon: <Printer className="w-3.5 h-3.5" />,
                      onSelect: () => setPrintPreviewOpen(true),
                    },
                    {
                      id: 'download-invoice',
                      label: isExportingInvoice
                        ? 'Exporting Invoice...'
                        : 'Download Invoice (PDF)',
                      icon: <FileDown className="w-3.5 h-3.5" />,
                      disabled: isExportingInvoice,
                      onSelect: () => void handleDownloadInvoiceOnly(),
                    },
                  ],
                },
                {
                  id: 'project',
                  heading: 'Workspace',
                  items: [
                    {
                      id: 'new-project',
                      label: 'New Project',
                      icon: <FilePlus2 className="w-3.5 h-3.5" />,
                      onSelect: handleCreateNewProject,
                    },
                    {
                      id: 'clear-form',
                      label: 'Clear Form Fields',
                      icon: <RotateCcw className="w-3.5 h-3.5" />,
                      onSelect: handleResetCurrentDraft,
                    },
                    {
                      id: 'preferences',
                      label: 'Preferences',
                      icon: <Settings className="w-3.5 h-3.5" />,
                      onSelect: () => setSettingsOpen(true),
                    },
                  ],
                },
                {
                  id: 'data',
                  heading: 'Data & Session',
                  items: [
                    {
                      id: 'export-data',
                      label: 'Export Data',
                      icon: <Download className="w-3.5 h-3.5" />,
                      onSelect: handleExportBackup,
                    },
                    {
                      id: 'import-data',
                      label: 'Import Data',
                      icon: <Upload className="w-3.5 h-3.5" />,
                      onSelect: () => importInputRef.current?.click(),
                    },
                    {
                      id: 'lock-workspace',
                      label: 'Lock Workspace',
                      icon: <Lock className="w-3.5 h-3.5" />,
                      onSelect: handleLockApp,
                    },
                  ],
                },
                {
                  id: 'danger',
                  items: [
                    ...(isCurrentProjectSaved
                      ? [
                          {
                            id: 'delete-current-project',
                            label: 'Delete Current Project',
                            icon: <Trash2 className="w-3.5 h-3.5" />,
                            destructive: true,
                            onSelect: () => setConfirmDeleteActiveOpen(true),
                          },
                        ]
                      : []),
                    {
                      id: 'reset-all-data',
                      label: 'Clear All Data',
                      icon: <Trash2 className="w-3.5 h-3.5" />,
                      destructive: true,
                      onSelect: () => setConfirmResetAllOpen(true),
                    },
                  ],
                },
              ]}
            />
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <nav
          aria-label="Mobile navigation"
          className="sm:hidden flex items-center gap-1 px-4 pb-2 pt-1.5 border-t border-slate-100"
        >
          {navTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex-1 min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors text-center ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Dismissible Notification Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 max-w-[calc(100vw-2rem)] no-print"
        >
          <div
            className={`flex items-center gap-2.5 pl-3.5 pr-2 py-2 text-xs font-medium rounded-lg shadow-lg border ${
              toast.tone === 'error'
                ? 'bg-rose-950 text-white border-rose-800'
                : 'bg-slate-900 text-white border-slate-800'
            }`}
          >
            <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="p-1 text-slate-300 hover:text-white rounded transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Primary Workspace Content */}
      <main className="flex-1">
        {activeTab === 'studio' && (
          <DocumentStudioView
            project={activeProject}
            isSavedInDb={isCurrentProjectSaved}
            onChangeProject={setActiveProject}
            onSaveProject={handleSaveProjectToDatabase}
          />
        )}

        {activeTab === 'portfolio' && (
          <PortfolioView
            projects={projects}
            onLoadIntoStudio={handleLoadIntoStudio}
            onDeleteProject={handleDeleteProject}
            onDeleteAllProjects={handleDeleteAllProjects}
            onCreateNew={handleCreateNewProject}
          />
        )}

        {activeTab === 'ledger' && (
          <RevenueDashboardView
            projects={projects}
            onEditProject={handleLoadIntoStudio}
            onMarkPaid={handleMarkPaid}
            onDeleteProject={handleDeleteProject}
            onDeleteAllProjects={handleDeleteAllProjects}
            onCreateNew={handleCreateNewProject}
          />
        )}

        {/* Hidden print mount when printing directly while preview modal is closed */}
        {!printPreviewOpen && selectedPages.length > 0 && (
          <div className="hidden print:block print-only-root">
            <A4DocumentRenderer
              selectedPages={selectedPages}
              profile={studioProfile}
              project={activeProject}
              stampMarginMm={stampMarginMm}
            />
          </div>
        )}
      </main>

      {/* Dedicated Print Preview & PDF Export Modal */}
      <PrintPreviewModal
        open={printPreviewOpen}
        profile={studioProfile}
        project={activeProject}
        selectedPages={selectedPages}
        stampMarginMm={stampMarginMm}
        onChangeSelectedPages={setSelectedPages}
        onChangeStampMarginMm={setStampMarginMm}
        onPrint={handlePrint}
        onClose={() => setPrintPreviewOpen(false)}
        onNotify={showToast}
      />

      {/* Preferences Modal */}
      <StudioSettingsModal
        open={settingsOpen}
        profile={studioProfile}
        hasCustomPin={Boolean(customPinHash)}
        projectCount={projects.length}
        onClose={() => setSettingsOpen(false)}
        onSave={setStudioProfile}
        onUpdateCustomPin={handleUpdateCustomPin}
        onResetAllData={handleResetAllData}
      />

      {/* Confirm Delete Current Project */}
      <ConfirmModal
        open={confirmDeleteActiveOpen}
        title="Delete Project"
        description={`Remove "${
          activeProject.websiteName ||
          activeProject.businessName ||
          activeProject.id
        }" from your saved projects? This action cannot be undone.`}
        confirmLabel="Delete Project"
        onCancel={() => setConfirmDeleteActiveOpen(false)}
        onConfirm={() => {
          setConfirmDeleteActiveOpen(false);
          handleDeleteProject(activeProject.id);
        }}
      />

      {/* Confirm Clear All Data */}
      <ConfirmModal
        open={confirmResetAllOpen}
        title="Clear All Data"
        description={`Permanently delete all ${projects.length} saved ${
          projects.length === 1 ? 'project' : 'projects'
        }, portfolio entries, financial records, uploaded branding, and custom PIN settings. This action cannot be undone.`}
        confirmLabel="Clear All Data"
        onCancel={() => setConfirmResetAllOpen(false)}
        onConfirm={handleResetAllData}
      />
    </div>
  );
}
