import 'server-only';
import {
  localDestinations,
  localFaqs,
  localGallery,
  localPosts,
  localSettings,
  localTours,
  type AppLocale,
  type DestinationView,
  type FaqView,
  type GalleryView,
  type PostView,
  type SiteSettings,
  type TestimonialView,
  type TourView,
} from '@selam/content';
import { cache } from 'react';

/**
 * The content layer every public page reads through.
 *
 * Content is managed in the admin dashboard and served, already localized, by
 * the API. If the API cannot be reached the site falls back to the starter
 * content bundled in @selam/content, so a visitor never meets an error page
 * because a server is restarting. Testimonials have no fallback: they only
 * ever come from real, consented customer reviews in the database.
 */
const API_URL = process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';
const REVALIDATE_SECONDS = 60;
const TIMEOUT_MS = 3000;

async function fromApi<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      next: { revalidate: REVALIDATE_SECONDS, tags: ['content'] },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`API ${response.status}`);
    return (await response.json()) as T;
  } catch {
    return undefined as T | null;
  }
}

/** undefined means the API was unreachable; null means it answered "not found". */
async function load<T>(path: string, fallback: () => T): Promise<T> {
  const result = await fromApi<T>(path);
  return result === undefined || result === null ? fallback() : result;
}

export const getDestinations = cache(
  (locale: AppLocale): Promise<DestinationView[]> =>
    load(`/content/destinations?locale=${locale}`, () => localDestinations(locale)),
);

export const getDestination = cache(async (locale: AppLocale, slug: string) => {
  const result = await fromApi<DestinationView>(`/content/destinations/${encodeURIComponent(slug)}?locale=${locale}`);
  if (result === null) return null;
  return result ?? localDestinations(locale).find((item) => item.slug === slug) ?? null;
});

export const getTours = cache(
  (locale: AppLocale): Promise<TourView[]> =>
    load(`/content/tours?locale=${locale}`, () => localTours(locale)),
);

export const getTour = cache(async (locale: AppLocale, slug: string) => {
  const result = await fromApi<TourView>(`/content/tours/${encodeURIComponent(slug)}?locale=${locale}`);
  if (result === null) return null;
  return result ?? localTours(locale).find((item) => item.slug === slug) ?? null;
});

export const getPosts = cache(
  (locale: AppLocale): Promise<PostView[]> =>
    load(`/content/posts?locale=${locale}`, () => localPosts(locale)),
);

export const getPost = cache(async (locale: AppLocale, slug: string) => {
  const result = await fromApi<PostView>(`/content/posts/${encodeURIComponent(slug)}?locale=${locale}`);
  if (result === null) return null;
  return result ?? localPosts(locale).find((item) => item.slug === slug) ?? null;
});

export const getFaqs = cache(
  (locale: AppLocale): Promise<FaqView[]> =>
    load(`/content/faqs?locale=${locale}`, () => localFaqs(locale)),
);

export const getGallery = cache(
  (locale: AppLocale): Promise<GalleryView[]> =>
    load(`/content/gallery?locale=${locale}`, () => localGallery(locale)),
);

export const getTestimonials = cache(
  (locale: AppLocale): Promise<TestimonialView[]> =>
    load(`/content/testimonials?locale=${locale}`, () => []),
);

export const getSettings = cache(
  (): Promise<SiteSettings> => load('/content/settings', () => localSettings()),
);
