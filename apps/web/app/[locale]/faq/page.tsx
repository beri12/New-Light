import type { AppLocale } from '@selam/content/locales';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Reveal } from '@/components/motion/reveal';
import { FaqList } from '@/components/ui/faq-list';
import { PageHero } from '@/components/ui/page-hero';
import { Link } from '@/i18n/navigation';
import { getFaqs } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'faq' });
  return pageMetadata(locale, '/faq', { title: t('metaTitle'), description: t('metaDescription'), image: '/media/photos/lake-tana.webp' });
}

export default async function FaqPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav, faqs] = await Promise.all([getTranslations('faq'), getTranslations('nav'), getFaqs(locale)]);
  const groups = ['planning', 'booking', 'travel'].map((category) => ({
    category,
    items: faqs.filter((item) => item.category === category),
  }));
  const other = faqs.filter((item) => !['planning', 'booking', 'travel'].includes(item.category));
  if (other.length) groups.push({ category: 'other', items: other });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: { '@type': 'Answer', text: item.answer },
            })),
          }),
        }}
      />
      <PageHero
        eyebrow={t('eyebrow')}
        title={t('title')}
        intro={t('intro')}
        image="/media/photos/lake-tana.webp"
        crumbs={[{ href: '/', label: nav('home') }, { label: nav('faq') }]}
        compact
      />
      <section className="bg-ivory py-20">
        <div className="container-page max-w-4xl space-y-14">
          {groups
            .filter((group) => group.items.length > 0)
            .map((group) => (
              <Reveal key={group.category}>
                {group.category !== 'other' ? (
                  <h2 className="mb-4 text-2xl text-ink">{t(group.category as 'planning')}</h2>
                ) : null}
                <FaqList items={group.items} />
              </Reveal>
            ))}
          <Reveal className="rounded-[var(--radius-card)] bg-ink p-10 text-ivory">
            <h2 className="text-3xl">{t('stillQuestions')}</h2>
            <Link href="/contact" className="btn btn-gold mt-6">
              {nav('contact')}
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
