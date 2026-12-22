import { DESTINATION_CATEGORIES, type DestinationCategory } from '@selam/content/types';
import type { AppLocale } from '@selam/content/locales';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { DestinationsBrowser } from '@/components/destinations/destinations-browser';
import { DestinationMap } from '@/components/map/destination-map';
import { Reveal } from '@/components/motion/reveal';
import { PageHero } from '@/components/ui/page-hero';
import { SectionHeading } from '@/components/ui/section-heading';
import { getDestinations, getTours } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

type Props = {
  params: Promise<{ locale: AppLocale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'destinations' });
  return pageMetadata(locale, '/destinations', {
    title: t('metaTitle'),
    description: t('metaDescription'),
    image: '/media/photos/simien-mountains.webp',
  });
}

export default async function DestinationsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  const [t, nav, destinations, tours] = await Promise.all([
    getTranslations('destinations'),
    getTranslations('nav'),
    getDestinations(locale),
    getTours(locale),
  ]);
  const used = DESTINATION_CATEGORIES.filter((category) =>
    destinations.some((destination) => destination.categories.includes(category)),
  );
  const requested = typeof query.category === 'string' ? (query.category as DestinationCategory) : undefined;

  return (
    <>
      <PageHero
        eyebrow={t('eyebrow')}
        title={t('title')}
        intro={t('intro')}
        image={destinations.find((item) => item.slug === 'simien-mountains')?.image ?? destinations[0]?.image}
        crumbs={[{ href: '/', label: nav('home') }, { label: nav('destinations') }]}
      />
      <section className="bg-ivory py-20">
        <div className="container-page">
          <DestinationsBrowser
            destinations={destinations}
            categories={used}
            initialCategory={requested && used.includes(requested) ? requested : undefined}
          />
        </div>
      </section>
      <section className="bg-[#0d3024] py-24 text-ivory">
        <div className="container-page">
          <SectionHeading eyebrow={t('location')} title={t('mapTitle')} tone="light" />
          <Reveal className="mt-12">
            <DestinationMap
              destinations={destinations}
              tours={tours.map(({ slug, title, route, durationDays }) => ({ slug, title, route, durationDays }))}
            />
          </Reveal>
        </div>
      </section>
    </>
  );
}
