# API

Base URL `\${API}/api`, Swagger at `/docs`. Everything is JSON. Access tokens are bearer tokens with
a 15 minute life; refresh tokens are opaque and rotate on every use.

## Auth

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/auth/register` | Creates a customer, returns tokens |
| POST | `/auth/login` | Returns tokens |
| POST | `/auth/refresh` | Rotates the refresh token. Reusing an old one revokes the family |
| POST | `/auth/logout` | Revokes every refresh token for the user |
| POST | `/auth/forgot-password` | Always answers 202, to avoid account enumeration |
| POST | `/auth/reset-password` | Consumes the token, revokes sessions |
| GET | `/auth/me` | User with roles and profile |

## Catalogue

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/destinations` | `category`, `region`, `unescoOnly`, `month`, `q`, paging |
| GET | `/destinations/map` | Markers only |
| GET | `/destinations/:slug` | Guide, attractions, tours, hotels, experiences |
| GET | `/tours` | `category`, `destination`, price and duration ranges, `departsFrom`, `travellers`, `sort` |
| GET | `/tours/:slug` | Itinerary, departures with seats left, reviews |
| GET | `/tours/:slug/calendar/:year/:month` | Departures for the calendar |
| GET | `/tours/departures/:id` | Live seat count for one departure |
| GET | `/hotels`, `/hotels/:slug`, `/hotels/:slug/availability` | `checkIn`, `checkOut`, `rooms` |
| GET | `/vehicles`, `/vehicles/:id/availability` | |
| GET | `/experiences`, `/experiences/:slug` | |
| GET | `/events`, `/events/:slug` | Tickets with remaining counts |

Only published, non-deleted records are returned. Tour search hides tours with no bookable
departure for the party asked about.

## Bookings

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/bookings/quote` | Prices a basket, takes no stock |
| POST | `/bookings` | Creates and holds stock for 30 minutes |
| GET | `/bookings` | The caller's bookings |
| GET | `/bookings/:reference` | One booking, the caller's own |
| POST | `/bookings/:reference/cancel` | Releases stock, raises a refund request if money was taken |

A booking item is one of `TOUR`, `HOTEL_ROOM`, `VEHICLE`, `EXPERIENCE`, `EVENT_TICKET`, with the id
for that type. Example:

```json
{
  "items": [
    { "productType": "TOUR", "tourDepartureId": "clx...", "adults": 2, "children": 0, "quantity": 1 }
  ],
  "travelers": [{ "isLead": true, "firstName": "Ada", "lastName": "Bekele" }],
  "couponCode": "TIMKAT26",
  "payDepositOnly": true
}
```

## Payments

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/payments/providers?country=ET` | Providers usable from that country |
| POST | `/payments/bookings/:reference/checkout` | `provider`, `payDeposit`. Returns `checkoutUrl` |
| GET | `/payments/bookings/:reference` | Payments against a booking |
| POST | `/payments/webhook/{stripe,paypal,chapa,telebirr}` | Provider only, signature verified |

Webhook rules, in order: verify the signature over the raw body, record the raw event, then act.
`(provider, eventId)` is unique, so a replay is acknowledged and ignored. An amount that does not
match the payment is recorded and left `PENDING` for a human.

## Partners

| Method | Path | Role |
| --- | --- | --- |
| POST | `/vendor/apply` | Any signed in user |
| GET | `/vendor/me` | Owner |
| GET | `/vendor/dashboard` | `VENDOR` |
| GET | `/vendor/bookings` | `VENDOR` |
| POST | `/vendor/payouts/request` | `VENDOR` |

## Administration

| Method | Path | Role |
| --- | --- | --- |
| GET | `/admin/bookings/:reference` | `ADMIN`, `BOOKING_MANAGER` |
| POST | `/admin/bookings/:reference/cancel` | `ADMIN`, `BOOKING_MANAGER` |
| GET | `/admin/vendors` | `ADMIN` |
| POST | `/admin/vendors/:id/decide` | `ADMIN` |
| POST | `/admin/vendors/:id/commission` | `ADMIN` |
| POST | `/admin/refunds/:id/decide` | `ADMIN`, `FINANCE_MANAGER` |
| GET | `/admin/reports/{overview,revenue,top-destinations,vendor-earnings}` | `ADMIN`, `FINANCE_MANAGER`, `BOOKING_MANAGER` |

## Assistant

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/assistant/itinerary` | `budget`, `days`, `travellers`, `interests` |
| POST | `/assistant/search` | Natural language destination search |

## Errors

```json
{
  "statusCode": 409,
  "error": "Conflict",
  "message": "Not enough seats left on this departure",
  "path": "/api/bookings",
  "timestamp": "2026-12-20T19:40:00.000Z"
}
```

`400` validation, `401` missing or bad token, `403` wrong role, `404` not found or not yours,
`409` capacity or state conflict, `429` rate limited, `503` provider not configured.
