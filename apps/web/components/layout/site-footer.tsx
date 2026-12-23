import { formatPhone, localAddress } from '@/lib/format';
import type { SiteSettings } from '@selam/content';
import { Mail, MapPin, Phone } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { LanguageSwitcher } from './language-switcher';
import { Logo } from './logo';
import { NewsletterForm } from './newsletter-form';
import { Reveal } from '../motion/reveal';

const SOCIAL_LABELS: Record<string, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  x: 'X',
  youtube: 'YouTube',
  tiktok: 'TikTok',
};

export async function SiteFooter({
  settings,
  destinations,
}: {
  settings: SiteSettings;
  destinations: Array<{ slug: string; name: string }>;
}) {
  const t = await getTranslations('footer');
  const nav = await getTranslations('nav');
  const locale = await getLocale();
  const social = Object.entries(settings.social).filter(([, url]) => Boolean(url));

  return (
    <footer className="relative overflow-hidden bg-ink text-ivory">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 end-[-10%] size-[36rem] rounded-full bg-forest/50 blur-3xl"
      />
      <div className="container-page relative">
        <Reveal className="grid gap-10 border-b border-ivory/10 py-16 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <h2 className="display-md max-w-xl">{t('newsletterTitle')}</h2>
            <p className="mt-3 text-ivory/65">{t('newsletterBody')}</p>
          </div>
          <NewsletterForm locale={locale} />
        </Reveal>

        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ivory/65">{t('description')}</p>
            {social.length > 0 ? (
              <div className="mt-6">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t('social')}</p>
                <ul className="flex flex-wrap gap-2">
                  {social.map(([network, url]) => (
                    <li key={network}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center rounded-full border border-ivory/20 px-4 text-sm hover:border-gold hover:text-gold"
                      >
                        {SOCIAL_LABELS[network] ?? network}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <FooterColumn
            title={t('explore')}
            links={[
              { href: '/destinations', label: nav('destinations') },
              { href: '/tours', label: nav('tours') },
              { href: '/gallery', label: nav('gallery') },
              { href: '/blog', label: nav('blog') },
            ]}
          />
          <FooterColumn
            title={nav('destinations')}
            links={destinations.map((destination) => ({
              href: `/destinations/${destination.slug}`,
              label: destination.name,
            }))}
          />
          <FooterColumn
            title={t('services')}
            links={[
              { href: '/tours', label: nav('tours') },
              { href: '/hotels', label: nav('hotels') },
              { href: '/flights', label: nav('flights') },
              { href: '/faq', label: nav('faq') },
              { href: '/about', label: nav('about') },
            ]}
          />

          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t('contact')}</p>
            <ul className="space-y-3 text-sm text-ivory/75">
              {localAddress(settings, locale) ? (
                <li className="flex gap-2.5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                  {settings.mapUrl ? (
                    <a href={settings.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
                      {localAddress(settings, locale)}
                    </a>
                  ) : (
                    localAddress(settings, locale)
                  )}
                </li>
              ) : null}
              {settings.contactEmail ? (
                <li className="flex gap-2.5">
                  <Mail className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                  <a href={`mailto:${settings.contactEmail}`} className="hover:text-gold">
                    {settings.contactEmail}
                  </a>
                </li>
              ) : null}
              {settings.contactPhone ? (
                <li className="flex gap-2.5">
                  <Phone className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                  <a href={`tel:${settings.contactPhone.replace(/\s+/g, '')}`} dir="ltr" className="hover:text-gold">
                    {formatPhone(settings.contactPhone)}
                  </a>
                </li>
              ) : null}
              <li>
                <Link href="/contact" className="link-underline text-ivory">
                  {nav('contact')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ivory/10 py-7 text-xs text-ivory/55">
          <p>{t('rights', { year: new Date().getFullYear() })}</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy" className="hover:text-gold">
              {t('privacy')}
            </Link>
            <Link href="/terms" className="hover:text-gold">
              {t('terms')}
            </Link>
            <LanguageSwitcher tone="light" placement="up" />
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: Array<{ href: string; label: string }> }) {
  return (
    <div>
      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{title}</p>
      <ul className="space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="link-underline text-sm text-ivory/75 hover:text-ivory">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
