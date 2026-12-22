import { LOCALES, LOCALE_META, type AppLocale } from '@selam/content/locales';
import type { Metadata, Viewport } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import '../globals.css';
import { Analytics } from '@/components/layout/analytics';
import { CustomCursor } from '@/components/layout/custom-cursor';
import { ScrollProgress } from '@/components/layout/scroll-progress';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { SmoothScroll } from '@/components/layout/smooth-scroll';
import { WhatsAppButton } from '@/components/layout/whatsapp-button';
import { routing } from '@/i18n/routing';
import { getDestinations, getSettings, getTours } from '@/lib/content';
import { fontClassesFor } from '@/lib/fonts';
import { SITE_URL, alternatesFor, organizationJsonLd } from '@/lib/seo';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: '#0b2b20',
  width: 'device-width',
  initialScale: 1,
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t('title'), template: `%s · ${t('siteName')}` },
    description: t('description'),
    keywords: t('keywords'),
    applicationName: t('siteName'),
    alternates: alternatesFor(locale, ''),
    openGraph: {
      type: 'website',
      siteName: t('siteName'),
      locale: LOCALE_META[locale].ogLocale,
      alternateLocale: LOCALES.filter((other) => other !== locale).map((other) => LOCALE_META[other].ogLocale),
      title: t('title'),
      description: t('description'),
      images: [{ url: '/media/og-new-light.jpg', width: 1200, height: 630, alt: t('title') }],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
      images: ['/media/og-new-light.jpg'],
    },
    robots: { index: true, follow: true },
    icons: { icon: '/icon.svg' },
    verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION }
      : undefined,
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [messages, settings, destinations, tours, t] = await Promise.all([
    getMessages(),
    getSettings(),
    getDestinations(locale as AppLocale),
    getTours(locale as AppLocale),
    getTranslations({ locale, namespace: 'nav' }),
  ]);
  const meta = LOCALE_META[locale as AppLocale];
  const fonts = fontClassesFor(locale as AppLocale);

  const menu = {
    destinations: destinations
      .filter((destination) => destination.isFeatured)
      .slice(0, 6)
      .map((destination) => ({
        slug: destination.slug,
        name: destination.name,
        region: destination.region,
        image: destination.image,
      })),
    tourCategories: Array.from(new Set(tours.map((tour) => tour.category))),
  };

  return (
    <html lang={meta.htmlLang} dir={meta.dir} className={fonts.className} style={fonts.style} suppressHydrationWarning>
      <body className="min-h-dvh">
        <script
          type="application/ld+json"
          // JSON.stringify output, never user HTML.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd(locale as AppLocale, settings)) }}
        />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-ink"
          >
            {t('skip')}
          </a>
          <SmoothScroll />
          <ScrollProgress />
          <SiteHeader menu={menu} />
          <main id="main">{children}</main>
          <SiteFooter settings={settings} destinations={destinations.slice(0, 6).map(({ slug, name }) => ({ slug, name }))} />
          <WhatsAppButton number={settings.whatsappNumber} />
          <CustomCursor />
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  );
}
