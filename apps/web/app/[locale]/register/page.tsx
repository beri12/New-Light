'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { AuthCard } from '@/components/account/auth-card';
import { Link, useRouter } from '@/i18n/navigation';
import { api } from '@/lib/api';
import { setTokens } from '@/lib/session';

export default function RegisterPage() {
  const t = useTranslations('account');
  const router = useRouter();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(false);

  const update = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));
  const strong = form.password.length >= 10 && /[A-Za-z]/.test(form.password) && /\d/.test(form.password);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!strong) return;
    setSubmitting(true);
    setError(false);
    try {
      const tokens = await api.auth.register(form);
      setTokens(tokens.accessToken, tokens.refreshToken);
      router.push('/account');
    } catch {
      setError(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard title={t('registerTitle')} body={t('registerBody')}>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="eyebrow mb-1.5 block">{t('firstName')}</span>
            <input autoComplete="given-name" required className="field" value={form.firstName} onChange={update('firstName')} />
          </label>
          <label className="block">
            <span className="eyebrow mb-1.5 block">{t('lastName')}</span>
            <input autoComplete="family-name" required className="field" value={form.lastName} onChange={update('lastName')} />
          </label>
        </div>
        <label className="block">
          <span className="eyebrow mb-1.5 block">{t('email')}</span>
          <input type="email" autoComplete="email" required className="field" value={form.email} onChange={update('email')} />
        </label>
        <label className="block">
          <span className="eyebrow mb-1.5 block">{t('password')}</span>
          <input
            type="password"
            autoComplete="new-password"
            required
            aria-describedby="password-hint"
            className="field"
            value={form.password}
            onChange={update('password')}
          />
          <span id="password-hint" className={`mt-1.5 block text-xs ${form.password && !strong ? 'text-red-700' : 'text-muted'}`}>
            {t('passwordHint')}
          </span>
        </label>
        {error ? (
          <p role="alert" className="text-sm text-red-700">
            {t('registerError')}
          </p>
        ) : null}
        <button type="submit" disabled={submitting || !strong} className="btn btn-forest w-full justify-center disabled:opacity-50">
          {submitting ? t('registering') : t('registerSubmit')}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        {t('haveAccount')}{' '}
        <Link href="/login" className="font-medium text-forest underline">
          {t('loginTitle')}
        </Link>
      </p>
    </AuthCard>
  );
}
