'use client';

import type { PostView } from '@selam/content/types';
import { AnimatePresence, motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { PostCard } from '../ui/post-card';

export function BlogBrowser({ posts }: { posts: PostView[] }) {
  const t = useTranslations('blog');
  const tc = useTranslations('categories.blog');
  const tcommon = useTranslations('common');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const categories = useMemo(() => Array.from(new Set(posts.map((post) => post.category))), [posts]);

  const needle = query.trim().toLocaleLowerCase();
  const visible = posts.filter(
    (post) =>
      (!category || post.category === category) &&
      (!needle || `${post.title} ${post.excerpt} ${post.body} ${post.tags.join(' ')}`.toLocaleLowerCase().includes(needle)),
  );
  const featured = !needle && !category ? visible.find((post) => post.isFeatured) : undefined;
  const rest = visible.filter((post) => post !== featured);

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative w-full max-w-sm">
          <label htmlFor="blog-search" className="sr-only">
            {t('search')}
          </label>
          <Search className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            id="blog-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('searchPlaceholder')}
            className="field ps-11"
          />
        </div>
        <div role="group" aria-label={t('search')} className="flex flex-wrap gap-2">
          {['', ...categories].map((item) => (
            <button
              key={item || 'all'}
              type="button"
              aria-pressed={item === category}
              onClick={() => setCategory(item)}
              className={`min-h-11 rounded-full px-5 text-sm font-medium ${
                item === category ? 'bg-ink text-ivory' : 'border border-line bg-white text-ink hover:border-ink'
              }`}
            >
              {item ? tc(item as 'culture') : tcommon('all')}
            </button>
          ))}
        </div>
      </div>

      {featured ? (
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="mt-12">
          <p className="eyebrow mb-5">{t('featured')}</p>
          <div className="max-w-4xl">
            <PostCard post={featured} large />
          </div>
        </motion.div>
      ) : null}

      {visible.length === 0 ? (
        <p className="mt-12 text-muted" role="status">
          {t('empty')}
        </p>
      ) : (
        <motion.ul layout className="mt-14 grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {rest.map((post) => (
              <motion.li key={post.slug} layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <PostCard post={post} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </>
  );
}
