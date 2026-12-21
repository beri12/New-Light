import { TOURS } from '@selam/content';
import { LOCALES, type AppLocale } from '@selam/content/locales';
import { BadgeCheck, BedDouble, Bus, Check, Clock, Gauge, MapPin, Minus, Star, Users } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BookingForm } from '@/components/forms/booking-form';
import type { LightboxItem } from '@/components/gallery/lightbox';
import { MediaGrid } from '@/components/gallery/media-grid';
import { DestinationMap } from '@/components/map/destination-map';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal';
import { SplitWords } from '@/components/motion/split-words';
import { Itinerary } from '@/components/tours/itinerary';
import { FallbackNotice } from '@/components/ui/fallback-notice';
import { PageHero } from '@/components/ui/page-hero';
import { TourCard } from '@/components/ui/tour-card';
import { WhatsappContext } from '@/components/ui/whatsapp-context';
import { getDestinations, getSettings, getTestimonials, getTour, getTours } from '@/lib/content';
import { formatMoney } from '@/lib/format';
import { breadcrumbJsonLd, pageMetadata, tourJsonLd } from '@/lib/seo';

type Props = { params: Promise<{ locale: AppLocale; slug: string }> };

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => TOURS.map((tour) => ({ locale, slug: tour.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const tour = await getTour(locale, slug);
  if (!tour) return {};
  return pageMetadata(locale, `/tours/${slug}`, {
    title: tour.seoTitle ?? tour.title,
    description: tour.seoDescription ?? tour.summary,
    image: tour.image,
  });
}

export default async function TourPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const tour = await getTour(locale, slug);
  if (!tour) notFound();

  const [t, tc, tcat, nav, tw, ttest, tours, destinations, settings, testimonials] = await Promise.all([
    getTranslations('tours'),
    getTranslations('common'),
    getTranslations('categories'),
    getTranslations('nav'),
    getTranslations('whatsapp'),
    getTranslations('testimonials'),
    getTours(locale),
    getDestinations(locale),
    getSettings(),
    getTestimonials(locale),
  ]);

  const names = Object.fromEntries(destinations.map((item) => [item.slug, item.name]));
  const reviews = testimonials.filter((item) => item.tour?.slug === slug);
  const related = tours
    .filter((item) => item.slug !== slug)
    .sort((a, b) => Number(b.category === tour.category) - Number(a.category === tour.category))
    .slice(0, 3);
  const media: LightboxItem[] = [
    ...(tour.videoUrl
      ? [{ id: 'film', kind: 'VIDEO' as const, url: tour.videoUrl, posterUrl: tour.image, title: tour.title, alt: tour.title }]
      : []),
    ...tour.gallery.map((url, index) => ({
      id: `${slug}-${index}`,
      kind: 'IMAGE' as const,
      url,
      title: tour.title,
      alt: `${tour.title} ${index + 1}`,
    })),
  ];

  const facts = [
    { icon: Clock, label: tc('duration'), value: tc('days', { count: tour.durationDays }) },
    { icon: Gauge, label: tc('difficulty'), value: tcat(`difficulty.${tour.difficulty}`) },
    { icon: MapPin, label: tc('location'), value: tour.route.map((item) => names[item]).filter(Boolean).join(' · ') },
    tour.maxTravellers ? { icon: Users, label: tc('groupSize'), value: tc('upTo', { count: tour.maxTravellers }) } : null,
  ].filter((fact): fact is NonNullable<typeof fact> => Boolean(fact));

  const prices = [
    { label: t('adultPrice'), value: tour.price },
    tour.childPrice ? { label: t('childPrice'), value: tour.childPrice } : null,
    tour.singleSupplement ? { label: t('singleSupplement'), value: tour.singleSupplement } : null,
  ].filter((row): row is NonNullable<typeof row> => Boolean(row));

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            tourJsonLd(locale, tour),
            breadcrumbJsonLd([
              { name: nav('home'), url: `/${locale}` },
              { name: nav('tours'), url: `/${locale}/tours` },
              { name: tour.title, url: `/${locale}/tours/${slug}` },
            ]),
          ]),
        }}
      />
      <WhatsappContext message={tw('tour', { tour: tour.title })} />
      <PageHero
        eyebrow={tcat(`tour.${tour.category}`)}
        title={tour.title}
        intro={tour.summary}
        image={tour.image}
        imageAlt={tour.title}
        crumbs={[{ href: '/', label: nav('home') }, { href: '/tours', label: nav('tours') }, { label: tour.title }]}
      >
        <Reveal delay={0.5} className="mt-8 flex flex-wrap items-center gap-4">
          <a href="#enquire" className="btn btn-gold">
            {t('bookTitle')}
          </a>
          <span className="text-ivory/80">
            {tc('from')} <strong className="font-[family-name:var(--font-display)] text-2xl text-ivory">{formatMoney(tour.price, tour.currency, locale)}</strong>{' '}
            {tc('perPerson')}
          </span>
          {tour.rating ? (
            <span className="inline-flex items-center gap-1.5 text-ivory/85">
              <Star className="size-4 fill-gold text-gold" aria-hidden="true" />
              {tour.rating.average.toFixed(1)} · {tc('reviewsCount', { count: tour.rating.count })}
            </span>
          ) : null}
        </Reveal>
      </PageHero>
      <FallbackNotice show={tour.fallback} />

      <div className="border-b border-line bg-white">
        <Stagger className="container-page grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
          {facts.map((fact) => (
            <StaggerItem key={fact.label} className="flex items-start gap-3">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-sand text-forest">
                <fact.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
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
              <p className="mt-6 font-[family-name:var(--font-display)] text-[clamp(1.35rem,2vw,1.8rem)] leading-snug text-ink">{tour.description}</p>
            </Reveal>

            <SplitWords text={t('itinerary')} className="display-md mt-16 text-ink" />
            <Itinerary days={tour.itinerary} names={names} />

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <Reveal className="rounded-[var(--radius-card)] border border-line bg-white p-7">
                <h3 className="text-xl text-ink">{t('included')}</h3>
                <ul className="mt-4 space-y-3">
                  {tour.included.map((item) => (
                    <li key={item} className="flex gap-3 text-[0.95rem] text-[#33443a]">
                      <Check className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={0.1} className="rounded-[var(--radius-card)] border border-line bg-white p-7">
                <h3 className="text-xl text-ink">{t('excluded')}</h3>
                <ul className="mt-4 space-y-3">
                  {tour.excluded.map((item) => (
                    <li key={item} className="flex gap-3 text-[0.95rem] text-[#33443a]">
                      <Minus className="mt-0.5 size-5 shrink-0 text-clay" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <Reveal className="flex gap-4">
                <BedDouble className="size-6 shrink-0 text-gold-ink" aria-hidden="true" />
                <div>
                  <h3 className="text-lg text-ink">{t('accommodation')}</h3>
                  <p className="mt-1 text-[0.95rem] leading-relaxed text-muted">{tour.accommodation}</p>
                </div>
              </Reveal>
              <Reveal delay={0.1} className="flex gap-4">
                <Bus className="size-6 shrink-0 text-gold-ink" aria-hidden="true" />
                <div>
                  <h3 className="text-lg text-ink">{t('transport')}</h3>
                  <p className="mt-1 text-[0.95rem] leading-relaxed text-muted">{tour.transport}</p>
                </div>
              </Reveal>
            </div>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            <Reveal className="rounded-[var(--radius-card)] bg-ink p-7 text-ivory">
              <h2 className="text-2xl">{t('priceBreakdown')}</h2>
              <dl className="mt-5 divide-y divide-ivory/10">
                {prices.map((row) => (
                  <div key={row.label} className="flex items-baseline justify-between gap-4 py-3">
                    <dt className="text-sm text-ivory/75">{row.label}</dt>
                    <dd className="font-[family-name:var(--font-display)] text-xl">{formatMoney(row.value, tour.currency, locale)}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-xs leading-relaxed text-ivory/60">{t('priceNote')}</p>
              <a href="#enquire" className="btn btn-gold mt-6 w-full">
                {t('bookTitle')}
              </a>
            </Reveal>
            <Reveal delay={0.1} className="rounded-[var(--radius-card)] border border-line bg-white p-7">
              <h3 className="text-lg text-ink">{t('cancellation')}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{tour.cancellationPolicy}</p>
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

      <section className="bg-[#0d3024] py-20 text-ivory">
        <div className="container-page">
          <SplitWords text={t('route')} className="display-md mb-10" />
          <DestinationMap
            destinations={destinations}
            tours={[{ slug: tour.slug, title: tour.title, route: tour.route, durationDays: tour.durationDays }]}
            initialTour={tour.slug}
            initialSlug={tour.route[tour.route.length - 1]}
          />
        </div>
      </section>

      <section className="bg-ivory py-20">
        <div className="container-page">
          <SplitWords text={t('reviews')} className="display-md text-ink" />
          {reviews.length > 0 ? (
            <Stagger className="mt-10 grid gap-6 md:grid-cols-2">
              {reviews.map((review) => (
                <StaggerItem key={review.id} as="article" className="rounded-[var(--radius-card)] border border-line bg-white p-7">
                  <p className="flex gap-1" aria-label={ttest('ratingLabel', { rating: review.rating })}>
                    {Array.from({ length: 5 }, (_, star) => (
                      <Star key={star} className={`size-4 ${star < review.rating ? 'fill-gold text-gold' : 'text-line'}`} aria-hidden="true" />
                    ))}
                  </p>
                  <blockquote className="mt-4 leading-relaxed text-[#33443a]">“{review.quote}”</blockquote>
                  <p className="mt-5 text-sm font-semibold text-ink">
                    {review.name}
                    {review.country ? <span className="font-normal text-muted"> · {review.country}</span> : null}
                  </p>
                  {review.verified ? (
                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-forest">
                      <BadgeCheck className="size-4" aria-hidden="true" />
                      {ttest('verified')}
                    </p>
                  ) : null}
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <p className="mt-5 text-muted">{t('noReviews')}</p>
          )}
        </div>
      </section>

      <section id="enquire" className="scroll-mt-24 bg-sand py-24">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <p className="eyebrow">{tc('enquire')}</p>
            <SplitWords text={t('bookTitle')} className="display-md mt-5 text-ink" />
            <p className="mt-5 max-w-md leading-relaxed text-muted">{t('bookBody')}</p>
          </div>
          <Reveal className="rounded-[var(--radius-card)] bg-white p-6 shadow-[0_40px_80px_-50px_rgba(11,43,32,0.5)] sm:p-10">
            <BookingForm
              tours={tours.map(({ slug: value, title }) => ({ slug: value, title }))}
              selected={tour.slug}
              maxTravellers={tour.maxTravellers ?? 40}
              whatsappNumber={settings.whatsappNumber}
            />
          </Reveal>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="container-page">
          <SplitWords text={t('related')} className="display-md text-ink" />
          <Stagger className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <StaggerItem key={item.slug} className="h-full">
                <TourCard tour={item} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </article>
  );
}
