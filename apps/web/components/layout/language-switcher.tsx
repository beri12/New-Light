'use client';

import { LOCALES, LOCALE_META, type AppLocale } from '@selam/content/locales';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Globe } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState, useTransition, type KeyboardEvent } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { rememberScrollForLocaleSwitch } from './smooth-scroll';

type Props = {
  tone?: 'light' | 'dark';
  align?: 'start' | 'end';
  /** Which way the list opens: down from the header, up from the footer. */
  placement?: 'down' | 'up';
  /** `inline` shows every language at once, for the phone menu. */
  variant?: 'menu' | 'inline';
};

/**
 * Switches the whole site to another language, keeping the current page, its
 * query and the scroll position. next-intl stores the choice in the
 * NEXT_LOCALE cookie, so the next visit opens in the same language.
 */
export function LanguageSwitcher({ tone = 'light', align = 'end', placement = 'down', variant = 'menu' }: Props) {
  const t = useTranslations('nav');
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function choose(next: AppLocale) {
    if (next === locale) return;
    const query = window.location.search.replace(/^\?/, '');
    rememberScrollForLocaleSwitch(pathname);
    startTransition(() => {
      router.replace(`${pathname}${query ? `?${query}` : ''}`, { locale: next, scroll: false });
    });
  }

  if (variant === 'inline') {
    return (
      <fieldset className={pending ? 'opacity-60' : undefined}>
        <legend className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          <Globe className="size-4" aria-hidden="true" />
          {t('language')}
        </legend>
        <div className="grid grid-cols-3 gap-2">
          {LOCALES.map((code) => {
            const current = code === locale;
            return (
              <button
                key={code}
                type="button"
                lang={LOCALE_META[code].htmlLang}
                dir={LOCALE_META[code].dir}
                aria-pressed={current}
                onClick={() => choose(code)}
                className={`min-h-11 rounded-xl border px-2 py-2 text-center text-sm transition-colors ${
                  current ? 'border-gold bg-gold text-ink' : 'border-ivory/20 hover:border-ivory/50 hover:bg-white/5'
                }`}
              >
                {LOCALE_META[code].label}
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  }

  return <LanguageMenu tone={tone} align={align} placement={placement} pending={pending} onChoose={choose} />;
}

function LanguageMenu({
  tone,
  align,
  placement,
  pending,
  onChoose,
}: {
  tone: 'light' | 'dark';
  align: 'start' | 'end';
  placement: 'down' | 'up';
  pending: boolean;
  onChoose: (next: AppLocale) => void;
}) {
  const t = useTranslations('nav');
  const locale = useLocale() as AppLocale;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const items = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    // Focus the current language when the list opens.
    const index = Math.max(0, LOCALES.indexOf(locale));
    items.current[index]?.focus();
    const onDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open, locale]);

  function close(returnFocus: boolean) {
    setOpen(false);
    if (returnFocus) trigger.current?.focus();
  }

  function onMenuKey(event: KeyboardEvent<HTMLUListElement>) {
    const current = items.current.findIndex((item) => item === document.activeElement);
    const last = LOCALES.length - 1;
    const move = (index: number) => {
      event.preventDefault();
      items.current[index]?.focus();
    };
    if (event.key === 'ArrowDown') move(current >= last ? 0 : current + 1);
    else if (event.key === 'ArrowUp') move(current <= 0 ? last : current - 1);
    else if (event.key === 'Home') move(0);
    else if (event.key === 'End') move(last);
    else if (event.key === 'Escape') {
      event.preventDefault();
      close(true);
    } else if (event.key === 'Tab') close(false);
  }

  return (
    <div ref={ref} className="relative">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setOpen(true);
          }
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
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
            id={menuId}
            role="menu"
            aria-label={t('language')}
            onKeyDown={onMenuKey}
            initial={{ opacity: 0, y: placement === 'up' ? 8 : -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: placement === 'up' ? 6 : -6, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute z-50 w-56 overflow-hidden rounded-2xl border border-line bg-white p-1.5 text-charcoal shadow-[0_24px_60px_-20px_rgba(11,43,32,0.45)] ${
              placement === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'
            } ${align === 'end' ? 'end-0' : 'start-0'}`}
          >
            {LOCALES.map((code, index) => (
              <li key={code} role="none">
                <button
                  ref={(node) => {
                    items.current[index] = node;
                  }}
                  type="button"
                  role="menuitemradio"
                  aria-checked={code === locale}
                  tabIndex={-1}
                  lang={LOCALE_META[code].htmlLang}
                  dir={LOCALE_META[code].dir}
                  onClick={() => {
                    close(false);
                    onChoose(code);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-start text-sm outline-none hover:bg-sand focus-visible:bg-sand focus-visible:ring-2 focus-visible:ring-forest/40"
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
