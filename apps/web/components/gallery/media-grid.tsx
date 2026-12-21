'use client';

import { Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Img } from '../ui/img';
import { ClipReveal } from '../motion/clip-reveal';
import { Lightbox, type LightboxItem } from './lightbox';

/** A small photo and film gallery for destination and tour pages. */
export function MediaGrid({ items }: { items: LightboxItem[] }) {
  const t = useTranslations('gallery');
  const [open, setOpen] = useState<number | null>(null);
  if (items.length === 0) return null;

  return (
    <>
      <ul className="grid auto-rows-[12rem] grid-cols-2 gap-3 sm:auto-rows-[15rem] sm:grid-cols-4">
        {items.map((item, index) => (
          <li
            key={item.id}
            className={index === 0 ? 'col-span-2 row-span-2' : index === 3 ? 'sm:col-span-2' : ''}
          >
            <ClipReveal delay={index * 0.08} className="h-full overflow-hidden rounded-2xl">
              <button
                type="button"
                onClick={() => setOpen(index)}
                data-cursor="view"
                data-cursor-label={item.kind === 'VIDEO' ? t('video') : '+'}
                className="group img-zoom relative block h-full w-full"
                aria-label={t('open', { title: item.title })}
              >
                <Img src={item.kind === 'VIDEO' ? item.posterUrl : item.url} alt={item.alt} className="h-full w-full" sizes="(min-width: 640px) 50vw, 100vw" />
                {item.kind === 'VIDEO' ? (
                  <span className="absolute inset-0 flex items-center justify-center bg-ink/30">
                    <span className="inline-flex size-16 items-center justify-center rounded-full bg-ivory/90 text-ink">
                      <Play className="ms-1 size-6" aria-hidden="true" />
                    </span>
                  </span>
                ) : null}
              </button>
            </ClipReveal>
          </li>
        ))}
      </ul>
      <Lightbox items={items} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
    </>
  );
}
