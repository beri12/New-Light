'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { AuthCard } from '@/components/account/auth-card';
import { Link, useRouter } from '@/i18n/navigation';
import { api } from '@/lib/api';
import { setTokens } from '@/lib/session';

/** Only same-site relative paths are accepted as a return target. */
function safeNext(): string {
  if (typeof window === 'undefined') return '/account';
  const next = new URLSearchParams(window.location.search).get('next') ?? '';
  return next.startsWith('/') && !next.startsWith('//') ? next : '/account';
}

export default function LoginPage() {
  const t = useTranslations('account');
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(false);
    try {
      const tokens = await api.auth.login(email, password);
      setTokens(tokens.accessToken, tokens.refreshToken);
      router.push(safeNext());
    } catch {
      setError(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard title={t('loginTitle')} body={t('loginBody')}>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block">
          <span className="eyebrow mb-1.5 block">{t('email')}</span>
          <input type="email" autoComplete="email" required className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block">
          <span className="eyebrow mb-1.5 block">{t('password')}</span>
          <input type="password" autoComplete="current-password" required className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error ? (
          <p role="alert" className="text-sm text-red-700">
            {t('loginError')}
          </p>
        ) : null}
        <button type="submit" disabled={submitting} className="btn btn-forest w-full justify-center disabled:opacity-50">
          {submitting ? t('loggingIn') : t('loginSubmit')}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        {t('noAccount')}{' '}
        <Link href="/register" className="font-medium text-forest underline">
          {t('register')}
        </Link>
      </p>
    </AuthCard>
  );
}
