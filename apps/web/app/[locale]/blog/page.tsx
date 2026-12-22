import type { AppLocale } from '@selam/content/locales';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BlogBrowser } from '@/components/blog/blog-browser';
import { PageHero } from '@/components/ui/page-hero';
import { getPosts } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'blog' });
  return pageMetadata(locale, '/blog', { title: t('metaTitle'), description: t('metaDescription'), image: '/media/photos/omo-valley-travellers.webp' });
}

export default async function BlogPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav, posts] = await Promise.all([getTranslations('blog'), getTranslations('nav'), getPosts(locale)]);
  return (
    <>
      <PageHero
        eyebrow={t('eyebrow')}
        title={t('title')}
        intro={t('intro')}
        image="/media/photos/omo-valley-travellers.webp"
        crumbs={[{ href: '/', label: nav('home') }, { label: nav('blog') }]}
        compact
      />
      <section className="bg-ivory py-16">
        <div className="container-page">
          <BlogBrowser posts={posts} />
        </div>
      </section>
    </>
  );
}
