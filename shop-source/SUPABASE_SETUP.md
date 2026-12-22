# Shared database setup (Supabase, free plan)

After this, every customer, order, wallet, review and photo lives in one place, and the admin sees it all from any device.
The demo mode (data only in each browser) stays as it is until you do step 5.

## 1. Create the project
1. Go to supabase.com, sign up (GitHub login is fine) and press **New project**.
2. Name: `clouds-farm`. Choose a strong database password (you will not need it again). Region: Singapore is closest to Bangladesh.
3. Wait about 2 minutes until the project is ready.

## 2. Create the table
Open **SQL Editor** > **New query**, paste everything from `supabase/schema.sql`, press **Run**. It should say "Success".

## 3. Add the server (Edge Function)
1. Open **Edge Functions** > **Deploy a new function** > **Via Editor**.
2. Name it exactly `api`.
3. Delete the sample code and paste everything from `supabase/functions/api/index.ts`. Press **Deploy**.
4. Open the function's settings and turn **Verify JWT** OFF (the function checks every login itself).

## 4. Add the secrets
In **Edge Functions** > **Secrets**, add three secrets:

| Name | Value |
|---|---|
| `ADMIN_USER` | your admin username (for example `@ABIR1315`) |
| `ADMIN_PASS` | a NEW strong admin password. Do not reuse the old demo password, it was visible in the old code. |
| `TOKEN_SECRET` | any long random text, at least 32 characters. Keep it private. |

Redeploy the function after adding secrets if the dashboard asks you to.

## 5. Connect the website
Your function address is `https://<project-ref>.supabase.co/functions/v1/api` (the project ref is in Project Settings > General).
Edit `config.js` in this repository and set:

    window.CF_API_URL = 'https://<project-ref>.supabase.co/functions/v1/api'

Commit. When the site reloads, the first page load shows "Loading" for a moment and then the real shared data.

## 6. Check it works
- Open the site in two browsers. Sign up in one, log in to `#admin` in the other: the new customer must appear (within about 12 seconds, or at once on reload).
- Wrong admin password must be refused.

## What is protected
- Customers only receive their own data. Admin gets everything. Password hashes never leave the server.
- Wallet, discounts, coupons, approvals and stock are all re-checked on the server. A customer cannot change them from the browser.
- The admin password lives only in the Supabase secrets, not in the website code.

## Limits to know
- Photos are stored inside the database document. A few dozen small photos is fine. For hundreds of photos move them to Supabase Storage later.
- Changes by others show up within about 12 seconds.
- The free plan pauses a project after a week with no use. Opening the site once wakes it.
