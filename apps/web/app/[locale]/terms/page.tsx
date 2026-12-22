import type { AppLocale } from '@selam/content/locales';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHero } from '@/components/ui/page-hero';
import { formatDate } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: AppLocale }> };

const UPDATED = '2026-12-01';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'legal' });
  return pageMetadata(locale, '/terms', { title: t('termsTitle'), description: t('termsIntro') });
}

export default async function LegalPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav] = await Promise.all([getTranslations('legal'), getTranslations('nav')]);
  const sections = [1, 2, 3, 4].map((n) => ({
    title: t(`terms${n}Title` as 'terms1Title'),
    body: t(`terms${n}Body` as 'terms1Body'),
  }));
  return (
    <>
      <PageHero
        image="/media/photos/simien-mountains.webp"
        eyebrow={t('updated', { date: formatDate(UPDATED, locale) })}
        title={t('termsTitle')}
        intro={t('termsIntro')}
        crumbs={[{ href: '/', label: nav('home') }, { label: t('termsTitle') }]}
        compact
      />
      <section className="bg-ivory py-20">
        <div className="container-page prose-travel max-w-3xl">
          {sections.map((section) => (
            <div key={section.title}>
              <h2>{section.title}</h2>
              <p>{section.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
