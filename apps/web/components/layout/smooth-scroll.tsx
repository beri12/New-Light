'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

const KEEP_SCROLL = 'selam:keep-scroll';

/** Strips the language prefix: /fr/tours/x -> /tours/x. */
const withoutLocale = (path: string) => path.replace(/^\/(en|am|om|ar|es|fr)(?=\/|$)/, '') || '/';

/**
 * Called by the language switcher just before it changes language, so the
 * same page in the new language opens where the visitor was reading.
 */
export function rememberScrollForLocaleSwitch(pathname: string) {
  try {
    sessionStorage.setItem(KEEP_SCROLL, JSON.stringify({ path: withoutLocale(pathname), y: window.scrollY }));
  } catch {
    // Storage blocked: the new page simply opens at the top.
  }
}

function takeKeptScroll(pathname: string): number | null {
  try {
    // Read now, cleared after the jump: development mode runs effects twice.
    const raw = sessionStorage.getItem(KEEP_SCROLL);
    if (!raw) return null;
    const kept = JSON.parse(raw) as { path: string; y: number };
    return kept.path === withoutLocale(pathname) ? kept.y : null;
  } catch {
    return null;
  }
}

/** The shared Lenis instance, for components that need to stop or jump the scroll. */
export function getLenis(): Lenis | null {
  return lenis;
}

/**
 * Smooth scrolling with Lenis, driven by GSAP's ticker so ScrollTrigger and
 * Lenis agree on every frame. Off entirely for reduced motion and for touch
 * devices, where native momentum scrolling is better.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (reduced || coarse) return;

    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  // New page: start at the top (or, after a language switch, where the
  // visitor was) and let triggers measure the new layout.
  useEffect(() => {
    if (window.location.hash) return;
    const kept = takeKeptScroll(pathname);
    const jump = (y: number) => {
      lenis?.scrollTo(y, { immediate: true });
      window.scrollTo(0, y);
    };
    jump(0);
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh();
      if (kept !== null) {
        jump(kept);
        try {
          sessionStorage.removeItem(KEEP_SCROLL);
        } catch {
          // ignore
        }
      }
    }, 120);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return null;
}
