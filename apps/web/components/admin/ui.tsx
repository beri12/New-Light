'use client';

import { LOCALE_META, LOCALES, type AppLocale } from '@selam/content/locales';
import { Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl text-ink">{title}</h1>
        {description ? <p className="mt-1.5 max-w-2xl text-sm text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({ children, className, title, action }: { children: ReactNode; className?: string; title?: string; action?: ReactNode }) {
  return (
    <section className={cx('rounded-2xl border border-line bg-white p-5', className)}>
      {title ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function Button({
  children,
  variant = 'primary',
  busy,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost'; busy?: boolean }) {
  const styles = {
    primary: 'bg-forest text-ivory hover:bg-forest-soft',
    secondary: 'border border-line bg-white text-ink hover:border-forest',
    danger: 'border border-red-200 bg-white text-red-700 hover:bg-red-50',
    ghost: 'text-forest hover:bg-sand',
  }[variant];
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || busy}
      className={cx('inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50', styles, className)}
    >
      {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

const STATE_STYLES: Record<string, string> = {
  PUBLISHED: 'bg-emerald-50 text-emerald-800',
  DRAFT: 'bg-stone-100 text-stone-700',
  PENDING_REVIEW: 'bg-amber-50 text-amber-800',
  ARCHIVED: 'bg-stone-200 text-stone-600',
  PENDING: 'bg-amber-50 text-amber-800',
  CONTACTED: 'bg-sky-50 text-sky-800',
  CONFIRMED: 'bg-emerald-50 text-emerald-800',
  CANCELLED: 'bg-red-50 text-red-700',
  COMPLETED: 'bg-stone-100 text-stone-700',
};

export function Pill({ value, label }: { value: string; label?: string }) {
  return (
    <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', STATE_STYLES[value] ?? 'bg-stone-100 text-stone-700')}>
      {label ?? value.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase())}
    </span>
  );
}

/** One dot per language: filled when every required field is translated. */
export function Coverage({ value }: { value: Record<string, boolean> }) {
  return (
    <span className="inline-flex gap-1" aria-label={`Translated: ${LOCALES.filter((l) => value[l]).join(', ') || 'none'}`}>
      {LOCALES.map((locale) => (
        <span
          key={locale}
          title={`${LOCALE_META[locale].english}: ${value[locale] ? 'complete' : 'missing fields'}`}
          className={cx('inline-flex h-5 min-w-7 items-center justify-center rounded-md px-1 text-[10px] font-semibold uppercase', value[locale] ? 'bg-forest text-ivory' : 'bg-red-50 text-red-700 ring-1 ring-red-200')}
        >
          {locale}
        </span>
      ))}
    </span>
  );
}

export function LocaleTabs({
  value,
  onChange,
  status,
}: {
  value: AppLocale;
  onChange: (locale: AppLocale) => void;
  status?: Partial<Record<AppLocale, boolean>>;
}) {
  return (
    <div role="tablist" aria-label="Language" className="flex flex-wrap gap-1 rounded-xl bg-sand p-1">
      {LOCALES.map((locale) => (
        <button
          key={locale}
          role="tab"
          type="button"
          aria-selected={value === locale}
          onClick={() => onChange(locale)}
          className={cx('flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm', value === locale ? 'bg-white font-semibold text-ink shadow-sm' : 'text-muted hover:text-ink')}
        >
          <span className={cx('size-2 rounded-full', status?.[locale] ? 'bg-emerald-600' : 'bg-red-400')} aria-hidden="true" />
          {LOCALE_META[locale].english}
          <span className="text-xs text-muted">{LOCALE_META[locale].label}</span>
        </button>
      ))}
    </div>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-muted">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs text-red-700">{error}</span> : hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

export const inputClass =
  'w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-forest focus:ring-2 focus:ring-forest/15 disabled:bg-stone-50';

export function Loading() {
  return (
    <div className="flex items-center gap-2 py-16 text-sm text-muted">
      <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Loading…
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      {children}
    </p>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{children}</p>;
}

export function formatDateTime(value: string | Date | null | undefined) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}
