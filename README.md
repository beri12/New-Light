# New Light Tour and Travel

A multilingual travel agency site for Ethiopia: twelve destinations, nine journeys, hotel and flight
enquiries, a journal, a gallery and an interactive map, in six languages, with an admin dashboard
that edits every piece of content in every language. Behind it sits the booking platform from the
first phase (catalogue, booking engine, payments, partners), described further down.

Nothing on the site pretends to be live. Hotels and flights are enquiry forms, not availability
searches; tour prices are "from" prices confirmed in writing; there are no invented reviews or
ratings (testimonials appear only once staff add and publish real ones).

## Stack

| Layer | Choice |
| --- | --- |
| Front end | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, next-intl 4 |
| Motion | Framer Motion, GSAP ScrollTrigger, Lenis smooth scrolling, all off under reduced motion |
| API | NestJS 12, modular monolith, REST, Swagger |
| Data | PostgreSQL 16+, Prisma 7 (driver adapter), Redis and BullMQ for queued work |
| Content | `packages/content`: the starter text for all six languages, seeded into Postgres |
| Infrastructure | Docker Compose, Nginx, S3 compatible storage, GitHub Actions |

## Languages

English (`/en`), Amharic (`/am`), Afaan Oromoo (`/om`), Arabic (`/ar`, right to left), Spanish
(`/es`) and French (`/fr`). The choice is remembered in a cookie; `/` redirects to it, or to the
browser's language.

- **Interface text** lives in `apps/web/messages/<locale>.json`, one file per language with the same
  keys. Components never contain English; a missing key shows the key path, never English.
- **Content** (destinations, journeys, journal posts, FAQs, gallery captions, inclusions, the
  cancellation policy, the office address) is stored per record in a `translations` JSON column and
  edited in the admin dashboard, one tab per language. If a field has no translation yet, the API
  returns the English text with `fallback: true`, and destination, journey and journal pages show
  a note that some of the page is in English, so a missing translation is visible, never silent.
- **Formatting**: dates, numbers and prices use each language's conventions with Western digits.
  Amharic and Oromo dates are built from CLDR month names in code, because browsers ship incomplete
  data for them and would otherwise render differently from the server.
- **SEO per language**: localized titles and descriptions, `hreflang` alternates with `x-default`,
  canonical URLs, Open Graph locale, a sitemap listing every language, and JSON-LD (travel agency,
  destinations, journeys as tourist trips with offers, blog posts, FAQ page, breadcrumbs). Ratings
  appear in it only when approved reviews exist.

The starter translations were written for this project and are ready for review by native
speakers, Amharic and Afaan Oromoo first. `npm test -w @selam/content` checks that every language
has every field.

## Admin dashboard

`/admin`, signed in as a staff account. It manages destinations, journeys, journal posts, FAQs,
gallery, testimonials (draft until published), the media library, enquiries and their status
(Pending, Contacted, Confirmed, Cancelled, Completed, with notes and a history), customers,
site settings and an audit log of every change. The translations page shows coverage per language
and per item.

The WhatsApp number is set in **Settings**. Until it is, the floating WhatsApp button is hidden;
there is no default number. Messages are pre-filled in the visitor's language and name the page
they came from (a journey, a destination or an enquiry reference).

Edits publish straight away: after a save the API calls the web app's `/api/revalidate` with
`REVALIDATE_SECRET`, which refreshes the cached content. Without it, pages pick changes up within
60 seconds.

## Enquiries

Tour, hotel, flight and general enquiries are validated on the server, stored with a reference
such as `SV-7K2Q9M`, and confirmed on screen and by email in the visitor's language. Staff
addresses in `ENQUIRY_NOTIFY_EMAILS` (and the contact email from Settings) are notified. Without
`SMTP_HOST`, emails are written to the API log instead of sent. Submissions are rate limited per
IP, carry a honeypot field, and need consent.

## Layout

```
apps/
  api/                   NestJS API
    prisma/              schema.prisma, migrations, seed.ts, seed-content.ts
    src/
      content/           public, localized content endpoints
      enquiries/         enquiry intake, references, status
      admin/             dashboard endpoints and their validation schemas
      media/             uploads (type checked by content, size limited)
      mail/              email templates per language and SMTP transport
      auth/              JWT, refresh rotation, RBAC
      bookings/ payments/ tours/ destinations/ vendors/ ...   booking platform (phase 1)
  web/                   Next.js
    app/[locale]/        the public site, one route tree for every language
    app/admin/           the dashboard
    messages/            interface text, one JSON file per language
    components/          layout, home, motion, map, forms, admin, ui
    e2e/                 Playwright tests
packages/
  content/               starter content in six languages, locales, shared content types
  shared-types/          types shared by API and web
scripts/                 placeholder media generator
infrastructure/          Docker Compose, Dockerfiles, Nginx
docs/                    architecture, API, deployment, security, testing
```

## Running it

Requirements: Node 22+, npm 10+, Docker (or a local PostgreSQL).

