'use client';

import { validateEnquiry } from '@selam/content/enquiry';
import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { FieldErrors } from './fields';

export interface EnquiryResult {
  reference: string;
  email: string;
}

/**
 * Reads a form, validates it with the same schema the API uses, posts it and
 * reports the reference. Numbers and checkboxes are coerced from FormData.
 */
export function useEnquiry(kind: 'TOUR' | 'HOTEL' | 'FLIGHT' | 'CONTACT') {
  const locale = useLocale();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'error' | 'rateLimited'>('idle');
  const [result, setResult] = useState<EnquiryResult | null>(null);

  async function submit(form: HTMLFormElement, extra: Record<string, unknown> = {}) {
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, unknown>;
    const payload = { ...data, ...extra, kind, locale, consent: data.consent === 'on' };
    const checked = validateEnquiry(payload);
    if (!checked.ok) {
      setErrors(checked.errors);
      const first = Object.keys(checked.errors)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setStatus('sending');
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(checked.data),
      });
      if (response.status === 429) {
        setStatus('rateLimited');
        return;
      }
      const body = (await response.json().catch(() => ({}))) as { reference?: string; errors?: Record<string, string> };
      if (response.status === 400 && body.errors) {
        setErrors(body.errors);
        setStatus('idle');
        return;
      }
      if (!response.ok || !body.reference) throw new Error(String(response.status));
      setResult({ reference: body.reference, email: String(checked.data.email) });
      setStatus('idle');
    } catch {
      setStatus('error');
    }
  }

  return { errors, status, result, submit, reset: () => setResult(null) };
}
