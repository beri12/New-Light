'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { setTokens } from '@/lib/session';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get('next') ?? '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const tokens = await api.auth.login(email, password);
      setTokens(tokens.accessToken, tokens.refreshToken);
      router.push(next);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not sign you in');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-md rounded-[18px] border border-line bg-white p-8">
      <h1 className="text-3xl text-ink">Log in</h1>
      <p className="mt-2 text-sm text-muted">Your trips, documents and saved destinations.</p>

      <label htmlFor="email" className="label-eyebrow mb-1.5 mt-7 block">
        EMAIL
      </label>
      <input
        id="email"
        type="email"
        autoComplete="email"
        required
        className="field"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />

      <label htmlFor="password" className="label-eyebrow mb-1.5 mt-4 block">
        PASSWORD
      </label>
      <input
        id="password"
        type="password"
        autoComplete="current-password"
        required
        className="field"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />

      {error ? (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 flex min-h-12 w-full items-center justify-center rounded-xl bg-forest font-semibold text-ivory disabled:opacity-50"
      >
        {submitting ? 'Signing in...' : 'Log in'}
      </button>

      <p className="mt-5 text-sm text-muted">
        No account yet?{' '}
        <Link href="/register" className="text-forest underline">
          Register
        </Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-sand px-6 py-28">
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
