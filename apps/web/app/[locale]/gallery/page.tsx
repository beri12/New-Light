import type { AppLocale } from '@selam/content/locales';
import { GALLERY_CATEGORIES } from '@selam/content/types';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { GalleryBrowser } from '@/components/gallery/gallery-browser';
import { PageHero } from '@/components/ui/page-hero';
import { getGallery } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'gallery' });
  return pageMetadata(locale, '/gallery', { title: t('metaTitle'), description: t('metaDescription'), image: '/media/photos/simien-mountains.webp' });
}

export default async function GalleryPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav, items] = await Promise.all([getTranslations('gallery'), getTranslations('nav'), getGallery(locale)]);
  const categories = GALLERY_CATEGORIES.filter((category) => items.some((item) => item.category === category));
  return (
    <>
      <PageHero
        eyebrow={t('eyebrow')}
        title={t('title')}
        intro={t('intro')}
        image={items.find((item) => item.id === 'simien-mountains')?.url ?? items[0]?.url}
        crumbs={[{ href: '/', label: nav('home') }, { label: nav('gallery') }]}
        compact
      />
      <section className="bg-ivory py-16">
        <div className="container-page">
          <GalleryBrowser items={items} categories={categories} />
        </div>
      </section>
    </>
  );
}
