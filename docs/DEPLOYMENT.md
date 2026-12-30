# Deployment

## Environments

| Environment | Database | Payments | Notes |
| --- | --- | --- | --- |
| Local | Docker Postgres | Provider test keys | `npm run docker:up`, seed data |
| Staging | Managed Postgres | Provider test keys | Same build as production |
| Production | Managed Postgres with backups | Live keys | No seed data, ever |

## First deploy

```bash
cp .env.example .env            # fill in every secret
npm ci
npm run db:generate
npm run db:migrate              # locally: creates prisma/migrations, commit it
npm run build
```

In the container the API runs `prisma migrate deploy` before starting, so a release never serves a
schema it has not migrated to.

```bash
npm run docker:up               # postgres, redis, minio, api, web
```

Behind Nginx, use `infrastructure/nginx/selam.conf`. The one rule not to change: the webhook location
disables request buffering, because signatures are computed over the bytes as sent.

## Website on Vercel

`vercel.json` makes Vercel build only the website (`npm run build:web`). Leave the project's Root
Directory empty. The API is a long-running server (WebSockets, scheduled jobs, local uploads), so host
it elsewhere, for example with `infrastructure/docker/api.Dockerfile`. [GO-LIVE.md](GO-LIVE.md) has the full steps.

Set `NEXT_PUBLIC_API_URL` (for example `https://api.example.com/api`) in the Vercel project and
redeploy. Without it, pages show the bundled content, but enquiry forms, newsletter sign-up and the
admin dashboard do not work. Set `NEXT_PUBLIC_SITE_URL` when a custom domain is added.

## Secrets

Generate the two JWT secrets separately and never reuse one for the other:

```bash
openssl rand -base64 48
```

| Variable | Needed for |
| --- | --- |
| `DATABASE_URL` | Everything |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | Auth. The API refuses to boot without the access secret |
| `REDIS_HOST`, `REDIS_PORT` | Queues and cache |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Stripe |
| `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_WEBHOOK_ID` | PayPal |
| `CHAPA_SECRET_KEY`, `CHAPA_WEBHOOK_SECRET` | Chapa |
| `TELEBIRR_APP_ID`, `TELEBIRR_APP_KEY`, `TELEBIRR_SHORT_CODE`, `TELEBIRR_PUBLIC_KEY`, `TELEBIRR_API_BASE` | Telebirr |
| `S3_*` | Media uploads |
| `OPENAI_API_KEY`, `AI_ASSISTANT_ENABLED` | Assistant narration. The planner works without them |
| `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL` | Web, baked in at build time |

A provider with missing credentials is not offered at checkout, so a partial configuration is a
supported state rather than a runtime error.

## Webhook setup

Register these with each provider, over HTTPS:

```
POST https://example.com/api/payments/webhook/stripe
POST https://example.com/api/payments/webhook/paypal
POST https://example.com/api/payments/webhook/chapa
POST https://example.com/api/payments/webhook/telebirr
```

Stripe events needed: `checkout.session.completed`, `checkout.session.expired`, `charge.refunded`.
PayPal: `PAYMENT.CAPTURE.COMPLETED`, `PAYMENT.CAPTURE.DENIED`, `PAYMENT.CAPTURE.REFUNDED`.

Test locally with `stripe listen --forward-to localhost:4000/api/payments/webhook/stripe`. For the
Ethiopian providers, use a tunnel and their sandbox.

After going live, make one real low-value payment per provider and check that:

1. `payments.status` becomes `SUCCEEDED`
2. `payment_transactions` holds the raw event with `signatureVerified = true`
3. The booking moved to `PAID` or `PARTIALLY_PAID` and an invoice row exists
4. Replaying the same event from the provider dashboard changes nothing

## Backups and recovery

- Managed Postgres with point-in-time recovery, retention 30 days at least.
- `pg_dump` nightly to object storage in a different region.
- Restore drill once a quarter, timed, into staging.
- `payment_transactions` is the reconciliation record: keep it as long as your accounting requires.

## Monitoring

- `/api/health` for liveness: it reports `degraded` when the database is unreachable.
- Alert on failed webhook signature verifications, amount mismatches, bookings stuck `PENDING` with
  an expired hold, and payouts in `PROCESSING` for more than a day.

## Scheduled work

`releaseExpiredHolds` runs in-process every five minutes. On more than one API instance, either run
the scheduler on one instance only, or move it to the BullMQ worker, so the sweep does not run
several times at once.
