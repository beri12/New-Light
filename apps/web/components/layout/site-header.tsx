'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const NAV = [
  { href: '/destinations', label: 'Destinations' },
  { href: '/tours', label: 'Tours' },
  { href: '/hotels', label: 'Hotels' },
  { href: '/experiences', label: 'Experiences' },
  { href: '/cars', label: 'Car Rentals' },
  { href: '/events', label: 'Events' },
  { href: '/travel-guide', label: 'Travel Guide' },
];

/**
 * Transparent over the hero on the homepage, solid once scrolled or on any
 * other route, which is why the scroll listener is here rather than in CSS.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const overHero = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!overHero) return;
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [overHero]);

  const solid = !overHero || scrolled;

  return (
    <header
      className={`${overHero ? 'fixed' : 'sticky'} top-0 z-40 w-full transition-colors duration-300 ${
        solid ? 'bg-ivory/95 text-charcoal shadow-sm backdrop-blur' : 'bg-transparent text-ivory'
      }`}
    >
      <div className="container-page flex flex-wrap items-center gap-6 py-4">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Selam Voyages home">
          <span className="inline-block size-3 rotate-45 bg-gold" />
          <span className="font-[family-name:var(--font-display)] text-lg tracking-[0.14em]">
            SELAM
          </span>
        </Link>

        <nav className="hidden flex-1 flex-wrap gap-5 lg:flex" aria-label="Main">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-sm hover:text-gold ${
                pathname.startsWith(item.href) ? 'font-semibold' : ''
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-4">
          <span className={`text-xs ${solid ? 'text-muted' : 'text-ivory/80'}`}>EN</span>
          <span className={`text-xs ${solid ? 'text-muted' : 'text-ivory/80'}`}>USD</span>
          <Link href="/login" className="text-sm hover:text-gold">
            Log in
          </Link>
          <Link
            href="/register"
            className={`hidden min-h-11 items-center rounded-full border px-5 text-sm sm:inline-flex ${
              solid ? 'border-line' : 'border-ivory/45'
            }`}
          >
            Register
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="inline-flex size-11 items-center justify-center lg:hidden"
          >
            <span className="sr-only">Menu</span>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav id="mobile-nav" className="border-t border-line bg-ivory text-charcoal lg:hidden" aria-label="Mobile">
          <div className="container-page flex flex-col py-2">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="py-3 text-sm"
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
