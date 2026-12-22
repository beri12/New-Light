import type { TourView } from '@selam/content/types';
import { ArrowRight, Clock, Gauge, MapPin, Star, Users } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { formatMoney } from '@/lib/format';
import { Img } from './img';

export function TourCard({ tour, locationLabel }: { tour: TourView; locationLabel?: string }) {
  const t = useTranslations('common');
  const tc = useTranslations('categories');
  const locale = useLocale();

  return (
    <article className="group card-lift relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white">
      <div className="relative">
        <Img src={tour.image} alt={tour.title} className="img-zoom aspect-[16/11]" sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" />
        <span className="glass absolute start-4 top-4 rounded-full px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink">
          {tc(`tour.${tour.category}`)}
        </span>
        <span className="absolute bottom-4 end-4 rounded-2xl bg-ink/85 px-4 py-2 text-ivory backdrop-blur">
          <span className="block text-[0.65rem] uppercase tracking-[0.14em] text-ivory/70">{t('from')}</span>
          <span className="font-[family-name:var(--font-display)] text-xl">{formatMoney(tour.price, tour.currency, locale)}</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        {tour.rating ? (
          <p className="mb-2 flex items-center gap-1.5 text-sm text-gold-ink" aria-label={t('rating')}>
            <Star className="size-4 fill-gold text-gold" aria-hidden="true" />
            {tour.rating.average.toFixed(1)} · {t('reviewsCount', { count: tour.rating.count })}
          </p>
        ) : null}
        <h3 className="text-[1.45rem] leading-snug text-ink">
          <Link href={`/tours/${tour.slug}`} className="after:absolute after:inset-0">
            {tour.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{tour.summary}</p>
        <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-[#3b4b41]">
          <li className="flex items-center gap-2">
            <Clock className="size-4 text-forest" aria-hidden="true" />
            {t('days', { count: tour.durationDays })}
          </li>
          <li className="flex items-center gap-2">
            <Gauge className="size-4 text-forest" aria-hidden="true" />
            {tc(`difficulty.${tour.difficulty}`)}
          </li>
          {locationLabel ? (
            <li className="flex items-center gap-2">
              <MapPin className="size-4 text-forest" aria-hidden="true" />
              <span className="truncate">{locationLabel}</span>
            </li>
          ) : null}
          {tour.maxTravellers ? (
            <li className="flex items-center gap-2">
              <Users className="size-4 text-forest" aria-hidden="true" />
              {t('upTo', { count: tour.maxTravellers })}
            </li>
          ) : null}
        </ul>
        <span className="mt-auto flex items-center justify-between border-t border-line pt-5 text-sm font-semibold text-forest">
          {t('viewDetails')}
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-sand transition-all duration-500 group-hover:bg-forest group-hover:text-ivory">
            <ArrowRight className="rtl-flip size-4 transition-transform duration-500 group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </span>
      </div>
    </article>
  );
}
