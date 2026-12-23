'use client';

import { useEffect, useState } from 'react';
import { MediaField } from '@/components/admin/media-picker';
import { Button, Card, ErrorNote, Field, inputClass, Loading, Notice, PageHeader } from '@/components/admin/ui';
import { AdminApiError, adminApi } from '@/lib/admin-api';
import { whatsappLink } from '@/lib/whatsapp';

interface Settings {
  whatsappNumber: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  address: string | null;
  addressTranslations: Record<string, string | undefined>;
  heroVideoUrl: string | null;
  heroVideoMobileUrl: string | null;
  heroPosterUrl: string | null;
  mapUrl: string | null;
  mapQuery: string | null;
  social: Record<string, string | undefined>;
}
const SOCIAL = ['instagram', 'facebook', 'x', 'youtube', 'tiktok'];
const ADDRESS_LOCALES = [['am', 'Amharic'], ['om', 'Afaan Oromoo'], ['ar', 'Arabic'], ['es', 'Spanish'], ['fr', 'French']] as const;

export default function SettingsPage() {
  const [value, setValue] = useState<Settings | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    adminApi.get<Settings>('/admin/settings').then(setValue).catch((e: Error) => setError(e.message));
  }, []);
  if (!value) return error ? <ErrorNote>{error}</ErrorNote> : <Loading />;
  const set = (key: keyof Settings, v: unknown) => setValue({ ...value, [key]: v });

  async function save() {
    setBusy(true);
    setErrors({});
    setError(null);
    setSaved(false);
    try {
      setValue(await adminApi.put<Settings>('/admin/settings', value));
      setSaved(true);
    } catch (e) {
      if (e instanceof AdminApiError) setErrors(e.errors);
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const test = whatsappLink(value.whatsappNumber, 'Test message from the New Light Tour and Travel dashboard');

  return (
    <>
      <PageHeader title="Settings" description="Contact details, the WhatsApp button and the home page film." actions={<Button busy={busy} onClick={save}>Save settings</Button>} />
      {error ? <div className="mb-4"><ErrorNote>{error}</ErrorNote></div> : null}
      {saved ? <div className="mb-4"><Notice>Saved. The public site updates within a minute.</Notice></div> : null}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="WhatsApp">
          <Field label="WhatsApp number" hint="Full international number, e.g. +251 9… The floating WhatsApp button only appears once a number is set." error={errors.whatsappNumber}>
            <input className={inputClass} inputMode="tel" value={value.whatsappNumber ?? ''} onChange={(e) => set('whatsappNumber', e.target.value || null)} />
          </Field>
          {test ? <a href={test} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm text-forest underline">Send a test message</a> : <p className="mt-3 text-sm text-muted">The WhatsApp button is hidden on the site until a number is saved.</p>}
          <p className="mt-3 text-xs text-muted">Visitors’ messages are pre-filled in their language and mention the page they were on (a tour, destination or enquiry reference).</p>
        </Card>
        <Card title="Contact">
          <div className="space-y-4">
            <Field label="Contact email" hint="Shown in the footer and on the contact page. New enquiries are also sent here." error={errors.contactEmail}>
              <input className={inputClass} type="email" value={value.contactEmail ?? ''} onChange={(e) => set('contactEmail', e.target.value || null)} />
            </Field>
            <Field label="Phone" error={errors.contactPhone}>
              <input className={inputClass} inputMode="tel" value={value.contactPhone ?? ''} onChange={(e) => set('contactPhone', e.target.value || null)} />
            </Field>
            <Field label="Address (English)" error={errors.address}>
              <input className={inputClass} value={value.address ?? ''} onChange={(e) => set('address', e.target.value || null)} />
            </Field>
            {ADDRESS_LOCALES.map(([code, name]) => (
              <Field key={code} label={`Address (${name})`} hint={code === 'am' ? 'Any language left empty shows the English address.' : undefined} error={errors[`addressTranslations.${code}`]}>
                <input
                  className={inputClass}
                  dir={code === 'ar' ? 'rtl' : 'ltr'}
                  lang={code}
                  value={value.addressTranslations?.[code] ?? ''}
                  onChange={(e) => set('addressTranslations', { ...value.addressTranslations, [code]: e.target.value })}
                />
              </Field>
            ))}
            <Field label="Google Maps link" hint="From Google Maps: Share, Copy link. The address on the site opens it." error={errors.mapUrl}>
              <input className={inputClass} placeholder="https://maps.app.goo.gl/…" value={value.mapUrl ?? ''} onChange={(e) => set('mapUrl', e.target.value || null)} />
            </Field>
            <Field label="Map location" hint="What the map on the contact page shows: coordinates such as 9.0108,38.7613 (in Google Maps, right-click the place and copy them), or the full address." error={errors.mapQuery}>
              <input className={inputClass} placeholder="9.0108,38.7613" value={value.mapQuery ?? ''} onChange={(e) => set('mapQuery', e.target.value || null)} />
            </Field>
          </div>
        </Card>
        <Card title="Home page film">
          <div className="space-y-4">
            <Field label="Film (desktop)" hint="Silent MP4, 1920×1080, under 8 MB." error={errors.heroVideoUrl}><MediaField kind="VIDEO" value={value.heroVideoUrl} onChange={(v) => set('heroVideoUrl', v)} /></Field>
            <Field label="Film (phones)" hint="Silent MP4, portrait 720×1280, under 3 MB." error={errors.heroVideoMobileUrl}><MediaField kind="VIDEO" value={value.heroVideoMobileUrl} onChange={(v) => set('heroVideoMobileUrl', v)} /></Field>
            <Field label="Poster image" hint="Shown while the film loads, and instead of it for visitors who prefer reduced motion or save data." error={errors.heroPosterUrl}><MediaField value={value.heroPosterUrl} onChange={(v) => set('heroPosterUrl', v)} /></Field>
          </div>
        </Card>
        <Card title="Social links">
          <div className="space-y-3">
            {SOCIAL.map((key) => (
              <Field key={key} label={key} error={errors[`social.${key}`]}>
                <input className={inputClass} placeholder="https://…" value={value.social?.[key] ?? ''} onChange={(e) => set('social', { ...value.social, [key]: e.target.value })} />
              </Field>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
