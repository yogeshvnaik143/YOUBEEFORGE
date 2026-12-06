import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Delete,
  Grid3X3,
  Loader2,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { YOUBEEFORGE_INFO } from '../../data/portalOptions';
import type { PortalThemeMode } from '../../types/portal';
import { verifyAdminPinOnServer } from '../../utils/cloudSync';
import { verifyAdminPinWithOverride } from '../../utils/documents';
import { StudioLogo } from '../StudioLogo';

interface AdminPinGateProps {
  theme: PortalThemeMode;
  customPinHash?: string | null;
  logoDataUrl?: string | null;
  companyName?: string;
  onToggleTheme: () => void;
  onUnlock: (
    verifiedPin: string,
    meta?: { hasCustomPin?: boolean; storage?: string }
  ) => void;
}

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['C', '0', '⌫'],
] as const;

function detectTouchMobileEnvironment(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }
  const ua = navigator.userAgent || '';
  const mobileUa = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    ua
  );
  if (mobileUa) return true;

  const coarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const smallTouchViewport =
    (navigator.maxTouchPoints || 0) > 0 && window.innerWidth < 1024;
  return coarsePointer || smallTouchViewport;
}

export const AdminPinGate: React.FC<AdminPinGateProps> = ({
  theme,
  customPinHash = null,
  logoDataUrl = null,
  companyName = YOUBEEFORGE_INFO.studioName,
  onToggleTheme,
  onUnlock,
}) => {
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(() =>
    detectTouchMobileEnvironment()
  );
  const [showDesktopKeypad, setShowDesktopKeypad] = useState(false);
  const [pin, setPin] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [welcoming, setWelcoming] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const verifySeqRef = useRef(0);

  useEffect(() => {
    const syncDeviceMode = () => {
      setIsTouchDevice(detectTouchMobileEnvironment());
    };
    window.addEventListener('resize', syncDeviceMode);
    return () => window.removeEventListener('resize', syncDeviceMode);
  }, []);

  useEffect(() => {
    if (!isTouchDevice && !welcoming) {
      inputRef.current?.focus();
    }
  }, [isTouchDevice, welcoming]);

  const keypadVisible = isTouchDevice || showDesktopKeypad;

  const triggerWelcomeAndUnlock = useCallback(
    (
      verifiedPin: string,
      meta?: { hasCustomPin?: boolean; storage?: string }
    ) => {
      setWelcoming(true);
      const prefersReduced =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const durationMs = prefersReduced ? 260 : 1050;
      window.setTimeout(() => {
        onUnlock(verifiedPin, meta);
      }, durationMs);
    },
    [onUnlock]
  );

  const verifyCandidatePin = useCallback(
    async (candidate: string, explicitSubmit: boolean) => {
      const clean = candidate.trim();
      if (clean.length < 4 || clean.length > 6) {
        if (explicitSubmit) {
          setErrorMessage('Enter a 4 to 6 digit security PIN.');
        }
        return;
      }

      const seq = ++verifySeqRef.current;
      setVerifying(true);
      setErrorMessage(null);

      const serverResult = await verifyAdminPinOnServer(clean);
      if (seq !== verifySeqRef.current) return;

      if (serverResult.ok) {
        setVerifying(false);
        triggerWelcomeAndUnlock(clean, {
          hasCustomPin: serverResult.hasCustomPin,
          storage: serverResult.storage,
        });
        return;
      }

      if (serverResult.offline) {
        const localOk = await verifyAdminPinWithOverride(clean, customPinHash);
        if (seq !== verifySeqRef.current) return;
        if (localOk) {
          setVerifying(false);
          triggerWelcomeAndUnlock(clean);
          return;
        }
      }

      setVerifying(false);

      // Only show error immediately on explicit submit or when max 6 digits entered
      // so 5–6 digit PIN holders can continue typing past digit 4 seamlessly.
      if (explicitSubmit || clean.length >= 6) {
        setErrorMessage('Invalid security PIN.');
        window.setTimeout(() => {
          setPin('');
          inputRef.current?.focus();
        }, 420);
      }
    },
    [customPinHash, triggerWelcomeAndUnlock]
  );

  const handlePinChange = useCallback(
    (nextRaw: string) => {
      if (welcoming) return;
      const digits = nextRaw.replace(/\D/g, '').slice(0, 6);
      setErrorMessage(null);
      setPin(digits);
      if (digits.length >= 4) {
        void verifyCandidatePin(digits, false);
      }
    },
    [verifyCandidatePin, welcoming]
  );

  const handleDigit = useCallback(
    (digit: string) => {
      if (welcoming || pin.length >= 6) return;
      handlePinChange(pin + digit);
    },
    [handlePinChange, pin, welcoming]
  );

  const handleBackspace = useCallback(() => {
    if (welcoming) return;
    setErrorMessage(null);
    setPin((prev) => prev.slice(0, -1));
  }, [welcoming]);

  const handleClear = useCallback(() => {
    if (welcoming) return;
    setErrorMessage(null);
    setPin('');
    inputRef.current?.focus();
  }, [welcoming]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (welcoming || verifying) return;
    void verifyCandidatePin(pin, true);
  };

  useEffect(() => {
    if (welcoming) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInputFocused = target?.tagName === 'INPUT';
      if (isInputFocused) return;

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      } else if (e.key === 'Enter' && pin.length >= 4) {
        e.preventDefault();
        void verifyCandidatePin(pin, true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBackspace, handleClear, handleDigit, pin, verifyCandidatePin, welcoming]);

  if (welcoming) {
    return (
      <div
        data-testid="admin-welcome-transition"
        className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-black text-slate-900 dark:text-zinc-100 oled-hero-ambient overflow-hidden px-6"
      >
        <div className="w-full max-w-md flex flex-col items-center justify-center text-center">
          <div className="w-full flex items-center justify-center gap-4 sm:gap-6">
            <div className="flex-1 flex flex-col gap-1.5 items-end animate-ybf-line-left">
              <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-amber-500/70 to-amber-400" />
              <div className="h-[1px] w-2/3 bg-gradient-to-r from-transparent to-slate-400/60 dark:to-white/30" />
            </div>

            <div className="shrink-0 animate-ybf-emblem flex flex-col items-center">
              <div className="p-3 rounded-2xl bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] shadow-xl">
                <StudioLogo
                  logoDataUrl={logoDataUrl}
                  companyName={companyName}
                  size="lg"
                />
              </div>
            </div>

            <div className="flex-1 flex flex-col gap-1.5 items-start animate-ybf-line-right">
              <div className="h-[1px] w-full bg-gradient-to-l from-transparent via-amber-500/70 to-amber-400" />
              <div className="h-[1px] w-2/3 bg-gradient-to-l from-transparent to-slate-400/60 dark:to-white/30" />
            </div>
          </div>

          <div className="mt-5 animate-ybf-welcome-badge">
            <div className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {companyName}
            </div>
            <div
              data-testid="admin-welcome-badge"
              className="mt-2 inline-flex items-center gap-2 px-3.5 py-1 rounded-lg bg-amber-500/12 border border-amber-500/35 text-xs font-medium text-amber-700 dark:text-amber-300"
            >
              <span>Welcome, Yogesh</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
            <span className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              {companyName}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            data-testid="admin-theme-toggle-btn"
            aria-label={
              theme === 'dark'
                ? 'Switch to Studio Light Mode'
                : 'Switch to OLED Dark Mode'
            }
            className="h-9 w-9 inline-flex items-center justify-center rounded-xl bg-slate-100 dark:bg-[#0D0D10] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-200 hover:border-amber-500/50 transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>
        </div>
      </header>

      {/* Centered Security Gate */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-sm oled-card rounded-2xl p-6 sm:p-7 shadow-2xl">
          <div className="text-center mb-5">
            <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-500 flex items-center justify-center mx-auto mb-3">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Executive Authentication
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
              Enter Security PIN
            </p>
          </div>

          {/* Masked PIN Input + Desktop Compact Keypad Toggle */}
          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <div
              className={`flex items-center gap-2 ${
                errorMessage ? 'animate-pin-shake' : ''
              }`}
            >
              <div className="relative flex-1">
                <label htmlFor="admin-pin-input" className="sr-only">
                  Security PIN
                </label>
                <input
                  ref={inputRef}
                  id="admin-pin-input"
                  data-testid="admin-pin-input"
                  type="password"
                  inputMode="numeric"
                  autoComplete="current-password"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => handlePinChange(e.target.value)}
                  placeholder="••••"
                  readOnly={isTouchDevice}
                  className={`w-full h-12 px-4 text-center font-mono text-lg tracking-[0.45em] rounded-xl bg-slate-50 dark:bg-[#111114] border transition-colors focus:outline-none ${
                    errorMessage
                      ? 'border-rose-500 text-rose-600 dark:text-rose-400'
                      : 'border-slate-200 dark:border-white/[0.12] text-slate-900 dark:text-white focus:border-amber-500'
                  }`}
                />
              </div>

              {!isTouchDevice && (
                <button
                  type="button"
                  onClick={() => setShowDesktopKeypad((prev) => !prev)}
                  data-testid="toggle-keypad-btn"
                  aria-label={
                    showDesktopKeypad
                      ? 'Hide on-screen keypad'
                      : 'Show on-screen keypad'
                  }
                  aria-pressed={showDesktopKeypad}
                  title={
                    showDesktopKeypad
                      ? 'Hide on-screen keypad'
                      : 'Toggle on-screen keypad'
                  }
                  className={`h-12 w-12 shrink-0 inline-flex items-center justify-center rounded-xl border transition-colors ${
                    showDesktopKeypad
                      ? 'bg-amber-500/15 border-amber-500/50 text-amber-600 dark:text-amber-400'
                      : 'bg-slate-50 dark:bg-[#111114] border-slate-200 dark:border-white/[0.1] text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:border-amber-500/40'
                  }`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Masked Progress Dots (4–6 slots) */}
            <div
              data-testid="admin-pin-dots"
              className="flex items-center justify-center gap-3 pt-1"
            >
              {Array.from({ length: Math.max(4, pin.length) }).map((_, idx) => {
                const filled = idx < pin.length;
                return (
                  <div
                    key={idx}
                    className={`w-2.5 h-2.5 rounded-full border transition-all duration-150 ${
                      errorMessage
                        ? 'border-rose-500 bg-rose-500'
                        : filled
                        ? 'border-amber-400 bg-amber-400 scale-110'
                        : 'border-slate-300 dark:border-white/20 bg-transparent'
                    }`}
                  />
                );
              })}
            </div>

            <div className="h-5 text-center">
              {errorMessage ? (
                <span
                  data-testid="admin-pin-error"
                  role="alert"
                  className="font-mono text-xs text-rose-500 font-medium"
                >
                  {errorMessage}
                </span>
              ) : verifying ? (
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-amber-500">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Verifying credentials
                </span>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={verifying || pin.length < 4}
              data-testid="admin-pin-submit-btn"
              className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-45 text-black text-xs font-semibold transition-colors"
            >
              <span>Unlock Console</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Device-Adaptive On-Screen Numeric Keypad */}
          {keypadVisible && (
            <div
              data-testid="admin-onscreen-keypad"
              className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-200 dark:border-white/[0.08]"
            >
              {KEYPAD_ROWS.flat().map((key) => {
                if (key === 'C') {
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={handleClear}
                      className="h-12 rounded-xl bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/40 font-mono text-xs font-semibold text-slate-600 dark:text-zinc-400 active:scale-95 transition-all"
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
                      className="h-12 rounded-xl bg-slate-100 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/40 flex items-center justify-center text-slate-700 dark:text-zinc-300 active:scale-95 transition-all"
                    >
                      <Delete className="w-4 h-4" />
                    </button>
                  );
                }
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleDigit(key)}
                    data-testid={`pin-key-${key}`}
                    className="h-12 rounded-xl bg-slate-50 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/60 hover:bg-amber-500/5 font-mono text-lg font-semibold text-slate-900 dark:text-white active:scale-95 transition-all tabular-nums"
                  >
                    {key}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-center gap-1.5 text-[11px] font-mono text-slate-400 dark:text-zinc-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>{companyName} Console</span>
          </div>
        </div>
      </main>
    </div>
  );
};
