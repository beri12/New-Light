'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button, ErrorNote, Field, inputClass } from '@/components/admin/ui';
import { setTokens } from '@/lib/session';

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (response.status === 429) throw new Error('Too many attempts. Wait a few minutes and try again.');
      if (!response.ok) throw new Error('Email or password is not correct.');
      const tokens = (await response.json()) as { accessToken: string; refreshToken: string };
      setTokens(tokens.accessToken, tokens.refreshToken);
      const next = new URLSearchParams(window.location.search).get('next') ?? '';
      router.replace(next.startsWith('/admin') ? next : '/admin');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-ink p-6">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-3xl bg-ivory p-8 shadow-2xl">
        <h1 className="font-display text-3xl">Staff sign in</h1>
        <p className="text-sm text-muted">New Light Tour and Travel dashboard</p>
        <Field label="Email">
          <input className={inputClass} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Password">
          <input className={inputClass} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        {error ? <ErrorNote>{error}</ErrorNote> : null}
        <Button type="submit" busy={busy} className="w-full">
          Sign in
        </Button>
      </form>
    </main>
  );
}
