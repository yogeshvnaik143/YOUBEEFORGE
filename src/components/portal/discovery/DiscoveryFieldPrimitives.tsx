import React from 'react';
import { AlertCircle, Check } from 'lucide-react';
import type { GlossaryTermKey } from '../../../types/discovery';
import { GlossaryTooltip } from '../GlossaryTooltip';

export const FIELD_INPUT_CLASS =
  'w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-black text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 border border-slate-300 dark:border-white/[0.11] rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all';

export const FIELD_INPUT_ERROR_CLASS =
  'border-rose-500 dark:border-rose-500 focus:border-rose-500 focus:ring-rose-500/20';

export const FIELD_TEXTAREA_CLASS = `${FIELD_INPUT_CLASS} resize-y leading-relaxed`;

interface FieldLabelProps {
  htmlFor?: string;
  label: string;
  required?: boolean;
  optionalTag?: boolean;
  optional?: boolean;
  helperText?: string;
  hint?: string;
  glossaryTerm?: GlossaryTermKey;
}

export const FieldLabel: React.FC<FieldLabelProps> = ({
  htmlFor,
  label,
  required,
  optionalTag,
  optional,
  helperText,
  hint,
  glossaryTerm,
}) => {
  const showOptional = Boolean(optionalTag || optional);
  const resolvedHelper = helperText ?? hint;
  return (
    <div className="mb-1.5">
      <div className="flex items-center gap-1.5 flex-wrap">
        <label
          htmlFor={htmlFor}
          className="text-xs sm:text-[13px] font-semibold text-slate-800 dark:text-zinc-200"
        >
          {label}
          {required && (
            <span className="text-amber-500 ml-0.5" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {showOptional && (
          <span className="text-[11px] font-normal text-slate-400 dark:text-zinc-500">
            Optional
          </span>
        )}
        {glossaryTerm && <GlossaryTooltip term={glossaryTerm} />}
      </div>
      {resolvedHelper && (
        <p className="text-[11.5px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug">
          {resolvedHelper}
        </p>
      )}
    </div>
  );
};

interface InlineErrorProps {
  message?: string;
  id?: string;
}

export const InlineFieldError: React.FC<InlineErrorProps> = ({
  message,
  id,
}) => {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 inline-flex items-start gap-1.5 text-xs text-rose-600 dark:text-rose-400 leading-snug"
    >
      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
};

const GRID_COLUMNS_MAP: Record<1 | 2 | 3 | 4, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
};

interface SingleSelectCardGridProps<T extends string> {
  options: ReadonlyArray<{ id: T; label: string; description?: string }>;
  value: T | '';
  onChange: (value: T) => void;
  columns?: 1 | 2 | 3 | 4;
  columnsClass?: string;
  testIdPrefix?: string;
}

export function SingleSelectCardGrid<T extends string>({
  options,
  value,
  onChange,
  columns,
  columnsClass,
  testIdPrefix,
}: SingleSelectCardGridProps<T>) {
  const resolvedColumnsClass =
    columnsClass ?? (columns ? GRID_COLUMNS_MAP[columns] : GRID_COLUMNS_MAP[3]);
  return (
    <div className={`grid ${resolvedColumnsClass} gap-2`}>
      {options.map((opt) => {
        const selected = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            data-testid={testIdPrefix ? `${testIdPrefix}-${opt.id}` : undefined}
            aria-pressed={selected}
            className={`text-left px-3.5 py-2.5 rounded-xl border transition-all ease-precision min-h-[46px] flex items-start justify-between gap-2 ${
              selected
                ? 'border-amber-500 bg-amber-500/10 dark:bg-amber-500/[0.12] text-slate-900 dark:text-white shadow-[0_0_0_1px_rgba(245,158,11,0.35)]'
                : 'border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#0B0B0E] text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-white/20'
            }`}
          >
            <span className="min-w-0">
              <span className="block text-xs sm:text-[13px] font-semibold leading-snug">
                {opt.label}
              </span>
              {opt.description && (
                <span className="block text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug">
                  {opt.description}
                </span>
              )}
            </span>
            {selected && (
              <span className="w-4 h-4 rounded-full bg-amber-500 text-black inline-flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface MultiSelectChipGridProps<T extends string> {
  options: ReadonlyArray<{ id: T; label: string }>;
  values: T[];
  onToggle: (value: T) => void;
  testIdPrefix?: string;
}

export function MultiSelectChipGrid<T extends string>({
  options,
  values,
  onToggle,
  testIdPrefix,
}: MultiSelectChipGridProps<T>) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = values.includes(opt.id);
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onToggle(opt.id)}
            data-testid={testIdPrefix ? `${testIdPrefix}-${opt.id}` : undefined}
            aria-pressed={active}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-all ${
              active
                ? 'border-amber-500 bg-amber-500/12 text-amber-800 dark:text-amber-300 font-semibold'
                : 'border-slate-200 dark:border-white/[0.1] bg-slate-50/70 dark:bg-[#0B0B0E] text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-white/20'
            }`}
          >
            {active && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

const COUNTRY_CODES = [
  { code: '+91', label: '+91 (IN)' },
  { code: '+1', label: '+1 (US/CA)' },
  { code: '+44', label: '+44 (UK)' },
  { code: '+971', label: '+971 (UAE)' },
  { code: '+65', label: '+65 (SG)' },
  { code: '+61', label: '+61 (AU)' },
  { code: '+49', label: '+49 (DE)' },
];

interface IntlPhoneInputProps {
  id: string;
  testId: string;
  label: string;
  required?: boolean;
  optionalTag?: boolean;
  countryCode: string;
  phoneNumber: string;
  error?: string;
  placeholder?: string;
  onChangeCode: (code: string) => void;
  onChangeNumber: (num: string) => void;
}

export const IntlPhoneInput: React.FC<IntlPhoneInputProps> = ({
  id,
  testId,
  label,
  required,
  optionalTag,
  countryCode,
  phoneNumber,
  error,
  placeholder,
  onChangeCode,
  onChangeNumber,
}) => {
  const isIndia = countryCode === '+91';
  const digits = phoneNumber.replace(/\D/g, '');
  const maxLen = isIndia ? 10 : 15;

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/\D/g, '').slice(0, maxLen);
    onChangeNumber(cleaned);
  };

  return (
    <div>
      <FieldLabel
        htmlFor={id}
        label={label}
        required={required}
        optionalTag={optionalTag}
      />
      <div
        className={`flex items-stretch rounded-xl border bg-slate-50 dark:bg-black transition-all overflow-hidden focus-within:ring-2 focus-within:ring-amber-500/20 ${
          error
            ? 'border-rose-500 focus-within:border-rose-500'
            : 'border-slate-300 dark:border-white/[0.11] focus-within:border-amber-500'
        }`}
      >
        <select
          aria-label={`${label} country code`}
          data-testid={`${testId}-code`}
          value={countryCode}
          onChange={(e) => onChangeCode(e.target.value)}
          className="px-2.5 bg-slate-100 dark:bg-[#141418] border-r border-slate-300 dark:border-white/[0.1] font-mono text-xs font-semibold text-slate-800 dark:text-amber-400 focus:outline-none cursor-pointer shrink-0"
        >
          {COUNTRY_CODES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.label}
            </option>
          ))}
        </select>
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          maxLength={maxLen}
          value={digits}
          onChange={handleNumberChange}
          placeholder={placeholder || (isIndia ? '9876543210' : 'Phone number')}
          data-testid={testId}
          aria-invalid={Boolean(error)}
          className="w-full min-h-[44px] px-3 py-2.5 text-sm font-mono tabular-nums bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:outline-none"
        />
        {isIndia && (
          <span className="inline-flex items-center pr-3 font-mono text-[10px] tabular-nums text-slate-400 dark:text-zinc-500 select-none shrink-0">
            {digits.length}/10
          </span>
        )}
      </div>
      <InlineFieldError message={error} />
    </div>
  );
};

interface ConditionalPanelProps {
  visible?: boolean;
  active?: boolean;
  title?: string;
  note?: string;
  testId?: string;
  children: React.ReactNode;
}

/**
 * Dynamic conditional container revealed smoothly without page reload.
 * Parent state preserves user-entered text when toggled off (marked inactive: true).
 */
export const ConditionalPanel: React.FC<ConditionalPanelProps> = ({
  visible,
  active,
  title,
  note,
  testId,
  children,
}) => {
  const isShown = visible ?? active ?? false;
  if (!isShown) return null;
  return (
    <div
      data-testid={testId}
      className="ybf-conditional-reveal rounded-xl border border-amber-500/30 bg-amber-50/40 dark:bg-[#0E0D0A] p-4 sm:p-5 space-y-4"
    >
      {(title || note) && (
        <div className="space-y-0.5">
          {title && (
            <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">
              {title}
            </div>
          )}
          {note && (
            <p className="text-[11.5px] text-slate-600 dark:text-zinc-400 leading-snug">
              {note}
            </p>
          )}
        </div>
      )}
      {children}
    </div>
  );
};
