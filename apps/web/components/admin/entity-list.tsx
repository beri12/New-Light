'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/admin-api';
import type { EntitySpec } from './specs';
import { Coverage, ErrorNote, formatDateTime, Loading, PageHeader, Pill } from './ui';

type Row = Record<string, unknown> & { id: string };

export function EntityList({ spec }: { spec: EntitySpec }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    adminApi.get<Row[]>(spec.endpoint).then(setRows).catch((e: Error) => setError(e.message));
  }, [spec.endpoint]);

  const visible = rows?.filter((row) => !filter || JSON.stringify(row).toLowerCase().includes(filter.toLowerCase()));

  return (
    <>
      <PageHeader
        title={spec.title}
        description={spec.description}
        actions={
          <Link href={`/admin/${spec.key}/new`} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-forest px-4 text-sm font-medium text-ivory hover:bg-forest-soft">
            <Plus className="size-4" aria-hidden="true" /> New {spec.singular}
          </Link>
        }
      />
      {error ? <ErrorNote>{error}</ErrorNote> : null}
      {!visible ? (
        <Loading />
      ) : (
        <>
          <input
            className="mb-4 w-full max-w-sm rounded-xl border border-line bg-white px-3 py-2 text-sm"
            placeholder={`Filter ${spec.title.toLowerCase()}`}
            aria-label="Filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <div className="overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full text-sm">
              <thead className="bg-sand/60 text-xs uppercase tracking-wider text-muted">
                <tr>{spec.columns.map((c) => <th key={c.key} className="px-4 py-3 text-start font-medium">{c.label}</th>)}</tr>
              </thead>
              <tbody>
                {visible.length === 0 ? (
                  <tr><td colSpan={spec.columns.length} className="px-4 py-10 text-center text-muted">Nothing here yet.</td></tr>
                ) : (
                  visible.map((row) => (
                    <tr key={row.id} className="border-t border-line hover:bg-ivory">
                      {spec.columns.map((column, index) => {
                        const value = row[column.key];
                        let content: React.ReactNode = value == null || value === '' ? '—' : String(value);
                        if (column.render === 'state') content = <Pill value={String(value)} />;
                        if (column.render === 'coverage') content = <Coverage value={(value as Record<string, boolean>) ?? {}} />;
                        if (column.render === 'date') content = formatDateTime(value as string);
                        if (column.render === 'bool') content = value ? 'Yes' : 'No';
                        if (column.render === 'money') content = `${row.currency ?? 'USD'} ${Number(value).toLocaleString('en')}`;
                        if (column.render === 'image')
                          content = value ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={String(value)} alt="" className="h-10 w-14 rounded-lg object-cover" loading="lazy" />
                          ) : <span className="block h-10 w-14 rounded-lg bg-sand" />;
                        const linkCell = index === (spec.columns[0].render === 'image' ? 1 : 0);
                        return (
                          <td key={column.key} className="px-4 py-2.5">
                            {linkCell ? <Link href={`/admin/${spec.key}/${row.id}`} className="font-medium text-forest underline">{content}</Link> : content}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
