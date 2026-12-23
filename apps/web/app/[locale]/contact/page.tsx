import { formatPhone, localAddress } from '@/lib/format';
import type { AppLocale } from '@selam/content/locales';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ContactForm } from '@/components/forms/contact-form';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal';
import { PageHero } from '@/components/ui/page-hero';
import { getSettings } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';
import { whatsappLink } from '@/lib/whatsapp';

type Props = {
  params: Promise<{ locale: AppLocale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'contact' });
  return pageMetadata(locale, '/contact', { title: t('metaTitle'), description: t('metaDescription'), image: '/media/photos/blue-nile-falls.webp' });
}

export default async function ContactPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  const [t, nav, tw, settings] = await Promise.all([
    getTranslations('contact'),
    getTranslations('nav'),
    getTranslations('whatsapp'),
    getSettings(),
  ]);
  const wa = whatsappLink(settings.whatsappNumber, tw('general'));
  const subject = typeof query.subject === 'string' ? query.subject.slice(0, 160) : undefined;

  const details = [
    localAddress(settings, locale) ? { icon: MapPin, label: t('address'), value: localAddress(settings, locale) as string, href: settings.mapUrl } : null,
    settings.contactEmail ? { icon: Mail, label: t('emailLabel'), value: settings.contactEmail, href: `mailto:${settings.contactEmail}` } : null,
    settings.contactPhone ? { icon: Phone, label: t('phoneLabel'), value: formatPhone(settings.contactPhone), href: `tel:${settings.contactPhone.replace(/\s+/g, '')}` } : null,
    wa && settings.whatsappNumber ? { icon: MessageCircle, label: t('whatsappLabel'), value: formatPhone(settings.whatsappNumber), href: wa } : null,
    { icon: Clock, label: t('hours'), value: t('hoursValue'), href: null },
  ].filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <>
      <PageHero
        eyebrow={t('eyebrow')}
        title={t('title')}
        intro={t('intro')}
        image="/media/photos/blue-nile-falls.webp"
        crumbs={[{ href: '/', label: nav('home') }, { label: nav('contact') }]}
        compact
      />
      <section className="bg-ivory py-20">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <Stagger as="ul" className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            {details.map((item) => (
              <StaggerItem as="li" key={item.label} className="flex gap-4 rounded-[var(--radius-card)] border border-line bg-white p-5">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-sand text-forest">
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted">{item.label}</span>
                  {item.href ? (
                    <a
                      href={item.href}
                      dir={item.icon === Phone || item.icon === MessageCircle || item.icon === Mail ? 'ltr' : undefined}
                      className="mt-1 block font-medium text-ink hover:text-forest"
                      {...(item.href.startsWith('https') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      {item.value}
                    </a>
                  ) : (
                    <span className="mt-1 block font-medium text-ink">{item.value}</span>
                  )}
                </span>
              </StaggerItem>
            ))}
            {!settings.contactEmail && !settings.contactPhone ? (
              <li className="text-sm text-muted">{t('notConfigured')}</li>
            ) : null}
          </Stagger>
          <Reveal className="rounded-[var(--radius-card)] bg-white p-6 shadow-[0_40px_80px_-50px_rgba(11,43,32,0.5)] sm:p-10">
            <ContactForm whatsappNumber={settings.whatsappNumber} initialSubject={subject} />
          </Reveal>
        </div>
      </section>
      {settings.mapQuery || settings.mapUrl ? (
        <section className="bg-ivory pb-24" aria-labelledby="map-title">
          <div className="container-page">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <h2 id="map-title" className="display-md text-ink">{t('mapTitle')}</h2>
              {settings.mapUrl ? (
                <a href={settings.mapUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                  <MapPin className="size-4" aria-hidden="true" />
                  {t('openMap')}
                </a>
              ) : null}
            </div>
            {settings.mapQuery ? (
              <Reveal className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[0_40px_80px_-50px_rgba(11,43,32,0.5)]">
                <iframe
                  title={t('mapTitle')}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(settings.mapQuery)}&z=16&hl=${locale}&output=embed`}
                  className="block h-[420px] w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </Reveal>
            ) : null}
          </div>
        </section>
      ) : null}
    </>
  );
}
