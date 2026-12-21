'use client';

import type { DestinationCategory, DestinationView } from '@selam/content/types';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { DestinationCard } from '../ui/destination-card';

export function DestinationsBrowser({
  destinations,
  categories,
  initialCategory,
}: {
  destinations: DestinationView[];
  categories: DestinationCategory[];
  initialCategory?: DestinationCategory;
}) {
  const t = useTranslations('destinations');
  const tc = useTranslations('categories.destination');
  const tcommon = useTranslations('common');
  const [category, setCategory] = useState<DestinationCategory | ''>(initialCategory ?? '');
  const visible = destinations.filter((item) => !category || item.categories.includes(category));

  function choose(next: DestinationCategory | '') {
    setCategory(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set('category', next);
    else url.searchParams.delete('category');
    window.history.replaceState(null, '', url);
  }

  return (
    <div>
      <div role="group" aria-label={t('filterLabel')} className="flex flex-wrap gap-2">
        {(['', ...categories] as Array<DestinationCategory | ''>).map((item) => {
          const active = item === category;
          return (
            <button
              key={item || 'all'}
              type="button"
              aria-pressed={active}
              onClick={() => choose(item)}
              className={`relative min-h-11 rounded-full px-5 text-sm font-medium transition-colors ${
                active ? 'text-ivory' : 'border border-line bg-white text-ink hover:border-ink'
              }`}
            >
              {active ? (
                <motion.span layoutId="destination-filter" className="absolute inset-0 -z-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
              ) : null}
              <span className="relative">{item ? tc(item) : tcommon('all')}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {tcommon('results', { count: visible.length })}
      </p>
      {visible.length === 0 ? (
        <p className="mt-10 rounded-[var(--radius-card)] border border-dashed border-line p-12 text-center text-muted">{t('empty')}</p>
      ) : (
        <motion.ul layout className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((destination, index) => (
              <motion.li
                key={destination.slug}
                layout
                initial={{ opacity: 0, y: 40, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: Math.min(index, 8) * 0.04 }}
              >
                <DestinationCard destination={destination} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
