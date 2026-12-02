import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  Lock,
  Upload,
  X,
} from 'lucide-react';
import { A4DocumentRenderer } from './components/A4Documents';
import { AdminLockScreen } from './components/AdminLockScreen';
import { DocumentStudioView } from './components/DocumentStudioView';
import { PortfolioView } from './components/PortfolioView';
import { RevenueDashboardView } from './components/RevenueDashboardView';
import { StudioLogo } from './components/StudioLogo';
import { StudioSettingsModal } from './components/StudioSettingsModal';
import { createBlankProject } from './data/defaults';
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
  // Read initial projects from localStorage once per mount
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
  const [settingsOpen, setSettingsOpen] = useState(false);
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

  // Persist Studio Profile and surface quota errors if storage is full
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

  // Persist Projects and surface quota errors if storage is full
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

  // When locked, block workspace and render zero printable document DOM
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
      `Saved "${stamped.websiteName || stamped.businessName || stamped.id}" to database.`
    );
  };

  const handleCreateNewProject = () => {
    const nextId = generateProjectId(projects);
    setActiveProject(createBlankProject(nextId));
    setActiveTab('studio');
    showToast(`Started new project draft ${nextId}.`);
  };

  const handleLoadIntoStudio = (project: ProjectRecord) => {
    setActiveProject({ ...project });
    setActiveTab('studio');
    showToast(
      `Loaded "${project.websiteName || project.businessName}" into Document Studio.`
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
      `Deleted "${target?.websiteName || target?.businessName || projectId}" from database.`
    );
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
    showToast(`Exported backup (${projects.length} projects) as JSON.`);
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
      showToast('Could not read the selected backup file.', 'error');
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
          `Restored ${validation.payload.projects.length} projects and studio settings.`
        );
      } catch {
        showToast('Could not parse JSON backup file.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleUpdateCustomPin = (pinHash: string | null) => {
    if (pinHash) {
      const res = saveCustomPinHash(pinHash);
      if (!res.ok && res.error) {
        showToast(res.error, 'error');
        return;
      }
      setCustomPinHash(pinHash);
      showToast('Updated Admin Lock Screen PIN.');
    } else {
      clearCustomPinHash();
      setCustomPinHash(null);
      showToast('Reset Admin Lock Screen PIN to default.');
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
    setToast(null);
    setIsUnlocked(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6F8] text-slate-900">
      {/* Top Navigation Bar (Hidden on Print) */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 no-print">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-2 shrink-0 min-w-0">
            <StudioLogo
              logoDataUrl={studioProfile.logoDataUrl}
              companyName={studioProfile.companyName}
              size="sm"
            />
            <span className="text-sm sm:text-base font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
              {studioProfile.companyName}
            </span>
          </div>

          {/* Zone 2: Primary Navigation Tabs */}
          <nav
            aria-label="Primary studio sections"
            className="hidden xl:flex items-center gap-6 h-full"
          >
            {(
              [
                { id: 'studio', label: '20-Page Document & Billing Studio' },
                { id: 'portfolio', label: 'Portfolio Showcase' },
                { id: 'ledger', label: 'Revenue & Client Ledger' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative h-full inline-flex items-center text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-slate-900 font-semibold'
                      : 'text-slate-500 hover:text-slate-900'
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

          {/* Zone 3: Backup & Lock Actions (Compact & zero-clip at 360px) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportBackup}
              aria-label="Export Backup (.json)"
              title="Export Backup (.json)"
              className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center gap-1.5 px-2 sm:px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">Export (.json)</span>
            </button>

            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportBackup}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              aria-label="Import Backup (.json)"
              title="Import Backup (.json)"
              className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center gap-1.5 px-2 sm:px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">Import (.json)</span>
            </button>

            <button
              type="button"
              onClick={handleLockApp}
              aria-label="Lock App"
              title="Lock App"
              className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Lock App</span>
            </button>
          </div>
        </div>

        {/* Compact Tablet/Mobile Tab Strip */}
        <nav
          aria-label="Compact studio navigation"
          className="xl:hidden flex items-center gap-1 px-3 sm:px-4 pb-2 overflow-x-auto border-t border-slate-100 pt-2"
        >
          {(
            [
              { id: 'studio', label: '20-Page Document & Billing Studio' },
              { id: 'portfolio', label: 'Portfolio Showcase' },
              { id: 'ledger', label: 'Revenue & Client Ledger' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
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

      {/* Dismissible Feedback Toast */}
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

      {/* Main Content Workspace */}
      <main className="flex-1">
        {activeTab === 'studio' && (
          <DocumentStudioView
            profile={studioProfile}
            project={activeProject}
            isSavedInDb={isCurrentProjectSaved}
            selectedPages={selectedPages}
            stampMarginMm={stampMarginMm}
            onChangeProject={setActiveProject}
            onChangeSelectedPages={setSelectedPages}
            onChangeStampMarginMm={setStampMarginMm}
            onSaveProject={handleSaveProjectToDatabase}
            onCreateNewProject={handleCreateNewProject}
            onOpenStudioSettings={() => setSettingsOpen(true)}
            onPrint={handlePrint}
          />
        )}

        {activeTab === 'portfolio' && (
          <PortfolioView
            projects={projects}
            onLoadIntoStudio={handleLoadIntoStudio}
            onDeleteProject={handleDeleteProject}
            onCreateNew={handleCreateNewProject}
          />
        )}

        {activeTab === 'ledger' && (
          <RevenueDashboardView
            projects={projects}
            onEditProject={handleLoadIntoStudio}
            onMarkPaid={handleMarkPaid}
            onDeleteProject={handleDeleteProject}
            onCreateNew={handleCreateNewProject}
          />
        )}

        {/* Print fallback if user prints while viewing Portfolio or Ledger */}
        {activeTab !== 'studio' && selectedPages.length > 0 && (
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

      {/* Studio Settings, Branding & Security Modal */}
      <StudioSettingsModal
        open={settingsOpen}
        profile={studioProfile}
        hasCustomPin={Boolean(customPinHash)}
        onClose={() => setSettingsOpen(false)}
        onSave={setStudioProfile}
        onUpdateCustomPin={handleUpdateCustomPin}
      />
    </div>
  );
}
