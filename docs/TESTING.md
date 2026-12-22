# Testing

```bash
npm test                 # unit tests
npm run test:cov         # with coverage
npm run typecheck        # tsc, both apps
npm run lint
```

Tests need the Prisma client generated first: `npm run db:generate`.

## What is covered now

`apps/api/src/content/localize.spec.ts`, `src/enquiries/enquiries.spec.ts`, `src/admin/schemas.spec.ts`

- Locale resolution and the English fallback flag
- Enquiry validation and reference format
- Admin input validation: WhatsApp number normalisation, https-only URLs, testimonials need consent

`packages/content/scripts/check-coverage.ts` (`npm test -w @selam/content`)

- Every language has every content field and list item; prints text identical to English for review

`apps/web/e2e` (Playwright, `npm run test:e2e` against a running site)

- Each of the six languages: `lang` and `dir`, translated destination content, no hydration errors,
  no horizontal scroll on a phone
- `hreflang` alternates and canonical URL
- A Spanish tour enquiry: validation messages, stored with a reference, success screen

**Known gap:** the two suites below do not currently run. NestJS 12 is published as ES modules and
`@nestjs/common` uses `import.meta`, which this CommonJS Jest setup cannot load. Moving the API's
tests to Jest's ESM mode (or Vitest) brings them back; the test code itself needs no change.

`apps/api/src/coupons/coupons.service.spec.ts`

- Percentage and fixed discounts
- Discount capped by `maxDiscount` and by the basket total
- Expired coupon, below minimum spend, already used by this user, unknown code, wrong product type

`apps/api/src/payments/payments.service.spec.ts`

- A verified event settles once and marks the booking paid
- A replayed event (unique constraint on `(provider, eventId)`) pays nothing
- A provider amount that does not match the payment is not settled

Both use plain mocks for Prisma rather than a database, so they run in milliseconds.

## What to write next, in order

1. **Booking concurrency.** The one test worth having a real database for: open two transactions
   against a departure with one seat left and assert exactly one succeeds.
2. **Hold expiry.** Create a booking with `holdExpiresAt` in the past, run `releaseExpiredHolds`,
   assert seats come back and the booking is `EXPIRED`.
3. **Cancellation.** Paid booking cancelled: seats released from `seatsBooked`, refund row created
   as `REQUESTED`, nothing refunded automatically.
4. **Auth.** Refresh rotation, and that reusing a rotated token revokes the family.
5. **Role guards.** Each admin route rejects a customer token and accepts the right role.
6. **Pricing.** Group tiers pick the best tier the party qualifies for; child pricing applies.
7. **End to end with Playwright.** Browse, pick a departure, register, reserve, reach checkout,
   simulate the webhook, see the booking confirmed in the account.

## Integration test database

```bash
createdb selam_test
DATABASE_URL=postgresql://localhost:5432/selam_test npm run db:migrate
DATABASE_URL=postgresql://localhost:5432/selam_test npm test
```

CI brings up Postgres and Redis as services and runs generate, migrate, lint, test and build. See
`.github/workflows/ci.yml`.

## Manual checklist before a release

- Book a tour with a deposit, pay with each configured provider's sandbox
- Replay one webhook, confirm nothing changes
- Cancel a paid booking, confirm the refund request appears for finance
- Let a hold expire, confirm the seats come back
- Check the booking flow at 390 px wide
- Tab through the booking panel and checkout with a keyboard only
