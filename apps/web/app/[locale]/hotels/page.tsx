import type { AppLocale } from '@selam/content/locales';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { EnquiryLayout } from '@/components/forms/enquiry-page';
import { HotelForm } from '@/components/forms/hotel-form';
import { PageHero } from '@/components/ui/page-hero';
import { getDestinations, getSettings } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'hotels' });
  return pageMetadata(locale, '/hotels', { title: t('metaTitle'), description: t('metaDescription'), image: '/media/highland-village.webp' });
}

export default async function HotelsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav, destinations, settings] = await Promise.all([
    getTranslations('hotels'),
    getTranslations('nav'),
    getDestinations(locale),
    getSettings(),
  ]);
  return (
    <>
      <PageHero
        eyebrow={t('eyebrow')}
        title={t('title')}
        intro={t('intro')}
        image="/media/highland-village.webp"
        crumbs={[{ href: '/', label: nav('home') }, { label: nav('hotels') }]}
        compact
      />
      <EnquiryLayout honesty={t('honesty')} perks={[t('perks1'), t('perks2'), t('perks3')]}>
        <HotelForm destinations={destinations.map(({ slug, name }) => ({ slug, name }))} whatsappNumber={settings.whatsappNumber} />
      </EnquiryLayout>
    </>
  );
}
