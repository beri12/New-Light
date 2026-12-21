'use client';

import type { TestimonialView } from '@selam/content/types';
import { AnimatePresence, motion } from 'framer-motion';
import { BadgeCheck, ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useState } from 'react';

/**
 * Real, consented reviews from the database. The section is not rendered at
 * all until at least one is published; nothing here is invented.
 */
export function Testimonials({ items }: { items: TestimonialView[] }) {
  const t = useTranslations('testimonials');
  const tc = useTranslations('common');
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = items.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    const id = window.setInterval(() => setIndex((value) => (value + 1) % count), 7000);
    return () => window.clearInterval(id);
  }, [count, paused]);

  if (count === 0) return null;
  const item = items[index];

  return (
    <div
      className="relative mx-auto max-w-4xl text-center"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <Quote className="mx-auto size-12 text-gold" aria-hidden="true" />
      <div aria-live="polite" className="min-h-[16rem]">
        <AnimatePresence mode="wait">
          <motion.figure
            key={item.id}
            initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -16, filter: 'blur(6px)' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="mt-6 flex justify-center gap-1" aria-label={t('ratingLabel', { rating: item.rating })}>
              {Array.from({ length: 5 }, (_, star) => (
                <Star
                  key={star}
                  className={`size-5 ${star < item.rating ? 'fill-gold text-gold' : 'text-ivory/25'}`}
                  aria-hidden="true"
                />
              ))}
            </p>
            <blockquote className="mt-6 font-[family-name:var(--font-display)] text-[clamp(1.4rem,2.6vw,2.2rem)] leading-snug text-ivory">
              “{item.quote}”
            </blockquote>
            <figcaption className="mt-8 flex items-center justify-center gap-4">
              {item.photoUrl ? (
                <Image src={item.photoUrl} alt="" width={56} height={56} className="size-14 rounded-full object-cover" />
              ) : null}
              <span className="text-start">
                <span className="block font-semibold text-ivory">
                  {item.name}
                  {item.country ? <span className="font-normal text-ivory/60"> · {item.country}</span> : null}
                </span>
                {item.tour ? <span className="block text-sm text-ivory/60">{t('travelledOn', { tour: item.tour.title })}</span> : null}
                {item.verified ? (
                  <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-gold">
                    <BadgeCheck className="size-4" aria-hidden="true" />
                    {t('verified')}
                  </span>
                ) : null}
              </span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      {count > 1 ? (
        <div className="mt-10 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setIndex((index - 1 + count) % count)}
            aria-label={tc('previous')}
            className="inline-flex size-11 items-center justify-center rounded-full border border-ivory/25 hover:border-gold hover:text-gold"
          >
            <ChevronLeft className="rtl-flip size-5" aria-hidden="true" />
          </button>
          <div className="flex gap-2">
            {items.map((entry, dot) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setIndex(dot)}
                aria-label={`${dot + 1} / ${count}`}
                aria-current={dot === index}
                className={`h-1.5 rounded-full transition-all duration-500 ${dot === index ? 'w-8 bg-gold' : 'w-3 bg-ivory/30'}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setIndex((index + 1) % count)}
            aria-label={tc('next')}
            className="inline-flex size-11 items-center justify-center rounded-full border border-ivory/25 hover:border-gold hover:text-gold"
          >
            <ChevronRight className="rtl-flip size-5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
