'use client';

import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/format';
import { getAccessToken } from '@/lib/session';
import type { BookingDto } from '@selam/shared-types';

const PROVIDER_LABELS: Record<string, string> = {
  TELEBIRR: 'Telebirr',
  CHAPA: 'Chapa',
  STRIPE: 'Card',
  PAYPAL: 'PayPal',
};

/**
 * Checkout. The booking already exists and its seats are held, so this page
 * only collects the payment method and sends the traveller to the provider.
 * Nothing here marks anything paid: that is the webhook's job.
 */
export default function CheckoutPage() {
  const params = useParams<{ reference: string }>();
  const router = useRouter();
  const reference = params.reference;

  const [booking, setBooking] = useState<BookingDto | null>(null);
  const [providers, setProviders] = useState<string[]>([]);
  const [provider, setProvider] = useState<string>('');
  const [payDeposit, setPayDeposit] = useState(true);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      router.push(`/login?next=/booking/${reference}`);
      return;
    }
    try {
      const [bookingResult, providerResult] = await Promise.all([
        api.bookings.get(reference, token),
        api.payments.providers('ET'),
      ]);
      setBooking(bookingResult);
      setProviders(providerResult.providers);
      setProvider(providerResult.providers[0] ?? '');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load this booking');
    } finally {
      setLoading(false);
    }
  }, [reference, router]);

  useEffect(() => {
    void load();
  }, [load]);

  async function pay() {
    const token = getAccessToken();
    if (!token || !booking) return;
    if (!provider) {
      setError('Choose a payment method');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const checkout = await api.payments.checkout(booking.reference, { provider, payDeposit }, token);
      if (checkout.checkoutUrl) {
        window.location.href = checkout.checkoutUrl;
      } else {
        setError('That provider returned no checkout link. Try another method.');
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not start the payment');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="container-page py-32">
        <p className="text-sm text-muted">Loading your booking...</p>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="container-page py-32">
        <p role="alert" className="text-sm text-red-700">
          {error ?? 'Booking not found'}
        </p>
      </div>
    );
  }

  const due = payDeposit && booking.depositAmount ? booking.depositAmount : booking.grandTotal;
  const holdMinutesLeft = booking.holdExpiresAt
    ? Math.max(0, Math.round((new Date(booking.holdExpiresAt).getTime() - Date.now()) / 60000))
    : null;

  return (
    <div className="bg-sand pb-24 pt-28">
      <div className="container-page max-w-5xl">
        <ol className="mb-8 flex flex-wrap items-center gap-2.5 text-sm" aria-label="Checkout steps">
          <Step label="Tour and dates" done />
          <Step label="Travellers" done />
          <Step label="Review and pay" current />
          <Step label="Confirmation" />
        </ol>

        <h1 className="mb-7 text-[2.4rem] text-ink">Review and pay</h1>

        {holdMinutesLeft !== null ? (
          <p className="mb-6 rounded-xl bg-white px-4 py-3 text-sm text-gold-ink">
            Your seats are held for another {holdMinutesLeft} minutes.
          </p>
        ) : null}

        <div className="flex flex-wrap items-start gap-7">
          <div className="min-w-0 flex-[999_1_480px] rounded-[16px] border border-line bg-white p-6">
            <h2 className="mb-4 text-xl text-ink">What you are booking</h2>
            {booking.items.map((item) => (
              <div key={item.id} className="border-b border-line py-3 last:border-0">
                <p className="font-medium">{item.title}</p>
                <p className="mt-1 text-sm text-muted">
                  {item.startDate ? formatDate(item.startDate) : 'Dates to confirm'} ·{' '}
                  {item.adults} adults
                  {item.children > 0 ? `, ${item.children} children` : ''}
                </p>
              </div>
            ))}

            <h2 className="mb-4 mt-8 text-xl text-ink">How much to pay now</h2>
            <label className="mb-3 flex items-start gap-3.5 rounded-xl border-2 border-forest p-4">
              <input
                type="radio"
                name="amount"
                className="mt-0.5 size-5 accent-[#174d35]"
                checked={payDeposit}
                onChange={() => setPayDeposit(true)}
                disabled={!booking.depositAmount}
              />
              <span>
                <span className="block font-semibold text-ink">
                  Deposit {formatMoney(booking.depositAmount ?? booking.grandTotal, booking.currency)}
                </span>
                <span className="mt-1 block text-sm text-muted">
                  Balance due{' '}
                  {booking.balanceDueAt ? formatDate(booking.balanceDueAt) : 'before departure'}.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3.5 rounded-xl border border-line p-4">
              <input
                type="radio"
                name="amount"
                className="mt-0.5 size-5 accent-[#174d35]"
                checked={!payDeposit}
                onChange={() => setPayDeposit(false)}
              />
              <span>
                <span className="block font-semibold text-ink">
                  Pay in full {formatMoney(booking.grandTotal, booking.currency)}
                </span>
                <span className="mt-1 block text-sm text-muted">
                  Nothing further to pay before you travel.
                </span>
              </span>
            </label>

            <h2 className="mb-4 mt-8 text-xl text-ink">Payment method</h2>
            {providers.length === 0 ? (
              <p className="rounded-xl bg-sand p-4 text-sm text-muted">
                No payment provider is configured on this deployment. Add provider keys to the API
                environment, see docs/DEPLOYMENT.md.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {providers.map((option) => (
                  <label
                    key={option}
                    className={`flex min-h-11 items-center gap-3 rounded-xl p-4 ${
                      provider === option ? 'border-2 border-forest' : 'border border-line'
                    }`}
                  >
                    <input
                      type="radio"
                      name="provider"
                      className="size-5 accent-[#174d35]"
                      checked={provider === option}
                      onChange={() => setProvider(option)}
                    />
                    <span className="font-semibold text-ink">
                      {PROVIDER_LABELS[option] ?? option}
                    </span>
                  </label>
                ))}
              </div>
            )}

            <label className="mt-7 flex items-start gap-3 text-sm leading-relaxed text-[#37473e]">
              <input
                type="checkbox"
                className="mt-0.5 size-4.5 accent-[#174d35]"
                checked={agreed}
                onChange={(event) => setAgreed(event.target.checked)}
              />
              <span>
                I have read the cancellation and refund policy for this departure and the terms of
                booking.
              </span>
            </label>
          </div>

          <aside className="min-w-0 flex-[1_1_300px] rounded-[18px] border border-[#dcd6c6] bg-white p-5.5">
            <p className="label-eyebrow mb-3">SUMMARY</p>
            <SummaryRow label="Subtotal" value={formatMoney(booking.subtotal, booking.currency)} />
            {Number(booking.discountTotal) > 0 ? (
              <SummaryRow
                label="Discount"
                value={`-${formatMoney(booking.discountTotal, booking.currency)}`}
              />
            ) : null}
            {Number(booking.taxTotal) > 0 ? (
              <SummaryRow label="Taxes" value={formatMoney(booking.taxTotal, booking.currency)} />
            ) : null}
            <div className="mt-3 flex justify-between border-t border-line pt-3 text-[1.05rem] font-semibold text-ink">
              <span>Total</span>
              <span>{formatMoney(booking.grandTotal, booking.currency)}</span>
            </div>
            <div className="mt-1 flex justify-between text-sm font-semibold text-gold-ink">
              <span>Due today</span>
              <span>{formatMoney(due, booking.currency)}</span>
            </div>
            {Number(booking.amountPaid) > 0 ? (
              <p className="mt-2 text-xs text-muted">
                Already paid: {formatMoney(booking.amountPaid, booking.currency)}
              </p>
            ) : null}

            {error ? (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {error}
              </p>
            ) : null}

            <button
              type="button"
              onClick={pay}
              disabled={submitting || !agreed || providers.length === 0}
              className="mt-5 flex min-h-12.5 w-full items-center justify-center rounded-xl bg-forest font-semibold text-ivory disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? 'Opening the provider...'
                : `Pay ${formatMoney(due, booking.currency)}`}
            </button>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Card details are handled by the provider. Selam Voyages never stores them.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Step({ label, done, current }: { label: string; done?: boolean; current?: boolean }) {
  return (
    <li className="flex items-center gap-2">
      <span
        className={`inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold ${
          done
            ? 'bg-forest text-ivory'
            : current
              ? 'bg-gold text-charcoal'
              : 'bg-[#e2dccb] text-muted'
        }`}
        aria-hidden="true"
      >
        {done ? '✓' : ''}
      </span>
      <span className={current ? 'font-semibold text-ink' : 'text-muted'}>{label}</span>
    </li>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-1.5 text-sm text-[#37473e]">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
