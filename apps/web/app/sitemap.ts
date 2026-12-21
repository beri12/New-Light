import type { MetadataRoute } from 'next';
import { api } from '@/lib/api';

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

/** Static routes always, plus whatever the API currently publishes. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    '',
    '/destinations',
    '/tours',
    '/hotels',
    '/experiences',
    '/events',
    '/travel-guide',
    '/about',
    '/contact',
    '/faq',
    '/privacy',
    '/terms',
  ].map((path) => ({
    url: `${SITE}${path}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : 0.7,
  }));

  const [destinations, tours] = await Promise.allSettled([
    api.destinations.list({ perPage: 100 }),
    api.tours.list({ perPage: 100 }),
  ]);

  const destinationRoutes =
    destinations.status === 'fulfilled'
      ? destinations.value.data.map((destination) => ({
          url: `${SITE}/destinations/${destination.slug}`,
          lastModified: new Date(),
          changeFrequency: 'monthly' as const,
          priority: 0.8,
        }))
      : [];

  const tourRoutes =
    tours.status === 'fulfilled'
      ? tours.value.data.map((tour) => ({
          url: `${SITE}/tours/${tour.slug}`,
          lastModified: new Date(),
          changeFrequency: 'weekly' as const,
          priority: 0.9,
        }))
      : [];

  return [...staticRoutes, ...destinationRoutes, ...tourRoutes];
}
