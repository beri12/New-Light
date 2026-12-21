import type { Metadata } from 'next';
import Link from 'next/link';
import { PictureSlot } from '@/components/ui/picture-slot';
import { api } from '@/lib/api';
import { seasonLabel, titleCase } from '@/lib/format';

export const metadata: Metadata = {
  title: 'Destinations',
  description: 'Every destination on the platform, filtered by region, category and season.',
};

const CATEGORIES = [
  'HISTORICAL',
  'MOUNTAINS',
  'NATIONAL_PARK',
  'WILDLIFE',
  'LAKES',
  'RELIGIOUS_HERITAGE',
  'CULTURAL',
  'ADVENTURE',
];

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function DestinationsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const category = typeof params.category === 'string' ? params.category : undefined;
  const q = typeof params.q === 'string' ? params.q : undefined;
  const unescoOnly = params.unescoOnly === 'true';

  const result = await api.destinations
    .list({ category, q, unescoOnly, perPage: 24 })
    .catch(() => ({ data: [], meta: { page: 1, perPage: 24, total: 0, totalPages: 1 } }));

  return (
    <div className="bg-ivory pb-24 pt-28">
      <div className="container-page">
        <nav aria-label="Breadcrumb" className="mb-3 text-sm text-muted">
          <Link href="/" className="hover:text-forest">
            Home
          </Link>
          <span className="px-2 text-muted/60">/</span>
          Destinations
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="text-[2.6rem] leading-tight text-ink">Explore Ethiopia</h1>
            <p className="mt-3 text-[0.95rem] text-muted">
              {result.meta.total} destinations, filtered by what you want to do
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-2.5">
          <span className="label-eyebrow mr-1">CATEGORY</span>
          <Link
            href="/destinations"
            className={`min-h-11 rounded-full px-4.5 py-2.5 text-sm ${
              !category ? 'bg-ink text-ivory' : 'border border-line bg-white text-ink'
            }`}
          >
            All
          </Link>
          {CATEGORIES.map((item) => (
            <Link
              key={item}
              href={`/destinations?category=${item}`}
              className={`min-h-11 rounded-full px-4.5 py-2.5 text-sm ${
                category === item ? 'bg-ink text-ivory' : 'border border-line bg-white text-ink'
              }`}
            >
              {titleCase(item)}
            </Link>
          ))}
        </div>

        {result.data.length === 0 ? (
          <p className="mt-12 rounded-[16px] border border-dashed border-line bg-white/60 p-10 text-center text-sm text-muted">
            Nothing matched. Try another category, or seed the database with npm run db:seed.
          </p>
        ) : (
          <div className="mt-10 flex flex-col gap-4">
            {result.data.map((destination, index) => (
              <Link
                key={destination.id}
                href={`/destinations/${destination.slug}`}
                className="group flex flex-wrap gap-4.5 rounded-[16px] border border-line bg-white p-4"
              >
                <PictureSlot
                  src={destination.coverImageUrl}
                  alt={destination.name}
                  label={destination.name}
                  className="aspect-4/3 w-44 shrink-0 rounded-xl"
                  sizes="180px"
                />
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="inline-flex size-6 items-center justify-center rounded-full bg-forest text-xs font-semibold text-ivory">
                      {index + 1}
                    </span>
                    {destination.isUnescoSite ? (
                      <span className="text-xs tracking-[0.12em] text-gold-ink">WORLD HERITAGE</span>
                    ) : (
                      <span className="text-xs tracking-[0.12em] text-muted">
                        {titleCase(destination.categories[0] ?? '')}
                      </span>
                    )}
                  </div>
                  <h2 className="text-[1.45rem] group-hover:text-forest">{destination.name}</h2>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                    {destination.summary}
                  </p>
                  <p className="mt-3 text-[0.8rem] text-[#3e4f45]">
                    {destination.region}
                    {destination.recommendedDays ? ` · ${destination.recommendedDays} days` : ''} ·{' '}
                    {seasonLabel(destination.bestSeasonFrom, destination.bestSeasonTo)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
