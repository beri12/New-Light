import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookingPanel } from '@/components/tours/booking-panel';
import { PictureSlot } from '@/components/ui/picture-slot';
import { api } from '@/lib/api';
import { titleCase } from '@/lib/format';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const tour = await api.tours.get(slug);
    return { title: tour.title, description: tour.summary };
  } catch {
    return { title: 'Tour' };
  }
}

export default async function TourPage({ params }: PageProps) {
  const { slug } = await params;
  const tour = await api.tours.get(slug).catch(() => null);
  if (!tour) notFound();

  return (
    <div className="bg-ivory pb-24 pt-28">
      <div className="container-page">
        <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
          <Link href="/" className="hover:text-forest">Home</Link>
          <span className="px-2 text-muted/60">/</span>
          <Link href="/tours" className="hover:text-forest">Tours</Link>
          <span className="px-2 text-muted/60">/</span>
          {tour.title}
        </nav>

        <div className="grid grid-cols-4 gap-2.5">
          <PictureSlot
            src={tour.coverImageUrl}
            alt={tour.title}
            label={tour.title}
            className="col-span-4 aspect-16/9 rounded-[14px] sm:col-span-2 sm:aspect-16/11"
            priority
            sizes="(min-width: 640px) 50vw, 100vw"
          />
          {tour.destinations.slice(0, 2).map((destination) => (
            <PictureSlot
              key={destination.id}
              src={null}
              alt={destination.name}
              label={destination.name}
              className="col-span-2 aspect-16/11 rounded-[14px] sm:col-span-1"
              sizes="25vw"
            />
          ))}
        </div>

        <div className="mt-9 flex flex-wrap items-start gap-11">
          <div className="min-w-0 flex-[999_1_560px]">
            <span className="inline-block rounded-full bg-[#e6efe8] px-3 py-1.5 text-[0.6875rem] tracking-[0.14em] text-forest">
              {titleCase(tour.category)} · {tour.difficulty}
            </span>
            <h1 className="mt-4 text-[2.75rem] leading-[1.08] text-ink">{tour.title}</h1>
            <p className="mt-3.5 text-[0.95rem] text-muted">
              {tour.durationDays} days · {tour.departureLocation} to {tour.arrivalLocation} · max{' '}
              {tour.maxParticipants} travellers · operated by {tour.vendor.businessName}
              {tour.vendor.verifiedAt ? ' (verified)' : ''}
            </p>
            <p className="mt-6 text-[1.05rem] leading-[1.7] text-[#37473e]">{tour.summary}</p>

            <h2 className="mt-9 text-[1.75rem] text-ink">Day by day</h2>
            <div className="mt-2">
              {tour.itinerary.map((day) => (
                <div key={day.id} className="flex gap-4.5 border-t border-line py-4.5">
                  <span className="w-14 shrink-0 font-[family-name:var(--font-display)] text-[1.4rem] text-gold-ink">
                    {String(day.dayNumber).padStart(2, '0')}
                  </span>
                  <div>
                    <p className="text-[1.05rem] font-semibold">{day.title}</p>
                    <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted">
                      {day.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-9 grid gap-7 sm:grid-cols-2">
              <div>
                <h3 className="mb-3 text-xl text-ink">Included</h3>
                <ul className="space-y-2 text-[0.95rem] text-[#37473e]">
                  {tour.included.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mb-3 text-xl text-ink">Not included</h3>
                <ul className="space-y-2 text-[0.95rem] text-[#37473e]">
                  {tour.excluded.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <h3 className="mt-9 text-xl text-ink">Cancellation policy</h3>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-[#37473e]">
              {tour.cancellationPolicy}
            </p>

            {tour.reviews.length > 0 ? (
              <>
                <h3 className="mt-9 text-xl text-ink">What travellers said</h3>
                <div className="mt-3 flex flex-col gap-3.5">
                  {tour.reviews.map((review) => (
                    <blockquote key={review.id} className="rounded-[14px] border border-line bg-white p-4.5">
                      <p className="text-sm text-gold-ink">{'★'.repeat(review.rating)}</p>
                      {review.title ? <p className="mt-2 font-semibold">{review.title}</p> : null}
                      <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{review.body}</p>
                      <footer className="mt-3 text-xs text-muted">
                        {review.user.profile?.firstName ?? 'Traveller'}
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </>
            ) : null}
          </div>

          <div className="min-w-0 flex-[1_1_340px]">
            <BookingPanel
              slug={tour.slug}
              basePrice={tour.basePrice}
              currency={tour.currency}
              childPrice={tour.childPrice}
              minParticipants={tour.minParticipants}
              maxParticipants={tour.maxParticipants}
              departures={tour.departures}
              cancellationPolicy={tour.cancellationPolicy}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
