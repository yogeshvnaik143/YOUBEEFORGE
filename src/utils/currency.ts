import { FALLBACK_RATES_FROM_INR } from '../data/defaults';
import type {
  BillingCalculationOptions,
  BillingLineItem,
  CurrencyCode,
  ExchangeRatesSnapshot,
  MultiCurrencyBillingSummary,
  ProjectRecord,
} from '../types/studio';
import { calculateBillingSummary, sanitizeNumber } from './billing';

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  name: string;
  locale: string;
  decimals: number;
}

export const SUPPORTED_CURRENCIES: CurrencyMeta[] = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', locale: 'en-IN', decimals: 0 },
  { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US', decimals: 2 },
  { code: 'EUR', symbol: '€', name: 'Euro', locale: 'de-DE', decimals: 2 },
  { code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB', decimals: 2 },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham', locale: 'en-AE', decimals: 2 },
  { code: 'SAR', symbol: 'SAR', name: 'Saudi Riyal', locale: 'en-SA', decimals: 2 },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', locale: 'en-CA', decimals: 2 },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', locale: 'en-AU', decimals: 2 },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', locale: 'en-SG', decimals: 2 },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', locale: 'ja-JP', decimals: 0 },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', locale: 'de-CH', decimals: 2 },
  { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar', locale: 'en-NZ', decimals: 2 },
];

export const CURRENCY_MAP: Record<CurrencyCode, CurrencyMeta> = SUPPORTED_CURRENCIES.reduce(
  (acc, item) => {
    acc[item.code] = item;
    return acc;
  },
  {} as Record<CurrencyCode, CurrencyMeta>
);

const FX_CACHE_KEY = 'youbeeforge_fx_rates_v1';

export function isSupportedCurrency(code: unknown): code is CurrencyCode {
  return typeof code === 'string' && code in CURRENCY_MAP;
}

export function getCurrencyMeta(code: CurrencyCode): CurrencyMeta {
  return CURRENCY_MAP[code] || CURRENCY_MAP.INR;
}

export function formatMoney(amount: number, currencyCode: CurrencyCode = 'INR'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const meta = getCurrencyMeta(currencyCode);
  try {
    return new Intl.NumberFormat(meta.locale, {
      style: 'currency',
      currency: meta.code,
      minimumFractionDigits: meta.decimals,
      maximumFractionDigits: meta.decimals,
    }).format(meta.decimals === 0 ? Math.round(safe) : safe);
  } catch {
    const formatted =
      meta.decimals === 0 ? Math.round(safe).toLocaleString('en-IN') : safe.toFixed(meta.decimals);
    return `${meta.symbol}${formatted}`;
  }
}

export function convertInrToCurrency(
  amountInr: number,
  currencyCode: CurrencyCode,
  rateFromInr: number,
  markupPercent: number
): number {
  const safeInr = sanitizeNumber(amountInr);
  if (currencyCode === 'INR') return safeInr;
  const safeRate =
    rateFromInr > 0 && Number.isFinite(rateFromInr)
      ? rateFromInr
      : FALLBACK_RATES_FROM_INR[currencyCode];
  const safeMarkup = Math.min(50, sanitizeNumber(markupPercent));
  return safeInr * safeRate * (1 + safeMarkup / 100);
}

export function calculateMultiCurrencyBilling(
  lineItems: BillingLineItem[],
  discountInr: number,
  amountPaidInr: number,
  currencyCode: CurrencyCode,
  rateFromInr: number,
  markupPercent: number,
  options?: BillingCalculationOptions
): MultiCurrencyBillingSummary {
  const base = calculateBillingSummary(lineItems, discountInr, amountPaidInr, options);
  const safeRate =
    currencyCode === 'INR'
      ? 1
      : rateFromInr > 0 && Number.isFinite(rateFromInr)
      ? rateFromInr
      : FALLBACK_RATES_FROM_INR[currencyCode];
  const safeMarkup = currencyCode === 'INR' ? 0 : Math.min(50, sanitizeNumber(markupPercent));
  const effectiveRate = safeRate * (1 + safeMarkup / 100);

  const rawConvertedGrand = base.grandTotal * safeRate;
  const convertedGrandTotal = base.grandTotal * effectiveRate;
  const conversionFeeInTarget = Math.max(0, convertedGrandTotal - rawConvertedGrand);
  const conversionFeeInInr =
    currencyCode === 'INR' ? 0 : base.grandTotal * (safeMarkup / 100);

  return {
    ...base,
    currencyCode,
    baseRate: safeRate,
    markupPercent: safeMarkup,
    effectiveRate,
    convertedSubtotal: base.subtotal * effectiveRate,
    convertedDiscount: base.discount * effectiveRate,
    convertedTaxableAmount: base.taxableAmount * effectiveRate,
    convertedGstAmount: base.gstAmount * effectiveRate,
    convertedCgstAmount: base.cgstAmount * effectiveRate,
    convertedSgstAmount: base.sgstAmount * effectiveRate,
    convertedIgstAmount: base.igstAmount * effectiveRate,
    convertedGrandTotal,
    convertedAmountPaid: base.amountPaid * effectiveRate,
    convertedBalanceDue: base.balanceDue * effectiveRate,
    conversionFeeInTarget,
    conversionFeeInInr,
  };
}

