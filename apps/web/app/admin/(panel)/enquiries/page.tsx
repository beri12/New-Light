'use client';

import { Download, Search } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Button, ErrorNote, formatDateTime, inputClass, Loading, PageHeader, Pill, cx } from '@/components/admin/ui';
import { adminFetch, adminApi } from '@/lib/admin-api';

interface Row {
  id: string;
  reference: string;
  kind: string;
  status: string;
  locale: string;
  fullName: string;
  email: string;
  travellers: number | null;
  travelDate: string | null;
  createdAt: string;
  tour: { slug: string; title: string } | null;
}

const STATUSES = ['', 'PENDING', 'CONTACTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];
const KINDS = ['', 'TOUR', 'HOTEL', 'FLIGHT', 'CONTACT'];

export default function EnquiriesPage() {
  const [status, setStatus] = useState('');
  const [kind, setKind] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ data: Row[]; total: number; pages: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setStatus(params.get('status') ?? '');
  }, []);

  const load = useCallback(() => {
    const params = new URLSearchParams({ page: String(page), ...(status ? { status } : {}), ...(kind ? { kind } : {}), ...(q ? { q } : {}) });
    adminApi.get<typeof data>(`/admin/enquiries?${params}`).then(setData).catch((e: Error) => setError(e.message));
  }, [page, status, kind, q]);

  useEffect(() => {
    const timer = setTimeout(load, q ? 300 : 0);
    return () => clearTimeout(timer);
  }, [load, q]);

  async function exportCsv() {
    const csv = await adminFetch<string>('/admin/enquiries.csv');
    const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <PageHeader
        title="Enquiries"
        description="Tour, hotel, flight and contact requests. Nothing is booked until you confirm it with the traveller."
        actions={<Button variant="secondary" onClick={exportCsv}><Download className="size-4" aria-hidden="true" /> Export CSV</Button>}
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1 rounded-xl bg-white p-1 ring-1 ring-line" role="group" aria-label="Status">
          {STATUSES.map((value) => (
            <button key={value || 'all'} type="button" aria-pressed={status === value} onClick={() => { setStatus(value); setPage(1); }} className={cx('rounded-lg px-3 py-1.5 text-sm', status === value ? 'bg-forest text-ivory' : 'text-muted hover:text-ink')}>
              {value ? value.toLowerCase() : 'all'}
            </button>
          ))}
        </div>
        <select aria-label="Type" className={cx(inputClass, 'w-auto')} value={kind} onChange={(e) => { setKind(e.target.value); setPage(1); }}>
          {KINDS.map((value) => <option key={value} value={value}>{value ? value.toLowerCase() : 'all types'}</option>)}
        </select>
        <label className="relative min-w-60 flex-1">
          <span className="sr-only">Search</span>
          <Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input className={cx(inputClass, 'ps-9')} placeholder="Reference, name or email" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        </label>
      </div>
      {error ? <ErrorNote>{error}</ErrorNote> : null}
      {!data ? <Loading /> : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead className="bg-sand/60 text-xs uppercase tracking-wider text-muted">
              <tr>
                {['Reference', 'Traveller', 'Type', 'Details', 'Language', 'Received', 'Status'].map((h) => <th key={h} className="px-4 py-3 text-start font-medium">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {data.data.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-muted">No enquiries match.</td></tr>
              ) : data.data.map((row) => (
                <tr key={row.id} className="border-t border-line hover:bg-ivory">
                  <td className="px-4 py-3"><Link href={`/admin/enquiries/${row.id}`} className="font-mono font-medium text-forest underline">{row.reference}</Link></td>
                  <td className="px-4 py-3"><span className="font-medium">{row.fullName}</span><br /><span className="text-xs text-muted">{row.email}</span></td>
                  <td className="px-4 py-3">{row.kind.toLowerCase()}</td>
                  <td className="px-4 py-3 text-muted">{row.tour?.title ?? '—'}{row.travellers ? ` · ${row.travellers} pax` : ''}{row.travelDate ? ` · ${row.travelDate.slice(0, 10)}` : ''}</td>
                  <td className="px-4 py-3 uppercase">{row.locale}</td>
                  <td className="px-4 py-3 text-muted">{formatDateTime(row.createdAt)}</td>
                  <td className="px-4 py-3"><Pill value={row.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm text-muted">
            <span>{data.total} enquiries</span>
            <span className="flex items-center gap-2">
              <Button variant="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
              Page {page} of {data.pages}
              <Button variant="ghost" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</Button>
            </span>
          </div>
        </div>
      )}
    </>
  );
}
