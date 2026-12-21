import type { DestinationView } from '@selam/content/types';
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Img } from './img';

/** Tall photographic card: image zooms on hover, details slide up from the bottom. */
export function DestinationCard({
  destination,
  className = '',
  sizes = '(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 90vw',
}: {
  destination: DestinationView;
  className?: string;
  sizes?: string;
}) {
  const t = useTranslations('common');
  const tc = useTranslations('categories.destination');
  const category = destination.categories[0];

  return (
    <Link
      href={`/destinations/${destination.slug}`}
      data-cursor="view"
      data-cursor-label={t('explore')}
      className={`group card-lift relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-[var(--radius-card)] bg-ink text-ivory ${className}`}
    >
      <Img src={destination.image} alt={destination.name} sizes={sizes} className="img-zoom absolute inset-0 -z-10" />
      <span className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/25 to-transparent opacity-90 transition-opacity duration-700 group-hover:opacity-100" />

      <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
        {category ? (
          <span className="glass-dark rounded-full px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.12em]">
            {tc(category)}
          </span>
        ) : <span />}
        {destination.isUnescoSite ? (
          <span className="rounded-full bg-gold px-3 py-1.5 text-[0.7rem] font-semibold text-ink">UNESCO</span>
        ) : null}
      </div>

      <div className="p-6">
        <p className="flex items-center gap-1.5 text-sm text-ivory/80">
          <MapPin className="size-4 text-gold" aria-hidden="true" />
          {destination.region}
        </p>
        <h3 className="mt-2 text-[1.9rem] leading-tight">{destination.name}</h3>
        <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr]">
          <div className="overflow-hidden">
            <p className="pt-3 text-sm leading-relaxed text-ivory/80">{destination.summary}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-ivory/20 pt-4 text-sm">
          {destination.recommendedDays ? (
            <span className="flex items-center gap-1.5 text-ivory/80">
              <CalendarDays className="size-4" aria-hidden="true" />
              {t('days', { count: destination.recommendedDays })}
            </span>
          ) : <span />}
          <span className="inline-flex items-center gap-1.5 font-semibold">
            {t('exploreDestination')}
            <ArrowUpRight className="rtl-flip size-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
