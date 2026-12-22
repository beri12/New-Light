'use client';

import { Copy, Trash2, Upload } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { uploadMedia, type MediaAsset } from '@/components/admin/media-picker';
import { Button, ErrorNote, formatDateTime, inputClass, Loading, Notice, PageHeader } from '@/components/admin/ui';
import { adminApi } from '@/lib/admin-api';

export default function MediaPage() {
  const [items, setItems] = useState<MediaAsset[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [alt, setAlt] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    adminApi.get<MediaAsset[]>('/admin/media').then(setItems).catch((e: Error) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  async function upload(files: FileList) {
    setBusy(true);
    setError(null);
    try {
      for (const file of Array.from(files)) await uploadMedia(file, alt);
      setNotice(`${files.length} file${files.length > 1 ? 's' : ''} uploaded. Images are converted to WebP and stripped of location data.`);
      setAlt('');
      load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }

  async function remove(item: MediaAsset) {
    if (!window.confirm('Delete this file? Pages that use it will show an empty frame.')) return;
    await adminApi.del(`/admin/media/${item.id}`).catch((e: Error) => setError(e.message));
    load();
  }

  return (
    <>
      <PageHeader title="Media library" description="Photos (JPEG, PNG, WebP, AVIF; up to 12 MB) and films (MP4 or WebM; up to 80 MB). Upload only media you own or hold a licence for." />
      <div className="mb-6 flex flex-wrap items-end gap-3 rounded-2xl border border-dashed border-line bg-white p-5"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files.length) void upload(e.dataTransfer.files); }}>
        <label className="min-w-64 flex-1">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-muted">Description (alt text, English)</span>
          <input className={inputClass} value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="e.g. Pilgrims in white at Bete Giyorgis" />
        </label>
        <input ref={input} type="file" multiple className="hidden" accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm" onChange={(e) => e.target.files?.length && upload(e.target.files)} />
        <Button busy={busy} onClick={() => input.current?.click()}><Upload className="size-4" aria-hidden="true" /> Upload files</Button>
        <p className="w-full text-xs text-muted">Or drop files here.</p>
      </div>
      {error ? <div className="mb-4"><ErrorNote>{error}</ErrorNote></div> : null}
      {notice ? <div className="mb-4"><Notice>{notice}</Notice></div> : null}
      {!items ? <Loading /> : items.length === 0 ? <p className="text-sm text-muted">No uploads yet. The starter artwork lives in /media and can be replaced here.</p> : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.id} className="overflow-hidden rounded-2xl border border-line bg-white">
              {item.kind === 'IMAGE' ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.url} alt={item.alt ?? ''} className="aspect-[4/3] w-full object-cover" loading="lazy" />
              ) : <video src={item.url} className="aspect-[4/3] w-full object-cover" muted controls preload="metadata" />}
              <div className="space-y-1 p-3 text-xs">
                <p className="truncate font-medium text-ink">{item.alt || 'No description'}</p>
                <p className="text-muted">{item.width && item.height ? `${item.width}×${item.height} · ` : ''}{(item.sizeBytes / 1024 / 1024).toFixed(2)} MB · {formatDateTime(item.createdAt)}</p>
                <div className="flex gap-1 pt-1">
                  <Button variant="ghost" className="min-h-8 px-2" onClick={() => { void navigator.clipboard.writeText(item.url); setNotice(`Copied ${item.url}`); }}><Copy className="size-3.5" aria-hidden="true" /> Copy URL</Button>
                  <Button variant="ghost" className="min-h-8 px-2 text-red-700" onClick={() => remove(item)} aria-label="Delete"><Trash2 className="size-3.5" aria-hidden="true" /></Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
