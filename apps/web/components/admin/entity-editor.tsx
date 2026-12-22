'use client';

import { LOCALE_META, LOCALES, RTL_LOCALES, type AppLocale } from '@selam/content/locales';
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { AdminApiError, adminApi } from '@/lib/admin-api';
import { MediaField } from './media-picker';
import type { CoreField, EntitySpec, TextField } from './specs';
import { Button, Card, cx, ErrorNote, Field, inputClass, LocaleTabs, Notice, PageHeader } from './ui';

type Rec = Record<string, unknown>;
type Text = Record<string, unknown>;
type Translations = Partial<Record<AppLocale, Text>>;

const filled = (v: unknown) => (typeof v === 'string' ? v.trim().length > 0 : Array.isArray(v) ? v.length > 0 && v.every((item) => typeof item !== 'object' || Object.values(item as object).some(filled)) : v != null);

/** Drops empty strings and empty languages so a partial translation is stored as partial. */
function compact(translations: Translations): Translations {
  const out: Translations = {};
  for (const locale of LOCALES) {
    const text = translations[locale];
    if (!text) continue;
    const kept = Object.fromEntries(Object.entries(text).filter(([, v]) => (typeof v === 'string' ? v.trim() !== '' : Array.isArray(v) ? v.length > 0 : v != null)));
    if (Object.keys(kept).length || locale === 'en') out[locale] = kept;
  }
  return out;
}

