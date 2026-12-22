'use client';

import type { TourCategory, TourView } from '@selam/content/types';
import { AnimatePresence, motion } from 'framer-motion';
import { SlidersHorizontal, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { BUDGETS, type BudgetKey } from '@/lib/budgets';
import { TourCard } from '../ui/tour-card';

type Duration = '' | 'short' | 'medium' | 'long';
type Sort = 'featured' | 'priceAsc' | 'priceDesc' | 'duration';

export interface TourFilters {
  category: TourCategory | '';
  duration: Duration;
  budget: BudgetKey | '';
  destination: string;
  travellers: number | null;
  sort: Sort;
}

const BUDGET_RANGE: Record<BudgetKey, [number, number]> = {
  under1000: [0, 999.99],
  '1000to2000': [1000, 2000],
  '2000to3500': [2000.01, 3500],
  over3500: [3500.01, Infinity],
};

export function filterTours(tours: TourView[], filters: TourFilters): TourView[] {
  const list = tours.filter((tour) => {
    if (filters.category && tour.category !== filters.category) return false;
    if (filters.destination && !tour.route.includes(filters.destination) && !tour.itinerary.some((day) => day.destination === filters.destination)) return false;
    if (filters.duration === 'short' && tour.durationDays > 4) return false;
    if (filters.duration === 'medium' && (tour.durationDays < 5 || tour.durationDays > 6)) return false;
    if (filters.duration === 'long' && tour.durationDays < 7) return false;
    if (filters.budget) {
      const [min, max] = BUDGET_RANGE[filters.budget];
      const price = Number(tour.price);
      if (price < min || price > max) return false;
    }
    if (filters.travellers && tour.maxTravellers && filters.travellers > tour.maxTravellers) return false;
    return true;
  });
  const sorted = [...list];
  if (filters.sort === 'priceAsc') sorted.sort((a, b) => Number(a.price) - Number(b.price));
  if (filters.sort === 'priceDesc') sorted.sort((a, b) => Number(b.price) - Number(a.price));
  if (filters.sort === 'duration') sorted.sort((a, b) => a.durationDays - b.durationDays);
  if (filters.sort === 'featured') sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  return sorted;
}

export function ToursBrowser({
  tours,
  destinations,
  initial,
}: {
  tours: TourView[];
  destinations: Array<{ slug: string; name: string }>;
  initial: TourFilters;
}) {
  const t = useTranslations('tours');
  const ts = useTranslations('search');
  const tc = useTranslations('categories.tour');
  const tcommon = useTranslations('common');
  const [filters, setFilters] = useState<TourFilters>(initial);
  const categories = useMemo(() => Array.from(new Set(tours.map((tour) => tour.category))), [tours]);
  const results = useMemo(() => filterTours(tours, filters), [tours, filters]);
  const names = useMemo(() => new Map(destinations.map((item) => [item.slug, item.name])), [destinations]);

  function update(patch: Partial<TourFilters>) {
    const next = { ...filters, ...patch };
    setFilters(next);
    const url = new URL(window.location.href);
    const set = (key: string, value: string | number | null) => {
      if (value === '' || value === null) url.searchParams.delete(key);
      else url.searchParams.set(key, String(value));
    };
    set('category', next.category);
    set('duration', next.duration);
    set('budget', next.budget);
    set('destination', next.destination);
    set('sort', next.sort === 'featured' ? '' : next.sort);
    window.history.replaceState(null, '', url);
  }

  const activeCount = [filters.category, filters.duration, filters.budget, filters.destination].filter(Boolean).length;
  const selectClass = 'field min-h-11 py-2 text-sm';

  return (
    <div id="results" className="scroll-mt-28">
      <div className="rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[0_20px_50px_-35px_rgba(11,43,32,0.4)]">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          {tcommon('results', { count: results.length })}
          {activeCount > 0 ? (
            <button
              type="button"
              onClick={() => update({ category: '', duration: '', budget: '', destination: '', travellers: null })}
              className="ms-auto inline-flex items-center gap-1 text-sm font-medium text-forest hover:underline"
            >
              <X className="size-4" aria-hidden="true" />
              {tcommon('clearFilters')}
            </button>
          ) : null}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="block">
            <span className="field-label">{t('filterCategory')}</span>
            <select className={selectClass} value={filters.category} onChange={(e) => update({ category: e.target.value as TourCategory | '' })}>
              <option value="">{tcommon('all')}</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {tc(category)}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="field-label">{ts('destination')}</span>
            <select className={selectClass} value={filters.destination} onChange={(e) => update({ destination: e.target.value })}>
              <option value="">{ts('anyDestination')}</option>
              {destinations.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="field-label">{t('filterDuration')}</span>
            <select className={selectClass} value={filters.duration} onChange={(e) => update({ duration: e.target.value as Duration })}>
              <option value="">{t('anyDuration')}</option>
              <option value="short">{t('durationShort')}</option>
              <option value="medium">{t('durationMedium')}</option>
              <option value="long">{t('durationLong')}</option>
            </select>
          </label>
          <label className="block">
            <span className="field-label">{t('filterBudget')}</span>
            <select className={selectClass} value={filters.budget} onChange={(e) => update({ budget: e.target.value as BudgetKey | '' })}>
              <option value="">{ts('anyBudget')}</option>
              {BUDGETS.map((key) => (
                <option key={key} value={key}>
                  {ts(`budget${key.charAt(0).toUpperCase()}${key.slice(1)}` as 'budgetUnder1000')}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="field-label">{t('sort')}</span>
            <select className={selectClass} value={filters.sort} onChange={(e) => update({ sort: e.target.value as Sort })}>
              <option value="featured">{t('sortFeatured')}</option>
              <option value="priceAsc">{t('sortPriceAsc')}</option>
              <option value="priceDesc">{t('sortPriceDesc')}</option>
              <option value="duration">{t('sortDuration')}</option>
            </select>
          </label>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="mt-10 rounded-[var(--radius-card)] border border-dashed border-line p-12 text-center">
          <p className="text-muted">{t('empty')}</p>
          <Link href="/contact" className="btn btn-forest mt-6">
            {tcommon('enquire')}
          </Link>
        </div>
      ) : (
        <motion.ul layout className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {results.map((tour, index) => (
              <motion.li
                key={tour.slug}
                layout
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: Math.min(index, 6) * 0.05 }}
                className="h-full"
              >
                <TourCard
                  tour={tour}
                  locationLabel={tour.route.map((slug) => names.get(slug)).filter(Boolean).slice(-2).join(' · ')}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
