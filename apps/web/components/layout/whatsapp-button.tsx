'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { whatsappLink } from '@/lib/whatsapp';

/**
 * Floating WhatsApp button. The number comes from the admin settings, never a
 * hard-coded value, and if none is configured the button is not shown. Pages
 * can set a context message (a tour title, a reference) via a custom event.
 */
export function WhatsAppButton({ number }: { number: string | null }) {
  const t = useTranslations('whatsapp');
  const [visible, setVisible] = useState(false);
  const [hover, setHover] = useState(false);
  const [context, setContext] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setVisible(true), 1800);
    const onContext = (event: Event) => setContext((event as CustomEvent<string | null>).detail ?? null);
    window.addEventListener('whatsapp-context', onContext);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('whatsapp-context', onContext);
    };
  }, []);

  if (!number) return null;
  const href = whatsappLink(number, context ?? t('general'));
  if (!href) return null;

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          className="fixed bottom-5 end-5 z-[55] flex items-center gap-3"
        >
          <AnimatePresence>
            {hover ? (
              <motion.span
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="hidden rounded-full bg-white px-4 py-2 text-sm font-medium text-ink shadow-lg sm:block"
                role="tooltip"
                id="whatsapp-tooltip"
              >
                {t('tooltip')}
              </motion.span>
            ) : null}
          </AnimatePresence>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('tooltip')}
            aria-describedby={hover ? 'whatsapp-tooltip' : undefined}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            onFocus={() => setHover(true)}
            onBlur={() => setHover(false)}
            className="relative inline-flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_14px_30px_-8px_rgba(37,211,102,0.7)] transition-transform hover:scale-105"
          >
            <span aria-hidden="true" className="animate-pulse-ring absolute inset-0 rounded-full bg-[#25D366]" />
            <svg viewBox="0 0 32 32" className="relative size-7" fill="currentColor" aria-hidden="true">
              <path d="M16.04 3C9 3 3.3 8.7 3.3 15.73c0 2.25.6 4.45 1.72 6.38L3 29l7.08-1.98a12.7 12.7 0 0 0 5.96 1.5h.01c7.03 0 12.74-5.7 12.74-12.74S23.07 3 16.04 3Zm0 23.33h-.01a10.6 10.6 0 0 1-5.4-1.48l-.39-.23-4.2 1.17 1.12-4.1-.25-.42a10.56 10.56 0 0 1-1.62-5.6c0-5.84 4.75-10.6 10.6-10.6a10.6 10.6 0 0 1 10.59 10.61c0 5.85-4.76 10.65-10.44 10.65Zm5.81-7.94c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.72.16-.21.32-.82 1.03-1 1.24-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59a9.6 9.6 0 0 1-1.78-2.2c-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.11 1.09-1.11 2.65s1.14 3.08 1.3 3.29c.16.21 2.24 3.42 5.43 4.8.76.33 1.35.52 1.81.67.76.24 1.45.2 2 .12.61-.09 1.88-.77 2.14-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37Z" />
            </svg>
          </a>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
