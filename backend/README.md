# School backend

This project uses Supabase Postgres, Auth and Edge Functions. The migration history is under `supabase/migrations`. `schema.sql` is the historical 0001 snapshot. Apply the complete migration history before connecting a Next.js preview.

## Local stack

For a hosted installation, start with the [complete setup and launch guide](../docs/SETUP.md). The commands here use Bash and CLI 3.8.0. They run an isolated local stack. Docker with a running daemon is required for this path. You can use the hosted setup without Docker.

1. From the repository root, start the local services. On the first start the CLI downloads images, creates the database, runs migrations and loads the [local seed](supabase/seed.sql). No remote login or project link is required.

```bash
cd backend
docker info
umask 077
cp -n .env.example .env.local
npx --yes supabase@3.8.0 start
npx --yes supabase@3.8.0 status
```

2. Keep the status output private. Open the Studio URL it reports. Put the **API/project URL** and local **publishable key** in `frontend/.env.local`. Use the server URL printed by status, typically `http://127.0.0.1:54321`. Use `http://localhost:3000` for the website. The Studio URL and database URL are different from the API URL.
3. Fill `backend/.env.local` and the frontend widget sitekey using the [provider steps](../docs/SETUP.md#4-configure-the-providers). Turnstile, Resend and Cloudinary are external even when the database is local. Use isolated test resources. Supabase injects its own API keys. Local Auth reset emails can be read at the local mail viewer URL from status.
4. In the same backend terminal run the functions. Leave it open.

```bash
npx --yes supabase@3.8.0 functions serve --env-file .env.local
```

5. From the repository root in another terminal run `pnpm dev`. In local Studio use the [first owner procedure](../docs/SETUP.md#6-configure-auth-and-create-the-first-owner). Logging in with the local demo button is disabled once the frontend has a Supabase connection.
6. For a one-off local worker test, send a POST to the local `dispatch-jobs` URL using the matching token. The command below runs from `backend` with Node 24 and assumes the default API port. It can send real email and remove queued test assets. Use only the isolated local project and test credentials.

```bash
node --env-file=.env.local --input-type=module <<'JS'
if (!process.env.DISPATCH_SECRET) throw new Error('Set the local worker token first')
const response = await fetch('http://127.0.0.1:54321/functions/v1/dispatch-jobs', {
  method: 'POST',
  headers: {
    Authorization: 'Bearer ' + process.env.DISPATCH_SECRET,
    'Content-Type': 'application/json'
  },
  body: '{}'
})
console.log(response.status, await response.json())
if (!response.ok) process.exitCode = 1
JS
```

Expect HTTP 200 with `notifications_processed` and `cleanup_processed`. Both counts may be zero. Stop the dev server and functions with Ctrl+C, then run `npx --yes supabase@3.8.0 stop` in `backend` when done.

## Secret reference

| Variable | Purpose |
| --- | --- |
| `ALLOWED_ORIGINS` | Comma-separated exact origins allowed to call browser endpoints. Include the origin of each staged frontend that will use these functions. |
| `SITE_URL` | School site origin used in notification links. |
| `TURNSTILE_SECRET_KEY`, `TURNSTILE_HOSTNAMES` | Turnstile secret and comma-separated expected hostname values. The widget action is `enquiry`. Match the Siteverify response hostname when using a test key. |
| `TRUST_CLOUDFLARE_IP` | Set to `true` only after verifying the ingress controls the `CF-Connecting-IP` header. A database-backed global intake limit also applies. |
| `RESEND_FROM`, `ENQUIRY_ALERT_EMAIL` | Verified sender and school mailbox. These addresses are captured when each job is created. |
| `RESEND_API_KEY` | Resend send key used only by the dispatcher. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary credentials for a separate environment. Keep unsigned presets disabled for the gallery environment. |
| `DISPATCH_SECRET` | Random high-entropy bearer token shared between the dispatcher and Supabase Vault. |

Set the frontend's `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` using the [frontend template](../frontend/.env.example). Configure the canonical website and its `/auth/callback` in Supabase Auth. Use the school’s verified recovery email provider and enable TOTP enrollment and verification. Keep public staff sign-up disabled. [Turnstile testing](https://developers.cloudflare.com/turnstile/troubleshooting/testing/) · [Supabase secrets](https://supabase.com/docs/guides/functions/secrets)

## Staff setup and migration

Back up the database and record the current migration state before applying changes to an existing project. Check `school_settings` for duplicates and have the school owner select the authoritative row before 0006. The singleton index will stop the migration if duplicates remain.

Migration 0002 deactivates pre-existing staff rows for individual review. Create the first confirmed email/password account in Supabase Auth and follow the [first owner SQL instructions](../docs/SETUP.md#6-configure-auth-and-create-the-first-owner) to link its UUID in `public.admins` as an active `owner`. Review each existing record and map it to `owner`, `admissions` or `editor` before reactivating it. After enrolling in TOTP, an owner can manage staff access and assignments. The database protects the last active owner. Deactivation revokes role-scoped reads and writes even if the browser still holds a session.

Migration 0005 preserves legacy gallery rows but hides them until the school supplies permission evidence and uploads a reviewed copy via the new workflow. Existing enquiries and references stay in the database. Review old browser-only enquiries with the school before retiring the Vite build.

## Enquiry and delivery

`POST /functions/v1/submit-enquiry` handles both form types. Send a fresh Turnstile token and keep the same `request_id` on retry. A confirmed save returns HTTP 201 and `reference_id`. An identical retry returns HTTP 200 and the same reference, including after admissions close. A new general message remains available while admissions are closed. The inbox stores both types under `admission_enquiries`. Contact messages leave child and class fields empty.

Enquiry and notification jobs commit together. Owners at AAL2 can inspect notification states with `enquiry_notification_status(p_enquiry_ids uuid[])`. Admissions staff can read and update assigned enquiries. Only an owner at AAL2 can assign them, through the `assigned_to` column. `enquiry_status_counts()` uses the caller’s inbox permissions.

## Schedule and verify the worker

Do this in each **hosted** Supabase project after deploying all seven functions. The worker handles queued email and media removal. Without a schedule, a submission can save successfully while the school receives no email.

1. In Supabase enable Cron (`pg_cron`) and `pg_net` using the project integrations or database extensions. Open [Vault](https://supabase.com/docs/guides/database/vault) and create or update two named secrets in the dashboard. Using the dashboard avoids putting cleartext secrets into SQL history.
2. Set `school_project_url` to the Supabase API origin, for example `https://PROJECT_REF.supabase.co`, without a trailing slash or function path. Set `school_dispatch_secret` to the exact `DISPATCH_SECRET` value from this project's Edge Function secrets. Do not include a prefix.
3. In SQL Editor check that the names exist once. Do not display their values. Confirm there is no existing duplicate worker under another job name in Cron.

```sql
select name, count(*) from vault.secrets
where name in ('school_project_url', 'school_dispatch_secret')
group by name;
```

4. After both counts are one, run this schedule in SQL Editor. Keep the returned job ID for operations.

```sql
select cron.schedule('school-dispatch-jobs', '* * * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'school_project_url')
      || '/functions/v1/dispatch-jobs',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' ||
        (select decrypted_secret from vault.decrypted_secrets where name = 'school_dispatch_secret'),
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
$$);
```

5. Check Cron history and the `dispatch-jobs` invocation log after two minutes. Cron success means the HTTP request was queued. Confirm HTTP 200 in function logs and check actual job outcomes. The following queries return counts and schedule information without displaying message contents.

```sql
select jobid, jobname, schedule, active
from cron.job where jobname = 'school-dispatch-jobs';

select d.start_time, d.status
from cron.job_run_details d join cron.job j using (jobid)
where j.jobname = 'school-dispatch-jobs'
order by d.start_time desc limit 5;

select state, count(*) from school_private.notification_jobs group by state;
select state, count(*) from school_private.media_cleanup group by state;
```

The worker records Resend acceptance and keeps a stable provider idempotency key for retries. Review `failed` and `needs_review` outcomes with the school. The latter requires reconciliation before any manual resend. Mail delivery, bounces and complaints can be checked in Resend. [Scheduling Edge Functions](https://supabase.com/docs/guides/functions/schedule-functions) · [Resend idempotency keys](https://resend.com/docs/dashboard/emails/idempotency-keys)

## Gallery

An editor or AAL2 owner signs and uploads a draft, then finalizes it. The server checks the Cloudinary asset ID, delivery type, format, pixel dimensions and file size before opening it for review. The staff list provides short-lived signed previews and shows private permission evidence to the owner. An AAL2 owner can publish the reviewed version as a separate versioned display copy. Only active-category, published gallery rows reach the public API.

Withdrawal hides the gallery record in the same transaction that queues removal. The dispatcher deletes the uploaded display copy and requests CDN invalidation, then checks the earlier delivery URLs. Staff see pending removal until the checks pass. Set up and test CDN invalidation for the versioned URLs on the staging Cloudinary account. [Cloudinary access controls](https://cloudinary.com/documentation/control_access_to_media) · [Cloudinary cache invalidation](https://cloudinary.com/documentation/invalidate_cached_media_assets_on_the_cdn)

## Verification

Run from `backend` against a fresh **local** database with seed data. Use the database URL from `supabase status` if your port differs from the default shown. Install [psql](https://www.postgresql.org/download/) and [Deno](https://docs.deno.com/runtime/getting_started/installation/) for these optional checks. The SQL tests create synthetic users, enquiries and photos inside a transaction and roll back. Lint uses standalone Deno rules for the functions’ pinned inline npm import. These commands were checked with Deno 2.9.10.

```bash
export LOCAL_SUPABASE_DB_URL='postgresql://postgres:postgres@127.0.0.1:54322/postgres'
psql "$LOCAL_SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/release.sql
deno check --no-lock --node-modules-dir=none supabase/functions/*/index.ts
deno lint --no-config supabase/functions
```

Before publishing, use isolated staging to verify all roles with real Auth tokens, then test Turnstile, a successful save, replay after closure, a conflicting retry, a Resend send and recovery email. Upload approved synthetic media and verify a draft URL is private, publication strips location metadata, and withdrawal clears the public pages and delivery URLs. Confirm database and protected-media backups and rehearse restoration with the school owner.

## Troubleshooting

| Symptom | First checks |
| --- | --- |
| Vercel build fails, shows a blank site or serves the wrong domain | Verify the root is `frontend`, the five variables belong to the right environment, the HTTPS origins have no path and demo mode is off. Redeploy after changes. Check server logs for missing migrations or permissions. |
| Production pages work but no classes appear | Check the target project, `programs.is_active`, and exact slugs. A fresh remote database has no seed by default. |
| Class buttons are hidden or admissions are rejected | Check the single settings row, session and open flag, then verify the selected class is active. General contact should still work. |
| Forms say preview only or submission stays disabled | Verify the frontend project URL, publishable key and Turnstile sitekey. Check widget hostname registration, browser blocking and the network request to Cloudflare. |
| HTTP 403 or browser CORS failure | Compare the exact browser origin with `ALLOWED_ORIGINS`. Verify the widget pair, returned hostname and action. Dummy Turnstile keys cannot satisfy the action check. Check staff role and MFA for media requests. |
| HTTP 409, 429 or 503 on submission | Check admissions status or a changed retry payload for 409. Wait for the retry window on 429. For 503 inspect function configuration, migrations and provider availability. Retry unchanged details in the same form after a transient failure. |
| Login works but the dashboard denies access | Match the Auth UUID to an active staff row, review the role and verify the authenticator. A successful Auth sign-in alone grants no dashboard access. |
| Reset email fails or opens an expired page | Check Auth SMTP logs, verified sender, redirect allowlist, same browser and hostname, cookie expiry and link tracking. Request a new link. The enquiry worker does not send password resets. |
| Reference issued but no message arrives | Check the owner’s notification status, schedule, worker logs, sender and recipient. HTTP 401 from the worker usually means the Vault token and function secret differ. Check Resend delivery and bounces before resending. |
| Upload fails or photos are missing | Verify all three Cloudinary values belong together, signed upload and Admin API availability, file type and size, active category, owner approval and publication. Use **Refresh previews** for expired review links. |
| Photo is hidden but the old URL still loads | Check `media_cleanup`, worker logs, asset deletion and versioned CDN invalidation. Track until removal is verified. Downloaded copies cannot be recalled. |

Share sanitised error codes, timestamps and the affected environment when requesting help. Keep credentials, signed photo URLs, reset links, message bodies and contact details private.
