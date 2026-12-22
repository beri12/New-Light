'use client';

import { useEffect, useState } from 'react';
import { Button, ErrorNote, formatDateTime, Loading, PageHeader } from '@/components/admin/ui';
import { adminApi } from '@/lib/admin-api';

interface Entry { id: string; action: string; entityType: string; entityId: string; ip: string | null; createdAt: string; actor: { email: string } | null; after: unknown }

export default function AuditPage() {
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Entry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    adminApi.get<Entry[]>(`/admin/audit?page=${page}`).then(setRows).catch((e: Error) => setError(e.message));
  }, [page]);
  return (
    <>
      <PageHeader title="Audit log" description="Every change made in the dashboard and every enquiry received, newest first." />
      {error ? <ErrorNote>{error}</ErrorNote> : null}
      {!rows ? <Loading /> : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead className="bg-sand/60 text-xs uppercase tracking-wider text-muted">
              <tr>{['When', 'Who', 'Action', 'Record', 'Details'].map((h) => <th key={h} className="px-4 py-3 text-start font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-line align-top">
                  <td className="whitespace-nowrap px-4 py-2.5 text-muted">{formatDateTime(row.createdAt)}</td>
                  <td className="px-4 py-2.5">{row.actor?.email ?? 'website visitor'}</td>
                  <td className="px-4 py-2.5 font-mono text-xs">{row.action}</td>
                  <td className="px-4 py-2.5 text-xs text-muted">{row.entityType} · {row.entityId.slice(-8)}</td>
                  <td className="max-w-md truncate px-4 py-2.5 font-mono text-xs text-muted" title={JSON.stringify(row.after)}>{row.after ? JSON.stringify(row.after) : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-end gap-2 border-t border-line p-3">
            <Button variant="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Newer</Button>
            <Button variant="ghost" disabled={rows.length < 50} onClick={() => setPage(page + 1)}>Older</Button>
          </div>
        </div>
      )}
    </>
  );
}
