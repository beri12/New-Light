'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { setTokens } from '@/lib/session';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (field: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (form.password.length < 10) {
      setError('Use at least 10 characters for the password');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const tokens = await api.auth.register(form);
      setTokens(tokens.accessToken, tokens.refreshToken);
      router.push('/account');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create the account');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-sand px-6 py-28">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-[18px] border border-line bg-white p-8">
        <h1 className="text-3xl text-ink">Create an account</h1>
        <p className="mt-2 text-sm text-muted">One account for bookings, documents and wishlists.</p>

        <div className="mt-7 flex gap-3">
          <div className="flex-1">
            <label htmlFor="firstName" className="label-eyebrow mb-1.5 block">
              FIRST NAME
            </label>
            <input id="firstName" required className="field" value={form.firstName} onChange={update('firstName')} />
          </div>
          <div className="flex-1">
            <label htmlFor="lastName" className="label-eyebrow mb-1.5 block">
              LAST NAME
            </label>
            <input id="lastName" required className="field" value={form.lastName} onChange={update('lastName')} />
          </div>
        </div>

        <label htmlFor="email" className="label-eyebrow mb-1.5 mt-4 block">
          EMAIL
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          className="field"
          value={form.email}
          onChange={update('email')}
        />

        <label htmlFor="password" className="label-eyebrow mb-1.5 mt-4 block">
          PASSWORD
        </label>
        <input
          id="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
          className="field"
          value={form.password}
          onChange={update('password')}
        />
        <p className="mt-1.5 text-xs text-muted">At least 10 characters.</p>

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
          {submitting ? 'Creating...' : 'Create account'}
        </button>

        <p className="mt-5 text-sm text-muted">
          Already registered?{' '}
          <Link href="/login" className="text-forest underline">
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
