'use client';

import type { TourCategory } from '@selam/content/types';
import { motion, useReducedMotion } from 'framer-motion';
import { CalendarDays, Compass, Search, Users, Wallet, MapPin } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useRouter } from '@/i18n/navigation';
import { BUDGETS } from '@/lib/budgets';


/**
 * The search panel under the hero. It narrows the tour list by destination,
 * style, budget, travellers and date, through the URL so results can be
 * shared and the back button works.
 */
export function SearchPanel({
  destinations,
  categories,
}: {
  destinations: Array<{ slug: string; name: string }>;
  categories: TourCategory[];
}) {
  const t = useTranslations('search');
  const tc = useTranslations('categories.tour');
  const router = useRouter();
  const reduced = useReducedMotion();
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');
  const [travellers, setTravellers] = useState('2');
  const [category, setCategory] = useState('');
  const [budget, setBudget] = useState('');
  const today = new Date().toISOString().slice(0, 10);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (destination) params.set('destination', destination);
    if (category) params.set('category', category);
    if (budget) params.set('budget', budget);
    if (date) params.set('date', date);
    const count = Math.min(40, Math.max(1, Number(travellers) || 1));
    params.set('travellers', String(count));
    router.push(`/tours?${params.toString()}#results`);
  }

  const fieldClass =
    'w-full appearance-none bg-transparent pt-0.5 text-[0.95rem] font-medium text-ink focus:outline-none';

  return (
    <motion.form
      id="search"
      onSubmit={submit}
      aria-label={t('label')}
      initial={reduced ? false : { opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 -mt-16 scroll-mt-28 rounded-[28px] bg-white p-3 shadow-[0_40px_80px_-30px_rgba(11,43,32,0.45)] ring-1 ring-line/60"
    >
      <div className="grid gap-1 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_0.8fr_1fr_1fr_auto]">
        <Field icon={<MapPin className="size-4" />} label={t('destination')} htmlFor="s-destination">
          <select id="s-destination" className={fieldClass} value={destination} onChange={(e) => setDestination(e.target.value)}>
            <option value="">{t('anyDestination')}</option>
            {destinations.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>
        <Field icon={<CalendarDays className="size-4" />} label={t('date')} htmlFor="s-date">
          <input id="s-date" type="date" min={today} className={fieldClass} value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field icon={<Users className="size-4" />} label={t('travellers')} htmlFor="s-travellers">
          <input
            id="s-travellers"
            type="number"
            inputMode="numeric"
            min={1}
            max={40}
            className={fieldClass}
            value={travellers}
            onChange={(e) => setTravellers(e.target.value)}
          />
        </Field>
        <Field icon={<Compass className="size-4" />} label={t('category')} htmlFor="s-category">
          <select id="s-category" className={fieldClass} value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">{t('anyCategory')}</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {tc(item)}
              </option>
            ))}
          </select>
        </Field>
        <Field icon={<Wallet className="size-4" />} label={t('budget')} htmlFor="s-budget">
          <select id="s-budget" className={fieldClass} value={budget} onChange={(e) => setBudget(e.target.value)}>
            <option value="">{t('anyBudget')}</option>
            {BUDGETS.map((key) => (
              <option key={key} value={key}>
                {t(`budget${key.charAt(0).toUpperCase()}${key.slice(1)}` as 'budgetUnder1000')}
              </option>
            ))}
          </select>
        </Field>
        <button type="submit" className="btn btn-forest min-h-16 rounded-[20px] px-7 md:col-span-2 lg:col-span-1">
          <Search className="size-5" aria-hidden="true" />
          {t('submit')}
        </button>
      </div>
    </motion.form>
  );
}

function Field({ icon, label, htmlFor, children }: { icon: React.ReactNode; label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="group rounded-[20px] px-4 py-3 transition-colors focus-within:bg-sand/70 hover:bg-sand/50">
      <label htmlFor={htmlFor} className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
        <span className="text-gold-ink" aria-hidden="true">
          {icon}
        </span>
        {label}
      </label>
      {children}
    </div>
  );
}
