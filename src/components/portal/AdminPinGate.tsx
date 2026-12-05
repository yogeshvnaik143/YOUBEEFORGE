import React, { useCallback, useEffect, useState } from 'react';
import { Delete, Lock, Moon, ShieldCheck, Sun } from 'lucide-react';
import { YOUBEEFORGE_INFO } from '../../data/portalOptions';
import type { PortalThemeMode } from '../../types/portal';
import { verifyAdminPinWithOverride } from '../../utils/documents';
import { StudioLogo } from '../StudioLogo';

interface AdminPinGateProps {
  theme: PortalThemeMode;
  customPinHash?: string | null;
  logoDataUrl?: string | null;
  companyName?: string;
  onToggleTheme: () => void;
  onUnlock: (verifiedPin: string) => void;
}

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['C', '0', '⌫'],
] as const;

export const AdminPinGate: React.FC<AdminPinGateProps> = ({
  theme,
  customPinHash = null,
  logoDataUrl = null,
  companyName = YOUBEEFORGE_INFO.studioName,
  onToggleTheme,
  onUnlock,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleDigit = useCallback(
    (digit: string) => {
      if (error) setError(false);
      setPin((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        if (next.length === 4) {
          void verifyAdminPinWithOverride(next, customPinHash).then((ok) => {
            if (ok) {
              window.setTimeout(() => onUnlock(next), 90);
            } else {
              setError(true);
              window.setTimeout(() => setPin(''), 420);
            }
          });
        }
        return next;
      });
    },
    [customPinHash, error, onUnlock]
  );

  const handleBackspace = useCallback(() => {
    setError(false);
    setPin((prev) => prev.slice(0, -1));
  }, []);

  const handleClear = useCallback(() => {
    setError(false);
    setPin('');
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDigit, handleBackspace, handleClear]);

  return (
    <div
      data-testid="admin-pin-gate"
      className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-black text-slate-900 dark:text-zinc-100 oled-hero-ambient"
    >
      {/* Minimal Standalone Admin Top Bar */}
      <header className="w-full border-b border-slate-200/80 dark:border-white/[0.08] bg-white/75 dark:bg-black/70 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <StudioLogo
              logoDataUrl={logoDataUrl}
              companyName={companyName}
              size="sm"
            />
            <span className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white">
              {companyName}
            </span>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
              Admin
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            data-testid="admin-theme-toggle-btn"
            aria-label={
              theme === 'dark' ? 'Switch to Light Mode' : 'Switch to OLED Dark Mode'
            }
            className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-[#0D0D10] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-200 hover:border-amber-500/50 transition-colors"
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
        </div>
      </header>

      {/* Centered PIN Pad */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-sm oled-card rounded-3xl p-6 sm:p-7 shadow-2xl">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-500 flex items-center justify-center mx-auto mb-3.5 shadow-[0_0_24px_rgba(245,158,11,0.16)]">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Admin Access
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
              Enter 4-digit security PIN
            </p>
          </div>

          {/* 4-Dot Masked PIN Display */}
          <div
            data-testid="admin-pin-dots"
            className={`flex items-center justify-center gap-4 mb-5 ${
              error ? 'animate-pin-shake' : ''
            }`}
          >
            {[0, 1, 2, 3].map((idx) => {
              const filled = idx < pin.length;
              return (
                <div
                  key={idx}
                  className={`w-3.5 h-3.5 rounded-full border transition-all duration-150 ${
                    error
                      ? 'border-rose-500 bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.6)]'
                      : filled
                      ? 'border-amber-400 bg-amber-400 scale-110 shadow-[0_0_12px_rgba(245,158,11,0.6)]'
                      : 'border-slate-300 dark:border-white/20 bg-transparent'
                  }`}
                />
              );
            })}
          </div>

          <div className="h-5 text-center mb-3">
            {error && (
              <span
                data-testid="admin-pin-error"
                className="font-mono text-xs text-rose-500 font-medium"
              >
                Invalid PIN
              </span>
            )}
          </div>

          {/* JetBrains Mono Numeric Keypad */}
          <div className="grid grid-cols-3 gap-2.5">
            {KEYPAD_ROWS.flat().map((key) => {
              if (key === 'C') {
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={handleClear}
                    className="h-14 rounded-2xl bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/40 font-mono text-xs font-semibold text-slate-600 dark:text-zinc-400 active:scale-95 transition-all"
                  >
                    CLR
                  </button>
                );
              }
              if (key === '⌫') {
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={handleBackspace}
                    aria-label="Backspace"
                    className="h-14 rounded-2xl bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/40 flex items-center justify-center text-slate-700 dark:text-zinc-300 active:scale-95 transition-all"
                  >
                    <Delete className="w-5 h-5" />
                  </button>
                );
              }
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleDigit(key)}
                  data-testid={`pin-key-${key}`}
                  className="h-14 rounded-2xl bg-slate-50 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/60 hover:bg-amber-500/5 font-mono text-xl font-semibold text-slate-900 dark:text-white active:scale-95 transition-all tabular-nums"
                >
                  {key}
                </button>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-center gap-1.5 text-[11px] font-mono text-slate-400 dark:text-zinc-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>{companyName} Command Center</span>
          </div>
        </div>
      </main>
    </div>
  );
};
