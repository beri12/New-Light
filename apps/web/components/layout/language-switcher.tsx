'use client';

import { LOCALES, LOCALE_META, type AppLocale } from '@selam/content/locales';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Globe } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState, useTransition } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';

/**
 * Switches the whole site to another language, keeping the current page and
 * query. next-intl stores the choice in the NEXT_LOCALE cookie, so the next
 * visit opens in the same language.
 */
export function LanguageSwitcher({ tone = 'light', align = 'end' }: { tone?: 'light' | 'dark'; align?: 'start' | 'end' }) {
  const t = useTranslations('nav');
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function choose(next: AppLocale) {
    setOpen(false);
    if (next === locale) return;
    const query = window.location.search.replace(/^\?/, '');
    startTransition(() => {
      router.replace(`${pathname}${query ? `?${query}` : ''}`, { locale: next, scroll: false });
    });
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${t('language')}: ${LOCALE_META[locale].label}`}
        className={`inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-medium transition-colors ${
          tone === 'light' ? 'hover:bg-white/10' : 'hover:bg-ink/5'
        } ${pending ? 'opacity-60' : ''}`}
      >
        <Globe className="size-4" aria-hidden="true" />
        <span>{locale.toUpperCase()}</span>
      </button>
      <AnimatePresence>
        {open ? (
          <motion.ul
            id={listId}
            role="listbox"
            aria-label={t('language')}
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-line bg-white p-1.5 text-charcoal shadow-[0_24px_60px_-20px_rgba(11,43,32,0.45)] ${
              align === 'end' ? 'end-0' : 'start-0'
            }`}
          >
            {LOCALES.map((code) => (
              <li key={code} role="option" aria-selected={code === locale}>
                <button
                  type="button"
                  lang={LOCALE_META[code].htmlLang}
                  dir={LOCALE_META[code].dir}
                  onClick={() => choose(code)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-start text-sm hover:bg-sand"
                >
                  <span>
                    <span className="block font-medium">{LOCALE_META[code].label}</span>
                    <span className="block text-xs text-muted" lang="en" dir="ltr">
                      {LOCALE_META[code].english}
                    </span>
                  </span>
                  {code === locale ? <Check className="size-4 text-forest" aria-hidden="true" /> : null}
                </button>
              </li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
