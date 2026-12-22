import type { PostView } from '@selam/content/types';
import { ArrowUpRight, Clock } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { formatDate } from '@/lib/format';
import { Img } from './img';

export function PostCard({ post, large = false }: { post: PostView; large?: boolean }) {
  const t = useTranslations('common');
  const tc = useTranslations('categories.blog');
  const locale = useLocale();
  return (
    <article className="group relative flex h-full flex-col">
      <Img
        src={post.image}
        alt={post.title}
        className={`img-zoom rounded-[var(--radius-card)] ${large ? 'aspect-[16/10]' : 'aspect-[4/3]'}`}
        sizes={large ? '(min-width: 1024px) 55vw, 100vw' : '(min-width: 1024px) 30vw, 100vw'}
      />
      <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-medium uppercase tracking-[0.12em] text-muted">
        <span className="text-gold-ink">{tc(post.category as 'culture')}</span>
        <span className="whitespace-nowrap">
          <span aria-hidden="true" className="me-3">·</span>
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time>
        </span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <span aria-hidden="true" className="me-2">·</span>
          <Clock className="size-3.5" aria-hidden="true" />
          {t('minRead', { count: post.readingMinutes })}
        </span>
      </div>
      <h3 className={`mt-3 leading-snug text-ink ${large ? 'text-3xl' : 'text-2xl'}`}>
        <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
          {post.title}
        </Link>
      </h3>
      <p className="mt-3 line-clamp-3 text-[0.95rem] leading-relaxed text-muted">{post.excerpt}</p>
      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-forest">
        {t('readMore')}
        <ArrowUpRight className="rtl-flip size-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </article>
  );
}
