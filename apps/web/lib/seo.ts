import { localAddress } from './format';
import { DEFAULT_LOCALE, LOCALES, LOCALE_META, type AppLocale } from '@selam/content/locales';
import type { DestinationView, SiteSettings, TourView } from '@selam/content';
import type { Metadata } from 'next';

// On Vercel, fall back to the project's production domain so canonical links and
// the sitemap never point at localhost.
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? (vercelUrl ? `https://${vercelUrl}` : 'http://localhost:3000')
).replace(/\/$/, '');

/** Canonical plus one hreflang alternate per language, and x-default. */
export function alternatesFor(locale: AppLocale, path: string): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const other of LOCALES) languages[LOCALE_META[other].htmlLang] = `${SITE_URL}/${other}${path}`;
  languages['x-default'] = `${SITE_URL}/${DEFAULT_LOCALE}${path}`;
  return { canonical: `${SITE_URL}/${locale}${path}`, languages };
}

/** Page metadata with canonical, hreflang, Open Graph and Twitter card in one call. */
export function pageMetadata(
  locale: AppLocale,
  path: string,
  { title, description, image }: { title: string; description: string; image?: string | null },
): Metadata {
  const images = image ? [{ url: image, width: 1600, height: 1000, alt: title }] : undefined;
  return {
    title,
    description,
    alternates: alternatesFor(locale, path),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${locale}${path}`,
      locale: LOCALE_META[locale].ogLocale,
      ...(images ? { images } : {}),
    },
    twitter: { card: 'summary_large_image', title, description, ...(image ? { images: [image] } : {}) },
  };
}

export function organizationJsonLd(locale: AppLocale, settings: SiteSettings) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: 'New Light Tour and Travel',
    url: `${SITE_URL}/${locale}`,
    logo: `${SITE_URL}/icon.svg`,
    image: `${SITE_URL}/media/og-new-light.jpg`,
    areaServed: { '@type': 'Country', name: 'Ethiopia' },
    address: localAddress(settings, locale)
      ? { '@type': 'PostalAddress', addressLocality: localAddress(settings, locale), addressCountry: 'ET' }
      : undefined,
    email: settings.contactEmail ?? undefined,
    telephone: settings.contactPhone ?? undefined,
    sameAs: Object.values(settings.social).filter(Boolean),
    availableLanguage: LOCALES.map((code) => LOCALE_META[code].english),
  };
}

export function tourJsonLd(locale: AppLocale, tour: TourView) {
  return {
    '@context': 'https://schema.org',
    '@type': ['TouristTrip', 'Product'],
    name: tour.title,
    description: tour.summary,
    url: `${SITE_URL}/${locale}/tours/${tour.slug}`,
    image: tour.image ? `${SITE_URL}${tour.image}` : undefined,
    touristType: tour.category,
    itinerary: {
      '@type': 'ItemList',
      itemListElement: tour.itinerary.map((day) => ({
        '@type': 'ListItem',
        position: day.day,
        name: day.title,
        description: day.description,
      })),
    },
    offers: {
      '@type': 'Offer',
      price: tour.price,
      priceCurrency: tour.currency,
      availability: 'https://schema.org/InStock',
      url: `${SITE_URL}/${locale}/tours/${tour.slug}#enquire`,
    },
    // Ratings only when real reviews exist.
    ...(tour.rating
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: tour.rating.average,
            reviewCount: tour.rating.count,
          },
        }
      : {}),
  };
}

export function destinationJsonLd(locale: AppLocale, destination: DestinationView) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: destination.name,
    description: destination.summary,
    url: `${SITE_URL}/${locale}/destinations/${destination.slug}`,
    image: destination.image ? `${SITE_URL}${destination.image}` : undefined,
    geo:
      destination.latitude !== null && destination.longitude !== null
        ? { '@type': 'GeoCoordinates', latitude: destination.latitude, longitude: destination.longitude }
        : undefined,
    containedInPlace: { '@type': 'Country', name: 'Ethiopia' },
    includesAttraction: destination.attractions.map((attraction) => ({
      '@type': 'TouristAttraction',
      name: attraction.name,
      description: attraction.description,
    })),
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.url}`,
    })),
  };
}
