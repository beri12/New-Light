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
  /** The bundled film, used when the configured one fails to load. */
  fallbackVideoUrl: string;
  fallbackMobileVideoUrl: string;
}

/**
 * Full-screen film hero. The video is muted, loops, and only loads when it
 * makes sense: not for reduced motion, not on Save-Data or slow connections,
 * and a lighter file on small screens. The poster is always the first paint.
 */
export function Hero({ videoUrl, mobileVideoUrl, posterUrl, fallbackVideoUrl, fallbackMobileVideoUrl }: HeroProps) {
  const FALLBACK_FILM = fallbackVideoUrl;
  const FALLBACK_MOBILE = fallbackMobileVideoUrl;
  const t = useTranslations('hero');
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [source, setSource] = useState<string | null>(null);
  // Wide screens show the portrait film in a frame; narrower ones fill the screen with it.
  const [framed, setFramed] = useState(false);
  const [playing, setPlaying] = useState(false);

  // Pick the right film for this device and connection, after hydration.
  // Reduced motion still gets the film, but it waits for the play button.
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? '')) return;
    const small = window.matchMedia('(max-width: 767px)').matches;
    setSource(small ? (mobileVideoUrl ?? videoUrl ?? FALLBACK_MOBILE) : (videoUrl ?? FALLBACK_FILM));
  }, [videoUrl, mobileVideoUrl, FALLBACK_FILM, FALLBACK_MOBILE]);

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)');
    const update = () => setFramed(wide.matches);
    update();
    wide.addEventListener('change', update);
    return () => wide.removeEventListener('change', update);
  }, []);

  // Start the film once its element exists. Muted is set on the element
  // itself, before play(): browsers only allow autoplay for muted video, and
  // React's muted prop is not always applied in time.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !source) return;
    video.defaultMuted = true;
    video.muted = true;
    video.setAttribute('muted', '');
    if (reduced) {
      setPlaying(false);
      return;
    }
    const start = () => {
      video.play().then(() => setPlaying(true), () => setPlaying(false));
    };
    if (video.readyState >= 2) start();
    else video.addEventListener('canplay', start, { once: true });
    return () => video.removeEventListener('canplay', start);
  }, [source, framed, reduced]);

  // Pause the film when the hero is off screen, to save battery.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !source) return;
    const observer = new IntersectionObserver(([entry]) => {
      const video = videoRef.current;
      if (!video || !playing) return;
      if (entry.isIntersecting) void video.play().catch(() => undefined);
      else video.pause();
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, [source, playing, framed]);

  // A film URL that no longer exists (an old setting) falls back to the
  // bundled film; if that fails too, the poster stays.
  function onFilmError() {
    const small = window.matchMedia('(max-width: 767px)').matches;
    const fallback = small ? FALLBACK_MOBILE : FALLBACK_FILM;
    setSource((current) => (current && current !== fallback ? fallback : null));
    setPlaying(false);
  }

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.muted = true;
      video.play().then(() => setPlaying(true), () => setPlaying(false));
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
  const nearX = useTransform(sx, (value) => value * 26);
  const nearY = useTransform(sy, (value) => value * 18);

  const film = (className: string) => (
    <video
      ref={videoRef}
      className={className}
      src={source ?? undefined}
      poster={posterUrl ?? undefined}
      autoPlay={!reduced}
      muted
      loop
      onError={onFilmError}
      playsInline
      preload="metadata"
      aria-hidden="true"
    />
  );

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
          <Image
            src={posterUrl}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover lg:scale-110 lg:blur-2xl lg:brightness-75"
          />
        ) : null}
        {source && !framed ? film('absolute inset-0 h-full w-full object-cover') : null}
      </motion.div>

      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_30%_60%,rgba(11,43,32,0.25),rgba(11,43,32,0.8))]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/60 via-transparent to-ink" />

      {/* Wide screens: the film in a tall frame beside the headline */}
      {framed ? (
        <motion.div
          className="absolute end-[clamp(1.25rem,5vw,4rem)] top-28 bottom-24 z-0 aspect-[9/16] overflow-hidden rounded-[2rem] border border-ivory/20 shadow-2xl shadow-ink/60"
          initial={reduced ? false : { opacity: 0, y: 60, clipPath: 'inset(20% 0% 20% 0% round 2rem)' }}
          animate={{ opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 2rem)' }}
          transition={{ duration: 1.4, ease: EASE, delay: 0.5 }}
          style={{ x: nearX }}
        >
          {posterUrl ? <Image src={posterUrl} alt="" fill priority sizes="30vw" className="object-cover" /> : null}
          {source ? film('absolute inset-0 h-full w-full object-cover') : null}
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/80 to-transparent" />
          <span className="absolute inset-x-5 bottom-5 flex items-center gap-3">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-gold text-ink">
              <MapPin className="size-4" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-[0.65rem] uppercase tracking-[0.18em] text-ivory/65">{t('nowShowing')}</span>
              <span className="block text-sm font-medium">{t('nowShowingPlace')}</span>
            </span>
          </span>
        </motion.div>
      ) : null}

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

      <motion.div className="container-page relative w-full pb-28 pt-40 sm:pb-36 lg:pe-[calc((100svh-13rem)*0.5625+clamp(1.25rem,5vw,4rem)+2.5rem)]" style={{ y: copyY, opacity: copyOpacity }}>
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
