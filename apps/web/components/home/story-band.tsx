'use client';

import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { Link } from '@/i18n/navigation';
import { Img } from '../ui/img';

/**
 * A pinned storytelling section: the copy stays put while three photographs
 * slide over one another as you scroll.
 */
export function StoryBand({ images }: { images: Array<string | null> }) {
  const t = useTranslations('home');
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const second = useTransform(scrollYProgress, [0.15, 0.45], reduced ? ['0%', '0%'] : ['105%', '0%']);
  const third = useTransform(scrollYProgress, [0.5, 0.8], reduced ? ['0%', '0%'] : ['105%', '0%']);
  const firstScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.92]);
  const bg = useTransform(scrollYProgress, [0, 1], ['#ede6d6', '#dccfb2']);

  return (
    <motion.section ref={ref} style={{ backgroundColor: bg }} className="relative lg:h-[260vh]">
      <div className="container-page grid gap-12 py-24 lg:sticky lg:top-0 lg:h-[100svh] lg:grid-cols-2 lg:items-center lg:py-0">
        <div>
          <p className="eyebrow">{t('storyEyebrow')}</p>
          <h2 className="display-lg mt-6 text-ink">{t('storyTitle')}</h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-[#3b4b41]">{t('storyBody')}</p>
          <Link href="/about" className="btn btn-forest mt-9">
            {t('storyCta')}
            <ArrowUpRight className="rtl-flip size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-ink shadow-[0_40px_80px_-40px_rgba(11,43,32,0.6)] lg:aspect-auto lg:h-[76vh]">
          <motion.div className="absolute inset-0" style={{ scale: firstScale }}>
            <Img src={images[0]} alt="" className="h-full w-full" sizes="(min-width: 1024px) 45vw, 100vw" />
          </motion.div>
          <motion.div className="absolute inset-0" style={{ y: second }}>
            <Img src={images[1]} alt="" className="h-full w-full" sizes="(min-width: 1024px) 45vw, 100vw" />
          </motion.div>
          <motion.div className="absolute inset-0" style={{ y: third }}>
            <Img src={images[2]} alt="" className="h-full w-full" sizes="(min-width: 1024px) 45vw, 100vw" />
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
