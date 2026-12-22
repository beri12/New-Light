'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useCallback, useEffect, useRef } from 'react';
import { getLenis } from '../layout/smooth-scroll';

export interface LightboxItem {
  id: string;
  kind: 'IMAGE' | 'VIDEO';
  url: string;
  posterUrl?: string | null;
  title: string;
  alt: string;
  credit?: string | null;
}

/** Full-screen viewer: arrow keys, Escape, swipe, focus kept inside while open. */
export function Lightbox({
  items,
  index,
  onChange,
  onClose,
}: {
  items: LightboxItem[];
  index: number | null;
  onChange: (index: number) => void;
  onClose: () => void;
}) {
  const t = useTranslations('gallery');
  const tc = useTranslations('common');
  const dialogRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const open = index !== null;
  const count = items.length;
  const rtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';

  const go = useCallback((delta: number) => {
    if (index === null) return;
    onChange((index + delta + count) % count);
  }, [index, count, onChange]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    getLenis()?.stop();
    document.documentElement.style.overflow = 'hidden';
    dialogRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') go(rtl ? -1 : 1);
      if (event.key === 'ArrowLeft') go(rtl ? 1 : -1);
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>('button, video');
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      getLenis()?.start();
      document.documentElement.style.overflow = '';
      previous?.focus();
    };
  }, [open, go, onClose, rtl]);

  const item = index !== null ? items[index] : null;

  return (
    <AnimatePresence>
      {item ? (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={t('lightbox')}
          tabIndex={-1}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex flex-col bg-ink/96 text-ivory outline-none backdrop-blur"
          onTouchStart={(event) => {
            touchX.current = event.touches[0].clientX;
          }}
          onTouchEnd={(event) => {
            if (touchX.current === null) return;
            const delta = event.changedTouches[0].clientX - touchX.current;
            if (Math.abs(delta) > 50) go(delta < 0 !== rtl ? 1 : -1);
            touchX.current = null;
          }}
        >
          <div className="flex items-center justify-between px-5 py-4">
            <p className="text-sm text-ivory/70">{t('counter', { current: (index ?? 0) + 1, total: count })}</p>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex size-11 items-center justify-center rounded-full border border-ivory/25 hover:border-gold"
            >
              <span className="sr-only">{tc('close')}</span>
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="relative flex flex-1 items-center justify-center px-4 pb-4 sm:px-20">
            <AnimatePresence mode="wait">
              <motion.figure
                key={item.id}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.35 }}
                className="relative flex h-full w-full flex-col items-center justify-center"
              >
                <div className="relative h-[72vh] w-full">
                  {item.kind === 'VIDEO' ? (
                    <video
                      src={item.url}
                      poster={item.posterUrl ?? undefined}
                      controls
                      playsInline
                      className="h-full w-full object-contain"
                      aria-label={item.alt}
                    />
                  ) : (
                    <Image src={item.url} alt={item.alt} fill sizes="100vw" className="object-contain" />
                  )}
                </div>
                <figcaption className="mt-4 text-center">
                  <span className="block font-[family-name:var(--font-display)] text-xl">{item.title}</span>
                  {item.credit ? <span className="mt-1 block text-xs text-ivory/60">{item.credit}</span> : null}
                </figcaption>
              </motion.figure>
            </AnimatePresence>
            {count > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  className="absolute start-3 top-1/2 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-ivory/10 hover:bg-ivory/20"
                >
                  <span className="sr-only">{tc('previous')}</span>
                  <ChevronLeft className="rtl-flip size-6" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  className="absolute end-3 top-1/2 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-ivory/10 hover:bg-ivory/20"
                >
                  <span className="sr-only">{tc('next')}</span>
                  <ChevronRight className="rtl-flip size-6" aria-hidden="true" />
                </button>
              </>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
