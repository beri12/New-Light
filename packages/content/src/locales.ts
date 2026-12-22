/** The six site languages. Order is the order the language menu shows. */
export const LOCALES = ['en', 'am', 'om', 'ar', 'es', 'fr'] as const;
export type AppLocale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: AppLocale = 'en';

export const RTL_LOCALES: readonly AppLocale[] = ['ar'];

export const LOCALE_META: Record<
  AppLocale,
  { label: string; english: string; dir: 'ltr' | 'rtl'; htmlLang: string; intl: string; ogLocale: string }
> = {
  en: { label: 'English', english: 'English', dir: 'ltr', htmlLang: 'en', intl: 'en-GB', ogLocale: 'en_GB' },
  am: { label: 'አማርኛ', english: 'Amharic', dir: 'ltr', htmlLang: 'am', intl: 'am-ET', ogLocale: 'am_ET' },
  om: { label: 'Afaan Oromoo', english: 'Afaan Oromo', dir: 'ltr', htmlLang: 'om', intl: 'om-ET', ogLocale: 'om_ET' },
  ar: { label: 'العربية', english: 'Arabic', dir: 'rtl', htmlLang: 'ar', intl: 'ar', ogLocale: 'ar_AR' },
  es: { label: 'Español', english: 'Spanish', dir: 'ltr', htmlLang: 'es', intl: 'es-ES', ogLocale: 'es_ES' },
  fr: { label: 'Français', english: 'French', dir: 'ltr', htmlLang: 'fr', intl: 'fr-FR', ogLocale: 'fr_FR' },
};

export function isAppLocale(value: unknown): value is AppLocale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}
