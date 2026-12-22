'use client';

import type { BookingDto } from '@selam/shared-types';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Link, useRouter } from '@/i18n/navigation';
import { api, type AccountSummary } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/format';
import { clearTokens, getAccessToken } from '@/lib/session';

const CLOSED = ['CANCELLED', 'EXPIRED', 'COMPLETED'];

export default function AccountPage() {
  const t = useTranslations('account');
  const locale = useLocale();
  const router = useRouter();
  const [account, setAccount] = useState<AccountSummary | null>(null);
  const [bookings, setBookings] = useState<BookingDto[]>([]);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      router.push('/login?next=/account');
      return;
    }
    void (async () => {
      try {
        const [me, mine] = await Promise.all([api.auth.me(token), api.bookings.mine(token)]);
        setAccount(me);
        setBookings(mine.data);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  if (loading) {
    return (
      <div className="container-page pb-24 pt-40">
        <p className="text-sm text-muted">{t('loadingAccount')}</p>
      </div>
    );
  }

  const upcoming = bookings.filter((booking) => !CLOSED.includes(booking.status));
  const past = bookings.filter((booking) => CLOSED.includes(booking.status));

  return (
    <div className="bg-ivory pb-24 pt-40">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="display-md text-ink">{t('accountTitle', { name: account?.profile?.firstName ?? '' })}</h1>
            <p className="mt-2 text-muted">
              {t('accountBody')} · {t('activeBookings', { count: upcoming.length })}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              clearTokens();
              router.push('/');
            }}
            className="link-underline text-sm text-forest"
          >
            {t('signOut')}
          </button>
        </div>

        {error ? (
          <p role="alert" className="mt-6 text-sm text-red-700">
            {t('accountError')}
          </p>
        ) : null}

        {bookings.length === 0 ? (
          <div className="mt-10 rounded-[var(--radius-card)] border border-dashed border-line bg-white p-10 text-center">
            <p className="text-muted">{t('noBookings')}</p>
            <Link href="/tours" className="btn btn-forest mt-5">
              {t('browseTours')}
            </Link>
          </div>
        ) : (
          [
            { title: t('upcoming'), items: upcoming },
            { title: t('past'), items: past },
          ]
            .filter((group) => group.items.length > 0)
            .map((group) => (
              <section key={group.title} className="mt-12">
                <h2 className="eyebrow mb-4">{group.title}</h2>
                <div className="flex flex-col gap-4">
                  {group.items.map((booking) => {
                    const outstanding = Number(booking.grandTotal) - Number(booking.amountPaid);
                    const first = booking.items[0];
                    return (
                      <article key={booking.id} className="rounded-[var(--radius-card)] border border-line bg-white p-6">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="text-xs tracking-[0.14em] text-muted">
                              {t('reference')}: {booking.reference}
                            </p>
                            <h3 className="mt-1.5 text-xl text-ink">{first?.title}</h3>
                            <p className="mt-1.5 text-sm text-muted">
                              {first?.startDate ? formatDate(first.startDate, locale) : t('datesToConfirm')} ·{' '}
                              {t(`statusLabels.${booking.status}`)}
                            </p>
                          </div>
                          <div className="text-end">
                            <p className="font-display text-xl text-ink">{formatMoney(booking.grandTotal, booking.currency, locale)}</p>
                            <p className={`mt-1 text-sm ${outstanding > 0 ? 'text-gold-ink' : 'text-forest'}`}>
                              {outstanding > 0
                                ? t('outstanding', { amount: formatMoney(outstanding, booking.currency, locale) })
                                : t('paidInFull')}
                            </p>
                          </div>
                        </div>
                        {outstanding > 0 && !['CANCELLED', 'EXPIRED'].includes(booking.status) ? (
                          <Link href={`/booking/${booking.reference}`} className="btn btn-forest mt-5">
                            {t('pay')}
                          </Link>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              </section>
            ))
        )}
      </div>
    </div>
  );
}
