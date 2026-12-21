# Selam Voyages

A travel agency and tourism booking platform for Ethiopia: destinations, tours, hotels, vehicles,
experiences and festival tickets, with a booking engine, a multi-vendor marketplace, an
administration back office and a travel assistant that plans from real inventory.

This repository is **Phase 1 of the build**: the monorepo, the full data model, a working NestJS API
(auth, catalogue, bookings, payments, partners, reports) and a Next.js front end carrying the
design. What is still open is listed under [Status](#status).

## Stack

| Layer | Choice |
| --- | --- |
| Front end | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| API | NestJS 12, modular monolith, REST, Swagger, Socket.IO |
| Data | PostgreSQL 17, Prisma 7, Redis, BullMQ |
| Payments | Telebirr, Chapa, Stripe, PayPal, one adapter each |
| Infrastructure | Docker Compose, Nginx, S3 compatible storage, GitHub Actions |

A modular monolith, not microservices: the NestJS modules are cleanly separated so a module can be
extracted later, but a new marketplace does not need the operational cost of services yet.

## Layout

```
travel-platform/
  apps/
    api/                 NestJS API
      prisma/            schema.prisma, seed.ts, migrations
      src/
        auth/            JWT, refresh rotation, RBAC
        bookings/        booking engine, availability locking, holds
        payments/        provider adapters and webhook handling
        destinations/    search, filters, map markers
        tours/           search, departures, availability calendar
        hotels/ vehicles/ experiences/ events/
        vendors/         partner onboarding, earnings, payouts
        reviews/ coupons/ notifications/ reports/ ai/
        common/          money, pagination, audit log, error filter
    web/                 Next.js front end
      app/               routes
      components/        layout, home, tours, ui
      lib/               API client, formatting, session
  packages/
    shared-types/        types shared by API and web
  infrastructure/
    docker/              Compose file and two Dockerfiles
    nginx/               reverse proxy config
  docs/                  architecture, API, deployment, security, testing
```

## Running it

Requirements: Node 22+, Docker, npm 10+.

```bash
cp .env.example .env
# Set JWT_ACCESS_SECRET and JWT_REFRESH_SECRET to two different values:
#   openssl rand -base64 48
npm install
npm run docker:up          # postgres, redis, minio
npm run db:generate        # Prisma client
npm run db:migrate         # creates the schema
npm run db:seed            # sample Ethiopian inventory
npm run dev                # API on :4000, web on :3000
```

- Web: http://localhost:3000
- API: http://localhost:4000/api
- Swagger: http://localhost:4000/docs
- Health: http://localhost:4000/api/health

### Seeded accounts

All with password `ChangeMe123!`, all sample records:

| Email | Role |
| --- | --- |
| admin@selamvoyages.test | Super administrator |
| finance@selamvoyages.test | Finance manager |
| partner@selamvoyages.test | Partner (approved tour operator) |
| traveller@selamvoyages.test | Customer |

The seed writes a `seed.sample` row into `settings`, so an environment still holding sample
inventory can be told apart from a live one. Never run `db:seed` against production.

## How the money-critical parts work

These are the parts worth reading before changing anything.

**Availability cannot be oversold.** `BookingsService.create` runs in one serializable transaction.
Capacity is re-checked inside the write itself, not before it:

```ts
const taken = await tx.tourDeparture.updateMany({
  where: { id, seatsTotal: { gte: seatsBooked + seatsHeld + travellers } },
  data: { seatsHeld: { increment: travellers } },
});
if (taken.count === 0) throw new ConflictException('Not enough seats left');
```

Two travellers racing for the last seat means one of the updates matches zero rows and that booking
fails, rather than both succeeding against a value read a moment earlier.

**Seats are held, not sold, until payment lands.** A new booking holds its stock for 30 minutes
(`holdExpiresAt`). A cron sweep releases holds that ran out and marks the booking `EXPIRED`.

**Nothing is marked paid from the browser.** `POST /payments/bookings/:reference/checkout` creates a
`Payment` row and returns the provider's checkout URL. The booking is only settled when the
provider's webhook arrives, its signature verifies inside the adapter, the raw event is recorded,
and the amount matches what the booking expects. A mismatch is logged and left for a human.

**A replayed webhook does nothing.** `payment_transactions` has a unique index on
`(provider, eventId)`. A duplicate insert is caught and the request is acknowledged without paying
twice.

**Money is Decimal end to end.** `Decimal(12, 2)` in Postgres, `Prisma.Decimal` in the service layer,
decimal strings over the wire. No floats, anywhere.

**Every operator action is logged.** `AuditService.record` writes actor, action, entity, before and
after for approvals, refunds, payouts and cancellations.

## Payment providers

Each provider is one adapter behind `PaymentAdapter`. A provider with no credentials reports
`isConfigured(): false` and is simply not offered, so a deployment can run with any subset.

| Provider | Checkout | Webhook verification |
| --- | --- | --- |
| Stripe | Checkout Session | `stripe.webhooks.constructEvent` over the raw body |
| PayPal | Orders v2 | `/v1/notifications/verify-webhook-signature` |
| Chapa | Hosted checkout | HMAC SHA256 over the raw body, then server-side `transaction/verify` |
| Telebirr | H5 pre-order | RSA SHA256 over the sorted parameters, with Telebirr's public key |

Telebirr and Chapa are gated to Ethiopia in `PROVIDER_COUNTRIES`. Telebirr's request shape differs
between merchant packs: check `telebirr.adapter.ts` against your own onboarding documents before
going live.

## Roles

`SUPER_ADMIN`, `ADMIN`, `BOOKING_MANAGER`, `CONTENT_MANAGER`, `FINANCE_MANAGER`, `VENDOR`,
`CUSTOMER`, `TOUR_GUIDE`. Routes declare what they need with `@Roles(...)`; `SUPER_ADMIN` passes any
role check. Permissions are seeded as rows too, for finer checks later.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | API and web together |
| `npm run build` | Build shared types, API and web |
| `npm test` | Unit tests |
| `npm run db:generate` | Prisma client |
| `npm run db:migrate` | Create and apply a migration |
| `npm run db:seed` | Sample inventory |
| `npm run db:reset` | Drop, migrate and reseed |
| `npm run docker:up` / `docker:down` | Local services |

## Status

Done in this phase:

- Full Prisma data model, 45 models, with indexes, soft deletion and decimal money
- Auth: registration, login, refresh rotation with reuse detection, password reset, RBAC
- Catalogue: destinations with map markers, tours with departures and a calendar, hotels with
  per-night availability, vehicles, experiences, events with tickets
- Booking engine: quote, create with stock held, cancel with refund request, expiry sweep
- Payments: four adapters, country gating, verified webhooks, refund decisions
- Partners: application, approval, commissions, earnings, payout requests
- Reports: revenue by month, top destinations, vendor earnings
- Travel assistant: plans from live inventory, optional OpenAI narration
- Front end: homepage, destinations, destination detail, tours, tour detail with booking panel,
  checkout, account, assistant, sitemap and robots
- Docker, Nginx, CI, documentation

Not done yet, in the order worth doing them:

1. **Migrations are not committed.** This workspace could not reach Prisma's engine downloads, so
   `prisma generate` and the first `migrate dev` have to be run on your machine. The schema itself is
   complete; run `npm run db:generate && npm run db:migrate` once and commit `prisma/migrations/`.
2. Vendor and admin product management (create and edit tours, rooms, vehicles) is read-only in the
   API so far: the dashboards exist as design, the write endpoints are the next piece.
3. Invoice and voucher PDFs: rows and QR payloads are created, the renderer is not wired.
4. Email and SMS: `NotificationsService` writes and queues, the transports are stubs.
5. BullMQ worker process for notifications, hold release and payout batches.
6. Multi-language: the schema carries `translations` and locale fields; the front end is English only.
7. Admin dashboard and vendor dashboard front ends, from the design canvas.
8. Playwright end-to-end tests for the booking flow.

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) - modules, data flow, decisions
- [docs/API.md](docs/API.md) - endpoints and the booking sequence
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) - environments, secrets, webhook setup
- [docs/SECURITY.md](docs/SECURITY.md) - what is in place and what to do before launch
- [docs/TESTING.md](docs/TESTING.md) - what is covered and how to run it

## Licence

Private. All rights reserved.
