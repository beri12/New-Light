'use client';

import type { GalleryCategory, GalleryView } from '@selam/content/types';
import { AnimatePresence, motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import { Lightbox } from './lightbox';

/** Masonry gallery with category filters and a full-screen lightbox. Images lazy-load. */
export function GalleryBrowser({ items, categories }: { items: GalleryView[]; categories: GalleryCategory[] }) {
  const t = useTranslations('gallery');
  const tc = useTranslations('categories.gallery');
  const tcommon = useTranslations('common');
  const [category, setCategory] = useState<GalleryCategory | ''>('');
  const [open, setOpen] = useState<number | null>(null);
  const visible = items.filter((item) => !category || item.category === category);

  return (
    <>
      <div role="group" aria-label={t('filter')} className="flex flex-wrap gap-2">
        {(['', ...categories] as Array<GalleryCategory | ''>).map((item) => {
          const active = item === category;
          return (
            <button
              key={item || 'all'}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(item)}
              className={`relative min-h-11 rounded-full px-5 text-sm font-medium ${active ? 'text-ivory' : 'border border-line bg-white text-ink hover:border-ink'}`}
            >
              {active ? <motion.span layoutId="gallery-filter" className="absolute inset-0 rounded-full bg-ink" /> : null}
              <span className="relative">{item ? tc(item) : tcommon('all')}</span>
            </button>
          );
        })}
      </div>

      <motion.ul layout className="mt-10 columns-1 gap-5 sm:columns-2 lg:columns-3">
        <AnimatePresence mode="popLayout">
          {visible.map((item, index) => (
            <motion.li
              key={item.id}
              layout
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: Math.min(index, 9) * 0.04 }}
              className="mb-5 break-inside-avoid"
            >
              <button
                type="button"
                onClick={() => setOpen(index)}
                data-cursor="view"
                data-cursor-label={item.kind === 'VIDEO' ? t('video') : '+'}
                aria-label={t('open', { title: item.title })}
                className="group relative block w-full overflow-hidden rounded-2xl bg-sand"
              >
                <Image
                  src={item.kind === 'VIDEO' ? item.posterUrl ?? item.url : item.url}
                  alt={item.alt}
                  width={item.width ?? 1600}
                  height={index % 3 === 1 ? Math.round((item.height ?? 1000) * 1.3) : item.height ?? 1000}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  loading="lazy"
                  className={`w-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105 ${index % 3 === 1 ? 'aspect-[4/5]' : 'aspect-[16/10]'}`}
                />
                <span className="absolute inset-0 flex items-end bg-gradient-to-t from-ink/80 via-transparent to-transparent p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="text-start">
                    <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-gold">{tc(item.category)}</span>
                    <span className="mt-1 block font-[family-name:var(--font-display)] text-lg text-ivory">{item.title}</span>
                  </span>
                </span>
                {item.kind === 'VIDEO' ? (
                  <span className="absolute start-4 top-4 inline-flex items-center gap-2 rounded-full bg-ivory/90 px-3 py-1.5 text-xs font-semibold text-ink">
                    <Play className="size-3.5" aria-hidden="true" />
                    {t('video')}
                  </span>
                ) : null}
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      <Lightbox
        items={visible.map((item) => ({ ...item, posterUrl: item.posterUrl }))}
        index={open}
        onChange={setOpen}
        onClose={() => setOpen(null)}
      />
    </>
  );
}
