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
  return pageMetadata(locale, '/privacy', { title: t('privacyTitle'), description: t('privacyIntro') });
}

export default async function LegalPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav] = await Promise.all([getTranslations('legal'), getTranslations('nav')]);
  const sections = [1, 2, 3, 4].map((n) => ({
    title: t(`privacy${n}Title` as 'privacy1Title'),
    body: t(`privacy${n}Body` as 'privacy1Body'),
  }));
  return (
    <>
      <PageHero
        image="/media/photos/lake-tana.webp"
        eyebrow={t('updated', { date: formatDate(UPDATED, locale) })}
        title={t('privacyTitle')}
        intro={t('privacyIntro')}
        crumbs={[{ href: '/', label: nav('home') }, { label: t('privacyTitle') }]}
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
