'use client';

import type { DestinationView } from '@selam/content/types';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useLayoutEffect, useRef } from 'react';
import { Link } from '@/i18n/navigation';
import { DestinationCard } from '../ui/destination-card';

gsap.registerPlugin(ScrollTrigger);

/**
 * Horizontal destination gallery. On large screens with motion allowed the
 * section pins and vertical scrolling travels the row sideways (reversed in
 * RTL). Everywhere else it is a native, swipeable scroll-snap row.
 */
export function DestinationRail({ destinations, intro }: { destinations: DestinationView[]; intro: React.ReactNode }) {
  const t = useTranslations('home');
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const media = gsap.matchMedia();
    media.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const rtl = document.documentElement.dir === 'rtl';
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);
      const tween = gsap.to(track, {
        x: () => (rtl ? distance() : -distance()),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
      // Each card tilts slightly as it travels.
      const cards = gsap.utils.toArray<HTMLElement>('[data-rail-card]', track);
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { rotate: rtl ? -2 : 2, y: 30 },
          {
            rotate: 0,
            y: 0,
            ease: 'none',
            scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'center center', scrub: true },
          },
        );
      });
      return () => tween.scrollTrigger?.kill();
    });
    return () => media.revert();
  }, [destinations.length]);

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-ivory py-24 lg:flex lg:h-[100svh] lg:items-center lg:py-0">
      <div
        ref={trackRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto px-[clamp(1.25rem,4vw,2.5rem)] pb-4 lg:overflow-visible lg:pb-0"
      >
        <div className="flex w-[82vw] shrink-0 snap-start flex-col justify-center sm:w-[60vw] lg:w-[34vw] lg:pe-10">
          {intro}
          <p className="mt-8 hidden items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted lg:flex">
            <span className="h-px w-10 bg-muted" />
            {t('dragHint')}
          </p>
        </div>
        {destinations.map((destination, index) => (
          <div
            key={destination.slug}
            data-rail-card
            className={`w-[78vw] shrink-0 snap-start sm:w-[46vw] lg:w-[25vw] ${index % 2 === 1 ? 'lg:mt-20' : ''}`}
          >
            <DestinationCard destination={destination} sizes="(min-width: 1024px) 25vw, 78vw" />
          </div>
        ))}
        <div className="flex w-[60vw] shrink-0 snap-start items-center justify-center sm:w-[30vw] lg:w-[20vw]">
          <Link
            href="/destinations"
            className="group flex aspect-square w-full max-w-60 flex-col items-center justify-center rounded-full border border-ink/20 text-center text-ink transition-colors duration-500 hover:bg-ink hover:text-ivory"
          >
            <ArrowUpRight className="rtl-flip mb-3 size-7 transition-transform duration-500 group-hover:rotate-45" aria-hidden="true" />
            <span className="max-w-[10rem] font-[family-name:var(--font-display)] text-xl">{t('destinationsCta')}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
