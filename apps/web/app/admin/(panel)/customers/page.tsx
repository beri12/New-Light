'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Card, ErrorNote, formatDateTime, inputClass, Loading, PageHeader } from '@/components/admin/ui';
import { adminApi } from '@/lib/admin-api';

interface Customer {
  email: string;
  fullName?: string;
  phone?: string | null;
  country?: string | null;
  locale?: string;
  enquiries: number;
  lastEnquiryAt: string;
  subscribed: boolean;
}
interface Subscriber { id: string; email: string; locale: string; createdAt: string; unsubscribedAt: string | null }

export default function CustomersPage() {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<Customer[] | null>(null);
  const [subs, setSubs] = useState<Subscriber[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      adminApi.get<Customer[]>(`/admin/customers${q ? `?q=${encodeURIComponent(q)}` : ''}`).then(setRows).catch((e: Error) => setError(e.message));
    }, 250);
    return () => clearTimeout(timer);
  }, [q]);
  useEffect(() => {
    adminApi.get<Subscriber[]>('/admin/newsletter').then(setSubs).catch(() => setSubs([]));
  }, []);

  return (
    <>
      <PageHeader title="Customers" description="Everyone who has sent an enquiry, grouped by email address, and newsletter subscribers." />
      <input className={`${inputClass} mb-4 max-w-sm`} placeholder="Search name or email" aria-label="Search customers" value={q} onChange={(e) => setQ(e.target.value)} />
      {error ? <ErrorNote>{error}</ErrorNote> : null}
      {!rows ? <Loading /> : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead className="bg-sand/60 text-xs uppercase tracking-wider text-muted">
              <tr>{['Name', 'Email', 'Phone', 'Country', 'Language', 'Enquiries', 'Last enquiry', 'Newsletter'].map((h) => <th key={h} className="px-4 py-3 text-start font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {rows.length === 0 ? <tr><td colSpan={8} className="px-4 py-10 text-center text-muted">No customers yet.</td></tr> : rows.map((row) => (
                <tr key={row.email} className="border-t border-line">
                  <td className="px-4 py-2.5 font-medium">{row.fullName ?? '—'}</td>
                  <td className="px-4 py-2.5"><Link className="text-forest underline" href={`/admin/enquiries?q=${encodeURIComponent(row.email)}`}>{row.email}</Link></td>
                  <td className="px-4 py-2.5">{row.phone ?? '—'}</td>
                  <td className="px-4 py-2.5">{row.country ?? '—'}</td>
                  <td className="px-4 py-2.5 uppercase">{row.locale ?? '—'}</td>
                  <td className="px-4 py-2.5">{row.enquiries}</td>
                  <td className="px-4 py-2.5 text-muted">{formatDateTime(row.lastEnquiryAt)}</td>
                  <td className="px-4 py-2.5">{row.subscribed ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {subs ? (
        <Card title={`Newsletter subscribers (${subs.filter((s) => !s.unsubscribedAt).length})`} className="mt-6">
          <ul className="grid gap-1 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {subs.map((s) => (
              <li key={s.id} className={s.unsubscribedAt ? 'text-muted line-through' : ''}>{s.email} <span className="text-xs uppercase text-muted">{s.locale}</span></li>
            ))}
          </ul>
        </Card>
      ) : null}
    </>
  );
}
