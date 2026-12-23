# School backend

This project uses Supabase Postgres, Auth and Edge Functions. The migration history is under `supabase/migrations`. `schema.sql` is the historical 0001 snapshot. Apply the complete migration history before connecting a Next.js preview.

## Local setup

From `backend`, run `supabase start` with Docker running. The CLI applies the migrations and loads `supabase/seed.sql` on a fresh local database. The seed contains placeholder school settings, programs, categories and FAQs. A hosted project needs reviewed school data and active classes.

Copy `.env.example` to `.env.local`, populate the values for an isolated test environment, and run `supabase functions serve --env-file .env.local`. Supabase supplies `SUPABASE_URL` and the server and browser keys. The functions support the current key dictionaries and their legacy key equivalents. Keep private values out of the Next.js browser build.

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

Set the frontend's `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` as documented in the migration plan. Configure the canonical website and its `/auth/callback` in Supabase Auth. Use the school’s verified recovery email provider and enable TOTP enrollment and verification. Keep public staff sign-up disabled. [Turnstile testing](https://developers.cloudflare.com/turnstile/troubleshooting/testing/) · [Supabase secrets](https://supabase.com/docs/guides/functions/secrets)

## Staff setup and migration

Back up the database and record the current migration state before applying changes to an existing project. Check `school_settings` for duplicates and have the school owner select the authoritative row before 0006. The singleton index will stop the migration if duplicates remain.

Migration 0002 deactivates pre-existing staff rows for individual review. Invite the first owner through Supabase Auth and link their verified Auth user UUID in `public.admins` as an active `owner`. Review each existing record and map it to `owner`, `admissions` or `editor` before reactivating it. After enrolling in TOTP, an owner can manage staff access and assignments. The database protects the last active owner. Deactivation revokes role-scoped reads and writes even if the browser still holds a session.

Migration 0005 preserves legacy gallery rows but hides them until the school supplies permission evidence and uploads a reviewed copy via the new workflow. Existing enquiries and references stay in the database. Review old browser-only enquiries with the school before retiring the Vite build.

## Enquiry and delivery

`POST /functions/v1/submit-enquiry` handles both form types. Send a fresh Turnstile token and keep the same `request_id` on retry. A confirmed save returns HTTP 201 and `reference_id`. An identical retry returns HTTP 200 and the same reference, including after admissions close. A new general message remains available while admissions are closed. The inbox stores both types under `admission_enquiries`. Contact messages leave child and class fields empty.

Enquiry and notification jobs commit together. Owners at AAL2 can inspect notification states with `enquiry_notification_status(p_enquiry_ids uuid[])`. Admissions staff can read and update assigned enquiries. Only an owner at AAL2 can assign them, through the `assigned_to` column. `enquiry_status_counts()` uses the caller’s inbox permissions.

After deploying `dispatch-jobs` in staging, schedule a POST once a minute with Supabase Cron and the project URL and worker token held in Vault. Enable `pg_net` and `pg_cron` for this schedule. Store the values as `school_project_url` and `school_dispatch_secret` in Vault before running the schedule:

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

The worker records Resend acceptance and keeps a stable provider idempotency key for retries. Review `failed` and `needs_review` outcomes with the school. The latter requires reconciliation before any manual resend. Mail delivery, bounces and complaints can be checked in Resend. [Scheduling Edge Functions](https://supabase.com/docs/guides/functions/schedule-functions) · [Resend idempotency keys](https://resend.com/docs/dashboard/emails/idempotency-keys)

## Gallery

An editor or AAL2 owner signs and uploads a draft, then finalizes it. The server checks the Cloudinary asset ID, delivery type, format, pixel dimensions and file size before opening it for review. The staff list provides short-lived signed previews and shows private permission evidence to the owner. An AAL2 owner can publish the reviewed version as a separate versioned display copy. Only active-category, published gallery rows reach the public API.

Withdrawal hides the gallery record in the same transaction that queues removal. The dispatcher deletes the uploaded display copy and requests CDN invalidation, then checks the earlier delivery URLs. Staff see pending removal until the checks pass. Set up and test CDN invalidation for the versioned URLs on the staging Cloudinary account. [Cloudinary access controls](https://cloudinary.com/documentation/control_access_to_media) · [Cloudinary cache invalidation](https://cloudinary.com/documentation/invalidate_cached_media_assets_on_the_cdn)

## Verification

With a freshly migrated local database and seed, run `psql "$LOCAL_SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/release.sql`. The SQL tests use a rollback transaction with synthetic staff, enquiries and images. Run `deno check --no-lock --node-modules-dir=none supabase/functions/*/index.ts` to check the function entry points.

Before publishing, use isolated staging to verify all roles with real Auth tokens, then test Turnstile, a successful save, replay after closure, a conflicting retry, a Resend send and recovery email. Upload approved synthetic media and verify a draft URL is private, publication strips location metadata, and withdrawal clears the public pages and delivery URLs. Confirm database and protected-media backups and rehearse restoration with the school owner.
