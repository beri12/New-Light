# Architecture

## Shape

A modular monolith. One NestJS process serves the whole API; the modules inside it are separated by
domain and talk to each other through services, not through the database. Extracting a module into
its own service later means replacing those service calls with a client, which is a contained change.

Microservices were considered and rejected for now: a new marketplace has no traffic to shard, and
four payment providers plus a booking engine are already enough moving parts.

```
Next.js (SSR + client)  ->  NestJS REST API  ->  PostgreSQL
                                |                   ^
                                +-> Redis / BullMQ --+
                                +-> S3 storage
                                +-> Payment providers (webhooks back in)
```

## Modules

| Module | Responsibility |
| --- | --- |
| `auth` | Registration, login, refresh rotation, password reset, JWT strategy, guards |
| `users` | Profile, preferences, wishlist |
| `destinations` | Search, filters, season matching, map markers, guides |
| `tours` | Search, sorting, departures, availability calendar |
| `hotels`, `vehicles`, `experiences`, `events` | The rest of the catalogue, read side |
| `coupons` | Validation rules shared by quote and booking |
| `bookings` | Quote, create with stock held, cancel, mark paid, release expired holds |
| `payments` | Provider adapters, checkout creation, webhook verification, refund decisions |
| `vendors` | Partner application, approval, commissions, earnings, payouts |
| `reviews` | Submission by travellers who travelled, moderation, rating rollup |
| `notifications` | In-app writes, queued email and SMS |
| `reports` | Revenue, conversion, top destinations, vendor earnings |
| `ai` | Itinerary planning from inventory, natural language search |
| `common` | Money helpers, pagination, audit log, error filter, decorators |

## Data flow for a booking

1. `POST /bookings/quote` prices a basket and takes no stock.
2. `POST /bookings` opens a serializable transaction. For each line it prices the item and takes the
   stock with a conditional update, so capacity is checked at write time. The booking is created
   `PENDING` with `holdExpiresAt` 30 minutes out.
3. `POST /payments/bookings/:reference/checkout` creates a `Payment` and returns the provider's
   checkout URL. The amount comes from the booking, never from the request.
4. The traveller pays at the provider.
5. The provider calls `POST /payments/webhook/:provider`. The adapter verifies the signature over the
   raw body. The raw event is written to `payment_transactions`, unique on `(provider, eventId)`.
6. If the amount matches, `BookingsService.markPaid` converts held seats into booked seats, writes an
   invoice, and issues a voucher when the booking is fully paid.
7. If nothing arrives, the cron sweep releases the hold and marks the booking `EXPIRED`.

## Decisions worth knowing

**Decimal everywhere.** Money is `Decimal(12, 2)` in Postgres and `Prisma.Decimal` in services.
`common/money.ts` is the only place that does arithmetic on it. Nothing converts money to a JS
number, and the API sends decimal strings.

**Snapshots on booking items.** `BookingItem` stores the title and unit price at booking time, so a
later price or name change does not rewrite a traveller's history or an invoice.

**Commission at booking time.** The rate is resolved per vendor and product type when the item is
priced, then stored on the item with the commission and vendor amounts. Payouts sum stored values
rather than recomputing against today's rate.

**Holds, not reservations.** `seatsHeld` and `seatsBooked` are separate counters. A hold is released
by cancellation or by expiry; only a verified payment moves a hold into `seatsBooked`.

**Soft deletion where restoring matters.** Users, vendors, destinations, tours, hotels, vehicles and
experiences carry `deletedAt` and every read filters on it. Bookings and payments are never deleted.

**Audit log is append only.** `AuditService` never throws into the action it records: a failed log
line must not fail a refund.

**The assistant may not invent.** It queries real tours, departures and prices, and the model, when
configured, is given those facts and told to write prose around them. Without a key the plan still
returns, without narration.

## Scaling notes

- Reads scale first: destination and tour lists are the hot paths and are cacheable per filter set.
- `tour_departures` and `hotel_room_availability` are the contended rows. Serializable transactions
  on them are correct but will retry under load, so keep those transactions short.
- The cron sweep is a net, not the mechanism: per-booking BullMQ timers are the next step.
- Webhook handling is idempotent, so providers can be allowed to retry freely.
