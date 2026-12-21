'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { api, ApiError, type DepartureSummary } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/format';
import { getAccessToken } from '@/lib/session';

interface BookingPanelProps {
  slug: string;
  basePrice: string;
  childPrice: string | null;
  currency: string;
  minParticipants: number;
  maxParticipants: number;
  departures: DepartureSummary[];
  cancellationPolicy: string;
}

/**
 * The booking panel. Prices shown here are the server's own numbers, and the
 * total the traveller pays is recalculated by the API when the booking is
 * created: this panel never decides what anything costs.
 */
export function BookingPanel({
  slug,
  basePrice,
  childPrice,
  currency,
  minParticipants,
  maxParticipants,
  departures,
  cancellationPolicy,
}: BookingPanelProps) {
  const router = useRouter();
  const bookable = departures.filter((departure) => departure.seatsAvailable > 0);

  const [departureId, setDepartureId] = useState(bookable[0]?.id ?? '');
  const [adults, setAdults] = useState(Math.max(1, minParticipants));
  const [children, setChildren] = useState(0);
  const [payDeposit, setPayDeposit] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const departure = useMemo(
    () => bookable.find((candidate) => candidate.id === departureId) ?? bookable[0],
    [bookable, departureId],
  );

  const unitPrice = departure?.price ?? basePrice;
  const estimate = useMemo(() => {
    const adultTotal = Number(unitPrice) * adults;
    const childTotal = Number(childPrice ?? unitPrice) * children;
    return adultTotal + childTotal;
  }, [adults, children, childPrice, unitPrice]);

  const travellers = adults + children;
  const overCapacity = departure ? travellers > departure.seatsAvailable : false;
  const underMinimum = travellers < minParticipants;

  async function reserve() {
    setError(null);

    const token = getAccessToken();
    if (!token) {
      router.push(`/login?next=/tours/${slug}`);
      return;
    }
    if (!departure) {
      setError('Choose a departure first');
      return;
    }

    setSubmitting(true);
    try {
      const booking = await api.bookings.create(
        {
          items: [
            {
              productType: 'TOUR',
              tourDepartureId: departure.id,
              adults,
              children,
              quantity: 1,
            },
          ],
          payDepositOnly: payDeposit,
        },
        token,
      );
      router.push(`/booking/${booking.reference}`);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not reserve those seats, please try again',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-[18px] border border-[#dcd6c6] bg-white p-5.5 shadow-[0_16px_40px_rgba(11,43,32,0.08)]">
        <p className="text-sm text-muted">From</p>
        <p className="mt-1 mb-4.5">
          <strong className="font-[family-name:var(--font-display)] text-[2.25rem] text-ink">
            {formatMoney(unitPrice, currency)}
          </strong>{' '}
          <span className="text-sm text-muted">per person</span>
        </p>

        <label htmlFor="departure" className="label-eyebrow mb-1.5 block">
          DEPARTURE
        </label>
        <select
          id="departure"
          className="field mb-3.5"
          value={departureId}
          onChange={(event) => setDepartureId(event.target.value)}
          disabled={bookable.length === 0}
        >
          {bookable.length === 0 ? (
            <option value="">No dates on sale</option>
          ) : (
            bookable.map((option) => (
              <option key={option.id} value={option.id}>
                {formatDate(option.startDate)} · {option.seatsAvailable} seats
                {option.isFestival ? ' · festival' : ''}
              </option>
            ))
          )}
        </select>

        <div className="mb-4 flex gap-2.5">
          <div className="min-w-0 flex-1">
            <label htmlFor="adults" className="label-eyebrow mb-1.5 block">
              ADULTS
            </label>
            <input
              id="adults"
              type="number"
              min={1}
              max={maxParticipants}
              className="field"
              value={adults}
              onChange={(event) => setAdults(Math.max(1, Number(event.target.value)))}
            />
          </div>
          <div className="min-w-0 flex-1">
            <label htmlFor="children" className="label-eyebrow mb-1.5 block">
              CHILDREN
            </label>
            <input
              id="children"
              type="number"
              min={0}
              max={maxParticipants}
              className="field"
              value={children}
              onChange={(event) => setChildren(Math.max(0, Number(event.target.value)))}
            />
          </div>
        </div>

        <div className="border-t border-line pt-3.5">
          <Row label={`${adults} adults`} value={formatMoney(Number(unitPrice) * adults, currency)} />
          {children > 0 ? (
            <Row
              label={`${children} children`}
              value={formatMoney(Number(childPrice ?? unitPrice) * children, currency)}
            />
          ) : null}
          <div className="mt-2 flex justify-between border-t border-line pt-3 text-base font-semibold text-ink">
            <span>Estimated total</span>
            <span>{formatMoney(estimate, currency)}</span>
          </div>
          <p className="mt-2 text-xs text-muted">
            The API confirms the final total, including any group discount, when you reserve.
          </p>
        </div>

        <label className="mt-4 flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-0.5 size-4.5 accent-[#174d35]"
            checked={payDeposit}
            onChange={(event) => setPayDeposit(event.target.checked)}
          />
          <span>Pay a 30 percent deposit now, balance 30 days before departure</span>
        </label>

        {underMinimum ? (
          <p role="alert" className="mt-3 text-sm text-gold-ink">
            This tour needs at least {minParticipants} travellers.
          </p>
        ) : null}
        {overCapacity ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            Only {departure?.seatsAvailable} seats are left on that date.
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        <button
          type="button"
          onClick={reserve}
          disabled={submitting || bookable.length === 0 || overCapacity || underMinimum}
          className="mt-4 flex min-h-12 w-full items-center justify-center rounded-xl bg-forest text-base font-semibold text-ivory disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Holding your seats...' : 'Reserve this departure'}
        </button>

        <p className="mt-3.5 text-xs leading-relaxed text-muted">{cancellationPolicy}</p>
      </div>

      <div className="rounded-[16px] bg-sand p-5">
        <p className="label-eyebrow mb-3">PAY WITH</p>
        <p className="text-sm leading-relaxed text-[#37473e]">
          Telebirr, Chapa, Visa and Mastercard, PayPal. Prices shown in {currency}, charged in ETB
          where required.
        </p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-1.5 text-sm text-[#37473e]">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
