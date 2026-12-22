import type { AppLocale } from '@selam/content/locales';
import type { TourCategory } from '@selam/content/types';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BUDGETS, type BudgetKey } from '@/lib/budgets';
import { ToursBrowser, type TourFilters } from '@/components/tours/tours-browser';
import { PageHero } from '@/components/ui/page-hero';
import { getDestinations, getTours } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

type Props = {
  params: Promise<{ locale: AppLocale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tours' });
  return pageMetadata(locale, '/tours', { title: t('metaTitle'), description: t('metaDescription'), image: '/media/photos/lalibela.webp' });
}

const one = (value: string | string[] | undefined) => (typeof value === 'string' ? value : '');

export default async function ToursPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  const [t, nav, tours, destinations] = await Promise.all([
    getTranslations('tours'),
    getTranslations('nav'),
    getTours(locale),
    getDestinations(locale),
  ]);

  const categories = new Set(tours.map((tour) => tour.category));
  const category = one(query.category) as TourCategory;
  const budget = one(query.budget) as BudgetKey;
  const duration = one(query.duration);
  const sort = one(query.sort);
  const destination = one(query.destination);
  const travellers = Number.parseInt(one(query.travellers), 10);

  const initial: TourFilters = {
    category: categories.has(category) ? category : '',
    budget: (BUDGETS as readonly string[]).includes(budget) ? budget : '',
    duration: ['short', 'medium', 'long'].includes(duration) ? (duration as TourFilters['duration']) : '',
    destination: destinations.some((item) => item.slug === destination) ? destination : '',
    travellers: Number.isFinite(travellers) && travellers > 0 ? travellers : null,
    sort: ['priceAsc', 'priceDesc', 'duration'].includes(sort) ? (sort as TourFilters['sort']) : 'featured',
  };

  return (
    <>
      <PageHero
        eyebrow={t('eyebrow')}
        title={t('title')}
        intro={t('intro')}
        image={tours.find((tour) => tour.slug === 'historic-north-circuit')?.image ?? tours[0]?.image}
        crumbs={[{ href: '/', label: nav('home') }, { label: nav('tours') }]}
        compact
      />
      <section className="bg-ivory py-16">
        <div className="container-page">
          <ToursBrowser tours={tours} destinations={destinations.map(({ slug, name }) => ({ slug, name }))} initial={initial} />
        </div>
      </section>
    </>
  );
}
