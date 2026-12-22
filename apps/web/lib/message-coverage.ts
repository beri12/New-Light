import { LOCALES, type AppLocale } from '@selam/content/locales';
import 'server-only';

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = '', out: Record<string, string> = {}) {
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out[path] = value;
    else flatten(value, path, out);
  }
  return out;
}

/**
 * Compares every language's interface strings against English: keys that are
 * missing, and keys whose value is identical to English (often untranslated;
 * brand names and numbers are legitimately the same).
 */
export async function messageCoverage() {
  const load = async (locale: AppLocale) => flatten((await import(`../messages/${locale}.json`)).default as Tree);
  const english = await load('en');
  const keys = Object.keys(english);
  const result: Record<string, { total: number; missing: string[]; sameAsEnglish: string[] }> = {};
  for (const locale of LOCALES) {
    const messages = await load(locale).catch(() => ({}) as Record<string, string>);
    result[locale] = {
      total: keys.length,
      missing: keys.filter((key) => !(key in messages) || messages[key].trim() === ''),
      sameAsEnglish: locale === 'en' ? [] : keys.filter((key) => messages[key] === english[key] && /[a-z]{4,}/i.test(english[key])),
    };
  }
  return result;
}
