'use client';

import { Loader2, Send } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { FieldError, Honeypot, TextField, type FieldErrors } from './fields';

/** Name, email, phone and country: the same four on every enquiry form. */
export function PersonFields({ errors }: { errors: FieldErrors }) {
  const t = useTranslations('form');
  return (
    <>
      <TextField name="fullName" label={t('fullName')} required autoComplete="name" error={errors.fullName} limits={{ max: 120 }} />
      <TextField name="email" type="email" label={t('email')} required autoComplete="email" error={errors.email} dir="ltr" />
      <TextField name="phone" type="tel" label={t('phone')} autoComplete="tel" error={errors.phone} dir="ltr" placeholder="+251 …" />
      <TextField name="country" label={t('country')} autoComplete="country-name" error={errors.country} limits={{ max: 80 }} />
    </>
  );
}

export function ConsentAndSubmit({
  errors,
  status,
  submitLabel,
}: {
  errors: FieldErrors;
  status: 'idle' | 'sending' | 'error' | 'rateLimited';
  submitLabel?: string;
}) {
  const t = useTranslations('form');
  return (
    <div className="sm:col-span-2">
      <Honeypot />
      <label className="flex items-start gap-3 text-sm text-[#33443a]">
        <input
          type="checkbox"
          name="consent"
          className="mt-0.5 size-5 shrink-0 accent-[#174d35]"
          aria-invalid={Boolean(errors.consent)}
          aria-describedby={errors.consent ? 'f-consent-error' : undefined}
        />
        <span>{t('consent')}</span>
      </label>
      <FieldError id="f-consent-error" error={errors.consent} />
      <p className="mt-2 text-xs text-muted">{t('privacyNote')}</p>
      {status === 'error' || status === 'rateLimited' ? (
        <p role="alert" className="mt-4 rounded-xl bg-[#fbe9e7] px-4 py-3 text-sm text-[#8c1d18]">
          {status === 'rateLimited' ? t('rateLimited') : t('error')}
        </p>
      ) : null}
      <button type="submit" disabled={status === 'sending'} className="btn btn-forest mt-6 w-full sm:w-auto">
        {status === 'sending' ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Send className="rtl-flip size-4" aria-hidden="true" />}
        {status === 'sending' ? t('sending') : submitLabel ?? t('submit')}
      </button>
    </div>
  );
}