export function EntityEditor({ spec, id }: { spec: EntitySpec; id: string }) {
  const router = useRouter();
  const isNew = id === 'new';
  const [record, setRecord] = useState<Rec | null>(isNew ? structuredClone(spec.defaults) : null);
  const [locale, setLocale] = useState<AppLocale>('en');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [destinations, setDestinations] = useState<Array<{ slug: string; name: string }>>([]);

  useEffect(() => {
    if (spec.core.some((f) => f.type === 'destinations') || spec.text.some((f) => f.type === 'itinerary')) {
      adminApi.get<Array<{ slug: string; name: string }>>('/admin/destination-options').then(setDestinations).catch(() => undefined);
    }
    if (isNew) return;
    const load = spec.loadFromList
      ? adminApi.get<Rec[]>(spec.endpoint).then((rows) => rows.find((row) => row.id === id) ?? null)
      : adminApi.get<Rec>(`${spec.endpoint}/${id}`);
    load
      .then((row) => {
        if (!row) throw new Error('Not found');
        const value = spec.fromApi ? spec.fromApi(row) : row;
        setRecord({ ...value, translations: (value.translations as object) ?? {} });
      })
      .catch((e: Error) => setError(e.message));
  }, [id, isNew, spec]);

  const translations = (record?.translations ?? {}) as Translations;
  const status = useMemo(
    () => Object.fromEntries(LOCALES.map((l) => [l, spec.required.every((key) => filled(translations[l]?.[key]))])) as Record<AppLocale, boolean>,
    [translations, spec.required],
  );

  if (error && !record) return <ErrorNote>{error}</ErrorNote>;
  if (!record) return <p className="text-sm text-muted">Loading…</p>;

  const set = (key: string, value: unknown) => setRecord((r) => ({ ...r!, [key]: value }));
  const setText = (key: string, value: unknown) =>
    setRecord((r) => {
      const t = { ...((r!.translations as Translations) ?? {}) };
      t[locale] = { ...(t[locale] ?? {}), [key]: value };
      return { ...r!, translations: t };
    });

  async function save() {
    setBusy(true);
    setErrors({});
    setError(null);
    setSaved(false);
    const body: Rec = { ...record!, translations: compact(translations) };
    delete body.updatedAt;
    delete body.id;
    const payload = spec.toApi ? spec.toApi({ ...body, id: record!.id }) : body;
    try {
      const result = isNew ? await adminApi.post<{ id: string }>(spec.endpoint, payload) : await adminApi.put<{ id: string }>(`${spec.endpoint}/${id}`, payload);
      setSaved(true);
      if (isNew) router.replace(`/admin/${spec.key}/${result.id}`);
    } catch (e) {
      if (e instanceof AdminApiError) {
        setErrors(e.errors);
        setError(e.message);
        const firstLocale = Object.keys(e.errors).map((k) => k.match(/^translations\.(\w+)\./)?.[1]).find(Boolean) as AppLocale | undefined;
        if (firstLocale) setLocale(firstLocale);
      } else setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete this ${spec.singular}? This cannot be undone from the dashboard.`)) return;
    try {
      await adminApi.del(`${spec.endpoint}/${id}`);
      router.replace(`/admin/${spec.key}`);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const publicPath = spec.publicPath && !isNew && record.state === 'PUBLISHED' ? spec.publicPath(record) : null;
  const english = translations.en ?? {};

  return (
    <>
      <Link href={`/admin/${spec.key}`} className="mb-4 inline-flex items-center gap-2 text-sm text-forest"><ArrowLeft className="size-4" aria-hidden="true" /> {spec.title}</Link>
      <PageHeader
        title={spec.labelOf(record)}
        actions={
          <>
            {publicPath ? (
              <a href={`/${locale}${publicPath}`} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-xl px-4 text-sm text-forest hover:bg-sand">
                <ExternalLink className="size-4" aria-hidden="true" /> View in {LOCALE_META[locale].english}
              </a>
            ) : null}
            {!isNew ? <Button variant="danger" onClick={remove}><Trash2 className="size-4" aria-hidden="true" /> Delete</Button> : null}
            <Button busy={busy} onClick={save}>{isNew ? 'Create' : 'Save changes'}</Button>
          </>
        }
      />
      {error ? <div className="mb-4"><ErrorNote>{error}{Object.keys(errors).length ? ' — see the highlighted fields.' : ''}</ErrorNote></div> : null}
      {saved ? <div className="mb-4"><Notice>Saved. The public site updates within a minute.</Notice></div> : null}

      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <Card>
          <div className="mb-5 space-y-3">
            <LocaleTabs value={locale} onChange={setLocale} status={status} />
            <p className="text-xs text-muted">
              {locale === 'en'
                ? `English is required: ${spec.englishRequired.join(', ') || 'none'}. Other languages fall back to English for any empty field, and the page shows that it is not fully translated.`
                : `Editing ${LOCALE_META[locale].english}. The English text is shown under each field for reference. Empty fields fall back to English.`}
            </p>
          </div>
          <div className="space-y-5" dir={RTL_LOCALES.includes(locale) ? 'rtl' : 'ltr'} lang={LOCALE_META[locale].htmlLang}>
            {spec.text.map((field) => (
              <TextInput
                key={field.key}
                field={field}
                locale={locale}
                value={translations[locale]?.[field.key]}
                english={english[field.key]}
                error={errors[`translations.${locale}.${field.key}`] ?? Object.entries(errors).find(([k]) => k.startsWith(`translations.${locale}.${field.key}.`))?.[1]}
                onChange={(value) => setText(field.key, value)}
                record={record}
                setRecord={setRecord}
                destinations={destinations}
              />
            ))}
          </div>
        </Card>
        <div className="space-y-4">
          <Card title="Settings">
            <div className="space-y-4">
              {spec.core.map((field) => (
                <CoreInput key={field.key} field={field} value={record[field.key]} error={errors[field.key]} onChange={(v) => set(field.key, v)} destinations={destinations} />
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

function CoreInput({ field, value, error, onChange, destinations }: { field: CoreField; value: unknown; error?: string; onChange: (v: unknown) => void; destinations: Array<{ slug: string; name: string }> }) {
  switch (field.type) {
    case 'checkbox':
      return (
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-0.5 size-4 accent-[var(--color-forest)]" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
          <span>{field.label}{field.hint ? <span className="block text-xs text-muted">{field.hint}</span> : null}</span>
        </label>
      );
    case 'select':
      return (
        <Field label={field.label} hint={field.hint} error={error}>
          <select className={inputClass} value={value == null ? '' : String(value)} onChange={(e) => {
            const raw = e.target.value;
            if (raw === '') return onChange(null);
            onChange(/^\d+$/.test(raw) && typeof field.options[0]?.[0] === 'string' && /^\d+$/.test(field.options[0][0]) ? Number(raw) : raw);
          }}>
            {field.nullable ? <option value="">—</option> : null}
            {field.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
      );
    case 'number':
      return (
        <Field label={field.label} hint={field.hint} error={error}>
          <input type="number" step={field.step ?? 1} className={inputClass} value={value == null ? '' : String(value)} onChange={(e) => onChange(e.target.value === '' ? (field.nullable ? null : 0) : Number(e.target.value))} />
        </Field>
      );
    case 'chips': {
      const list = (value as string[]) ?? [];
      return (
        <fieldset>
          <legend className="mb-1 text-xs font-semibold uppercase tracking-[0.1em] text-muted">{field.label}</legend>
          <div className="flex flex-wrap gap-1.5">
            {field.options.map(([v, l]) => {
              const on = list.includes(v);
              return (
                <button key={v} type="button" aria-pressed={on} onClick={() => onChange(on ? list.filter((x) => x !== v) : [...list, v])} className={cx('rounded-full px-3 py-1 text-xs', on ? 'bg-forest text-ivory' : 'bg-sand text-ink')}>
                  {l}
                </button>
              );
            })}
          </div>
          {error ? <p className="mt-1 text-xs text-red-700">{error}</p> : null}
        </fieldset>
      );
    }
    case 'image':
    case 'video':
      return (
        <Field label={field.label} hint={field.hint} error={error}>
          <MediaField kind={field.type === 'video' ? 'VIDEO' : 'IMAGE'} value={(value as string) ?? null} onChange={onChange} />
        </Field>
      );
    case 'images': {
      const list = (value as string[]) ?? [];
      return (
        <fieldset>
          <legend className="mb-1 text-xs font-semibold uppercase tracking-[0.1em] text-muted">{field.label}</legend>
          <div className="space-y-3">
            {list.map((url, index) => (
              <div key={index} className="flex items-start gap-2">
                <div className="flex-1"><MediaField value={url} onChange={(v) => onChange(list.map((x, i) => (i === index ? v ?? '' : x)).filter(Boolean))} /></div>
                <Button variant="ghost" aria-label="Remove image" onClick={() => onChange(list.filter((_, i) => i !== index))}><Trash2 className="size-4" aria-hidden="true" /></Button>
              </div>
            ))}
            <Button variant="secondary" onClick={() => onChange([...list, ''])}><Plus className="size-4" aria-hidden="true" /> Add image</Button>
          </div>
          {error ? <p className="mt-1 text-xs text-red-700">{error}</p> : null}
        </fieldset>
      );
    }
    case 'lines':
      return (
        <Field label={field.label} hint={field.hint} error={error}>
          <textarea className={inputClass} rows={5} value={((value as string[]) ?? []).join('\n')} onChange={(e) => onChange(e.target.value.split('\n').map((s) => s.trimStart()).filter((s, i, all) => s !== '' || i === all.length - 1))} onBlur={(e) => onChange(e.target.value.split('\n').map((s) => s.trim()).filter(Boolean))} />
        </Field>
      );
    case 'destinations': {
      const list = (value as string[]) ?? [];
      const nameOf = (slug: string) => destinations.find((d) => d.slug === slug)?.name ?? slug;
      return (
        <fieldset>
          <legend className="mb-1 text-xs font-semibold uppercase tracking-[0.1em] text-muted">{field.label}</legend>
          {field.hint ? <p className="mb-2 text-xs text-muted">{field.hint}</p> : null}
          <ol className="space-y-1">
            {list.map((slug, index) => (
              <li key={`${slug}-${index}`} className="flex items-center justify-between gap-2 rounded-lg bg-sand px-3 py-1.5 text-sm">
                <span>{index + 1}. {nameOf(slug)}</span>
                <span className="flex">
                  <button type="button" aria-label="Move up" disabled={index === 0} onClick={() => { const n = [...list]; [n[index - 1], n[index]] = [n[index], n[index - 1]]; onChange(n); }} className="p-1 disabled:opacity-30"><ArrowUp className="size-3.5" /></button>
                  <button type="button" aria-label="Move down" disabled={index === list.length - 1} onClick={() => { const n = [...list]; [n[index + 1], n[index]] = [n[index], n[index + 1]]; onChange(n); }} className="p-1 disabled:opacity-30"><ArrowDown className="size-3.5" /></button>
                  <button type="button" aria-label="Remove" onClick={() => onChange(list.filter((_, i) => i !== index))} className="p-1 text-red-700"><Trash2 className="size-3.5" /></button>
                </span>
              </li>
            ))}
          </ol>
          <select className={cx(inputClass, 'mt-2')} value="" onChange={(e) => e.target.value && onChange([...list, e.target.value])} aria-label="Add a destination to the route">
            <option value="">Add destination…</option>
            {destinations.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
          </select>
          {error ? <p className="mt-1 text-xs text-red-700">{error}</p> : null}
        </fieldset>
      );
    }
    case 'datetime':
      return (
        <Field label={field.label} hint={field.hint} error={error}>
          <input type="datetime-local" className={inputClass} value={value ? String(value).slice(0, 16) : ''} onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : null)} />
        </Field>
      );
    case 'textarea':
      return (
        <Field label={field.label} hint={field.hint} error={error}>
          <textarea className={inputClass} rows={4} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} dir="auto" />
        </Field>
      );
    default:
      return (
        <Field label={field.label} hint={field.hint} error={error}>
          <input
            className={inputClass}
            value={(value as string) ?? ''}
            onChange={(e) => {
              const v = field.type === 'slug' ? e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') : e.target.value;
              onChange(v === '' && 'nullable' in field && field.nullable ? null : v);
            }}
            dir="auto"
          />
        </Field>
      );
  }
}

function Reference({ value }: { value: unknown }) {
  if (!filled(value) || typeof value !== 'string') return null;
  return (
    <p dir="ltr" lang="en" className="mt-1 line-clamp-3 rounded-lg bg-stone-50 px-2.5 py-1.5 text-xs text-muted">
      <span className="font-semibold">EN:</span> {value}
    </p>
  );
}

function TextInput({
  field,
  locale,
  value,
  english,
  error,
  onChange,
  record,
  setRecord,
  destinations,
}: {
  field: TextField;
  locale: AppLocale;
  value: unknown;
  english: unknown;
  error?: string;
  onChange: (value: unknown) => void;
  record: Rec;
  setRecord: React.Dispatch<React.SetStateAction<Rec | null>>;
  destinations: Array<{ slug: string; name: string }>;
}) {
  if (field.type === 'itinerary') {
    const days = (record.days as Array<string | null>) ?? [];
    const items = (value as Array<{ title?: string; description?: string }>) ?? [];
    const englishItems = (english as Array<{ title?: string; description?: string }>) ?? [];
    const updateDay = (index: number, patch: { title?: string; description?: string }) => {
      const next = days.map((_, i) => ({ title: items[i]?.title ?? '', description: items[i]?.description ?? '' }));
      next[index] = { ...next[index], ...patch };
      onChange(next);
    };
    // Adding or removing a day changes every language at once.
    const reshape = (mutate: <T>(list: T[], blank: T) => T[]) =>
      setRecord((r) => {
        const t = { ...((r!.translations as Translations) ?? {}) };
        for (const l of LOCALES) {
          const list = (t[l]?.itinerary as Array<{ title: string; description: string }>) ?? [];
          if (!t[l] && l !== 'en') continue;
          t[l] = { ...(t[l] ?? {}), itinerary: mutate(Array.from({ length: days.length }, (_, i) => list[i] ?? { title: '', description: '' }), { title: '', description: '' }) };
        }
        const nextDays = mutate([...days], null as string | null);
        return { ...r!, days: nextDays, durationDays: Math.max(Number(r!.durationDays) || 0, nextDays.length), translations: t };
      });

    return (
      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-muted">{field.label}</legend>
        {error ? <p className="mb-2 text-xs text-red-700">{error}</p> : null}
        <ol className="space-y-4">
          {days.map((dest, index) => (
            <li key={index} className="rounded-xl border border-line p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold">Day {index + 1}</span>
                <span className="flex items-center gap-2">
                  <select
                    aria-label={`Destination for day ${index + 1}`}
                    className={cx(inputClass, 'w-48 py-1')}
                    value={dest ?? ''}
                    onChange={(e) => setRecord((r) => ({ ...r!, days: (r!.days as Array<string | null>).map((d, i) => (i === index ? e.target.value || null : d)) }))}
                    disabled={locale !== 'en'}
                    title="Map stop for this day (shared by all languages)"
                  >
                    <option value="">Travel day</option>
                    {destinations.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
                  </select>
                  {locale === 'en' ? (
                    <Button variant="ghost" aria-label={`Remove day ${index + 1}`} onClick={() => reshape((list) => list.filter((_, i) => i !== index))}><Trash2 className="size-4" aria-hidden="true" /></Button>
                  ) : null}
                </span>
              </div>
              <div className="space-y-2">
                <input className={inputClass} placeholder="Title" value={items[index]?.title ?? ''} onChange={(e) => updateDay(index, { title: e.target.value })} dir="auto" aria-label={`Day ${index + 1} title`} />
                {locale !== 'en' ? <Reference value={englishItems[index]?.title} /> : null}
                <textarea className={inputClass} rows={3} placeholder="What happens this day" value={items[index]?.description ?? ''} onChange={(e) => updateDay(index, { description: e.target.value })} dir="auto" aria-label={`Day ${index + 1} description`} />
                {locale !== 'en' ? <Reference value={englishItems[index]?.description} /> : null}
              </div>
            </li>
          ))}
        </ol>
        {locale === 'en' ? (
          <Button variant="secondary" className="mt-3" onClick={() => reshape((list, blank) => [...list, blank])}><Plus className="size-4" aria-hidden="true" /> Add day</Button>
        ) : (
          <p className="mt-2 text-xs text-muted">Add or remove days on the English tab; every language follows.</p>
        )}
      </fieldset>
    );
  }

  if (field.type === 'repeater') {
    const items = (value as Array<Record<string, string>>) ?? [];
    const englishItems = (english as Array<Record<string, string>>) ?? [];
    return (
      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-muted">{field.label}</legend>
        {error ? <p className="mb-2 text-xs text-red-700">{error}</p> : null}
        <div className="space-y-3">
          {items.map((item, index) => (
            <div key={index} className="space-y-2 rounded-xl border border-line p-3">
              {field.fields.map((sub) =>
                sub.type === 'textarea' ? (
                  <div key={sub.key}>
                    <textarea className={inputClass} rows={2} placeholder={sub.label} aria-label={sub.label} value={item[sub.key] ?? ''} dir="auto" onChange={(e) => onChange(items.map((x, i) => (i === index ? { ...x, [sub.key]: e.target.value } : x)))} />
                    {locale !== 'en' ? <Reference value={englishItems[index]?.[sub.key]} /> : null}
                  </div>
                ) : (
                  <div key={sub.key}>
                    <input className={inputClass} placeholder={sub.label} aria-label={sub.label} value={item[sub.key] ?? ''} dir="auto" onChange={(e) => onChange(items.map((x, i) => (i === index ? { ...x, [sub.key]: e.target.value } : x)))} />
                    {locale !== 'en' ? <Reference value={englishItems[index]?.[sub.key]} /> : null}
                  </div>
                ),
              )}
              <Button variant="ghost" onClick={() => onChange(items.filter((_, i) => i !== index))}><Trash2 className="size-4" aria-hidden="true" /> Remove</Button>
            </div>
          ))}
          <Button variant="secondary" onClick={() => onChange([...items, Object.fromEntries(field.fields.map((f) => [f.key, '']))])}><Plus className="size-4" aria-hidden="true" /> Add</Button>
          {locale !== 'en' && englishItems.length > items.length ? (
            <p className="text-xs text-muted">English has {englishItems.length} entries; this language has {items.length}.</p>
          ) : null}
        </div>
      </fieldset>
    );
  }

  return (
    <Field label={field.label} hint={field.hint} error={error}>
      {field.type === 'textarea' ? (
        <textarea className={inputClass} rows={field.rows ?? 4} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className={inputClass} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} />
      )}
      {locale !== 'en' ? <Reference value={english} /> : null}
    </Field>
  );
}
