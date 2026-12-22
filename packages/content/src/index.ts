import { DEFAULT_SETTINGS, DESTINATIONS, FAQS, GALLERY, POSTS, TOURS } from './catalog';
import type { DestinationSlug, FaqId, GalleryId, PostSlug, TourSlug } from './catalog';
import { DEFAULT_LOCALE, type AppLocale } from './locales';
import { am } from './text/am';
import { ar } from './text/ar';
import { en } from './text/en';
import { es } from './text/es';
import { fr } from './text/fr';
import { om } from './text/om';
import type {
  ContentText,
  DestinationView,
  FaqView,
  GalleryView,
  PostView,
  SiteSettings,
  TourView,
} from './types';

export * from './catalog';
export * from './locales';
export * from './types';

export type SiteText = ContentText<DestinationSlug, TourSlug, PostSlug, FaqId, GalleryId>;

export const TEXT: Record<AppLocale, SiteText> = { en, am, om, ar, es, fr };

/** Words per minute used for the reading time label. */
const WPM = 200;

export function readingMinutes(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WPM));
}

export function localDestinations(locale: AppLocale): DestinationView[] {
  const text = TEXT[locale] ?? TEXT[DEFAULT_LOCALE];
  return DESTINATIONS.map((entry) => {
    const t = text.destinations[entry.slug];
    return {
      slug: entry.slug,
      name: t.name,
      region: t.region,
      tagline: t.tagline,
      summary: t.summary,
      guide: t.guide,
      travelTips: t.travelTips,
      bestSeasonNote: t.bestSeasonNote,
      attractions: t.attractions,
      image: entry.image,
      gallery: [...entry.gallery],
      videoUrl: null,
      latitude: entry.latitude,
      longitude: entry.longitude,
      categories: [...entry.categories],
      bestSeasonFrom: entry.bestSeasonFrom,
      bestSeasonTo: entry.bestSeasonTo,
      recommendedDays: entry.recommendedDays,
      altitudeMeters: entry.altitudeMeters,
      isUnescoSite: entry.isUnescoSite,
      isFeatured: entry.isFeatured,
      difficulty: entry.difficulty,
      seoTitle: null,
      seoDescription: null,
      fallback: false,
    };
  });
}

export function localTours(locale: AppLocale): TourView[] {
  const text = TEXT[locale] ?? TEXT[DEFAULT_LOCALE];
  return TOURS.map((entry) => {
    const t = text.tours[entry.slug];
    return {
      slug: entry.slug,
      title: t.title,
      summary: t.summary,
      description: t.description,
      category: entry.category,
      difficulty: entry.difficulty,
      durationDays: entry.durationDays,
      price: entry.price.toFixed(2),
      childPrice: entry.childPrice === null ? null : entry.childPrice.toFixed(2),
      singleSupplement: entry.singleSupplement === null ? null : entry.singleSupplement.toFixed(2),
      currency: entry.currency,
      maxTravellers: entry.maxTravellers,
      image: entry.image,
      gallery: [...entry.gallery],
      videoUrl: null,
      route: [...entry.route],
      departureLocation: t.departureLocation,
      arrivalLocation: t.arrivalLocation,
      accommodation: t.accommodation,
      transport: t.transport,
      cancellationPolicy: text.cancellationPolicy,
      included: entry.included.map((key) => text.inclusions[key]),
      excluded: entry.excluded.map((key) => text.inclusions[key]),
      itinerary: t.itinerary.map((day, index) => ({
        day: index + 1,
        title: day.title,
        description: day.description,
        destination: entry.days[index] ?? null,
      })),
      rating: null,
      isFeatured: entry.isFeatured,
      seoTitle: null,
      seoDescription: null,
      fallback: false,
    };
  });
}

export function localPosts(locale: AppLocale): PostView[] {
  const text = TEXT[locale] ?? TEXT[DEFAULT_LOCALE];
  return POSTS.map((entry) => {
    const t = text.posts[entry.slug];
    return {
      slug: entry.slug,
      title: t.title,
      excerpt: t.excerpt,
      body: t.body,
      category: entry.category,
      tags: [...entry.tags],
      image: entry.image,
      publishedAt: entry.publishedAt,
      readingMinutes: readingMinutes(t.body),
      isFeatured: entry.isFeatured,
      seoTitle: null,
      seoDescription: null,
      fallback: false,
    };
  });
}

export function localFaqs(locale: AppLocale): FaqView[] {
  const text = TEXT[locale] ?? TEXT[DEFAULT_LOCALE];
  return FAQS.map((entry) => ({
    id: entry.id,
    category: entry.category,
    question: text.faqs[entry.id].question,
    answer: text.faqs[entry.id].answer,
    fallback: false,
  }));
}

export function localGallery(locale: AppLocale): GalleryView[] {
  const text = TEXT[locale] ?? TEXT[DEFAULT_LOCALE];
  return GALLERY.map((entry) => ({
    id: entry.id,
    kind: entry.kind,
    category: entry.category,
    url: entry.url,
    posterUrl: ('posterUrl' in entry ? entry.posterUrl : null) ?? null,
    title: text.gallery[entry.id].title,
    alt: text.gallery[entry.id].alt,
    width: entry.width,
    height: entry.height,
    credit: ('credit' in entry ? entry.credit : null) ?? null,
  }));
}

export function localSettings(): SiteSettings {
  return { ...DEFAULT_SETTINGS, addressTranslations: { ...DEFAULT_SETTINGS.addressTranslations }, social: { ...DEFAULT_SETTINGS.social } };
}
