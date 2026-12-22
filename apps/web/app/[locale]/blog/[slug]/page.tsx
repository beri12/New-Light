import { POSTS } from '@selam/content';
import { LOCALES, type AppLocale } from '@selam/content/locales';
import { Clock } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ShareButtons } from '@/components/blog/share-buttons';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal';
import { FallbackNotice } from '@/components/ui/fallback-notice';
import { PageHero } from '@/components/ui/page-hero';
import { PostCard } from '@/components/ui/post-card';
import { getPost, getPosts } from '@/lib/content';
import { formatDate } from '@/lib/format';
import { SITE_URL, breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: AppLocale; slug: string }> };

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => POSTS.map((post) => ({ locale, slug: post.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPost(locale, slug);
  if (!post) return {};
  const base = pageMetadata(locale, `/blog/${slug}`, {
    title: post.seoTitle ?? post.title,
    description: post.seoDescription ?? post.excerpt,
    image: post.image,
  });
  return { ...base, openGraph: { ...base.openGraph, type: 'article', publishedTime: post.publishedAt } };
}

export default async function PostPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const post = await getPost(locale, slug);
  if (!post) notFound();
  const [t, tc, tcat, nav, posts] = await Promise.all([
    getTranslations('blog'),
    getTranslations('common'),
    getTranslations('categories.blog'),
    getTranslations('nav'),
    getPosts(locale),
  ]);
  const related = posts
    .filter((item) => item.slug !== slug)
    .sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category))
    .slice(0, 3);
  const url = `${SITE_URL}/${locale}/blog/${slug}`;

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              '@context': 'https://schema.org',
              '@type': 'BlogPosting',
              headline: post.title,
              description: post.excerpt,
              datePublished: post.publishedAt,
              inLanguage: locale,
              image: post.image ? `${SITE_URL}${post.image}` : undefined,
              mainEntityOfPage: url,
              publisher: { '@type': 'Organization', name: 'New Light Tour and Travel' },
            },
            breadcrumbJsonLd([
              { name: nav('home'), url: `/${locale}` },
              { name: nav('blog'), url: `/${locale}/blog` },
              { name: post.title, url: `/${locale}/blog/${slug}` },
            ]),
          ]),
        }}
      />
      <PageHero
        eyebrow={tcat(post.category as 'culture')}
        title={post.title}
        intro={post.excerpt}
        image={post.image}
        imageAlt={post.title}
        crumbs={[{ href: '/', label: nav('home') }, { href: '/blog', label: nav('blog') }, { label: post.title }]}
      >
        <p className="mt-6 flex flex-wrap items-center gap-3 text-sm text-ivory/75">
          <time dateTime={post.publishedAt}>{t('published', { date: formatDate(post.publishedAt, locale) })}</time>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4" aria-hidden="true" />
            {tc('minRead', { count: post.readingMinutes })}
          </span>
        </p>
      </PageHero>
      <FallbackNotice show={post.fallback} />
      <section className="bg-ivory py-20">
        <div className="container-page max-w-3xl">
          <div className="prose-travel">
            {post.body.split(/\n\n+/).map((block, index) =>
              block.startsWith('## ') ? (
                <Reveal key={index}>
                  <h2>{block.slice(3)}</h2>
                </Reveal>
              ) : (
                <Reveal key={index}>
                  <p>{block}</p>
                </Reveal>
              ),
            )}
          </div>
          <div className="mt-12 border-t border-line pt-8">
            <ShareButtons url={url} title={post.title} />
          </div>
        </div>
      </section>
      {related.length > 0 ? (
        <section className="bg-white py-20">
          <div className="container-page">
            <h2 className="display-md text-ink">{t('related')}</h2>
            <Stagger className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <StaggerItem key={item.slug}>
                  <PostCard post={item} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}
    </article>
  );
}
