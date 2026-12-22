import { DEFAULT_LOCALE, LOCALES } from '@selam/content/locales';
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  // Every URL carries its language: /en, /am, /om, /ar, /es, /fr.
  localePrefix: 'always',
  // The chosen language is remembered in a cookie and restored on the next visit.
  localeCookie: { name: 'NEXT_LOCALE', maxAge: 60 * 60 * 24 * 365 },
  // Emits Link rel="alternate" hreflang headers for every page.
  alternateLinks: true,
});
