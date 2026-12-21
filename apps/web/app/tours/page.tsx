import type { Metadata } from 'next';
import { TourCard } from '@/components/ui/card';
import { api } from '@/lib/api';
import { formatDate, titleCase } from '@/lib/format';

export const metadata: Metadata = {
  title: 'Tours',
  description: 'Small group and private itineraries across Ethiopia.',
};

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const pick = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && value !== '' ? value : undefined;

export default async function ToursPage({ searchParams }: PageProps) {
  const params = await searchParams;

  const result = await api.tours
    .list({
      q: pick(params.q),
      category: pick(params.category),
      destination: pick(params.destination),
      maxPrice: pick(params.maxPrice),
      minDays: pick(params.minDays),
      maxDays: pick(params.maxDays),
      departsFrom: pick(params.departsFrom),
      travellers: pick(params.travellers),
      sort: pick(params.sort) ?? 'rating_desc',
      perPage: 24,
    })
    .catch(() => ({ data: [], meta: { page: 1, perPage: 24, total: 0, totalPages: 1 } }));

  return (
    <div className="bg-ivory pb-24 pt-28">
      <div className="container-page">
        <h1 className="text-[2.6rem] leading-tight text-ink">Tours and itineraries</h1>
        <p className="mt-3 text-[0.95rem] text-muted">
          {result.meta.total} itineraries with seats available on upcoming departures
        </p>

        {result.data.length === 0 ? (
          <p className="mt-12 rounded-[16px] border border-dashed border-line bg-white/60 p-10 text-center text-sm text-muted">
            No tour matched those filters. Clear a filter, or widen the dates.
          </p>
        ) : (
          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {result.data.map((tour) => (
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
                    ? `${tour.nextDeparture.seatsAvailable} seats on ${formatDate(
                        tour.nextDeparture.startDate,
                      )}`
                    : undefined
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
