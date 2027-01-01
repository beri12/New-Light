# Go live: Vercel and Render

The website runs on Vercel. The API and its database run on Render, set up from `render.yaml`. The
API server, the database and the disk for uploads are paid Render plans; Render shows the price
before you confirm.

## 1. API and database on Render

1. Sign in at https://dashboard.render.com with GitHub.
2. Choose **New > Blueprint** and pick this repository.
3. Fill in the values Render asks for:

| Value | What to enter |
| --- | --- |
| `WEB_PUBLIC_URL` | The website address, for example `https://newlight.vercel.app` |
| `ADMIN_EMAIL` | The email you will sign in to the admin with |
| `ADMIN_PASSWORD` | A new password, at least 12 characters |
| `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD` | Your email provider's sending details. For Gmail: `smtp.gmail.com`, your address, and an app password |
| `MAIL_FROM` | The sender, for example `New Light Tour and Travel <you@gmail.com>` |

4. Apply it and wait until `newlight-api` is live. The first start creates the tables, the
   administrator and the website content.
5. Open `https://<your-api>.onrender.com/api/health`. It should say `"database":"up"`.

Without the SMTP values enquiries are still saved in the admin, but no emails are sent.

## 2. Connect the website on Vercel

In the Vercel project, open **Settings > Environment Variables** and add these for Production:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | `https://<your-api>.onrender.com/api` (keep `/api` at the end) |
| `NEXT_PUBLIC_SITE_URL` | The website address, for example `https://newlight.vercel.app` |
| `REVALIDATE_SECRET` | Copy it from `newlight-api` > **Environment** on Render |

Then **redeploy**: these values are read during the build.

## 3. Check

1. Send a test enquiry from the contact page.
2. Sign in at `/admin` and find the enquiry.
3. Check that the emails arrived.
4. In **Settings**, check the phone, WhatsApp and address.
5. Review tour prices and texts: the starter content is a draft until you confirm it.

Once you have signed in, remove `ADMIN_PASSWORD` from Render. It is only used while no administrator
exists.

## Later

- **Address change:** update `WEB_PUBLIC_URL` on Render and `NEXT_PUBLIC_SITE_URL` on Vercel, then
  redeploy both.
- **Online payments** stay off until you add provider keys and `PAYMENTS_ENABLED_PROVIDERS`. See
  [DEPLOYMENT.md](DEPLOYMENT.md).
- **Never run `npm run db:seed` against the live database.** It creates sample accounts with a
  public password.
