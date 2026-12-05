import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, Lock, Moon, Sun, X } from 'lucide-react';
import { YOUBEEFORGE_INFO } from '../../data/portalOptions';
import type { PortalThemeMode } from '../../types/portal';
import { StudioLogo } from '../StudioLogo';
import { AdminCommandCenter } from './AdminCommandCenter';
import { AdminPinGate } from './AdminPinGate';

interface AdminPortalAppProps {
  theme: PortalThemeMode;
  onToggleTheme: () => void;
}

interface ToastState {
  message: string;
  tone: 'success' | 'error';
}

export const AdminPortalApp: React.FC<AdminPortalAppProps> = ({
  theme,
  onToggleTheme,
}) => {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'error' = 'success') => {
      setToast({ message, tone });
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3400);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  if (!isUnlocked) {
    return (
      <AdminPinGate
        theme={theme}
        onToggleTheme={onToggleTheme}
        onUnlock={() => {
          setIsUnlocked(true);
          showToast('Admin Command Center unlocked.');
        }}
      />
    );
  }

  return (
    <div
      data-testid="admin-portal-app"
      className="portal-print-shell min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-black text-slate-900 dark:text-zinc-100"
    >
      {/* Standalone Admin Navbar: Brand + Theme Toggle + Lock Admin ONLY (Zero Client Links) */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-black/75 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <StudioLogo
              logoDataUrl={null}
              companyName={YOUBEEFORGE_INFO.studioName}
              size="sm"
            />
            <span className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white truncate">
              {YOUBEEFORGE_INFO.studioName} Admin
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              data-testid="admin-theme-toggle-btn"
              aria-label={
                theme === 'dark'
                  ? 'Switch to Light Mode'
                  : 'Switch to OLED Dark Mode'
              }
              className="h-9 px-2.5 sm:px-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 dark:bg-[#0D0D10] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-200 hover:border-amber-500/50 transition-colors"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="hidden sm:inline text-xs font-medium">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-slate-700" />
                  <span className="hidden sm:inline text-xs font-medium">OLED</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsUnlocked(false)}
              data-testid="admin-lock-btn"
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl bg-amber-500/12 border border-amber-500/40 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock Admin</span>
            </button>
          </div>
        </div>
      </header>

      <main className="portal-print-main flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
        <AdminCommandCenter onNotify={showToast} />
      </main>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-4 right-4 z-50 max-w-[calc(100vw-2rem)]"
        >
          <div
            className={`flex items-center gap-2.5 pl-3.5 pr-2 py-2.5 text-xs sm:text-sm font-medium rounded-xl shadow-2xl border ${
              toast.tone === 'error'
                ? 'bg-rose-950 text-white border-rose-800'
                : 'bg-slate-900 dark:bg-[#111114] text-white border-slate-800 dark:border-white/15'
            }`}
          >
            {toast.tone === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : (
              <Check className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="p-1 text-slate-300 hover:text-white rounded transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