```bash
cp .env.example .env
# Set JWT_ACCESS_SECRET and JWT_REFRESH_SECRET to two different values,
# and REVALIDATE_SECRET to a third:   openssl rand -base64 48
npm install
npm run docker:up          # postgres, redis, minio
npm run db:generate        # Prisma client
npm run db:migrate         # applies the committed migrations
npm run db:seed            # content in six languages, plus sample inventory
npm run dev                # API on :4000, web on :3000
```

- Site: http://localhost:3000 (redirects to a language)
- Admin: http://localhost:3000/admin
- API: http://localhost:4000/api, Swagger at http://localhost:4000/docs

`db:seed` refreshes the starter content. Do not re-run it over content edited in the dashboard:
it overwrites destinations, journeys, posts, FAQs and gallery text (site settings, including the
WhatsApp number, are only created, never overwritten). Never run it against production.

### Seeded accounts

All with password `ChangeMe123!`, all sample records:

| Email | Role |
| --- | --- |
| admin@selamvoyages.test | Super administrator |
| finance@selamvoyages.test | Finance manager |
| partner@selamvoyages.test | Partner (approved tour operator) |
| traveller@selamvoyages.test | Customer |

Change or remove them before going live.

### Environment variables worth knowing

All are listed with comments in `.env.example`. Only `NEXT_PUBLIC_*` values reach the browser;
everything else stays on the server.

| Variable | Purpose |
| --- | --- |
| `REVALIDATE_SECRET`, `WEB_INTERNAL_URL` | Instant publishing from the dashboard |
| `SMTP_*`, `MAIL_FROM`, `ENQUIRY_NOTIFY_EMAILS` | Enquiry emails |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 (loads only when set, IP anonymised) |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Google Search Console verification token |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap and Open Graph links |
| `UPLOAD_DIR`, `UPLOAD_MAX_IMAGE_MB`, `UPLOAD_MAX_VIDEO_MB` | Media library |
| `TRUST_PROXY` | Real client IPs for rate limiting behind a proxy |

## Media

The home page film (`film/ilkee.mp4`, `film/ilkee-mobile.mp4`, poster `photos/ilkee-poster.webp`) and six Oromia photographs
(`oromo-cultural-dress`, `highland-viewpoint`, `oromia-beadwork`, `oromia-winding-road`,
`oromia-olive-baboon`, `oromia-farmland-aerial`) are real media supplied by the operator, as are the photos of
Lalibela, the Simien Mountains, Dallol, Lake Tana, Gondar, the Omo Valley and the Blue Nile. The remaining
destination and gallery images (Axum, Bale, Harar, Addis Ababa, the Rift Valley, Awash and a few others) are still
**illustrated placeholders** generated by
`scripts/generate-placeholder-media.mjs`, not photographs of the places. Replace them before launch: upload
real images in the dashboard's media library (or add them to `public/media/photos` under new names; see `public/media/CREDITS.md`), and
set the photographer in each gallery item's Credit field, which the site shows with the image.
`public/media/CREDITS.md` lists the source of every real file.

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
| `npm run build` | Build shared types, content, API and web for production |
| `npm run lint` / `npm run typecheck` | ESLint and TypeScript for both apps |
| `npm test` | Unit tests and the content coverage check |
| `npm run test:e2e` | Playwright, against a running site (see below) |
| `npm run db:migrate` / `db:seed` / `db:reset` | Database |
| `npm run docker:up` / `docker:down` | Local services |

### End-to-end tests

Start the site (`npm run dev`), then `npm run test:e2e`. The tests check every language (direction,
translated content, no hydration errors, no horizontal scroll on phones), the alternate-language
links, and a full enquiry in Spanish. The enquiry test creates real enquiries: point `E2E_BASE_URL`
at a local or staging site, never production. `PW_CHROMIUM_PATH` runs them with an already
installed Chromium.

## Status

Done:

- Six languages, right to left Arabic, localized SEO, sitemap and structured data
- Public site: home with film, search and motion; destinations and detail pages; journeys and
  detail pages with itineraries; hotel and flight enquiries; map; gallery; journal; about; contact;
  FAQ; privacy; terms
- Enquiries with references, emails per language, WhatsApp hand-off and status tracking
- Admin dashboard for all content in all languages, media, enquiries, customers, settings, audit
- Booking platform from phase 1: catalogue, booking engine with held stock, four payment adapters
  with verified webhooks, partners, reports

Open, in the order worth doing them:

1. Native-speaker review of the Amharic and Afaan Oromoo text, then Arabic, Spanish and French.
2. Real photography and film to replace the placeholders.
3. The booking platform's checkout is not linked from the new site yet: journeys are booked by
   enquiry and confirmed by staff.
4. Invoice and voucher PDFs, SMS, the BullMQ worker process and the partner dashboard front end.

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) - modules, data flow, decisions
- [docs/API.md](docs/API.md) - endpoints and the booking sequence
- [docs/GO-LIVE.md](docs/GO-LIVE.md) - put the whole site online with Vercel and Render, step by step
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) - environments, secrets, webhook setup
- [docs/SECURITY.md](docs/SECURITY.md) - what is in place and what to do before launch
- [docs/LOCAL-SETUP.md](docs/LOCAL-SETUP.md) - run, migrate and test on your own computer, step by step
- [docs/TESTING.md](docs/TESTING.md) - what is covered and how to run it

## Licence

Private. All rights reserved.
