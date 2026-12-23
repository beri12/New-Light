import { LOCALE_META, type AppLocale } from '@selam/content/locales';

/**
 * Number and date formatting per language. Amharic and Afaan Oromo use
 * Western digits in everyday travel use, and Intl falls back sensibly where a
 * runtime lacks full data for a locale.
 */
export function intlLocale(locale: string): string {
  return LOCALE_META[locale as AppLocale]?.intl ?? 'en-GB';
}

/**
 * Number formatting locale. Chromium has no Afaan Oromoo number data ("$2,450"
 * in the browser, "US$2,450" on the server); Oromo writes numbers as en-GB does.
 */
export function numberLocale(locale: string): string {
  return locale === 'om' ? 'en-GB' : intlLocale(locale);
}

/** Money comes as a decimal string and is never parsed to a float for arithmetic. */
export function formatMoney(amount: string | number, currency = 'USD', locale = 'en'): string {
  const value = typeof amount === 'number' ? amount : Number.parseFloat(amount);
  if (Number.isNaN(value)) return `${currency} ${amount}`;
  const text = new Intl.NumberFormat(numberLocale(locale), {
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
  return new Intl.NumberFormat(numberLocale(locale), { numberingSystem: 'latn' }).format(value);
}

/**
 * Month names for languages that browsers ship incomplete date data for:
 * Chromium has no Afaan Oromoo data and falls back to English, so the server
 * (full ICU) and the browser would print different dates and break hydration.
 * Amharic follows CLDR; Oromo uses the same spellings as the site's month list.
 */
const MONTHS: Partial<Record<AppLocale, { long: string[]; short: string[]; pattern: (d: number, m: string, y: number, style: 'short' | 'long') => string }>> = {
  am: {
    long: ['ጃንዋሪ', 'ፌብሩዋሪ', 'ማርች', 'ኤፕሪል', 'ሜይ', 'ጁን', 'ጁላይ', 'ኦገስት', 'ሴፕቴምበር', 'ኦክቶበር', 'ኖቬምበር', 'ዲሴምበር'],
    short: ['ጃን', 'ፌብ', 'ማርች', 'ኤፕሪ', 'ሜይ', 'ጁን', 'ጁላይ', 'ኦገስ', 'ሴፕቴ', 'ኦክቶ', 'ኖቬም', 'ዲሴም'],
    pattern: (d, m, y, style) => (style === 'long' ? `${d} ${m} ${y}` : `${m} ${d} ${y}`),
  },
  om: {
    long: ['Amajjii', 'Guraandhala', 'Bitootessa', 'Ebla', 'Caamsaa', 'Waxabajjii', 'Adooleessa', 'Hagayya', 'Fulbaana', 'Onkoloolessa', 'Sadaasa', 'Muddee'],
    short: ['Ama', 'Gur', 'Bit', 'Ebl', 'Caa', 'Wax', 'Ado', 'Hag', 'Ful', 'Onk', 'Sad', 'Mud'],
    pattern: (d, m, y) => `${m} ${d}, ${y}`,
  },
};

export function formatDate(value: string | Date, locale = 'en', style: 'short' | 'long' = 'long'): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  const own = MONTHS[locale as AppLocale];
  if (own) {
    // Day, month and year in Addis Ababa time, from data every runtime has.
    const parts = new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      timeZone: 'Africa/Addis_Ababa',
    }).formatToParts(date);
    const part = (type: string) => Number(parts.find((p) => p.type === type)?.value);
    return own.pattern(part('day'), own[style][part('month') - 1], part('year'), style);
  }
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

/** The office address in the visitor's language, falling back to the English one. */
export function localAddress(
  settings: { address: string | null; addressTranslations?: Partial<Record<string, string>> },
  locale: string,
): string | null {
  return settings.addressTranslations?.[locale] || settings.address;
}

/**
 * Display form of a stored phone number (stored without spaces):
 * Ethiopian numbers as "+251 91 396 1925", others with the + added.
 */
export function formatPhone(value: string | null | undefined): string {
  if (!value) return '';
  const digits = value.replace(/[^\d]/g, '');
  const et = digits.match(/^251(\d{2})(\d{3})(\d{4})$/);
  if (et) return `+251 ${et[1]} ${et[2]} ${et[3]}`;
  return value.startsWith('+') ? value : `+${digits}`;
}
