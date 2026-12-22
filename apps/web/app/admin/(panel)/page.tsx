'use client';

import { LOCALE_META, LOCALES } from '@selam/content/locales';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { DailyChart } from '@/components/admin/daily-chart';
import { TranslationTable, type Coverage as CoverageReport } from '@/components/admin/translation-table';
import { Card, ErrorNote, formatDateTime, Loading, PageHeader, Pill } from '@/components/admin/ui';
import { adminApi } from '@/lib/admin-api';

interface Overview {
  enquiries: {
    byStatus: Record<string, number>;
    last30ByKind: Record<string, number>;
    last30ByLocale: Record<string, number>;
    daily: Array<{ date: string; count: number }>;
    latest: Array<{ id: string; reference: string; kind: string; status: string; fullName: string; createdAt: string }>;
  };
  subscribers: number;
  content: Record<string, number>;
  translation: CoverageReport;
}

export default function OverviewPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApi.get<Overview>('/admin/overview').then(setData).catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Loading />;
  const e = data.enquiries;
  const last30 = e.daily.reduce((sum, d) => sum + d.count, 0);

  const tiles = [
    { label: 'New, awaiting reply', value: e.byStatus.PENDING ?? 0, href: '/admin/enquiries?status=PENDING' },
    { label: 'Enquiries, last 30 days', value: last30, href: '/admin/enquiries' },
    { label: 'Confirmed trips', value: e.byStatus.CONFIRMED ?? 0, href: '/admin/enquiries?status=CONFIRMED' },
    { label: 'Newsletter subscribers', value: data.subscribers, href: '/admin/customers' },
  ];

  return (
    <>
      <PageHeader title="Overview" description="Enquiries, content and translation status at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((tile) => (
          <Link key={tile.label} href={tile.href} className="rounded-2xl border border-line bg-white p-5 transition-colors hover:border-forest">
            <p className="text-sm text-muted">{tile.label}</p>
            <p className="mt-2 font-display text-4xl text-ink">{tile.value.toLocaleString('en')}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <Card title="Enquiries per day · last 30 days">
          <DailyChart data={e.daily} />
        </Card>
        <Card title="Last 30 days by type and language">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {['TOUR', 'HOTEL', 'FLIGHT', 'CONTACT'].map((kind) => (
              <div key={kind} className="flex justify-between border-b border-line py-1">
                <dt className="text-muted">{kind.toLowerCase()}</dt>
                <dd className="font-medium">{e.last30ByKind[kind] ?? 0}</dd>
              </div>
            ))}
            {LOCALES.map((locale) => (
              <div key={locale} className="flex justify-between border-b border-line py-1">
                <dt className="text-muted">{LOCALE_META[locale].english}</dt>
                <dd className="font-medium">{e.last30ByLocale[locale] ?? 0}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card title="Latest enquiries" action={<Link href="/admin/enquiries" className="text-sm text-forest underline">All enquiries</Link>}>
          {e.latest.length === 0 ? (
            <p className="text-sm text-muted">No enquiries yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {e.latest.map((row) => (
                <li key={row.id}>
                  <Link href={`/admin/enquiries/${row.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:text-forest">
                    <span>
                      <span className="font-mono text-xs text-muted">{row.reference}</span>{' '}
                      <span className="font-medium">{row.fullName}</span>{' '}
                      <span className="text-xs text-muted">· {row.kind.toLowerCase()} · {formatDateTime(row.createdAt)}</span>
                    </span>
                    <Pill value={row.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Translation coverage" action={<Link href="/admin/translations" className="text-sm text-forest underline">Details</Link>}>
          <TranslationTable translation={data.translation} />
        </Card>
      </div>
    </>
  );
}
