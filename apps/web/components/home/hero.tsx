'use client';

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDown, ArrowUpRight, MapPin, Pause, Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { Magnetic } from '../motion/magnetic';
import { SplitWords } from '../motion/split-words';

const EASE = [0.16, 1, 0.3, 1] as const;

interface HeroProps {
  videoUrl: string | null;
  mobileVideoUrl: string | null;
  posterUrl: string | null;
}

/**
 * Full-screen film hero. The video is muted, loops, and only loads when it
 * makes sense: not for reduced motion, not on Save-Data or slow connections,
 * and a lighter file on small screens. The poster is always the first paint.
 */
export function Hero({ videoUrl, mobileVideoUrl, posterUrl }: HeroProps) {
  const t = useTranslations('hero');
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [source, setSource] = useState<string | null>(null);
  const [playing, setPlaying] = useState(true);

  // Pick the right film for this device and connection, after hydration.
  useEffect(() => {
    if (reduced) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? '')) return;
    const small = window.matchMedia('(max-width: 767px)').matches;
    setSource(small ? mobileVideoUrl ?? videoUrl : videoUrl);
  }, [reduced, videoUrl, mobileVideoUrl]);

  // Pause the film when the hero is off screen, to save battery.
  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!playing) return;
      if (entry.isIntersecting) void video.play().catch(() => undefined);
      else video.pause();
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, [source, playing]);

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
  }

  // Scroll: the film drifts and scales, the copy lifts away.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1.05, reduced ? 1.05 : 1.22]);
  const mediaY = useTransform(scrollYProgress, [0, 1], ['0%', reduced ? '0%' : '18%']);
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', reduced ? '0%' : '-30%']);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // Pointer: layered parallax for the floating elements.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 20 });
  const sy = useSpring(py, { stiffness: 60, damping: 20 });
  const farX = useTransform(sx, (value) => value * -18);
  const farY = useTransform(sy, (value) => value * -12);
  const nearX = useTransform(sx, (value) => value * 26);
  const nearY = useTransform(sy, (value) => value * 18);

  return (
    <section
      ref={sectionRef}
      className="grain relative isolate flex min-h-[100svh] items-end overflow-hidden bg-ink text-ivory"
      onPointerMove={(event) => {
        if (event.pointerType !== 'mouse' || reduced) return;
        px.set(event.clientX / window.innerWidth - 0.5);
        py.set(event.clientY / window.innerHeight - 0.5);
      }}
    >
      <motion.div className="absolute inset-0 -z-20" style={{ scale: mediaScale, y: mediaY, x: farX }}>
        {posterUrl ? (
          <Image src={posterUrl} alt="" fill priority sizes="100vw" className="object-cover" />
        ) : null}
        {source ? (
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            src={source}
            poster={posterUrl ?? undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
          />
        ) : null}
      </motion.div>

      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_30%_60%,rgba(11,43,32,0.25),rgba(11,43,32,0.8))]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/60 via-transparent to-ink" />

      {/* Decorative drawn line, a route across the hero */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 1200 600"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-60"
        preserveAspectRatio="none"
        style={{ x: nearX, y: nearY }}
      >
        <motion.path
          d="M-20 520 C 220 420, 330 560, 520 430 S 860 260, 1000 320 S 1180 200, 1240 140"
          fill="none"
          stroke="#d7a84b"
          strokeWidth="1.5"
          strokeDasharray="6 10"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 3.2, ease: EASE, delay: 0.8 }}
        />
      </motion.svg>

      <motion.div className="container-page relative w-full pb-28 pt-40 sm:pb-36" style={{ y: copyY, opacity: copyOpacity }}>
        <motion.p
          className="eyebrow text-gold"
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.3 }}
        >
          {t('eyebrow')}
        </motion.p>
        <SplitWords as="h1" immediate text={t('title')} className="display-xl mt-6 max-w-5xl" delay={0.45} stagger={0.12} />
        <motion.p
          className="mt-7 max-w-xl text-lg leading-relaxed text-ivory/85 sm:text-xl"
          initial={reduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: EASE, delay: 1.05 }}
        >
          {t('subtitle')}
        </motion.p>
        <motion.div
          className="mt-10 flex flex-wrap gap-3"
          initial={reduced ? false : 'hidden'}
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 1.3 } } }}
        >
          {[
            { href: '/destinations', label: t('ctaExplore'), className: 'btn btn-gold' },
            { href: '/tours', label: t('ctaTours'), className: 'btn btn-ghost-light' },
            { href: '/contact', label: t('ctaPlan'), className: 'btn btn-ghost-light' },
          ].map((cta) => (
            <motion.div
              key={cta.href}
              variants={{ hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } } }}
            >
              <Magnetic>
                <Link href={cta.href} className={cta.className}>
                  {cta.label}
                  <ArrowUpRight className="rtl-flip size-4" aria-hidden="true" />
                </Link>
              </Magnetic>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* Floating "now showing" label */}
      <motion.div
        className="glass-dark absolute end-[clamp(1.25rem,4vw,2.5rem)] top-[30%] hidden items-center gap-3 rounded-2xl px-4 py-3 lg:flex"
        initial={reduced ? false : { opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1, ease: EASE, delay: 1.8 }}
        style={{ x: nearX, y: nearY }}
      >
        <span className="inline-flex size-9 items-center justify-center rounded-full bg-gold text-ink">
          <MapPin className="size-4" aria-hidden="true" />
        </span>
        <span>
          <span className="block text-[0.65rem] uppercase tracking-[0.18em] text-ivory/65">{t('nowShowing')}</span>
          <span className="block text-sm font-medium">{t('nowShowingPlace')}</span>
        </span>
      </motion.div>

      {/* Controls and scroll cue */}
      <div className="container-page absolute inset-x-0 bottom-6 flex items-end justify-between">
        <a href="#search" className="group flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-ivory/75">
          <span className="relative block h-12 w-px overflow-hidden bg-ivory/25">
            <span className="animate-scroll-cue absolute inset-x-0 top-0 h-1/2 bg-gold" />
          </span>
          <span className="hidden sm:inline">{t('scroll')}</span>
          <ArrowDown className="size-4 sm:hidden" aria-hidden="true" />
        </a>
        {source ? (
          <button
            type="button"
            onClick={toggle}
            className="glass-dark inline-flex size-11 items-center justify-center rounded-full"
            aria-label={playing ? t('pause') : t('play')}
            aria-pressed={!playing}
          >
            {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
          </button>
        ) : null}
      </div>
    </section>
  );
}
