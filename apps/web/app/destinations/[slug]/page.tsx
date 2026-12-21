import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PictureSlot } from '@/components/ui/picture-slot';
import { api } from '@/lib/api';
import { formatMoney, seasonLabel } from '@/lib/format';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const destination = await api.destinations.get(slug);
    return {
      title: destination.name,
      description: destination.summary,
      openGraph: { title: destination.name, description: destination.summary },
    };
  } catch {
    return { title: 'Destination' };
  }
}

export default async function DestinationPage({ params }: PageProps) {
  const { slug } = await params;
  const destination = await api.destinations.get(slug).catch(() => null);
  if (!destination) notFound();

  return (
    <article>
      <header className="relative flex min-h-[26rem] items-end bg-ink">
        <PictureSlot
          src={destination.coverImageUrl}
          alt={destination.name}
          label={`${destination.name}, ${destination.region}`}
          className="absolute inset-0"
          priority
          sizes="100vw"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,43,32,0.55) 0%, rgba(11,43,32,0.15) 40%, rgba(11,43,32,0.9) 100%)',
          }}
        />
        <div className="container-page relative pb-11 pt-32">
          <p className="mb-3.5 text-xs tracking-[0.22em] text-gold">
            {destination.region.toUpperCase()}
            {destination.isUnescoSite ? ' · UNESCO WORLD HERITAGE' : ''}
          </p>
          <h1 className="text-5xl leading-none text-ivory sm:text-6xl">{destination.name}</h1>
          <p className="mt-4 max-w-2xl text-[1.05rem] text-ivory/85">{destination.summary}</p>
        </div>
      </header>

      <div className="border-b border-line bg-white">
        <div className="container-page flex flex-wrap gap-9 py-6">
          <Fact label="BEST SEASON" value={seasonLabel(destination.bestSeasonFrom, destination.bestSeasonTo)} />
          {destination.recommendedDays ? (
            <Fact label="RECOMMENDED STAY" value={`${destination.recommendedDays} days`} />
          ) : null}
          {destination.altitudeMeters ? (
            <Fact label="ALTITUDE" value={`About ${destination.altitudeMeters.toLocaleString()} m`} />
          ) : null}
          {destination.difficulty ? <Fact label="DIFFICULTY" value={destination.difficulty} /> : null}
          {destination.estimatedDailyBudget ? (
            <Fact label="TYPICAL BUDGET" value={`${formatMoney(destination.estimatedDailyBudget)} per day`} />
          ) : null}
        </div>
      </div>

      <div className="container-page flex flex-wrap items-start gap-12 py-14">
        <div className="min-w-0 flex-[999_1_560px]">
          {destination.guide ? (
            <>
              <h2 className="mb-4.5 text-[2rem] text-ink">The travel guide</h2>
              {destination.guide.split('\n\n').map((paragraph) => (
                <p key={paragraph.slice(0, 32)} className="mb-4 text-base leading-[1.7] text-[#37473e]">
                  {paragraph}
                </p>
              ))}
            </>
          ) : null}

          {destination.attractions.length > 0 ? (
            <>
              <h3 className="mb-4 mt-9 text-2xl text-ink">What to see</h3>
              <div className="grid gap-4.5 sm:grid-cols-2">
                {destination.attractions.map((attraction) => (
                  <div key={attraction.id} className="rounded-[14px] border border-line bg-white p-4.5">
                    <h4 className="mb-2 font-[family-name:var(--font-display)] text-lg">
                      {attraction.name}
                    </h4>
                    {attraction.description ? (
                      <p className="text-sm leading-relaxed text-muted">{attraction.description}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            </>
          ) : null}

          {destination.tours.length > 0 ? (
            <>
              <h3 className="mb-4 mt-9 text-2xl text-ink">Tours that include {destination.name}</h3>
              <div className="flex flex-col gap-3.5">
                {destination.tours.map((tour) => (
                  <Link
                    key={tour.id}
                    href={`/tours/${tour.slug}`}
                    className="flex flex-wrap items-center gap-4 rounded-[14px] border border-line bg-white p-3.5"
                  >
                    <PictureSlot
                      src={tour.coverImageUrl}
                      alt={tour.title}
                      label={tour.title}
                      className="aspect-4/3 w-30 shrink-0 rounded-[10px]"
                      sizes="120px"
                    />
                    <div className="min-w-0 flex-[1_1_220px]">
                      <p className="font-[family-name:var(--font-display)] text-lg text-ink">
                        {tour.title}
                      </p>
                      <p className="mt-1.5 text-[0.8rem] text-muted">{tour.durationDays} days</p>
                    </div>
                    <p className="font-semibold text-ink">
                      {formatMoney(tour.basePrice, tour.currency)}
                    </p>
                  </Link>
                ))}
              </div>
            </>
          ) : null}

          {destination.travelTips ? (
            <>
              <h3 className="mb-4 mt-9 text-2xl text-ink">Travel tips</h3>
              <p className="text-base leading-[1.8] text-[#37473e]">{destination.travelTips}</p>
            </>
          ) : null}
        </div>

        <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-4.5">
          <div className="rounded-[16px] bg-ink p-6">
            <h3 className="mb-2.5 text-xl text-ivory">Plan these dates</h3>
            <p className="mb-4.5 text-sm leading-relaxed text-ivory/75">
              Ask the assistant to build a {destination.name} trip around your budget and the days
              you have.
            </p>
            <Link href="/assistant" className="btn-primary">
              Open the assistant
            </Link>
          </div>

          {destination.hotels.length > 0 ? (
            <div className="rounded-[16px] border border-line bg-white p-5">
              <p className="label-eyebrow mb-3.5">STAY NEARBY</p>
              {destination.hotels.map((hotel) => (
                <Link
                  key={hotel.id}
                  href={`/hotels/${hotel.slug}`}
                  className="block border-b border-line/60 py-3 text-[0.95rem] last:border-0 hover:text-forest"
                >
                  {hotel.name}
                  {hotel.starRating ? (
                    <span className="ml-2 text-xs text-muted">{hotel.starRating} star</span>
                  ) : null}
                </Link>
              ))}
            </div>
          ) : null}
        </aside>
      </div>
    </article>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="label-eyebrow mb-1">{label}</p>
      <p className="text-[0.95rem] font-medium">{value}</p>
    </div>
  );
}
