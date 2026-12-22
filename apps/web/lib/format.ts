import { LOCALE_META, type AppLocale } from '@selam/content/locales';

/**
 * Number and date formatting per language. Amharic and Afaan Oromo use
 * Western digits in everyday travel use, and Intl falls back sensibly where a
 * runtime lacks full data for a locale.
 */
export function intlLocale(locale: string): string {
  return LOCALE_META[locale as AppLocale]?.intl ?? 'en-GB';
}

/** Money comes as a decimal string and is never parsed to a float for arithmetic. */
export function formatMoney(amount: string | number, currency = 'USD', locale = 'en'): string {
  const value = typeof amount === 'number' ? amount : Number.parseFloat(amount);
  if (Number.isNaN(value)) return `${currency} ${amount}`;
  const text = new Intl.NumberFormat(intlLocale(locale), {
    style: 'currency',
    currency,
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    numberingSystem: 'latn',
  }).format(value);
  // In right-to-left text a Latin currency code next to digits gets reordered
  // ("$US 2,450"); a first-strong isolate keeps the amount in one piece.
  return LOCALE_META[locale as AppLocale]?.dir === 'rtl' ? `\u2068${text.replace(/\u200f/g, '')}\u2069` : text;
}

export function formatNumber(value: number, locale = 'en'): string {
  return new Intl.NumberFormat(intlLocale(locale), { numberingSystem: 'latn' }).format(value);
}

export function formatDate(value: string | Date, locale = 'en', style: 'short' | 'long' = 'long'): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    year: 'numeric',
    numberingSystem: 'latn',
    timeZone: 'Africa/Addis_Ababa',
  }).format(date);
}

export function formatDateRange(start: string | Date, end?: string | Date | null, locale = 'en'): string {
  if (!end) return formatDate(start, locale, 'short');
  return `${formatDate(start, locale, 'short')} – ${formatDate(end, locale, 'short')}`;
}

export function titleCase(value: string): string {
  return value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
