import Link from 'next/link';

const COLUMNS = [
  {
    title: 'Explore',
    links: [
      { href: '/destinations', label: 'Destinations' },
      { href: '/tours', label: 'Tours' },
      { href: '/hotels', label: 'Hotels' },
      { href: '/experiences', label: 'Experiences' },
    ],
  },
  {
    title: 'Plan',
    links: [
      { href: '/travel-guide', label: 'Travel guide' },
      { href: '/visa-information', label: 'Visa information' },
      { href: '/events', label: 'Festival calendar' },
      { href: '/faq', label: 'FAQ' },
    ],
  },
  {
    title: 'Partners',
    links: [
      { href: '/vendor/apply', label: 'Become a partner' },
      { href: '/vendor/dashboard', label: 'Partner login' },
      { href: '/terms', label: 'Commission terms' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About us' },
      { href: '/contact', label: 'Contact' },
      { href: '/privacy', label: 'Privacy' },
      { href: '/refund-policy', label: 'Terms and refunds' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-ink pt-16 pb-10 text-ivory">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-8 border-b border-white/10 pb-10">
          <div className="max-w-md">
            <h3 className="text-2xl">Where to go next, once a month</h3>
            <p className="mt-2 text-sm text-ivory/70">
              Seasonal routes, festival dates and new partner lodges.
            </p>
          </div>
          <form className="flex flex-wrap items-end gap-2.5" action="/api/newsletter" method="post">
            <div>
              <label htmlFor="newsletter-email" className="label-eyebrow mb-1.5 block text-ivory/70">
                EMAIL
              </label>
              <input
                id="newsletter-email"
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                className="field w-72 max-w-full border-white/15 bg-white/5 text-ivory placeholder:text-ivory/40"
              />
            </div>
            <button type="submit" className="btn-primary">
              Subscribe
            </button>
          </form>
        </div>

        <div className="grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <div className="mb-4 flex items-center gap-2.5">
              <span className="inline-block size-3 rotate-45 bg-gold" />
              <span className="font-[family-name:var(--font-display)] text-lg tracking-[0.14em]">
                SELAM
              </span>
            </div>
            <p className="text-sm leading-relaxed text-ivory/70">
              Addis Ababa, Ethiopia
              <br />
              hello@selamvoyages.example
            </p>
          </div>
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="mb-3 text-xs tracking-[0.16em] text-gold">{column.title.toUpperCase()}</p>
              {column.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block py-1.5 text-sm text-ivory/70 hover:text-gold"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>

        <p className="border-t border-white/10 pt-7 text-xs text-ivory/50">
          © {new Date().getFullYear()} Selam Voyages. Prices shown in USD, charged in ETB where
          required.
        </p>
      </div>
    </footer>
  );
}