export function calculateProjectMultiCurrencyBilling(
  project: ProjectRecord
): MultiCurrencyBillingSummary {
  return calculateMultiCurrencyBilling(
    project.lineItems,
    project.discount,
    project.amountPaid,
    project.currencyCode,
    project.exchangeRateToInr,
    project.exchangeMarkupPercent,
    {
      discountType: project.discountType,
      gstRatePercent: project.gstRatePercent,
      gstMode: project.gstMode,
    }
  );
}

export function formatInrPerUnit(currencyCode: CurrencyCode, rateFromInr: number): string {
  if (currencyCode === 'INR') return '₹1.00';
  const safeRate =
    rateFromInr > 0 && Number.isFinite(rateFromInr)
      ? rateFromInr
      : FALLBACK_RATES_FROM_INR[currencyCode];
  const inrPerUnit = 1 / safeRate;
  return `₹${inrPerUnit.toFixed(2)}`;
}

export function loadCachedExchangeRates(): ExchangeRatesSnapshot {
  try {
    const raw = window.localStorage.getItem(FX_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ExchangeRatesSnapshot>;
      if (parsed.rates && typeof parsed.rates === 'object') {
        const merged = { ...FALLBACK_RATES_FROM_INR };
        for (const meta of SUPPORTED_CURRENCIES) {
          const val = (parsed.rates as Record<string, unknown>)[meta.code];
          if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
            merged[meta.code] = val;
          }
        }
        return {
          base: 'INR',
          rates: merged,
          source: 'cached',
          fetchedAt: typeof parsed.fetchedAt === 'string' ? parsed.fetchedAt : new Date().toISOString(),
        };
      }
    }
  } catch {
    // ignore cache errors
  }

  return {
    base: 'INR',
    rates: { ...FALLBACK_RATES_FROM_INR },
    source: 'fallback',
    fetchedAt: new Date().toISOString(),
  };
}

function extractRatesFromPayload(data: unknown): Record<CurrencyCode, number> | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;
  const rawRates = obj.rates;
  if (!rawRates || typeof rawRates !== 'object') return null;

  const rateObj = rawRates as Record<string, unknown>;
  const merged: Record<CurrencyCode, number> = { ...FALLBACK_RATES_FROM_INR };
  let validCount = 0;

  for (const meta of SUPPORTED_CURRENCIES) {
    const value = rateObj[meta.code];
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
      merged[meta.code] = value;
      validCount += 1;
    }
  }
  merged.INR = 1;
  return validCount >= 4 ? merged : null;
}

const FX_ENDPOINTS = [
  'https://open.er-api.com/v6/latest/INR',
  'https://api.exchangerate-api.com/v4/latest/INR',
];

export async function fetchLiveExchangeRates(): Promise<ExchangeRatesSnapshot> {
  for (const url of FX_ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 5500);
      const res = await fetch(url, { signal: controller.signal });
      window.clearTimeout(timeout);
      if (!res.ok) continue;
      const json: unknown = await res.json();
      const rates = extractRatesFromPayload(json);
      if (rates) {
        const snapshot: ExchangeRatesSnapshot = {
          base: 'INR',
          rates,
          source: 'live',
          fetchedAt: new Date().toISOString(),
        };
        try {
          window.localStorage.setItem(FX_CACHE_KEY, JSON.stringify(snapshot));
        } catch {
          // ignore quota error
        }
        return snapshot;
      }
    } catch {
      // try next endpoint
    }
  }

  return loadCachedExchangeRates();
}
