import {
  Fraunces,
  Inter,
  Noto_Kufi_Arabic,
  Noto_Sans,
  Noto_Sans_Arabic,
  Noto_Sans_Ethiopic,
  Noto_Serif_Ethiopic,
} from 'next/font/google';
import type { AppLocale } from '@selam/content/locales';

/**
 * One display and one body face per script. Only the faces a language
 * needs are applied (and preloaded) on its pages.
 */
const fraunces = Fraunces({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-fraunces',
  axes: ['opsz', 'SOFT'],
  display: 'swap',
});
const inter = Inter({ subsets: ['latin', 'latin-ext'], variable: '--font-inter', display: 'swap' });
const notoSans = Noto_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-noto-sans',
  display: 'swap',
  preload: false,
});
const ethiopic = Noto_Sans_Ethiopic({
  subsets: ['ethiopic'],
  variable: '--font-ethiopic',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  preload: false,
});
const ethiopicSerif = Noto_Serif_Ethiopic({
  subsets: ['ethiopic'],
  variable: '--font-ethiopic-serif',
  weight: ['500', '600', '700'],
  display: 'swap',
  preload: false,
});
const arabic = Noto_Sans_Arabic({
  subsets: ['arabic'],
  variable: '--font-arabic',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  preload: false,
});
const kufi = Noto_Kufi_Arabic({
  subsets: ['arabic'],
  variable: '--font-kufi',
  weight: ['500', '600', '700'],
  display: 'swap',
  preload: false,
});

export function fontClassesFor(locale: AppLocale): { className: string; style: Record<string, string> } {
  switch (locale) {
    case 'am':
      return {
        className: `${ethiopic.variable} ${ethiopicSerif.variable} ${inter.variable}`,
        style: {
          '--font-display-script': 'var(--font-ethiopic-serif)',
          '--font-body-script': 'var(--font-ethiopic)',
        },
      };
    case 'ar':
      return {
        className: `${arabic.variable} ${kufi.variable} ${inter.variable}`,
        style: { '--font-display-script': 'var(--font-kufi)', '--font-body-script': 'var(--font-arabic)' },
      };
    case 'om':
      return {
        className: `${notoSans.variable} ${fraunces.variable}`,
        style: { '--font-display-script': 'var(--font-fraunces)', '--font-body-script': 'var(--font-noto-sans)' },
      };
    default:
      return {
        className: `${inter.variable} ${fraunces.variable}`,
        style: { '--font-display-script': 'var(--font-fraunces)', '--font-body-script': 'var(--font-inter)' },
      };
  }
}

/** The admin edits every language side by side, so it loads every script. */
export const adminFonts = {
  className: `${inter.variable} ${fraunces.variable} ${ethiopic.variable} ${arabic.variable}`,
  style: {
    '--font-display-script': 'var(--font-fraunces)',
    '--font-body-script': 'var(--font-inter), var(--font-ethiopic), var(--font-arabic)',
  } as Record<string, string>,
};
