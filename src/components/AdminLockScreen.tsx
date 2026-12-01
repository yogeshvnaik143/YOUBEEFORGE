import React, { useCallback, useEffect, useState } from 'react';
import { Delete, Lock, ShieldCheck } from 'lucide-react';
import type { StudioProfile } from '../types/studio';
import { verifyAdminPin } from '../utils/documents';
import { StudioLogo } from './StudioLogo';

interface AdminLockScreenProps {
  profile: StudioProfile;
  onUnlock: () => void;
}

const KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

export const AdminLockScreen: React.FC<AdminLockScreenProps> = ({
  profile,
  onUnlock,
}) => {
  const [pin, setPin] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);

  const triggerWrongPin = useCallback(() => {
    setErrorMessage('Incorrect PIN. Please enter the 4-digit admin PIN.');
    setShaking(true);
    window.setTimeout(() => {
      setShaking(false);
      setPin('');
    }, 420);
  }, []);

  const appendDigit = useCallback(
    (digit: string) => {
      if (shaking) return;
      setErrorMessage(null);
      setPin((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        if (next.length === 4) {
          if (verifyAdminPin(next)) {
            window.setTimeout(() => onUnlock(), 120);
          } else {
            window.setTimeout(() => triggerWrongPin(), 80);
          }
        }
        return next;
      });
    },
    [onUnlock, shaking, triggerWrongPin]
  );

  const handleBackspace = useCallback(() => {
    if (shaking) return;
    setErrorMessage(null);
    setPin((prev) => prev.slice(0, -1));
  }, [shaking]);

  const handleClear = useCallback(() => {
    if (shaking) return;
    setErrorMessage(null);
    setPin('');
  }, [shaking]);

  // Keyboard number input support
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'p') {
          event.preventDefault();
        }
        return;
      }

      if (/^[0-9]$/.test(event.key)) {
        event.preventDefault();
        appendDigit(event.key);
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        handleBackspace();
      } else if (event.key === 'Escape' || event.key === 'Delete') {
        event.preventDefault();
        handleClear();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendDigit, handleBackspace, handleClear]);

  return (
    <div
      className="min-h-screen w-full bg-[#F5F6F8] flex items-center justify-center p-4 no-print"
      data-testid="admin-lock-screen"
    >
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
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
            Enter your 4-digit studio PIN to unlock documents, billing, and client records.
          </p>
        </div>

        {/* Visual PIN Dots */}
        <div
          className={`mt-7 flex items-center justify-center gap-4 ${
            shaking ? 'animate-pin-shake' : ''
          }`}
          aria-label={`Entered ${pin.length} of 4 PIN digits`}
          data-testid="pin-dots"
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < pin.length;
            return (
              <span
                key={idx}
                className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-150 ${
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

        {/* Error feedback space */}
        <div className="h-6 mt-3 flex items-center justify-center">
          {errorMessage ? (
            <p
              role="alert"
              className="text-xs font-medium text-rose-700 text-center"
            >
              {errorMessage}
            </p>
          ) : (
            <p className="text-[11px] text-slate-400 inline-flex items-center gap-1">
              <Lock className="w-3 h-3" />
              Keyboard or keypad entry enabled
            </p>
          )}
        </div>

        {/* Numeric Keypad */}
        <div
          className="mt-4 grid grid-cols-3 gap-2.5"
          role="group"
          aria-label="PIN numeric keypad"
        >
          {KEYPAD_DIGITS.map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => appendDigit(digit)}
              className="h-12 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-900 hover:text-white hover:border-slate-900 active:scale-[0.98] font-mono text-base font-semibold text-slate-900 transition-all cursor-pointer"
            >
              {digit}
            </button>
          ))}

          <button
            type="button"
            onClick={handleClear}
            className="h-12 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-600 transition-colors cursor-pointer"
          >
            Clear
          </button>

          <button
            type="button"
            onClick={() => appendDigit('0')}
            className="h-12 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-900 hover:text-white hover:border-slate-900 active:scale-[0.98] font-mono text-base font-semibold text-slate-900 transition-all cursor-pointer"
          >
            0
          </button>

          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Backspace"
            className="h-12 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
          >
            <Delete className="w-4 h-4" />
          </button>
        </div>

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
