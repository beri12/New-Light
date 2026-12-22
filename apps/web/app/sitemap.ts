import { LOCALES, LOCALE_META, DEFAULT_LOCALE } from '@selam/content/locales';
import type { MetadataRoute } from 'next';
import { getDestinations, getPosts, getTours } from '@/lib/content';
import { SITE_URL } from '@/lib/seo';

const STATIC = [
  ['', 1],
  ['/destinations', 0.9],
  ['/tours', 0.9],
  ['/hotels', 0.6],
  ['/flights', 0.6],
  ['/gallery', 0.6],
  ['/blog', 0.7],
  ['/about', 0.6],
  ['/contact', 0.6],
  ['/faq', 0.6],
  ['/privacy', 0.2],
  ['/terms', 0.2],
] as const;

/** One entry per path, listing every language version as an hreflang alternate. */
function entry(path: string, priority: number, lastModified?: string | Date): MetadataRoute.Sitemap[number] {
  const languages = Object.fromEntries(LOCALES.map((locale) => [LOCALE_META[locale].htmlLang, `${SITE_URL}/${locale}${path}`]));
  return {
    url: `${SITE_URL}/${DEFAULT_LOCALE}${path}`,
    lastModified: lastModified ? new Date(lastModified) : new Date(),
    priority,
    alternates: { languages },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [destinations, tours, posts] = await Promise.all([
    getDestinations(DEFAULT_LOCALE),
    getTours(DEFAULT_LOCALE),
    getPosts(DEFAULT_LOCALE),
  ]);
  return [
    ...STATIC.map(([path, priority]) => entry(path, priority)),
    ...destinations.map((item) => entry(`/destinations/${item.slug}`, 0.8)),
    ...tours.map((item) => entry(`/tours/${item.slug}`, 0.9)),
    ...posts.map((item) => entry(`/blog/${item.slug}`, 0.6, item.publishedAt ?? undefined)),
  ];
}
