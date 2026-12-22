'use client';

import { ImagePlus, Upload, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { adminApi } from '@/lib/admin-api';
import { Button, ErrorNote, inputClass, Loading } from './ui';

export interface MediaAsset {
  id: string;
  kind: 'IMAGE' | 'VIDEO';
  url: string;
  alt: string | null;
  width: number | null;
  height: number | null;
  sizeBytes: number;
  createdAt: string;
}

/** Uploads one file to the media library and returns the stored asset. */
export async function uploadMedia(file: File, alt = ''): Promise<MediaAsset> {
  const body = new FormData();
  body.append('file', file);
  if (alt) body.append('alt', alt);
  return adminApi.post<MediaAsset>('/admin/media', body);
}

/** Library grid in a dialog; picking an item returns its URL. */
export function MediaPicker({ kind, onPick, onClose }: { kind?: 'IMAGE' | 'VIDEO'; onPick: (url: string) => void; onClose: () => void }) {
  const [items, setItems] = useState<MediaAsset[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
    adminApi.get<MediaAsset[]>(`/admin/media${kind ? `?kind=${kind}` : ''}`).then(setItems).catch((e: Error) => setError(e.message));
  }, [kind]);

  async function upload(file: File) {
    setBusy(true);
    setError(null);
    try {
      const asset = await uploadMedia(file);
      onPick(asset.url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} onClose={onClose} className="m-auto w-[min(56rem,95vw)] rounded-2xl p-0 backdrop:bg-ink/60">
      <div className="flex items-center justify-between border-b border-line p-4">
        <h2 className="font-display text-xl">Media library</h2>
        <div className="flex gap-2">
          <input ref={input} type="file" className="hidden" accept={kind === 'VIDEO' ? 'video/mp4,video/webm' : 'image/jpeg,image/png,image/webp,image/avif'} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          <Button busy={busy} onClick={() => input.current?.click()}><Upload className="size-4" aria-hidden="true" /> Upload</Button>
          <Button variant="ghost" onClick={() => dialog.current?.close()} aria-label="Close"><X className="size-4" aria-hidden="true" /></Button>
        </div>
      </div>
      <div className="max-h-[70vh] overflow-y-auto p-4">
        {error ? <ErrorNote>{error}</ErrorNote> : null}
        {!items ? <Loading /> : items.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">No uploads yet. Upload a file, or type a path such as /media/lalibela.webp.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {items.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => onPick(item.url)} className="group block w-full overflow-hidden rounded-xl border border-line text-start hover:border-forest">
                  {item.kind === 'IMAGE' ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.url} alt={item.alt ?? ''} className="aspect-[4/3] w-full object-cover" loading="lazy" />
                  ) : (
                    <video src={item.url} className="aspect-[4/3] w-full object-cover" muted />
                  )}
                  <span className="block truncate px-2 py-1 text-xs text-muted">{item.alt || item.url.split('/').pop()}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
}

/** A URL field with a preview and a button that opens the library. */
export function MediaField({ value, onChange, kind = 'IMAGE', id }: { value: string | null; onChange: (url: string | null) => void; kind?: 'IMAGE' | 'VIDEO'; id?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-start gap-3">
      <div className="size-20 shrink-0 overflow-hidden rounded-xl border border-line bg-sand">
        {value && kind === 'IMAGE' ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="size-full object-cover" />
        ) : value ? (
          <video src={value} className="size-full object-cover" muted />
        ) : (
          <ImagePlus className="m-auto mt-7 size-6 text-muted" aria-hidden="true" />
        )}
      </div>
      <div className="flex-1 space-y-2">
        <input id={id} className={inputClass} value={value ?? ''} placeholder="/media/… or https://…" onChange={(e) => onChange(e.target.value || null)} />
        <Button variant="secondary" onClick={() => setOpen(true)}>Choose from library</Button>
      </div>
      {open ? <MediaPicker kind={kind} onPick={(url) => { onChange(url); setOpen(false); }} onClose={() => setOpen(false)} /> : null}
    </div>
  );
}
