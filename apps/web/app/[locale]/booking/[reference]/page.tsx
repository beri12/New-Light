'use client';

import type { BookingDto } from '@selam/shared-types';
import { Check } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from '@/i18n/navigation';
import { api } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/format';
import { getAccessToken } from '@/lib/session';

/** Provider brand names are proper nouns; only generic methods are translated. */
const BRANDS: Record<string, string> = { TELEBIRR: 'Telebirr', CHAPA: 'Chapa', PAYPAL: 'PayPal' };

/**
 * Checkout for an existing booking whose places are already held. This page
 * only collects the payment method and hands over to the provider; nothing
 * here marks a booking paid — the provider webhook does that.
 */
export default function CheckoutPage() {
  const t = useTranslations('account');
  const locale = useLocale();
  const { reference } = useParams<{ reference: string }>();
  const router = useRouter();

  const [booking, setBooking] = useState<BookingDto | null>(null);
  const [providers, setProviders] = useState<string[]>([]);
  const [provider, setProvider] = useState('');
  const [payDeposit, setPayDeposit] = useState(true);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const providerLabel = (key: string) =>
    BRANDS[key] ?? (key === 'STRIPE' ? t('card') : key === 'BANK_TRANSFER' ? t('bankTransfer') : key === 'CASH' ? t('cash') : key);
  const money = (value: string | number) => formatMoney(value, booking?.currency ?? 'USD', locale);

  const load = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      router.push(`/login?next=/booking/${reference}`);
      return;
    }
    try {
      const [found, available] = await Promise.all([api.bookings.get(reference, token), api.payments.providers('ET')]);
      setBooking(found);
      setProviders(available.providers);
      setProvider(available.providers[0] ?? '');
    } catch {
      setError(t('bookingNotFound'));
    } finally {
      setLoading(false);
    }
  }, [reference, router, t]);

  useEffect(() => {
    void load();
  }, [load]);

  async function pay() {
    const token = getAccessToken();
    if (!token || !booking) return;
    if (!provider) return setError(t('chooseProvider'));
    setSubmitting(true);
    setError(null);
    try {
      const checkout = await api.payments.checkout(booking.reference, { provider, payDeposit }, token);
      if (checkout.checkoutUrl) window.location.href = checkout.checkoutUrl;
      else setError(t('noCheckoutLink'));
    } catch {
      setError(t('paymentError'));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || !booking) {
    return (
      <div className="container-page pb-24 pt-40">
        <p role={booking ? undefined : 'alert'} className={`text-sm ${error ? 'text-red-700' : 'text-muted'}`}>
          {error ?? t('loadingAccount')}
        </p>
      </div>
    );
  }

  const due = payDeposit && booking.depositAmount ? booking.depositAmount : booking.grandTotal;
  const minutes = booking.holdExpiresAt
    ? Math.max(0, Math.round((new Date(booking.holdExpiresAt).getTime() - Date.now()) / 60000))
    : null;
  const steps = [t('stepTour'), t('stepTravellers'), t('stepPay'), t('stepConfirm')];

  return (
    <div className="bg-ivory pb-24 pt-36">
      <div className="container-page max-w-5xl">
        <ol className="mb-8 flex flex-wrap items-center gap-4 text-sm">
          {steps.map((label, index) => (
            <li key={label} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`inline-flex size-6 items-center justify-center rounded-full text-xs ${
                  index < 2 ? 'bg-forest text-ivory' : index === 2 ? 'bg-gold text-ink' : 'bg-sand text-muted'
                }`}
              >
                {index < 2 ? <Check className="size-3.5" /> : index + 1}
              </span>
              <span className={index === 2 ? 'font-semibold text-ink' : 'text-muted'} aria-current={index === 2 ? 'step' : undefined}>
                {label}
              </span>
            </li>
          ))}
        </ol>
        <h1 className="display-md mb-3 text-ink">{t('checkoutTitle')}</h1>
        <p className="mb-7 text-muted">{t('checkoutBody')}</p>
        {minutes !== null ? <p className="mb-6 rounded-xl bg-sand px-4 py-3 text-sm text-gold-ink">{t('heldMinutes', { minutes })}</p> : null}

        <div className="grid items-start gap-7 lg:grid-cols-[1fr_340px]">
          <div className="rounded-[var(--radius-card)] border border-line bg-white p-6">
            <h2 className="mb-4 text-xl text-ink">{t('whatBooking')}</h2>
            {booking.items.map((item) => (
              <div key={item.id} className="border-b border-line py-3 last:border-0">
                <p className="font-medium">{item.title}</p>
                <p className="mt-1 text-sm text-muted">
                  {item.startDate ? formatDate(item.startDate, locale) : t('datesToConfirm')} ·{' '}
                  {t('travellersLine', { adults: item.adults, children: item.children })}
                </p>
              </div>
            ))}

            <h2 className="mb-4 mt-8 text-xl text-ink">{t('howMuch')}</h2>
            <fieldset className="space-y-3">
              <legend className="sr-only">{t('howMuch')}</legend>
              {booking.depositAmount ? (
                <label className={`flex items-start gap-3.5 rounded-xl p-4 ${payDeposit ? 'border-2 border-forest' : 'border border-line'}`}>
                  <input type="radio" name="amount" className="mt-1 size-5 accent-[var(--color-forest)]" checked={payDeposit} onChange={() => setPayDeposit(true)} />
                  <span>
                    <span className="block font-semibold text-ink">{t('deposit', { amount: money(booking.depositAmount) })}</span>
                    <span className="mt-1 block text-sm text-muted">
                      {booking.balanceDueAt ? t('balanceDue', { date: formatDate(booking.balanceDueAt, locale) }) : t('balanceBeforeDeparture')}
                    </span>
                  </span>
                </label>
              ) : null}
              <label className={`flex items-start gap-3.5 rounded-xl p-4 ${!payDeposit || !booking.depositAmount ? 'border-2 border-forest' : 'border border-line'}`}>
                <input type="radio" name="amount" className="mt-1 size-5 accent-[var(--color-forest)]" checked={!payDeposit || !booking.depositAmount} onChange={() => setPayDeposit(false)} />
                <span>
                  <span className="block font-semibold text-ink">{t('payFull', { amount: money(booking.grandTotal) })}</span>
                  <span className="mt-1 block text-sm text-muted">{t('nothingFurther')}</span>
                </span>
              </label>
            </fieldset>

            <h2 className="mb-4 mt-8 text-xl text-ink">{t('payWith')}</h2>
            {providers.length === 0 ? (
              <p className="rounded-xl bg-sand p-4 text-sm text-muted">{t('noProviders')}</p>
            ) : (
              <fieldset className="grid gap-3 sm:grid-cols-2">
                <legend className="sr-only">{t('payWith')}</legend>
                {providers.map((option) => (
                  <label key={option} className={`flex min-h-11 items-center gap-3 rounded-xl p-4 ${provider === option ? 'border-2 border-forest' : 'border border-line'}`}>
                    <input type="radio" name="provider" className="size-5 accent-[var(--color-forest)]" checked={provider === option} onChange={() => setProvider(option)} />
                    <span className="font-semibold text-ink">{providerLabel(option)}</span>
                  </label>
                ))}
              </fieldset>
            )}

            <label className="mt-7 flex items-start gap-3 text-sm leading-relaxed text-muted">
              <input type="checkbox" className="mt-0.5 size-4 accent-[var(--color-forest)]" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              <span>{t('agree')}</span>
            </label>
          </div>

          <aside className="rounded-[var(--radius-card)] border border-line bg-white p-6 lg:sticky lg:top-28">
            <p className="eyebrow mb-3">{t('summary')}</p>
            <Row label={t('subtotal')} value={money(booking.subtotal)} />
            {Number(booking.discountTotal) > 0 ? <Row label={t('discount')} value={`−${money(booking.discountTotal)}`} /> : null}
            {Number(booking.taxTotal) > 0 ? <Row label={t('taxes')} value={money(booking.taxTotal)} /> : null}
            <div className="mt-3 flex justify-between border-t border-line pt-3 font-semibold text-ink">
              <span>{t('total')}</span>
              <span>{money(booking.grandTotal)}</span>
            </div>
            <div className="mt-1 flex justify-between text-sm font-semibold text-gold-ink">
              <span>{t('dueToday')}</span>
              <span>{money(due)}</span>
            </div>
            {Number(booking.amountPaid) > 0 ? <p className="mt-2 text-xs text-muted">{t('alreadyPaid', { amount: money(booking.amountPaid) })}</p> : null}
            {error ? (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {error}
              </p>
            ) : null}
            <button
              type="button"
              onClick={pay}
              disabled={submitting || !agreed || providers.length === 0}
              className="btn btn-forest mt-5 w-full justify-center disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? t('redirecting') : t('payAmount', { amount: money(due) })}
            </button>
            <p className="mt-3 text-xs leading-relaxed text-muted">{t('providerNote')}</p>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-1.5 text-sm text-muted">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
