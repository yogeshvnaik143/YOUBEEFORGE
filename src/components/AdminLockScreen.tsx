import React, { useCallback, useEffect, useState } from 'react';
import { Delete, Moon, ShieldCheck, Sun } from 'lucide-react';
import type { StudioProfile, ThemeMode } from '../types/studio';
import { verifyAdminPinWithOverride } from '../utils/documents';
import { StudioLogo } from './StudioLogo';

interface AdminLockScreenProps {
  profile: StudioProfile;
  customPinHash: string | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onUnlock: () => void;
}

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'DEL'] as const;

export const AdminLockScreen: React.FC<AdminLockScreenProps> = ({
  profile,
  customPinHash,
  theme,
  onToggleTheme,
  onUnlock,
}) => {
  const [pin, setPin] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const triggerWrongPin = useCallback((message?: string) => {
    setErrorMessage(message || 'Incorrect PIN. Enter your 4-digit studio PIN.');
    setShaking(true);
    window.setTimeout(() => {
      setShaking(false);
      setPin('');
      setVerifying(false);
    }, 420);
  }, []);

  const verifyPinValue = useCallback(
    async (candidate: string) => {
      setVerifying(true);
      const ok = await verifyAdminPinWithOverride(candidate, customPinHash);
      if (ok) {
        window.setTimeout(() => onUnlock(), 80);
      } else {
        window.setTimeout(() => triggerWrongPin(), 80);
      }
    },
    [customPinHash, onUnlock, triggerWrongPin]
  );

  const appendDigit = useCallback(
    (digit: string) => {
      if (shaking || verifying) return;
      setErrorMessage(null);
      setPin((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        if (next.length === 4) {
          void verifyPinValue(next);
        }
        return next;
      });
    },
    [shaking, verifying, verifyPinValue]
  );

  const handleBackspace = useCallback(() => {
    if (shaking || verifying) return;
    setErrorMessage(null);
    setPin((prev) => prev.slice(0, -1));
  }, [shaking, verifying]);

  const handleClear = useCallback(() => {
    if (shaking || verifying) return;
    setErrorMessage(null);
    setPin('');
  }, [shaking, verifying]);

  // Support keyboard digit entry, Backspace, Escape, and block Ctrl/Cmd+P while locked
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'p') {
        event.preventDefault();
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (/^[0-9]$/.test(event.key)) {
        event.preventDefault();
        appendDigit(event.key);
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        handleBackspace();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        handleClear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendDigit, handleBackspace, handleClear]);

  return (
    <div
      className="min-h-screen w-full bg-[#F5F6F8] dark:bg-black text-slate-900 dark:text-zinc-100 flex items-center justify-center p-4 no-print relative"
      data-testid="admin-lock-screen"
    >
      {/* Theme Toggle in Top Right */}
      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to OLED Dark Mode'}
        className="fixed top-4 right-4 min-h-[40px] min-w-[40px] inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] text-slate-700 dark:text-zinc-300 hover:border-amber-500/60 transition-colors"
      >
        {theme === 'dark' ? (
          <>
            <Sun className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Light Mode</span>
          </>
        ) : (
          <>
            <Moon className="w-4 h-4 text-slate-700" />
            <span className="hidden sm:inline">OLED Dark</span>
          </>
        )}
      </button>

      <div className="w-full max-w-sm bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl p-6 sm:p-8 shadow-sm dark:shadow-none">
        {/* Studio Brand Header */}
        <div className="flex flex-col items-center text-center">
          <StudioLogo
            logoDataUrl={profile.logoDataUrl}
            companyName={profile.companyName}
            size="lg"
          />
          <h1 className="mt-4 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            {profile.companyName} Studio
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            Enter your 4-digit admin PIN via keypad or keyboard.
          </p>
        </div>

        {/* 4-Digit PIN Progress Dots */}
        <div
          className={`mt-6 flex items-center justify-center gap-4 ${shaking ? 'animate-pin-shake' : ''}`}
          aria-label={`PIN digits entered: ${pin.length} of 4`}
          data-testid="pin-dots"
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < pin.length;
            return (
              <div
                key={idx}
                className={`w-11 h-12 rounded-xl border flex items-center justify-center transition-all duration-150 ${
                  errorMessage
                    ? 'border-rose-500 bg-rose-500/10'
                    : filled
                    ? 'border-amber-500 bg-amber-500/15'
                    : 'border-slate-200 dark:border-[#1F1F1F] bg-slate-50 dark:bg-[#121212]'
                }`}
              >
                <span
                  className={`w-3 h-3 rounded-full transition-transform duration-150 ${
                    errorMessage
                      ? 'bg-rose-500 scale-100'
                      : filled
                      ? 'bg-amber-500 scale-100'
                      : 'bg-slate-300 dark:bg-zinc-700 scale-75'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Hidden accessible keyboard input for mobile virtual keypads & Playwright compatibility */}
        <input
          type="password"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          value={pin}
          onChange={(e) => {
            if (shaking || verifying) return;
            const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 4);
            setErrorMessage(null);
            setPin(digitsOnly);
            if (digitsOnly.length === 4) {
              void verifyPinValue(digitsOnly);
            }
          }}
          aria-label="4-digit Admin PIN"
          data-testid="admin-pin-input"
          className="sr-only"
        />

        <div className="min-h-[22px] mt-3 text-center">
          {errorMessage ? (
            <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {errorMessage}
            </p>
          ) : verifying ? (
            <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
              Verifying credentials...
            </p>
          ) : null}
        </div>

        {/* On-Screen Numeric Keypad */}
        <div className="mt-3 grid grid-cols-3 gap-2.5" role="group" aria-label="PIN numeric keypad">
          {KEYPAD_KEYS.map((key) => {
            if (key === 'CLR') {
              return (
                <button
                  key={key}
                  type="button"
                  onClick={handleClear}
                  disabled={verifying}
                  className="min-h-[50px] rounded-xl text-xs font-semibold tracking-wider text-slate-600 dark:text-zinc-400 bg-slate-100 dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-zinc-700 active:scale-[0.98] transition-all"
                >
                  Clear
                </button>
              );
            }
            if (key === 'DEL') {
              return (
                <button
                  key={key}
                  type="button"
                  onClick={handleBackspace}
                  disabled={verifying}
                  aria-label="Delete last digit"
                  className="min-h-[50px] rounded-xl flex items-center justify-center text-slate-600 dark:text-zinc-400 bg-slate-100 dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-zinc-700 active:scale-[0.98] transition-all"
                >
                  <Delete className="w-4 h-4" />
                </button>
              );
            }
            return (
              <button
                key={key}
                type="button"
                onClick={() => appendDigit(key)}
                disabled={verifying}
                data-testid={`pin-key-${key}`}
                className="min-h-[50px] rounded-xl font-mono text-lg font-semibold text-slate-900 dark:text-white bg-slate-50 dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] hover:border-amber-500/70 hover:bg-amber-500/10 active:scale-[0.97] transition-all tabular-nums"
              >
                {key}
              </button>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-[#1F1F1F] flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
            Protected Access
          </span>
          <span className="font-mono text-slate-600 dark:text-zinc-400">
            {profile.authorizedSignatory}
          </span>
        </div>
      </div>
    </div>
  );
};
