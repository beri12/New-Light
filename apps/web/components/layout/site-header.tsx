'use client';

import type { TourCategory } from '@selam/content/types';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Link, usePathname } from '@/i18n/navigation';
import { LanguageSwitcher } from './language-switcher';
import { Logo } from './logo';
import { getLenis } from './smooth-scroll';

interface MenuData {
  destinations: Array<{ slug: string; name: string; region: string; image: string | null }>;
  tourCategories: TourCategory[];
}

type MenuKey = 'destinations' | 'tours' | 'plan';

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Transparent over each page's dark hero, then solid ivory with a blur and a
 * soft shadow once the visitor scrolls. Desktop has mega menus; mobile has a
 * full-screen drawer.
 */
export function SiteHeader({ menu }: { menu: MenuData }) {
  const t = useTranslations('nav');
  const tc = useTranslations('categories');
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [drawer, setDrawer] = useState(false);
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setDrawer(false);
  }, [pathname]);

  useEffect(() => {
    const lenis = getLenis();
    if (drawer) {
      lenis?.stop();
      document.documentElement.style.overflow = 'hidden';
    } else {
      lenis?.start();
      document.documentElement.style.overflow = '';
    }
  }, [drawer]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
        setDrawer(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const solid = scrolled || openMenu !== null;

  const openWithIntent = (key: MenuKey) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpenMenu(key);
  };
  const closeWithDelay = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenMenu(null), 160);
  };

  const simpleLinks = [
    { href: '/gallery', label: t('gallery') },
    { href: '/blog', label: t('blog') },
    { href: '/about', label: t('about') },
    { href: '/contact', label: t('contact') },
  ] as const;

  const planLinks = [
    { href: '/hotels', label: t('hotels') },
    { href: '/flights', label: t('flights') },
    { href: '/faq', label: t('faq') },
  ] as const;

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,color,backdrop-filter] duration-500 ${
          solid
            ? 'bg-ivory/88 text-charcoal shadow-[0_10px_40px_-20px_rgba(11,43,32,0.35)] backdrop-blur-xl'
            : 'bg-transparent text-ivory'
        }`}
        onMouseLeave={closeWithDelay}
      >
        <div
          className={`container-page flex items-center gap-6 transition-[padding] duration-500 ${
            scrolled ? 'py-2.5' : 'py-5'
          }`}
        >
          <Link
            href="/"
            className={`origin-[left_center] transition-transform duration-500 rtl:origin-[right_center] ${scrolled ? 'scale-90' : 'scale-100'}`}
            aria-label="Selam Voyages"
          >
            <Logo />
          </Link>

          <nav className="ms-4 hidden min-w-0 flex-1 items-center gap-0.5 xl:flex 2xl:ms-6 2xl:gap-1" aria-label="Main">
            <MenuTrigger
              label={t('destinations')}
              active={isActive('/destinations')}
              open={openMenu === 'destinations'}
              onOpen={() => openWithIntent('destinations')}
              onToggle={() => setOpenMenu(openMenu === 'destinations' ? null : 'destinations')}
            />
            <MenuTrigger
              label={t('tours')}
              active={isActive('/tours')}
              open={openMenu === 'tours'}
              onOpen={() => openWithIntent('tours')}
              onToggle={() => setOpenMenu(openMenu === 'tours' ? null : 'tours')}
            />
            <MenuTrigger
              label={t('services')}
              active={planLinks.some((link) => isActive(link.href))}
              open={openMenu === 'plan'}
              onOpen={() => openWithIntent('plan')}
              onToggle={() => setOpenMenu(openMenu === 'plan' ? null : 'plan')}
            />
            {simpleLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onMouseEnter={() => setOpenMenu(null)}
                aria-current={isActive(link.href) ? 'page' : undefined}
                className="link-underline mx-2 whitespace-nowrap py-1 text-[0.88rem] font-medium 2xl:mx-2.5 2xl:text-[0.92rem]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ms-auto flex items-center gap-1.5">
            <LanguageSwitcher tone={solid ? 'dark' : 'light'} />
            <Link
              href="/contact"
              className={`btn hidden min-h-11 whitespace-nowrap px-5 text-sm sm:inline-flex ${solid ? 'btn-forest' : 'btn-gold'}`}
            >
              {t('bookNow')}
              <ArrowUpRight className="rtl-flip size-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setDrawer(true)}
              aria-expanded={drawer}
              aria-controls="mobile-drawer"
              className="inline-flex size-11 items-center justify-center rounded-full xl:hidden"
            >
              <span className="sr-only">{t('menu')}</span>
              <Menu className="size-6" aria-hidden="true" />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {openMenu ? (
            <motion.div
              key={openMenu}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: EASE }}
              onMouseEnter={() => openWithIntent(openMenu)}
              className="absolute inset-x-0 top-full hidden border-t border-line/70 bg-ivory text-charcoal shadow-[0_30px_60px_-30px_rgba(11,43,32,0.5)] xl:block"
            >
              <div className="container-page py-9">
                {openMenu === 'destinations' ? (
                  <div className="grid grid-cols-[1fr_3fr] gap-10">
                    <div>
                      <p className="eyebrow">{t('featuredDestinations')}</p>
                      <p className="mt-4 font-[family-name:var(--font-display)] text-3xl leading-tight text-ink">
                        {t('megaDestinationsTitle')}
                      </p>
                      <Link href="/destinations" className="btn btn-forest mt-6">
                        {t('allDestinations')}
                        <ArrowUpRight className="rtl-flip size-4" aria-hidden="true" />
                      </Link>
                    </div>
                    <ul className="grid grid-cols-3 gap-4">
                      {menu.destinations.map((destination, index) => (
                        <motion.li
                          key={destination.slug}
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.04 * index, duration: 0.5, ease: EASE }}
                        >
                          <Link
                            href={`/destinations/${destination.slug}`}
                            className="group relative flex h-36 items-end overflow-hidden rounded-2xl bg-ink p-4 text-ivory"
                          >
                            {destination.image ? (
                              <Image
                                src={destination.image}
                                alt=""
                                fill
                                sizes="280px"
                                className="object-cover opacity-80 transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-110"
                              />
                            ) : null}
                            <span className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                            <span className="relative">
                              <span className="block font-[family-name:var(--font-display)] text-xl">
                                {destination.name}
                              </span>
                              <span className="text-xs text-ivory/75">{destination.region}</span>
                            </span>
                          </Link>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {openMenu === 'tours' ? (
                  <div className="grid grid-cols-[1fr_3fr] gap-10">
                    <div>
                      <p className="eyebrow">{t('tourStyles')}</p>
                      <p className="mt-4 font-[family-name:var(--font-display)] text-3xl leading-tight text-ink">
                        {t('megaToursTitle')}
                      </p>
                      <Link href="/tours" className="btn btn-forest mt-6">
                        {t('allTours')}
                        <ArrowUpRight className="rtl-flip size-4" aria-hidden="true" />
                      </Link>
                    </div>
                    <ul className="grid grid-cols-3 gap-2">
                      {menu.tourCategories.map((category, index) => (
                        <motion.li
                          key={category}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.03 * index, duration: 0.45, ease: EASE }}
                        >
                          <Link
                            href={`/tours?category=${category}`}
                            className="group block rounded-2xl p-4 transition-colors hover:bg-sand"
                          >
                            <span className="flex items-center justify-between font-semibold text-ink">
                              {tc(`tour.${category}`)}
                              <ArrowUpRight
                                className="rtl-flip size-4 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                                aria-hidden="true"
                              />
                            </span>
                            <span className="mt-1 block text-sm text-muted">{tc(`tourBlurb.${category}`)}</span>
                          </Link>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {openMenu === 'plan' ? (
                  <ul className="grid grid-cols-3 gap-4">
                    {planLinks.map((link, index) => (
                      <motion.li
                        key={link.href}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.05 * index, duration: 0.45, ease: EASE }}
                      >
                        <Link
                          href={link.href}
                          className="group flex items-center justify-between rounded-2xl border border-line bg-white p-6 transition-colors hover:border-ink"
                        >
                          <span className="font-[family-name:var(--font-display)] text-2xl text-ink">{link.label}</span>
                          <ArrowUpRight className="rtl-flip size-5 transition-transform duration-300 group-hover:-translate-y-1" aria-hidden="true" />
                        </Link>
                      </motion.li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.header>

      <AnimatePresence>
        {drawer ? (
          <motion.div
            id="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={t('menu')}
            initial={{ clipPath: 'circle(0% at 100% 0%)' }}
            animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }}
            transition={{ duration: 0.7, ease: EASE }}
            className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-ink text-ivory xl:hidden"
          >
            <div className="container-page flex items-center justify-between py-5">
              <Logo />
              <button
                type="button"
                onClick={() => setDrawer(false)}
                className="inline-flex size-11 items-center justify-center rounded-full border border-ivory/25"
              >
                <span className="sr-only">{t('close')}</span>
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <nav className="container-page flex flex-1 flex-col justify-center gap-1 py-8" aria-label={t('menu')}>
              {[
                { href: '/', label: t('home') },
                { href: '/destinations', label: t('destinations') },
                { href: '/tours', label: t('tours') },
                ...planLinks,
                ...simpleLinks,
              ].map((link, index) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + index * 0.045, duration: 0.6, ease: EASE }}
                >
                  <Link
                    href={link.href}
                    className="flex items-center justify-between border-b border-ivory/10 py-3.5 font-[family-name:var(--font-display)] text-[1.8rem] leading-tight"
                  >
                    {link.label}
                    <ArrowUpRight className="rtl-flip size-5 text-gold" aria-hidden="true" />
                  </Link>
                </motion.div>
              ))}
            </nav>
            <div className="container-page flex flex-wrap items-center justify-between gap-4 pb-10">
              <LanguageSwitcher tone="light" align="start" />
              <Link href="/contact" className="btn btn-gold">
                {t('bookNow')}
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function MenuTrigger({
  label,
  active,
  open,
  onOpen,
  onToggle,
}: {
  label: string;
  active: boolean;
  open: boolean;
  onOpen: () => void;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onMouseEnter={onOpen}
      onClick={onToggle}
      aria-expanded={open}
      className={`inline-flex min-h-11 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-[0.88rem] font-medium 2xl:px-3 2xl:text-[0.92rem] ${
        active ? 'text-gold' : ''
      }`}
    >
      {label}
      <ChevronDown
        className={`size-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        aria-hidden="true"
      />
    </button>
  );
}
