import { DEFAULT_LOCALE, isAppLocale, type AppLocale } from '@selam/content/locales';

type Text = Record<string, unknown>;

/** Reads `?locale=`: a missing value means the default, an unknown one returns null. */
export function parseLocale(value: unknown): AppLocale | null {
  if (value === undefined || value === '') return DEFAULT_LOCALE;
  if (typeof value === 'string' && isAppLocale(value)) return value;
  return null;
}

function filled(value: unknown): boolean {
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return value !== undefined && value !== null;
}

/**
 * Resolves the text of one record for one language.
 *
 * `translations` is `{ en: {...}, am: {...} }`. Each field comes from the
 * requested language when it has a value there; otherwise from English, then
 * from the record's own columns (`base`). `fallback` is true when any listed
 * field had to borrow, so the site can say a page is not fully translated yet.
 */
export function resolveText<K extends string>(
  translations: unknown,
  locale: AppLocale,
  fields: readonly K[],
  base: Partial<Record<K, unknown>> = {},
): { text: Record<K, unknown>; fallback: boolean; raw: Text } {
  const all = (translations && typeof translations === 'object' ? translations : {}) as Record<string, Text | undefined>;
  const mine = all[locale] ?? {};
  const english = all[DEFAULT_LOCALE] ?? {};
  let fallback = false;
  const text = {} as Record<K, unknown>;
  for (const field of fields) {
    if (filled(mine[field])) {
      text[field] = mine[field];
      continue;
    }
    const borrowed = filled(english[field]) ? english[field] : base[field];
    if (filled(borrowed)) fallback = fallback || locale !== DEFAULT_LOCALE || !filled(english[field]);
    text[field] = borrowed ?? null;
  }
  return { text, fallback, raw: mine };
}

export const str = (value: unknown): string => (typeof value === 'string' ? value : '');
export const num = (value: unknown): number | null => (value === null || value === undefined ? null : Number(value));
