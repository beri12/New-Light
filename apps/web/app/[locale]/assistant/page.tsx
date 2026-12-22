import type { AppLocale } from '@selam/content/locales';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AssistantPlanner } from '@/components/account/assistant-planner';
import { getDestinations, getTours } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'account' });
  return { ...pageMetadata(locale, '/assistant', { title: t('assistantTitle'), description: t('assistantBody') }), robots: { index: false } };
}

export default async function AssistantPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tours, destinations, english] = await Promise.all([
    getTranslations('account'),
    getTours(locale),
    getDestinations(locale),
    getDestinations('en'),
  ]);
  const titles = Object.fromEntries(tours.map((tour) => [tour.slug, tour.title]));
  // The assistant answers with English place names; map them to this language.
  const places = Object.fromEntries(
    english.map((place) => [place.name.toLowerCase(), destinations.find((d) => d.slug === place.slug)?.name ?? place.name]),
  );
  return (
    <div className="bg-ivory pb-24 pt-40">
      <div className="container-page max-w-4xl">
        <p className="eyebrow">{t('assistantEyebrow')}</p>
        <h1 className="display-md mt-4 text-ink">{t('assistantTitle')}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{t('assistantBody')}</p>
        <AssistantPlanner titles={titles} places={places} />
      </div>
    </div>
  );
}
