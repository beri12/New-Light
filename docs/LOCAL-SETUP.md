# Run and test New Light Tour and Travel on your computer

Needs **Node.js 22+**, **npm 10+** and **PostgreSQL 16+** (installed locally, or Docker).
Database name `NewTravel`, user `selam`.

## 1. Get the code

```bash
git clone https://github.com/beri12/New-Light.git
cd New-Light
npm install
```

## 2. Environment

```bash
cp .env.example .env
```

Edit `.env` and set your own database password in both places (never commit this file):

```
POSTGRES_USER=selam
POSTGRES_PASSWORD=<your password>
POSTGRES_DB=NewTravel
DATABASE_URL=postgresql://selam:<your password>@localhost:5432/NewTravel?schema=public
```

Also set long random values for `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` and `REVALIDATE_SECRET`
(for example `openssl rand -hex 32`). The web app reads env files from its own folder, so copy it:

```bash
cp .env apps/web/.env.local
```

## 3. Database

**Option A: PostgreSQL installed on your computer.** As the `postgres` superuser:

```sql
CREATE ROLE selam WITH LOGIN PASSWORD '<your password>' CREATEDB;
CREATE DATABASE "NewTravel" OWNER selam;
```

`CREATEDB` lets `prisma migrate dev` create its temporary shadow database.
The quotes matter: without them PostgreSQL makes the name lower case (`newtravel`).

**Option B: Docker.**

```bash
npm run docker:up
```

This reads `POSTGRES_USER`, `POSTGRES_PASSWORD` and `POSTGRES_DB` from `.env`.

## 4. Migrate and seed

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

- `db:migrate` applies every migration in `apps/api/prisma/migrations` and says "Already in sync"
  when there is nothing new. On a server use `npx prisma migrate deploy` in `apps/api` instead
  (it never creates new migrations).
- `db:seed` loads the 12 destinations, tours, gallery (with the Oromia photos and film), FAQ,
  in all six languages, plus an admin account. Running it again is safe: it never overwrites your
  site settings (WhatsApp number, contact details).
- Start again from empty: `npm run db:reset` (deletes all data).

Check:

```bash
psql "postgresql://selam:<your password>@localhost:5432/NewTravel" -c 'SELECT count(*) FROM destinations;'
```

should print `12`.

## 5. Run

```bash
npm run dev
```

- Website: http://localhost:3000 (redirects to `/en`; also `/am`, `/om`, `/ar`, `/es`, `/fr`)
- API health: http://localhost:4000/api/health should show `"database":"up"`
- Admin: http://localhost:3000/admin, sign in with `admin@selamvoyages.test` / `ChangeMe123!`,
  then change that password straight away. Set the WhatsApp number under **Settings**.

## 6. Automated checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

End-to-end tests run against the running site (keep `npm run dev` going in another terminal):

```bash
npx playwright install chromium
npm run test:e2e
```

They cover all six languages, the language switcher (path, scroll and keyboard), and a tour enquiry.

## 7. Check by hand

1. **Home film:** on a desktop, the Ilkee film plays in a tall frame beside the headline; on a
   phone it fills the screen under the navbar. With "reduce motion" switched on in your OS, only the
   still poster shows.
2. **On the road section:** scroll past the destinations; the aerial photo starts full screen, draws
   back into a card, and the other photos fly in around it.
3. **Language switcher:** open any page, scroll down, switch language from the header: same page,
   same scroll position, text translated. Arabic reads right to left. On a phone, open the menu:
   all six languages are buttons at the bottom.
4. **Enquiry:** open a tour, send an enquiry, note the reference, then find it in Admin → Enquiries
   and move it through Pending → Contacted → Confirmed.
5. **Gallery:** open a photo; the lightbox shows its title and credit.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `P1000 Authentication failed` | The password in `DATABASE_URL` differs from the role's: `ALTER ROLE selam WITH PASSWORD '...'` |
| `P3014 ... shadow database` | `ALTER ROLE selam CREATEDB;` |
| `database "newtravel" does not exist` | Create it with quotes: `CREATE DATABASE "NewTravel" OWNER selam;` |
| Admin changes take a minute to appear | `REVALIDATE_SECRET` must be the same in `.env` and `apps/web/.env.local` |
| Port 3000 or 4000 in use | Stop the other process, or change `API_PORT` / run `next dev -p 3001` |
