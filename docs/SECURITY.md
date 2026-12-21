# Security

## In place

**Passwords** bcrypt, cost 12, configurable. Login compares against a dummy hash when the account
does not exist, so response time does not reveal which emails are registered.

**Tokens** Access JWT, 15 minutes. Refresh token is 48 random bytes, stored only as sha256, rotated
on every use. Presenting a rotated token revokes every token for that user and writes an audit entry.

**Authorisation** A global JWT guard with an explicit `@Public()` opt out, plus a role guard.
Resource ownership is checked in services, not only by role: `/bookings/:reference` answers 404 for
a booking that is not the caller's, rather than 403, so references cannot be probed.

**Input** `ValidationPipe` with `whitelist` and `forbidNonWhitelisted`, so unknown fields are
rejected rather than silently stored. Every DTO has explicit bounds.

**SQL** Prisma parameterises everything. The three raw queries in reports and vendor earnings use
tagged templates with bound parameters, never string concatenation.

**Payments** No card data touches this application. Webhook signatures are verified over the raw
body before anything is acted on, events are idempotent on `(provider, eventId)`, and amounts are
compared with the payment before a booking is settled. Chapa is additionally confirmed server to
server with its verify endpoint.

**Headers and transport** Helmet, strict CORS from a configured origin list, HSTS at Nginx.

**Rate limiting** Global throttler, 120 requests a minute by default.

**Audit** Approvals, refunds, payouts, cancellations and auth events are recorded with actor,
entity, before and after.

**Secrets** Only from the environment. The API refuses to boot without a JWT access secret rather
than falling back to a default.

## Before launch

1. **Move refresh tokens to httpOnly cookies.** The web app currently keeps them in
   `sessionStorage`, which is exposed to any script on the page. Set them as `httpOnly`,
   `Secure`, `SameSite=Lax` cookies from the API and delete the refresh handling in
   `apps/web/lib/session.ts`.
2. **Email verification is not enforced.** Registration creates `PENDING_VERIFICATION`; nothing
   blocks a booking yet. Decide what unverified accounts may do.
3. **Upload validation.** Media rows exist, the upload endpoint does not. When it is written:
   check magic bytes rather than the file extension, cap the size, strip EXIF, and serve from a
   separate origin.
4. **CSRF.** Not needed while auth is a bearer header. The moment cookies are used, add it.
5. **Per-route rate limits.** Login, password reset and checkout creation deserve tighter limits
   than catalogue reads.
6. **Dependency scanning.** `npm audit` in CI, with a policy for what blocks a release.
7. **Penetration test** of the booking and payment paths before taking real money.

## Privacy

- Passport numbers are stored for domestic flights. Consider encrypting that column at rest, and
  deleting it once the trip is over.
- Traveller data belongs to the traveller: build export and deletion before launch if you serve EU
  customers.
- The audit log holds actor ids; keep its retention policy written down.

## Reporting

Security contact and disclosure policy: fill this in before launch.
