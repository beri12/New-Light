'use client';

import type { TourCategory } from '@selam/content/types';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { Img } from '../ui/img';

/**
 * A list of travel styles: hovering a row swaps the photograph beside it,
 * a pattern borrowed from editorial magazine indexes.
 */
export function TravelStyles({ styles }: { styles: Array<{ category: TourCategory; image: string | null; count: number }> }) {
  const t = useTranslations('categories');
  const [active, setActive] = useState(0);
  const current = styles[active];

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
      <div className="relative hidden aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] lg:block">
        <AnimatePresence mode="popLayout">
          <motion.div
            key={current?.category}
            className="absolute inset-0"
            initial={{ clipPath: 'inset(0 0 100% 0)', scale: 1.15 }}
            animate={{ clipPath: 'inset(0 0 0% 0)', scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
          >
            <Img src={current?.image} alt="" className="h-full w-full" sizes="45vw" />
          </motion.div>
        </AnimatePresence>
      </div>
      <ul className="border-t border-ivory/15">
        {styles.map((style, index) => (
          <li key={style.category}>
            <Link
              href={`/tours?category=${style.category}`}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              className="group flex items-center gap-6 border-b border-ivory/15 py-5"
            >
              <span className="w-10 text-sm tabular-nums text-ivory/45">{String(index + 1).padStart(2, '0')}</span>
              <span className="flex-1">
                <span
                  className={`block font-[family-name:var(--font-display)] text-[clamp(1.5rem,2.6vw,2.3rem)] leading-tight transition-colors duration-500 ${
                    index === active ? 'text-gold' : 'text-ivory'
                  }`}
                >
                  {t(`tour.${style.category}`)}
                </span>
                <span className="mt-1 block text-sm text-ivory/60">{t(`tourBlurb.${style.category}`)}</span>
              </span>
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-ivory/25 transition-all duration-500 group-hover:rotate-45 group-hover:border-gold group-hover:bg-gold group-hover:text-ink">
                <ArrowUpRight className="rtl-flip size-5" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
