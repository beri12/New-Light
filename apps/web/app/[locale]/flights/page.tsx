import type { AppLocale } from '@selam/content/locales';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { EnquiryLayout } from '@/components/forms/enquiry-page';
import { FlightForm } from '@/components/forms/flight-form';
import { PageHero } from '@/components/ui/page-hero';
import { getSettings } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'flights' });
  return pageMetadata(locale, '/flights', { title: t('metaTitle'), description: t('metaDescription'), image: '/media/photos/danakil-depression.webp' });
}

export default async function FlightsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav, settings] = await Promise.all([getTranslations('flights'), getTranslations('nav'), getSettings()]);
  return (
    <>
      <PageHero
        eyebrow={t('eyebrow')}
        title={t('title')}
        intro={t('intro')}
        image="/media/photos/blue-nile-gorge.webp"
        crumbs={[{ href: '/', label: nav('home') }, { label: nav('flights') }]}
        compact
      />
      <EnquiryLayout honesty={t('honesty')} perks={[t('perks1'), t('perks2'), t('perks3')]}>
        <FlightForm whatsappNumber={settings.whatsappNumber} />
      </EnquiryLayout>
    </>
  );
}
