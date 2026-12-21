import { DESTINATIONS } from '@selam/content';
import { LOCALES, type AppLocale } from '@selam/content/locales';
import { ArrowUpRight, CalendarDays, Gauge, Lightbulb, Mountain, Sun } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MediaGrid } from '@/components/gallery/media-grid';
import { DestinationMap } from '@/components/map/destination-map';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal';
import { SplitWords } from '@/components/motion/split-words';
import { DestinationCard } from '@/components/ui/destination-card';
import { FallbackNotice } from '@/components/ui/fallback-notice';
import { PageHero } from '@/components/ui/page-hero';
import { TourCard } from '@/components/ui/tour-card';
import { WhatsappContext } from '@/components/ui/whatsapp-context';
import { Link } from '@/i18n/navigation';
import { getDestination, getDestinations, getTours } from '@/lib/content';
import { formatNumber } from '@/lib/format';
import { seasonLabel } from '@/lib/season';
import { breadcrumbJsonLd, destinationJsonLd, pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: AppLocale; slug: string }> };

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => DESTINATIONS.map((destination) => ({ locale, slug: destination.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const destination = await getDestination(locale, slug);
  if (!destination) return {};
  return pageMetadata(locale, `/destinations/${slug}`, {
    title: destination.seoTitle ?? destination.name,
    description: destination.seoDescription ?? destination.summary,
    image: destination.image,
  });
}

/** Distance in kilometres between two points, for the "nearby" list. */
function km(a: { latitude: number | null; longitude: number | null }, b: { latitude: number | null; longitude: number | null }) {
  if (a.latitude === null || b.latitude === null || a.longitude === null || b.longitude === null) return Infinity;
  const rad = Math.PI / 180;
  const dLat = (b.latitude - a.latitude) * rad;
  const dLon = (b.longitude - a.longitude) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export default async function DestinationPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const destination = await getDestination(locale, slug);
  if (!destination) notFound();

  const [t, tc, tm, tcat, nav, tw, all, tours] = await Promise.all([
    getTranslations('destinations'),
    getTranslations('common'),
    getTranslations('months'),
    getTranslations('categories'),
    getTranslations('nav'),
    getTranslations('whatsapp'),
    getDestinations(locale),
    getTours(locale),
  ]);

  const related = tours.filter((tour) => tour.route.includes(slug) || tour.itinerary.some((day) => day.destination === slug));
  const nearby = all
    .filter((item) => item.slug !== slug)
    .sort((a, b) => km(destination, a) - km(destination, b))
    .slice(0, 3);
  const media = [
    ...(destination.videoUrl
      ? [{ id: 'film', kind: 'VIDEO' as const, url: destination.videoUrl, posterUrl: destination.image, title: destination.name, alt: destination.name }]
      : []),
    ...destination.gallery.map((url, index) => ({
      id: `${slug}-${index}`,
      kind: 'IMAGE' as const,
      url,
      title: destination.name,
      alt: `${destination.name} ${index + 1}`,
    })),
  ];
  const facts = [
    { icon: Sun, label: tc('bestSeason'), value: seasonLabel(tc, tm, destination.bestSeasonFrom, destination.bestSeasonTo) },
    destination.recommendedDays
      ? { icon: CalendarDays, label: tc('recommendedStay'), value: tc('days', { count: destination.recommendedDays }) }
      : null,
    destination.altitudeMeters !== null
      ? { icon: Mountain, label: tc('altitude'), value: tc('altitudeValue', { value: formatNumber(destination.altitudeMeters, locale) }) }
      : null,
    destination.difficulty ? { icon: Gauge, label: tc('difficulty'), value: tcat(`difficulty.${destination.difficulty}`) } : null,
  ].filter((fact): fact is NonNullable<typeof fact> => Boolean(fact));

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            destinationJsonLd(locale, destination),
            breadcrumbJsonLd([
              { name: nav('home'), url: `/${locale}` },
              { name: nav('destinations'), url: `/${locale}/destinations` },
              { name: destination.name, url: `/${locale}/destinations/${slug}` },
            ]),
          ]),
        }}
      />
      <WhatsappContext message={tw('destination', { destination: destination.name })} />
      <PageHero
        eyebrow={`${destination.region}${destination.isUnescoSite ? ` · ${tc('unesco')}` : ''}`}
        title={destination.name}
        intro={destination.tagline}
        image={destination.image}
        imageAlt={destination.name}
        crumbs={[{ href: '/', label: nav('home') }, { href: '/destinations', label: nav('destinations') }, { label: destination.name }]}
      />
      <FallbackNotice show={destination.fallback} />

      <div className="border-b border-line bg-white">
        <Stagger className="container-page grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
          {facts.map((fact) => (
            <StaggerItem key={fact.label} className="flex items-start gap-3">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-sand text-forest">
                <fact.icon className="size-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted">{fact.label}</span>
                <span className="mt-1 block font-medium text-ink">{fact.value}</span>
              </span>
            </StaggerItem>
          ))}
        </Stagger>
      </div>

      <section className="bg-ivory py-20">
        <div className="container-page grid gap-14 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <p className="eyebrow">{t('overview')}</p>
            <Reveal>
              <p className="mt-6 font-[family-name:var(--font-display)] text-[clamp(1.4rem,2.2vw,1.9rem)] leading-snug text-ink">
                {destination.summary}
              </p>
            </Reveal>
            <div className="prose-travel mt-8">
              {destination.guide.split(/\n\n+/).map((paragraph, index) => (
                <Reveal key={index} delay={index * 0.05}>
                  <p>{paragraph}</p>
                </Reveal>
              ))}
            </div>

            {destination.attractions.length > 0 ? (
              <>
                <SplitWords text={t('attractions')} className="mt-14 text-3xl text-ink" />
                <Stagger className="mt-6 grid gap-4 sm:grid-cols-2">
                  {destination.attractions.map((attraction, index) => (
                    <StaggerItem key={attraction.name} className="card-lift rounded-2xl border border-line bg-white p-6">
                      <span className="font-[family-name:var(--font-fraunces),Georgia,serif] text-sm text-gold-ink">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h3 className="mt-2 text-xl text-ink">{attraction.name}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{attraction.description}</p>
                    </StaggerItem>
                  ))}
                </Stagger>
              </>
            ) : null}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            <Reveal className="rounded-[var(--radius-card)] bg-forest p-7 text-ivory">
              <p className="flex items-center gap-2 text-sm font-semibold text-gold">
                <Sun className="size-4" aria-hidden="true" />
                {t('season')}
              </p>
              <p className="mt-3 leading-relaxed text-ivory/85">{destination.bestSeasonNote}</p>
            </Reveal>
            <Reveal delay={0.1} className="rounded-[var(--radius-card)] border border-line bg-white p-7">
              <p className="flex items-center gap-2 text-sm font-semibold text-forest">
                <Lightbulb className="size-4" aria-hidden="true" />
                {t('tips')}
              </p>
              <p className="mt-3 leading-relaxed text-[#33443a]">{destination.travelTips}</p>
            </Reveal>
            <Reveal delay={0.2} className="rounded-[var(--radius-card)] bg-ink p-7 text-ivory">
              <h2 className="text-2xl">{t('enquireTitle', { name: destination.name })}</h2>
              <p className="mt-3 text-sm leading-relaxed text-ivory/75">{t('enquireBody', { name: destination.name })}</p>
              <Link href={`/contact?subject=${encodeURIComponent(destination.name)}`} className="btn btn-gold mt-6">
                {t('enquireCta')}
                <ArrowUpRight className="rtl-flip size-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </aside>
        </div>
      </section>

      {media.length > 0 ? (
        <section className="bg-white py-20">
          <div className="container-page">
            <SplitWords text={t('gallery')} className="display-md mb-10 text-ink" />
            <MediaGrid items={media} />
          </div>
        </section>
      ) : null}

      <section className="bg-ivory py-20">
        <div className="container-page">
          <SplitWords text={t('tours', { name: destination.name })} className="display-md text-ink" />
          {related.length > 0 ? (
            <Stagger className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {related.slice(0, 3).map((tour) => (
                <StaggerItem key={tour.slug} className="h-full">
                  <TourCard tour={tour} />
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <p className="mt-6 text-muted">{t('noTours', { name: destination.name })}</p>
          )}
        </div>
      </section>

      <section className="bg-[#0d3024] py-20 text-ivory">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="eyebrow text-gold">{t('location')}</p>
            <h2 className="display-md mt-5">{destination.name}</h2>
            <p className="mt-4 text-ivory/70">{destination.region}</p>
          </div>
          <DestinationMap destinations={all} initialSlug={slug} compact />
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="container-page">
          <SplitWords text={t('nearby')} className="display-md text-ink" />
          <Stagger className="mt-10 grid gap-6 sm:grid-cols-3">
            {nearby.map((item) => (
              <StaggerItem key={item.slug}>
                <DestinationCard destination={item} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </article>
  );
}
