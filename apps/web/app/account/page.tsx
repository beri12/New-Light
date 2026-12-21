'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, ApiError, type AccountSummary } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/format';
import { clearTokens, getAccessToken } from '@/lib/session';
import type { BookingDto, Paginated } from '@selam/shared-types';

export default function AccountPage() {
  const router = useRouter();
  const [account, setAccount] = useState<AccountSummary | null>(null);
  const [bookings, setBookings] = useState<BookingDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      router.push('/login?next=/account');
      return;
    }

    void (async () => {
      try {
        const [me, mine] = await Promise.all([
          api.auth.me(token),
          api.bookings.mine(token) as Promise<Paginated<BookingDto>>,
        ]);
        setAccount(me);
        setBookings(mine.data);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Could not load your account');
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  function signOut() {
    clearTokens();
    router.push('/');
  }

  if (loading) {
    return (
      <div className="container-page py-32">
        <p className="text-sm text-muted">Loading your trips...</p>
      </div>
    );
  }

  const upcoming = bookings.filter(
    (booking) => !['CANCELLED', 'EXPIRED', 'COMPLETED'].includes(booking.status),
  );

  return (
    <div className="bg-sand pb-24 pt-28">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[2.2rem] text-ink">
              Selam{account?.profile ? `, ${account.profile.firstName}` : ''}
            </h1>
            <p className="mt-2 text-[0.95rem] text-muted">
              {upcoming.length} active {upcoming.length === 1 ? 'booking' : 'bookings'}
            </p>
          </div>
          <button type="button" onClick={signOut} className="text-sm text-forest underline">
            Sign out
          </button>
        </div>

        {error ? (
          <p role="alert" className="mt-6 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        {bookings.length === 0 ? (
          <div className="mt-10 rounded-[16px] border border-dashed border-line bg-white/70 p-10 text-center">
            <p className="text-sm text-muted">
              No bookings yet.{' '}
              <Link href="/tours" className="text-forest underline">
                Browse tours
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="mt-8 flex flex-col gap-4">
            {bookings.map((booking) => {
              const outstanding = Number(booking.grandTotal) - Number(booking.amountPaid);
              return (
                <div key={booking.id} className="rounded-[16px] border border-line bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs tracking-[0.14em] text-muted">{booking.reference}</p>
                      <h2 className="mt-1.5 text-xl text-ink">
                        {booking.items[0]?.title ?? 'Booking'}
                      </h2>
                      <p className="mt-1.5 text-sm text-muted">
                        {booking.items[0]?.startDate
                          ? formatDate(booking.items[0].startDate)
                          : 'Dates to confirm'}{' '}
                        · {booking.status.toLowerCase().replace('_', ' ')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-[family-name:var(--font-display)] text-xl text-ink">
                        {formatMoney(booking.grandTotal, booking.currency)}
                      </p>
                      {outstanding > 0 ? (
                        <p className="mt-1 text-sm text-gold-ink">
                          {formatMoney(outstanding, booking.currency)} outstanding
                        </p>
                      ) : (
                        <p className="mt-1 text-sm text-forest">Paid in full</p>
                      )}
                    </div>
                  </div>

                  {outstanding > 0 && !['CANCELLED', 'EXPIRED'].includes(booking.status) ? (
                    <Link
                      href={`/booking/${booking.reference}`}
                      className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-forest px-5 text-sm font-semibold text-ivory"
                    >
                      Pay now
                    </Link>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
