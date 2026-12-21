'use client';

import Link from 'next/link';
import { useState } from 'react';
import { api, ApiError, type AssistantPlan } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/format';

const INTERESTS = [
  { key: 'HISTORICAL', label: 'History' },
  { key: 'RELIGIOUS', label: 'Churches and monasteries' },
  { key: 'HIKING_TREKKING', label: 'Trekking' },
  { key: 'WILDLIFE_SAFARI', label: 'Wildlife' },
  { key: 'CULTURAL', label: 'Cultures' },
  { key: 'ADVENTURE', label: 'Adventure' },
];

export default function AssistantPage() {
  const [budget, setBudget] = useState('1500');
  const [days, setDays] = useState('7');
  const [travellers, setTravellers] = useState('2');
  const [interests, setInterests] = useState<string[]>(['HISTORICAL']);
  const [plan, setPlan] = useState<AssistantPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleInterest(key: string) {
    setInterests((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await api.assistant.itinerary({
        budget: Number(budget),
        days: Number(days),
        travellers: Number(travellers),
        interests,
      });
      setPlan(result);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'The assistant could not build a plan');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-ivory pb-24 pt-28">
      <div className="container-page max-w-4xl">
        <p className="mb-3.5 text-xs tracking-[0.26em] text-gold-ink">TRAVEL ASSISTANT</p>
        <h1 className="text-[2.6rem] leading-tight text-ink">
          Tell it your budget. Get an itinerary you can book.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
          Days, prices and seat counts come from current platform inventory. Visa and entry rules are
          not answered here.
        </p>

        <form onSubmit={onSubmit} className="mt-9 rounded-[18px] border border-line bg-white p-6">
          <div className="flex flex-wrap gap-4">
            <div className="min-w-0 flex-1">
              <label htmlFor="budget" className="label-eyebrow mb-1.5 block">
                BUDGET PER PERSON (USD)
              </label>
              <input
                id="budget"
                type="number"
                min={50}
                step={50}
                className="field"
                value={budget}
                onChange={(event) => setBudget(event.target.value)}
              />
            </div>
            <div className="min-w-0 flex-1">
              <label htmlFor="days" className="label-eyebrow mb-1.5 block">
                DAYS
              </label>
              <input
                id="days"
                type="number"
                min={1}
                max={60}
                className="field"
                value={days}
                onChange={(event) => setDays(event.target.value)}
              />
            </div>
            <div className="min-w-0 flex-1">
              <label htmlFor="travellers" className="label-eyebrow mb-1.5 block">
                TRAVELLERS
              </label>
              <input
                id="travellers"
                type="number"
                min={1}
                max={20}
                className="field"
                value={travellers}
                onChange={(event) => setTravellers(event.target.value)}
              />
            </div>
          </div>

          <fieldset className="mt-5">
            <legend className="label-eyebrow mb-2.5">INTERESTS</legend>
            <div className="flex flex-wrap gap-2.5">
              {INTERESTS.map((interest) => (
                <label
                  key={interest.key}
                  className={`min-h-11 cursor-pointer rounded-full px-4 py-2.5 text-sm ${
                    interests.includes(interest.key)
                      ? 'bg-ink text-ivory'
                      : 'border border-line bg-white text-ink'
                  }`}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={interests.includes(interest.key)}
                    onChange={() => toggleInterest(interest.key)}
                  />
                  {interest.label}
                </label>
              ))}
            </div>
          </fieldset>

          {error ? (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 flex min-h-12 items-center justify-center rounded-xl bg-forest px-7 font-semibold text-ivory disabled:opacity-50"
          >
            {loading ? 'Planning...' : 'Build my itinerary'}
          </button>
        </form>

        {plan ? (
          <section className="mt-10" aria-live="polite">
            {plan.narrative ? (
              <p className="mb-6 rounded-[16px] bg-sand p-5 text-base leading-relaxed text-[#37473e]">
                {plan.narrative}
              </p>
            ) : null}

            <h2 className="mb-4 text-2xl text-ink">Day plan</h2>
            <div className="rounded-[16px] border border-line bg-white">
              {plan.days.map((day) => (
                <div key={day.day} className="border-b border-line px-5 py-4 last:border-0">
                  <p className="font-semibold text-ink">
                    Day {day.day} · {day.destination}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{day.note}</p>
                </div>
              ))}
            </div>

            {plan.recommendedTours.length > 0 ? (
              <>
                <h2 className="mb-4 mt-9 text-2xl text-ink">Tours you can book for this</h2>
                <div className="flex flex-col gap-3.5">
                  {plan.recommendedTours.map((tour) => (
                    <Link
                      key={tour.slug}
                      href={`/tours/${tour.slug}`}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-line bg-white p-4.5"
                    >
                      <div>
                        <p className="font-[family-name:var(--font-display)] text-lg text-ink">
                          {tour.title}
                        </p>
                        <p className="mt-1.5 text-sm text-muted">
                          {tour.durationDays} days
                          {tour.departures[0]
                            ? ` · next ${formatDate(tour.departures[0].startDate)} · ${
                                tour.departures[0].seatsAvailable
                              } seats`
                            : ''}
                        </p>
                      </div>
                      {tour.departures[0] ? (
                        <p className="font-semibold text-ink">
                          {formatMoney(tour.departures[0].price)}
                        </p>
                      ) : null}
                    </Link>
                  ))}
                </div>
              </>
            ) : null}

            <p className="mt-6 text-sm text-muted">{plan.estimate.note}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">{plan.disclaimer}</p>
          </section>
        ) : null}
      </div>
    </div>
  );
}
