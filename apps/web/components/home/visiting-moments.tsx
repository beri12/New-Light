'use client';

import type { GalleryView } from '@selam/content/types';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useLayoutEffect, useRef } from 'react';
import { Link } from '@/i18n/navigation';
import { Img } from '../ui/img';

gsap.registerPlugin(ScrollTrigger);

/**
 * "On the road" scene. On large screens with motion allowed the section pins:
 * the centre photo starts full-bleed and draws back into a framed card while
 * the other photos fly in around it and settle into a collage. Elsewhere it
 * is a plain grid that fades in.
 */
const SLOTS = [
  // centre: full-bleed at first, then a card
  'col-span-2 aspect-[16/9] lg:absolute lg:inset-0 lg:aspect-auto',
  'aspect-[4/5] lg:absolute lg:bottom-[5%] lg:start-[26%] lg:w-[11vw]',
  'aspect-[3/2] lg:absolute lg:top-[10%] lg:end-[4%] lg:w-[22vw]',
  'aspect-square lg:absolute lg:bottom-[6%] lg:end-[7%] lg:w-[16vw]',
  'aspect-[16/9] lg:absolute lg:top-[4%] lg:start-[40%] lg:w-[14vw]',
  'aspect-[16/9] lg:absolute lg:bottom-[2.5%] lg:start-[52%] lg:w-[12vw]',
];

export function VisitingMoments({ items }: { items: GalleryView[] }) {
  const t = useTranslations('home');
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const media = gsap.matchMedia();

    media.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const rtl = document.documentElement.dir === 'rtl';
      const centre = section.querySelector<HTMLElement>('[data-moment="0"]');
      const centreImage = centre?.querySelector<HTMLElement>('img');
      const shade = section.querySelector<HTMLElement>('[data-moment-shade]');
      const others = gsap.utils.toArray<HTMLElement>('[data-moment]:not([data-moment="0"])', section);
      const words = gsap.utils.toArray<HTMLElement>('[data-moment-word]', section);
      if (!centre) return;

      const timeline = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=160%',
          pin: true,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      timeline
        .fromTo(words, { yPercent: 110 }, { yPercent: 0, stagger: 0.04, duration: 0.5 }, 0)
        .fromTo(
          centre,
          { clipPath: 'inset(0% 0% 0% 0% round 0rem)' },
          { clipPath: 'inset(22% 31% 16% 31% round 1.75rem)', duration: 1.4, ease: 'power3.inOut' },
          0.35,
        )
        .fromTo(centreImage ?? centre, { scale: 1.35 }, { scale: 1, duration: 1.4, ease: 'power3.inOut' }, 0.35)
        .to(shade, { opacity: 0, duration: 0.8 }, 0.6);

      others.forEach((element, index) => {
        const fromStart = index % 2 === 0;
        const direction = (fromStart ? -1 : 1) * (rtl ? -1 : 1);
        timeline.fromTo(
          element,
          { xPercent: direction * 120, y: 160, rotate: direction * 10, opacity: 0, scale: 0.7 },
          { xPercent: 0, y: 0, rotate: direction * -2.5, opacity: 1, scale: 1, duration: 1, ease: 'power3.out' },
          0.9 + index * 0.14,
        );
      });

      // A slow drift at the end, so the collage keeps breathing until the pin releases.
      timeline.to(others, { y: (index) => (index % 2 ? -24 : 24), duration: 0.6, ease: 'none' }, '>-0.1');
      return () => timeline.scrollTrigger?.kill();
    });

    return () => media.revert();
  }, [items.length]);

  if (items.length === 0) return null;
  const title = t('momentsTitle');

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-ink py-24 text-ivory lg:h-[100svh] lg:py-0" aria-labelledby="moments-title">
      <div className="container-page lg:pointer-events-none lg:absolute lg:start-0 lg:top-0 lg:z-20 lg:w-[30%] lg:pt-[12vh]">
        <p className="eyebrow text-gold">{t('momentsEyebrow')}</p>
        <h2 id="moments-title" className="display-lg mt-5 text-ivory">
          {title.split(' ').map((word, index) => (
            <span key={index} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
              <span data-moment-word className="inline-block">
                {word}
                {'\u00a0'}
              </span>
            </span>
          ))}
        </h2>
        <p className="mt-6 max-w-md text-ivory/75 lg:max-w-[24rem]">{t('momentsBody')}</p>
        <Link href="/gallery" className="btn btn-gold pointer-events-auto mt-8">
          {t('galleryCta')}
          <ArrowUpRight className="rtl-flip size-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="container-page mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:static lg:mt-0 lg:block lg:max-w-none lg:px-0">
        {items.slice(0, SLOTS.length).map((item, index) => (
          <figure
            key={item.id}
            data-moment={index}
            className={`group relative overflow-hidden rounded-3xl bg-forest/40 lg:rounded-[1.5rem] ${SLOTS[index]} ${
              index === 0 ? 'lg:z-0 lg:rounded-none' : 'lg:z-10 shadow-2xl shadow-ink/50'
            }`}
          >
            <Img
              src={item.url}
              alt={item.alt}
              className="h-full w-full"
              sizes={index === 0 ? '100vw' : '(min-width: 1024px) 22vw, 50vw'}
            />
            {index === 0 ? (
              <div data-moment-shade className="absolute inset-0 hidden bg-gradient-to-r from-ink/85 via-ink/40 to-transparent lg:block rtl:bg-gradient-to-l" />
            ) : null}
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent px-4 pb-3 pt-10 text-xs font-medium opacity-100 transition-opacity duration-500 lg:opacity-0 lg:group-hover:opacity-100">
              {item.title}
              {item.credit ? <span className="block text-[0.65rem] font-normal text-ivory/60">{item.credit}</span> : null}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
