'use client';

import { ArrowLeft, Mail, MessageCircle, Phone } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Button, Card, ErrorNote, Field, formatDateTime, inputClass, Loading, Notice, PageHeader, Pill } from '@/components/admin/ui';
import { adminApi } from '@/lib/admin-api';
import { whatsappLink } from '@/lib/whatsapp';

interface Enquiry {
  id: string;
  reference: string;
  kind: string;
  status: string;
  locale: string;
  fullName: string;
  email: string;
  phone: string | null;
  country: string | null;
  travellers: number | null;
  travelDate: string | null;
  message: string | null;
  details: Record<string, unknown>;
  adminNotes: string | null;
  source: string | null;
  createdAt: string;
  statusChangedAt: string | null;
  tour: { slug: string; title: string } | null;
  history: Array<{ id: string; action: string; createdAt: string; actor: { email: string } | null }>;
  others: Array<{ id: string; reference: string; kind: string; status: string; createdAt: string }>;
}

const STATUSES = ['PENDING', 'CONTACTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

export default function EnquiryDetail() {
  const { id } = useParams<{ id: string }>();
  const [row, setRow] = useState<Enquiry | null>(null);
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    adminApi
      .get<Enquiry>(`/admin/enquiries/${id}`)
      .then((data) => {
        setRow(data);
        setStatus(data.status);
        setNotes(data.adminNotes ?? '');
      })
      .catch((e: Error) => setError(e.message));
  }, [id]);
  useEffect(load, [load]);

  async function save() {
    setBusy(true);
    setSaved(false);
    setError(null);
    try {
      await adminApi.put(`/admin/enquiries/${id}`, { status, adminNotes: notes });
      setSaved(true);
      load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (error && !row) return <ErrorNote>{error}</ErrorNote>;
  if (!row) return <Loading />;
  const wa = row.phone ? whatsappLink(row.phone, `Hello ${row.fullName}, this is New Light Tour and Travel about your enquiry ${row.reference}.`) : null;
  const facts: Array<[string, unknown]> = [
    ['Type', row.kind.toLowerCase()],
    ['Journey', row.tour ? row.tour.title : null],
    ['Travellers', row.travellers],
    ['Travel date', row.travelDate?.slice(0, 10)],
    ['Country', row.country],
    ['Site language', row.locale.toUpperCase()],
    ...Object.entries(row.details ?? {}).filter(([key]) => key !== 'tourSlug'),
    ['Received', formatDateTime(row.createdAt)],
    ['From page', row.source],
  ];

  return (
    <>
      <Link href="/admin/enquiries" className="mb-4 inline-flex items-center gap-2 text-sm text-forest"><ArrowLeft className="size-4" aria-hidden="true" /> Enquiries</Link>
      <PageHeader title={`${row.reference} · ${row.fullName}`} actions={<Pill value={row.status} />} />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Card title="Request">
            <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {facts.filter(([, v]) => v !== null && v !== undefined && v !== '').map(([key, value]) => (
                <div key={key}>
                  <dt className="text-xs uppercase tracking-wider text-muted">{key.replace(/([A-Z])/g, ' $1').toLowerCase()}</dt>
                  <dd className="mt-0.5 break-words">{String(value)}</dd>
                </div>
              ))}
            </dl>
            {row.message ? (
              <div className="mt-5 rounded-xl bg-ivory p-4">
                <p className="text-xs uppercase tracking-wider text-muted">Message</p>
                <p className="mt-1 whitespace-pre-line" dir="auto">{row.message}</p>
              </div>
            ) : null}
          </Card>
          <Card title="History">
            <ul className="space-y-2 text-sm">
              {row.history.map((entry) => (
                <li key={entry.id} className="flex justify-between gap-3 border-b border-line pb-2">
                  <span>{entry.action.replace('enquiry.', '').replace(/\./g, ' ')}</span>
                  <span className="text-muted">{entry.actor?.email ?? 'website'} · {formatDateTime(entry.createdAt)}</span>
                </li>
              ))}
            </ul>
            {row.others.length ? (
              <>
                <p className="mt-5 text-xs uppercase tracking-wider text-muted">Other enquiries from this traveller</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {row.others.map((other) => (
                    <li key={other.id}><Link className="font-mono text-forest underline" href={`/admin/enquiries/${other.id}`}>{other.reference}</Link> · {other.kind.toLowerCase()} · <Pill value={other.status} /></li>
                  ))}
                </ul>
              </>
            ) : null}
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Contact">
            <div className="flex flex-col gap-2 text-sm">
              <a className="inline-flex items-center gap-2 text-forest underline" href={`mailto:${row.email}?subject=${encodeURIComponent(`Your enquiry ${row.reference}`)}`}><Mail className="size-4" aria-hidden="true" />{row.email}</a>
              {row.phone ? <a className="inline-flex items-center gap-2 text-forest underline" href={`tel:${row.phone}`}><Phone className="size-4" aria-hidden="true" />{row.phone}</a> : null}
              {wa ? <a className="inline-flex items-center gap-2 text-forest underline" href={wa} target="_blank" rel="noreferrer"><MessageCircle className="size-4" aria-hidden="true" />WhatsApp</a> : null}
            </div>
            <p className="mt-3 text-xs text-muted">The traveller wrote in {row.locale.toUpperCase()}; reply in that language where possible.</p>
          </Card>
          <Card title="Status and notes">
            <div className="space-y-4">
              <Field label="Status">
                <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value)}>
                  {STATUSES.map((value) => <option key={value} value={value}>{value.toLowerCase()}</option>)}
                </select>
              </Field>
              <Field label="Internal notes" hint="Only staff see these.">
                <textarea className={inputClass} rows={6} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </Field>
              {error ? <ErrorNote>{error}</ErrorNote> : null}
              {saved ? <Notice>Saved.</Notice> : null}
              <Button busy={busy} onClick={save}>Save</Button>
              {row.statusChangedAt ? <p className="text-xs text-muted">Status last changed {formatDateTime(row.statusChangedAt)}</p> : null}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
