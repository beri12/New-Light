'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

const TABS = [
  { key: 'tours', label: 'Tours', path: '/tours' },
  { key: 'hotels', label: 'Hotels', path: '/hotels' },
  { key: 'destinations', label: 'Destinations', path: '/destinations' },
  { key: 'cars', label: 'Car Rentals', path: '/cars' },
  { key: 'experiences', label: 'Experiences', path: '/experiences' },
] as const;

type TabKey = (typeof TABS)[number]['key'];

/** The floating search widget. Submitting takes the query to the right list page. */
export function HeroSearch() {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>('tours');
  const [query, setQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [travellers, setTravellers] = useState('2');
  const [maxPrice, setMaxPrice] = useState('');
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const activeTab = TABS.find((candidate) => candidate.key === tab)!;

    const travellerCount = Number(travellers);
    if (Number.isNaN(travellerCount) || travellerCount < 1) {
      setError('Travellers must be at least 1');
      return;
    }
    setError(null);

    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (startDate) params.set('departsFrom', startDate);
    if (travellerCount > 0) params.set('travellers', String(travellerCount));
    if (maxPrice) params.set('maxPrice', maxPrice);

    router.push(`${activeTab.path}${params.size > 0 ? `?${params.toString()}` : ''}`);
  };

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-[18px] bg-white p-2.5 pb-4 shadow-[0_24px_60px_rgba(11,43,32,0.28)]"
      aria-label="Search tours, hotels and destinations"
    >
      <div role="tablist" aria-label="What to search" className="flex flex-wrap gap-1 border-b border-line p-1">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={`min-h-11 rounded-[10px] px-5 text-sm ${
              tab === item.key ? 'bg-sand font-semibold text-ink' : 'text-muted'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-2 px-2.5 pt-4">
        <div className="min-w-0 flex-[1.3_1_200px]">
          <label htmlFor="hero-destination" className="label-eyebrow mb-1.5 block">
            DESTINATION
          </label>
          <input
            id="hero-destination"
            className="field"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Lalibela, Simien, Danakil"
          />
        </div>
        <div className="min-w-0 flex-[1_1_170px]">
          <label htmlFor="hero-date" className="label-eyebrow mb-1.5 block">
            FROM
          </label>
          <input
            id="hero-date"
            type="date"
            className="field"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
          />
        </div>
        <div className="min-w-0 flex-[1_1_140px]">
          <label htmlFor="hero-travellers" className="label-eyebrow mb-1.5 block">
            TRAVELLERS
          </label>
          <input
            id="hero-travellers"
            type="number"
            min={1}
            max={40}
            className="field"
            value={travellers}
            onChange={(event) => setTravellers(event.target.value)}
          />
        </div>
        <div className="min-w-0 flex-[1_1_140px]">
          <label htmlFor="hero-budget" className="label-eyebrow mb-1.5 block">
            MAX BUDGET
          </label>
          <input
            id="hero-budget"
            type="number"
            min={0}
            step={50}
            className="field"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            placeholder="USD per person"
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-12 items-center gap-2 rounded-[10px] bg-forest px-7 text-[0.95rem] font-semibold text-ivory"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
          Search
        </button>
      </div>
      {error ? (
        <p role="alert" className="px-2.5 pt-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </form>
  );
}
