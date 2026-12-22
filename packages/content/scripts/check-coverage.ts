/**
 * Checks that every locale's site text has the same shape as English:
 * every field present and non-empty, and every list (attractions,
 * itinerary days) the same length. Fails on any gap.
 *
 * Text identical to English is reported, not failed: proper names such as
 * "Lalibela" or "Gondar" are legitimately the same in several languages.
 * Review that list when adding content.
 *
 * Run: npm run test -w @selam/content
 */
import { am } from '../src/text/am.ts';
import { ar } from '../src/text/ar.ts';
import { en } from '../src/text/en.ts';
import { es } from '../src/text/es.ts';
import { fr } from '../src/text/fr.ts';
import { om } from '../src/text/om.ts';

const locales = { am, om, ar, es, fr } as Record<string, unknown>;
const problems: string[] = [];
const sameAsEnglish: Record<string, string[]> = {};

function walk(reference: unknown, value: unknown, path: string, locale: string): void {
  if (typeof reference === 'string') {
    if (typeof value !== 'string' || value.trim() === '') {
      problems.push(`${locale}: ${path} is missing or empty`);
    } else if (value === reference && reference.length > 3) {
      (sameAsEnglish[locale] ??= []).push(path);
    }
    return;
  }
  if (Array.isArray(reference)) {
    if (!Array.isArray(value) || value.length !== reference.length) {
      problems.push(`${locale}: ${path} should have ${reference.length} items`);
      return;
    }
    reference.forEach((item, index) => walk(item, value[index], `${path}[${index}]`, locale));
    return;
  }
  if (reference && typeof reference === 'object') {
    if (!value || typeof value !== 'object') {
      problems.push(`${locale}: ${path} is missing`);
      return;
    }
    for (const key of Object.keys(reference)) {
      walk((reference as Record<string, unknown>)[key], (value as Record<string, unknown>)[key], path ? `${path}.${key}` : key, locale);
    }
    for (const key of Object.keys(value)) {
      if (!(key in reference)) problems.push(`${locale}: ${path ? `${path}.` : ''}${key} is not in English`);
    }
  }
}

for (const [locale, text] of Object.entries(locales)) {
  if (text === en) {
    problems.push(`${locale}: still points at the English text`);
    continue;
  }
  walk(en, text, '', locale);
}

for (const [locale, paths] of Object.entries(sameAsEnglish)) {
  console.log(`${locale}: ${paths.length} field(s) identical to English (check they are proper names): ${paths.join(', ')}`);
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}
console.log('\nAll locales cover every content field.');
