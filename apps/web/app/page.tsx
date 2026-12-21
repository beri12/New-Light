import Link from 'next/link';
import { HeroSearch } from '@/components/home/hero-search';
import { DestinationCard, TourCard } from '@/components/ui/card';
import { PictureSlot } from '@/components/ui/picture-slot';
import { api, type EventSummary, type ExperienceSummary } from '@/lib/api';
import { formatDate, seasonLabel, titleCase } from '@/lib/format';
import type { DestinationSummaryDto, TourSummaryDto } from '@selam/shared-types';

/**
 * The homepage reads from the API but never fails on it: if the API is down
 * the page still renders with its static sections, which is what a visitor
 * should see rather than an error screen.
 */
async function loadHomeData() {
  const [destinations, tours, experiences, events] = await Promise.allSettled([
    api.destinations.list({ featuredOnly: true, perPage: 6 }),
    api.tours.list({ featuredOnly: true, perPage: 3 }),
    api.experiences.list(),
    api.events.list(),
  ]);

  return {
    destinations:
      destinations.status === 'fulfilled' ? (destinations.value.data as DestinationSummaryDto[]) : [],
    tours: tours.status === 'fulfilled' ? (tours.value.data as TourSummaryDto[]) : [],
    experiences:
      experiences.status === 'fulfilled' ? (experiences.value.data as ExperienceSummary[]) : [],
    events: events.status === 'fulfilled' ? (events.value.data as EventSummary[]) : [],
    apiReachable: destinations.status === 'fulfilled',
  };
}

