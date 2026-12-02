import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import type { StudioProfile } from '../types/studio';
import { verifyAdminPinWithOverride } from '../utils/documents';
import { StudioLogo } from './StudioLogo';

interface AdminLockScreenProps {
  profile: StudioProfile;
  customPinHash: string | null;
  onUnlock: () => void;
}

export const AdminLockScreen: React.FC<AdminLockScreenProps> = ({
  profile,
  customPinHash,
  onUnlock,
}) => {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Prevent Cmd/Ctrl+P printing while locked
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'p') {
        event.preventDefault();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const triggerWrongPin = useCallback((message?: string) => {
    setErrorMessage(
      message || 'Incorrect PIN. Please enter your 4-digit admin PIN.'
    );
    setShaking(true);
    window.setTimeout(() => {
      setShaking(false);
      setPin('');
      setVerifying(false);
      inputRef.current?.focus();
    }, 420);
  }, []);

  const verifyPinValue = useCallback(
    async (candidate: string) => {
      if (candidate.length !== 4) {
        triggerWrongPin('Please enter all 4 digits of your admin PIN.');
        return;
      }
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

  const handlePinChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (shaking || verifying) return;
    const digitsOnly = event.target.value.replace(/\D/g, '').slice(0, 4);
    setErrorMessage(null);
    setPin(digitsOnly);

    if (digitsOnly.length === 4) {
      void verifyPinValue(digitsOnly);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (shaking || verifying) return;
    void verifyPinValue(pin);
  };

  return (
    <div
      className="min-h-screen w-full bg-[#F5F6F8] flex items-center justify-center p-4 no-print"
      data-testid="admin-lock-screen"
    >
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-7 sm:p-8 shadow-sm">
        {/* Studio Brand Header */}
        <div className="flex flex-col items-center text-center">
          <StudioLogo
            logoDataUrl={profile.logoDataUrl}
            companyName={profile.companyName}
            size="lg"
          />
          <h1 className="mt-4 text-xl font-bold tracking-tight text-slate-900">
            {profile.companyName} Admin
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Enter your 4-digit studio PIN to access documents, billing, and client records.
          </p>
        </div>

        {/* Clean PIN Input Form (No On-Screen Keypad) */}
        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          <div className={shaking ? 'animate-pin-shake' : ''}>
            <label
              htmlFor="admin-pin-input"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Admin PIN
            </label>
            <div className="relative">
              <span
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              >
                <Lock className="w-4 h-4" />
              </span>
              <input
                ref={inputRef}
                id="admin-pin-input"
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                autoComplete="current-password"
                value={pin}
                onChange={handlePinChange}
                disabled={verifying}
                placeholder="••••"
                aria-label="4-digit Admin PIN"
                aria-invalid={Boolean(errorMessage)}
                data-testid="admin-pin-input"
                className={`w-full min-h-[46px] pl-10 pr-11 py-2.5 text-center font-mono text-xl tracking-[0.55em] rounded-xl border bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 transition-colors ${
                  errorMessage
                    ? 'border-rose-500 text-rose-900 focus:border-rose-600 focus:ring-rose-500/15'
                    : 'border-slate-300 text-slate-900 focus:border-slate-900 focus:ring-slate-900/10'
                }`}
              />
              <button
                type="button"
                onClick={() => {
                  setShowPin((prev) => !prev);
                  inputRef.current?.focus();
                }}
                aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[34px] min-h-[34px] flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
              >
                {showPin ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Visual PIN Progress Dots */}
          <div
            className="flex items-center justify-center gap-3 pt-0.5"
            aria-hidden="true"
            data-testid="pin-dots"
          >
            {[0, 1, 2, 3].map((idx) => {
              const filled = idx < pin.length;
              return (
                <span
                  key={idx}
                  className={`w-2.5 h-2.5 rounded-full border transition-all duration-150 ${
                    errorMessage
                      ? 'border-rose-600 bg-rose-600/20'
                      : filled
                      ? 'border-slate-900 bg-slate-900 scale-110'
                      : 'border-slate-300 bg-white'
                  }`}
                />
              );
            })}
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="text-xs font-medium text-rose-700 text-center"
            >
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={verifying || pin.length < 4}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed rounded-xl transition-colors"
          >
            <span>{verifying ? 'Verifying...' : 'Unlock Workspace'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
            Protected Workspace
          </span>
          <span>{profile.authorizedSignatory}</span>
        </div>
      </div>
    </div>
  );
};
