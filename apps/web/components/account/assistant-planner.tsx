'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { api, type AssistantPlan } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/format';

const INTERESTS = ['HISTORICAL', 'RELIGIOUS', 'HIKING_TREKKING', 'WILDLIFE_SAFARI', 'CULTURAL', 'ADVENTURE'] as const;

/**
 * The planner calls the API's itinerary assistant. Its free-text notes are
 * generated in English, so they are shown only on the English site; every
 * other language sees the translated day structure, localized journey titles
 * (looked up by slug) and a translated note instead of untranslated prose.
 */
export function AssistantPlanner({ titles, places }: { titles: Record<string, string>; places: Record<string, string> }) {
  const t = useTranslations('account');
  const locale = useLocale();
  const english = locale === 'en';
  const [budget, setBudget] = useState('1500');
  const [days, setDays] = useState('7');
  const [travellers, setTravellers] = useState('2');
  const [interests, setInterests] = useState<string[]>(['HISTORICAL']);
  const [plan, setPlan] = useState<AssistantPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(false);
    try {
      setPlan(
        await api.assistant.itinerary({
          budget: Number(budget),
          days: Number(days),
          travellers: Number(travellers),
          interests,
        }),
      );
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  const number = (id: string, label: string, value: string, set: (v: string) => void, min: number, max: number, step = 1) => (
    <label className="block min-w-0 flex-1">
      <span className="eyebrow mb-1.5 block">{label}</span>
      <input id={id} type="number" min={min} max={max} step={step} className="field" value={value} onChange={(e) => set(e.target.value)} />
    </label>
  );

  return (
    <>
      <form onSubmit={onSubmit} className="mt-10 rounded-[var(--radius-card)] border border-line bg-white p-6 sm:p-8">
        <div className="flex flex-wrap gap-4">
          {number('budget', t('budget'), budget, setBudget, 50, 100000, 50)}
          {number('days', t('daysAvailable'), days, setDays, 1, 60)}
          {number('travellers', t('travellers'), travellers, setTravellers, 1, 20)}
        </div>
        <fieldset className="mt-6">
          <legend className="eyebrow mb-2.5">{t('interests')}</legend>
          <div className="flex flex-wrap gap-2.5">
            {INTERESTS.map((key) => {
              const on = interests.includes(key);
              return (
                <label key={key} className={`min-h-11 cursor-pointer rounded-full px-4 py-2.5 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold ${on ? 'bg-ink text-ivory' : 'border border-line bg-white text-ink'}`}>
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => setInterests((c) => (on ? c.filter((i) => i !== key) : [...c, key]))} />
                  {t(`interestOptions.${key}`)}
                </label>
              );
            })}
          </div>
        </fieldset>
        {error ? (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {t('assistantError')}
          </p>
        ) : null}
        <button type="submit" disabled={loading || interests.length === 0} className="btn btn-forest mt-6 disabled:opacity-50">
          {loading ? t('planning') : t('plan')}
        </button>
      </form>

      {plan ? (
        <section aria-live="polite" className="mt-10 rounded-[var(--radius-card)] border border-line bg-white p-6 sm:p-8">
          {english && plan.narrative ? <p className="mb-6 leading-relaxed text-ink">{plan.narrative}</p> : null}
          <ol className="divide-y divide-line">
            {plan.days.map((day) => (
              <li key={day.day} className="flex gap-4 py-3">
                <span className="eyebrow w-20 shrink-0">{t('dayLabel', { day: day.day })}</span>
                <span>
                  <span className="font-medium text-ink">{places[day.destination.toLowerCase()] ?? day.destination}</span>
                  {english && day.note ? <span className="block text-sm text-muted">{day.note}</span> : null}
                </span>
              </li>
            ))}
          </ol>
          {plan.recommendedTours.length > 0 ? (
            <>
              <h2 className="mb-4 mt-8 text-xl text-ink">{t('recommended')}</h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {plan.recommendedTours.map((tour) => (
                  <li key={tour.slug} className="rounded-xl border border-line p-4">
                    <Link href={`/tours/${tour.slug}`} className="font-medium text-forest underline">
                      {titles[tour.slug] ?? tour.title}
                    </Link>
                    <p className="mt-1 text-sm text-muted">{t('days', { count: tour.durationDays })}</p>
                    {tour.departures.slice(0, 2).map((departure) => (
                      <p key={departure.startDate} className="mt-1 text-sm text-muted">
                        {formatDate(departure.startDate, locale)} · {t('perPerson', { amount: formatMoney(departure.price, plan.estimate.currency, locale) })} ·{' '}
                        {t('seatsLeft', { count: departure.seatsAvailable })}
                      </p>
                    ))}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <p className="mt-6 text-sm font-medium text-ink">
            {t('estimate')}: {t('toursTotal', { amount: formatMoney(plan.estimate.tours, plan.estimate.currency, locale) })}
            {plan.estimate.perPerson ? ` · ${t('perPerson', { amount: formatMoney(plan.estimate.perPerson, plan.estimate.currency, locale) })}` : ''}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted">{t('assistantNote')}</p>
        </section>
      ) : null}
    </>
  );
}
