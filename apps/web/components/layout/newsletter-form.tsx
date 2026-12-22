'use client';

import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

export function NewsletterForm({ locale }: { locale: string }) {
  const t = useTranslations('footer');
  const tf = useTranslations('form.errors');
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [invalid, setInvalid] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    setState('sending');
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale, source: 'footer' }),
      });
      setState(response.ok ? 'done' : 'error');
    } catch {
      setState('error');
    }
  }

  if (state === 'done') {
    return (
      <p role="status" className="flex items-center gap-3 rounded-2xl bg-forest/60 px-5 py-4 text-sm">
        <Check className="size-5 text-gold" aria-hidden="true" />
        {t('newsletterSuccess')}
      </p>
    );
  }

  return (
    <form method="post" onSubmit={submit} noValidate className="w-full">
      <label htmlFor="newsletter-email" className="sr-only">
        {t('newsletterPlaceholder')}
      </label>
      <div className="flex rounded-full border border-ivory/20 bg-ivory/5 p-1.5 focus-within:border-gold">
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={t('newsletterPlaceholder')}
          aria-invalid={invalid}
          aria-describedby={invalid ? 'newsletter-error' : undefined}
          className="min-h-11 flex-1 bg-transparent px-4 text-sm text-ivory placeholder:text-ivory/45 focus:outline-none"
        />
        <button type="submit" disabled={state === 'sending'} className="btn btn-gold min-h-11 px-5 text-sm">
          {state === 'sending' ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          {t('newsletterSubmit')}
          <ArrowRight className="rtl-flip size-4" aria-hidden="true" />
        </button>
      </div>
      {invalid ? (
        <p id="newsletter-error" role="alert" className="mt-2 ps-4 text-sm text-[#f3b4a8]">
          {tf('email')}
        </p>
      ) : null}
      {state === 'error' ? (
        <p role="alert" className="mt-2 ps-4 text-sm text-[#f3b4a8]">
          {t('newsletterError')}
        </p>
      ) : null}
    </form>
  );
}
