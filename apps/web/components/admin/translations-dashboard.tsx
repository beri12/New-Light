'use client';

import { LOCALE_META, LOCALES, type AppLocale } from '@selam/content/locales';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/admin-api';
import { SPECS } from './specs';
import { TranslationTable, type Coverage as CoverageReport } from './translation-table';
import { Button, Card, Coverage, ErrorNote, inputClass, Loading, LocaleTabs, Notice, PageHeader } from './ui';

type MessageReport = Record<string, { total: number; missing: string[]; sameAsEnglish: string[] }>;
type Row = { id: string; coverage: Record<string, boolean> } & Record<string, unknown>;

const KINDS = ['destinations', 'tours', 'posts', 'faqs', 'gallery'] as const;

export function TranslationsDashboard({ messages }: { messages: MessageReport }) {
  const [overview, setOverview] = useState<CoverageReport | null>(null);
  const [rows, setRows] = useState<Record<string, Row[]>>({});
  const [settings, setSettings] = useState<{ inclusions: Record<string, Record<string, string>>; cancellationPolicy: Record<string, string> } | null>(null);
  const [locale, setLocale] = useState<AppLocale>('am');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    adminApi.get<{ translation: CoverageReport }>('/admin/overview').then((o) => setOverview(o.translation)).catch((e: Error) => setError(e.message));
    for (const kind of KINDS) adminApi.get<Row[]>(SPECS[kind].endpoint).then((list) => setRows((r) => ({ ...r, [kind]: list }))).catch(() => undefined);
    adminApi.get<typeof settings>('/admin/settings/content').then(setSettings).catch(() => undefined);
  }, []);

  async function saveSettings() {
    setBusy(true);
    setSaved(false);
    try {
      await adminApi.put('/admin/settings/content', settings);
      setSaved(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const englishInclusions = settings?.inclusions.en ?? {};

  return (
    <>
      <PageHeader title="Translations" description="What is translated in each language, and what still shows English. Content in each language is published independently: a missing field falls back to English and the page says so." />
      {error ? <div className="mb-4"><ErrorNote>{error}</ErrorNote></div> : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Website interface (menus, buttons, forms)">
          <table className="w-full text-sm">
            <thead><tr className="text-xs uppercase tracking-wider text-muted"><th className="py-2 text-start font-medium">Language</th><th className="py-2 text-end font-medium">Strings</th><th className="py-2 text-end font-medium">Missing</th><th className="py-2 text-end font-medium">Same as English</th></tr></thead>
            <tbody>
              {LOCALES.map((l) => (
                <tr key={l} className="border-t border-line">
                  <td className="py-2">{LOCALE_META[l].english}</td>
                  <td className="py-2 text-end tabular-nums">{messages[l].total - messages[l].missing.length}/{messages[l].total}</td>
                  <td className={`py-2 text-end tabular-nums ${messages[l].missing.length ? 'font-semibold text-red-700' : 'text-emerald-800'}`}>{messages[l].missing.length}</td>
                  <td className="py-2 text-end tabular-nums text-muted" title={messages[l].sameAsEnglish.slice(0, 30).join('\n')}>{messages[l].sameAsEnglish.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-muted">Interface strings live in <code>apps/web/messages/&lt;language&gt;.json</code> and ship with each release; “same as English” is often a name or a brand, but worth a review.</p>
        </Card>
        <Card title="Content (complete records / all records)">
          {overview ? <TranslationTable translation={overview} /> : <Loading />}
        </Card>
      </div>

      <Card title="Needs translation" className="mt-6">
        <LocaleTabs value={locale} onChange={setLocale} />
        <div className="mt-4 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {KINDS.map((kind) => {
            const missing = (rows[kind] ?? []).filter((row) => !row.coverage?.[locale]);
            return (
              <div key={kind}>
                <h3 className="mb-2 text-sm font-semibold">{SPECS[kind].title} · {missing.length} to do</h3>
                <ul className="space-y-1 text-sm">
                  {missing.slice(0, 12).map((row) => (
                    <li key={row.id} className="flex items-center justify-between gap-2">
                      <Link href={`/admin/${kind}/${row.id}`} className="truncate text-forest underline">{String(row.name ?? row.title ?? row.question ?? row.id)}</Link>
                      <Coverage value={row.coverage} />
                    </li>
                  ))}
                  {missing.length === 0 ? <li className="text-emerald-800">All complete.</li> : null}
                </ul>
              </div>
            );
          })}
        </div>
      </Card>

      <Card title="Shared labels: what's included, cancellation policy" className="mt-6" action={<Button busy={busy} onClick={saveSettings}>Save labels</Button>}>
        {!settings ? <Loading /> : (
          <>
            {saved ? <div className="mb-3"><Notice>Saved.</Notice></div> : null}
            <LocaleTabs value={locale} onChange={setLocale} />
            <div className="mt-4 grid gap-3 md:grid-cols-2" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
              {Object.keys(englishInclusions).map((key) => (
                <label key={key} className="block text-sm">
                  <span className="mb-1 block font-mono text-xs text-muted" dir="ltr">{key} — EN: {englishInclusions[key]}</span>
                  <input
                    className={inputClass}
                    value={settings.inclusions[locale]?.[key] ?? ''}
                    onChange={(e) => setSettings({ ...settings, inclusions: { ...settings.inclusions, [locale]: { ...(settings.inclusions[locale] ?? {}), [key]: e.target.value } } })}
                  />
                </label>
              ))}
            </div>
            <label className="mt-5 block text-sm" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
              <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-muted">Standard cancellation policy</span>
              <textarea className={inputClass} rows={4} value={settings.cancellationPolicy[locale] ?? ''} onChange={(e) => setSettings({ ...settings, cancellationPolicy: { ...settings.cancellationPolicy, [locale]: e.target.value } })} />
            </label>
          </>
        )}
      </Card>
    </>
  );
}