export default async function HomePage() {
  const { destinations, tours, experiences, events, apiReachable } = await loadHomeData();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink pb-18">
        <PictureSlot
          src={null}
          alt="Simien Mountains at dawn"
          label="Hero film still, Simien Mountains at dawn"
          className="absolute inset-0"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,43,32,0.82) 0%, rgba(11,43,32,0.45) 45%, rgba(11,43,32,0.92) 100%)',
          }}
        />
        <div className="container-page relative pt-40 pb-14">
          <p className="mb-5 text-xs tracking-[0.26em] text-gold">ETHIOPIA · HORN OF AFRICA</p>
          <h1 className="max-w-4xl text-5xl leading-[1.04] text-ivory sm:text-6xl lg:text-7xl">
            Discover the Extraordinary. Experience Ethiopia.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ivory/85">
            Explore ancient civilizations, breathtaking landscapes, extraordinary cultures, and
            unforgettable adventures.
          </p>
          <div className="mt-9 flex flex-wrap gap-3.5">
            <Link href="/destinations" className="btn-primary">
              Explore destinations
            </Link>
            <Link href="/tours" className="btn-secondary">
              Discover tours
            </Link>
          </div>
        </div>
        <div className="container-page relative">
          <HeroSearch />
        </div>
      </section>

      {/* Featured destinations */}
      <section className="bg-ivory py-24">
        <div className="container-page">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-xl">
              <p className="mb-3.5 text-xs tracking-[0.26em] text-gold-ink">WHERE TO GO</p>
              <h2 className="text-4xl leading-tight text-ink sm:text-[2.8rem]">
                Nine centuries of stone, and a desert that glows
              </h2>
            </div>
            <Link
              href="/destinations"
              className="border-b border-gold pb-1 text-[0.95rem] font-medium text-forest"
            >
              View all destinations
            </Link>
          </div>

          {destinations.length > 0 ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {destinations.map((destination) => (
                <DestinationCard
                  key={destination.id}
                  slug={destination.slug}
                  name={destination.name}
                  region={destination.region}
                  coverImageUrl={destination.coverImageUrl}
                  meta={`${destination.region} · ${seasonLabel(
                    destination.bestSeasonFrom,
                    destination.bestSeasonTo,
                  )}`}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              message={
                apiReachable
                  ? 'No destinations are published yet. Run npm run db:seed to load the sample data.'
                  : 'The API is not reachable. Start it with npm run dev and reload.'
              }
            />
          )}
        </div>
      </section>

      {/* Popular tours */}
      <section className="bg-white py-24">
        <div className="container-page">
          <div className="mb-11 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="mb-3.5 text-xs tracking-[0.26em] text-gold-ink">CURATED ITINERARIES</p>
              <h2 className="text-4xl leading-tight text-ink sm:text-[2.8rem]">Popular tours</h2>
            </div>
            <Link
              href="/tours"
              className="border-b border-gold pb-1 text-[0.95rem] font-medium text-forest"
            >
              All itineraries
            </Link>
          </div>

          {tours.length > 0 ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {tours.map((tour) => (
                <TourCard
                  key={tour.id}
                  slug={tour.slug}
                  title={tour.title}
                  category={titleCase(tour.category)}
                  durationDays={tour.durationDays}
                  price={tour.nextDeparture?.price ?? tour.basePrice}
                  currency={tour.currency}
                  coverImageUrl={tour.coverImageUrl}
                  meta={
                    tour.nextDeparture
                      ? `next departure ${formatDate(tour.nextDeparture.startDate)}`
                      : undefined
                  }
                />
              ))}
            </div>
          ) : (
            <EmptyState message="No tours are on sale yet." />
          )}
        </div>
      </section>

      {/* Heritage band */}
      <section className="bg-ink py-24">
        <div className="container-page flex flex-wrap gap-12">
          <div className="min-w-0 flex-[1_1_360px]">
            <p className="mb-3.5 text-xs tracking-[0.26em] text-gold">WORLD HERITAGE</p>
            <h2 className="text-4xl leading-tight text-ivory">
              Travel the sites the world agreed to keep
            </h2>
            <p className="mt-5 text-base leading-relaxed text-ivory/75">
              Ethiopia holds some of the oldest continuously used sacred architecture on earth. Our
              heritage itineraries are led by licensed site guides and built with local conservation
              offices.
            </p>
            <Link
              href="/destinations?unescoOnly=true"
              className="mt-7 inline-block border-b border-gold/50 pb-1 text-[0.95rem] font-medium text-gold"
            >
              Browse heritage journeys
            </Link>
          </div>
          <div className="grid min-w-0 flex-[1.4_1_420px] grid-cols-3 gap-4">
            {['Lalibela', 'Axum', 'Harar'].map((name) => (
              <div key={name}>
                <PictureSlot
                  src={null}
                  alt={name}
                  label={name}
                  className="aspect-3/4 w-full rounded-xl"
                />
                <p className="mt-3 text-sm text-ivory/85">{name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Experiences */}
      {experiences.length > 0 ? (
        <section className="bg-ivory py-24">
          <div className="container-page">
            <p className="mb-3.5 text-xs tracking-[0.26em] text-gold-ink">HALF A DAY, WELL SPENT</p>
            <h2 className="mb-11 text-4xl text-ink sm:text-[2.8rem]">Experiences</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {experiences.slice(0, 4).map((experience) => (
                <Link key={experience.id} href={`/experiences/${experience.slug}`} className="group block">
                  <PictureSlot
                    src={null}
                    alt={experience.title}
                    label={experience.title}
                    className="aspect-3/4 w-full rounded-[14px]"
                  />
                  <h3 className="mt-4 text-xl group-hover:text-forest">{experience.title}</h3>
                  <p className="mt-1.5 text-sm text-muted">
                    {Number(experience.durationHours)} hours · from{' '}
                    {new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: experience.currency,
                      maximumFractionDigits: 0,
                    }).format(Number(experience.pricePerPerson))}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Events */}
      {events.length > 0 ? (
        <section className="bg-white py-24">
          <div className="container-page">
            <div className="mb-11 flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="mb-3.5 text-xs tracking-[0.26em] text-gold-ink">
                  PLAN AROUND A FESTIVAL
                </p>
                <h2 className="text-4xl text-ink sm:text-[2.8rem]">Events and festivals</h2>
              </div>
              <Link href="/events" className="border-b border-gold pb-1 text-[0.95rem] font-medium text-forest">
                Full calendar
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.slice(0, 3).map((event) => {
                const date = new Date(event.startsAt);
                return (
                  <Link
                    key={event.id}
                    href={`/events/${event.slug}`}
                    className="flex gap-4.5 rounded-[16px] border border-line bg-[#fcfbf6] p-5"
                  >
                    <div className="w-18 shrink-0 rounded-[10px] bg-ink py-3 text-center text-ivory">
                      <span className="block text-xs tracking-[0.1em] text-gold">
                        {date.toLocaleString('en-GB', { month: 'short' }).toUpperCase()}
                      </span>
                      <span className="block font-[family-name:var(--font-display)] text-[1.75rem]">
                        {date.getDate()}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xl">{event.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{event.summary}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* Why us */}
      <section className="bg-sand py-24">
        <div className="container-page">
          <h2 className="mb-12 max-w-xl text-[2.4rem] leading-tight text-ink">
            Booked here, run by people who live there
          </h2>
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Verified local operators',
                body: 'Every agency, hotel and guide is checked and licence-verified before listing.',
              },
              {
                title: 'Pay in ETB or USD',
                body: 'Telebirr, Chapa, card and PayPal, with deposits and instalments on longer trips.',
              },
              {
                title: 'Clear cancellation',
                body: 'The policy for your booking is shown before payment, not after it.',
              },
              {
                title: 'Support in your language',
                body: 'Amharic, Afaan Oromo, Tigrinya, English, French and Arabic.',
              },
            ].map((feature) => (
              <div key={feature.title}>
                <h3 className="mb-2.5 text-[1.2rem]">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-muted">{feature.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Assistant */}
      <section className="bg-forest py-22">
        <div className="container-page flex flex-wrap items-center gap-12 py-2">
          <div className="min-w-0 flex-[1_1_380px]">
            <p className="mb-3.5 text-xs tracking-[0.26em] text-gold">TRAVEL ASSISTANT</p>
            <h2 className="text-4xl leading-tight text-ivory">
              Tell it your budget. Get an itinerary you can book.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-ivory/80">
              The assistant plans from live platform inventory, so the days, prices and seats it
              suggests are ones you can actually reserve.
            </p>
            <Link href="/assistant" className="btn-primary mt-7">
              Plan my trip
            </Link>
          </div>
          <div className="min-w-0 flex-[1_1_420px] rounded-[18px] bg-ink p-6">
            <p className="mb-3.5 text-xs tracking-[0.14em] text-ivory/60">SELAM ASSISTANT</p>
            <div className="mb-3 rounded-[14px_14px_14px_4px] bg-white/5 px-4.5 py-4">
              <p className="text-[0.95rem] leading-relaxed text-ivory/90">
                I have $1,500 and seven days. I want to see the historical north.
              </p>
            </div>
            <div className="rounded-[14px_14px_4px_14px] bg-ivory px-4.5 py-4">
              <p className="mb-2.5 text-[0.95rem] leading-relaxed text-charcoal">
                Seven days fits Gondar, Lalibela and Axum with internal flights. Here is a draft:
              </p>
              <p className="text-sm text-muted">Day 1 to 2 · Gondar castles</p>
              <p className="text-sm text-muted">Day 3 to 5 · Lalibela, both church clusters</p>
              <p className="text-sm text-muted">Day 6 to 7 · Axum stelae field</p>
              <p className="mt-3.5 text-sm font-semibold text-forest">
                Prices and seats come from current inventory
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-[16px] border border-dashed border-line bg-white/60 p-10 text-center">
      <p className="text-sm text-muted">{message}</p>
    </div>
  );
}
