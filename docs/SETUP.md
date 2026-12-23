# School website setup and launch

Use this guide for a new checkout or a handover. The [root README](../README.md) covers a no-account design preview. The [backend runbook](../backend/README.md) includes local Docker instructions, the worker schedule, monitoring and recovery. The architecture proposals describe future features too.

**A Git push updates the source.** Vercel builds the website. Supabase database migrations, functions, Auth, secrets and the scheduled worker are separate operations. Complete the walkthrough in staging first. Use synthetic families, a test mailbox and an image you own.

| If you need to… | Start with |
| --- | --- |
| Run the site on a laptop | [Tools and local demo](#2-get-the-repository-and-tools) |
| Find or replace a key | [Environment map](#3-reserve-the-website-url-and-prepare-the-configuration) and [provider setup](#4-configure-the-providers) |
| Connect a database | [Database migrations and Edge Functions](#5-apply-the-database-and-deploy-functions) |
| Grant dashboard access | [Auth and first owner](#6-configure-auth-and-create-the-first-owner) |
| Populate the site | [Classes, photos, settings and email](#7-prepare-reviewed-content-and-start-the-worker) |
| Take over a running installation | [Staging checks](#8-test-staging) and [ongoing operations](#9-go-live-and-maintain-the-site) |

## 1. Collect access and choose the two environments

Ask the school owner for invitations to the GitHub repository, Vercel project, Supabase project, Cloudflare Turnstile, Cloudinary, Resend and the domain DNS provider. Arrange access to the school mailbox and a password manager. Agree who can approve photos, who receives leads and who can recover staff access. Keep account credentials, backup codes, database passwords and real family records out of Git, screenshots and tickets.

| Decision | Staging example | Production example |
| --- | --- | --- |
| Website origin | `https://staging.school.example` | `https://www.school.example` |
| Turnstile hostname | `staging.school.example` | `www.school.example` |
| Allowed Auth callback | `https://staging.school.example/auth/callback` | `https://www.school.example/auth/callback` |
| Database and functions | Separate test Supabase project | School Supabase project |
| Photos and email | Test cloud, test widget, controlled inboxes | School cloud, live widget, school mailbox |

Replace every example with the real value. Prefer one stable staging domain. A Vercel deployment hostname also works. Use it as the website origin for staging when no custom domain is available. Keep staging separate from live family data. Check service quotas, domain ownership and [Vercel plan eligibility](https://vercel.com/docs/plans/hobby) for the school before launch. Production may require a paid plan.

## 2. Get the repository and tools

Commands use Bash on macOS, Linux or WSL. Install [Git](https://git-scm.com/downloads) and [Node 24](https://nodejs.org/en/download). If pnpm is missing, install it with `npm install --global pnpm@10.34.10` using your Node installation. The Supabase examples use [CLI 3.8.0](https://supabase.com/docs/guides/cli/getting-started) through npx. They explicitly target the remote project because CLI 3 defaults several database commands to local.

```bash
git clone https://github.com/Dimple-11/THE-LITTLE-MASTER-S-PLAY-SCHOOL.git
cd THE-LITTLE-MASTER-S-PLAY-SCHOOL
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm dev
```

Check [localhost](http://localhost:3000) and [the dashboard](http://localhost:3000/little-masters-control). With no configuration, click **Fill local demo credentials** and then **Enter Administration Portal**. Submissions and uploads are disabled. Stop the development server with Ctrl+C before changing its configuration.

For a fully local Supabase stack, follow [local backend setup](../backend/README.md#local-stack). To configure hosted services, continue below. The commands use the repository root unless a block explicitly changes directory. For local frontend testing against hosted staging, keep the three service fields blank until step 4, then fill them with staging values. Restart Next.js after each change.

## 3. Reserve the website URL and prepare the configuration

1. In Vercel, import the GitHub repository or open its existing project. Choose **Next.js**, root directory **frontend**, Node **24.x** and the workspace pnpm lockfile. Allow the build to include files outside the root directory. Leave the output directory and build defaults in place. Remove old Vite overrides such as `dist`. See [Vercel monorepos](https://vercel.com/docs/monorepos).
2. Decide the branch, domain and environment. A non-production branch uses Preview. A separate staging project may itself use Production, which requires full settings. Keep previews protected and use a stable alias where possible. If you need a first Preview URL before providers exist, set only `NEXT_PUBLIC_DEMO_MODE=true` with the three public service fields absent. Never use that flag on Production.
3. In Supabase create or select the corresponding project. Record the reference from the dashboard URL, the project URL and its **publishable** key from Connect or Settings → API Keys. Save the database password separately. A project ID, a database connection string and a publishable key serve different purposes. [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)
4. Use the [frontend template](../frontend/.env.example) for Vercel. For local testing with a staging project, copy it to `frontend/.env.local`, set the staging keys and use `http://localhost:3000` for the local website origin. The [backend template](../backend/.env.example) supplies Supabase **Edge Function secrets**. Keep a different private file for each target.

```bash
# From the repository root. -n preserves existing files.
umask 077
cp -n frontend/.env.example frontend/.env.local
cp -n backend/.env.example backend/.env.staging
git check-ignore frontend/.env.local backend/.env.staging
```

Both paths should print. For production use `cp -n backend/.env.example backend/.env.production` and fill it separately. Never copy a backend file into the frontend. Avoid keeping production credentials on a laptop after setup.

| Destination | What to enter |
| --- | --- |
| Vercel and local Next.js | `SITE_URL` with scheme and no path or trailing slash, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `NEXT_PUBLIC_DEMO_MODE=false` |
| Edge Functions | The 12 values in the backend template. Use the target website for `SITE_URL` and exact browser origins for `ALLOWED_ORIGINS`. Supabase supplies the runtime database keys. |
| Supabase Auth | Site URL, allowed callback URLs, email settings and authenticator settings |
| Supabase Vault | `school_project_url` holds the Supabase project URL. `school_dispatch_secret` holds the same raw value as `DISPATCH_SECRET`. |

Example for a staging backend that also accepts local development requests only from the two listed origins.

```dotenv
SITE_URL=https://staging.school.example
ALLOWED_ORIGINS=https://staging.school.example,http://localhost:3000
TURNSTILE_HOSTNAMES=staging.school.example,localhost
```

A browser origin includes the scheme and port. A Turnstile hostname contains neither. Remove localhost from production. Changing the local port requires updating the origin and callback entries. Keep `TRUST_CLOUDFLARE_IP=false` with the standard Supabase endpoint.

## 4. Configure the providers

### Cloudflare Turnstile

1. In [Turnstile](https://developers.cloudflare.com/turnstile/get-started/widget-management/dashboard/) create a Managed widget for this environment and add each website hostname. For local end-to-end tests, allow localhost only on the test widget or use the staging site directly.
2. Put the **sitekey** into `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and its **secret key** into `TURNSTILE_SECRET_KEY`. Put the allowed hostnames into `TURNSTILE_HOSTNAMES`.
3. The app supplies the action `enquiry` on both forms. Cloudflare’s [dummy responses](https://developers.cloudflare.com/turnstile/troubleshooting/testing/) omit the action. Use a real staging widget to test a successful save. Keep the server check enabled.

### Resend and password recovery email

1. Add a sending domain or subdomain in [Resend Domains](https://resend.com/docs/dashboard/domains/introduction). Publish the exact records Resend supplies at the DNS provider and wait for verification. Preserve unrelated website and school mailbox records.
2. Create a [sending API key](https://resend.com/docs/dashboard/api-keys/introduction) for that domain. Set `RESEND_API_KEY`, a sender on the verified domain in `RESEND_FROM`, and a monitored destination in `ENQUIRY_ALERT_EMAIL`. Use controlled addresses for both the test alert and optional parent receipt.
3. In Supabase Auth enable custom SMTP for recovery messages. If using [Resend SMTP](https://resend.com/docs/send-with-supabase-smtp), use host `smtp.resend.com`, port `465`, username `resend`, a separate sending key as password and a verified sender. Disable link tracking for auth emails. The enquiry worker and [Supabase Auth email](https://supabase.com/docs/guides/auth/auth-smtp) have separate configuration.

### Cloudinary

1. Select a separate product environment for testing. From [Cloudinary API Keys](https://cloudinary.com/documentation/developer_onboarding_faq_find_credentials), copy its cloud name, API key and API secret into the three matching `CLOUDINARY_*` backend fields. Use the cloud name alone.
2. The app signs direct browser uploads with delivery type `authenticated`, inspects the asset through the Admin API and generates temporary review links. No unsigned upload preset or frontend Cloudinary variable is required. The implementation uses `api.cloudinary.com` and `res.cloudinary.com`. Verify those endpoints match the account.
3. Check [authenticated access](https://cloudinary.com/documentation/control_access_to_media), the public JPEG transformations and [CDN invalidation](https://cloudinary.com/documentation/invalidate_cached_media_assets_on_the_cdn) on staging. Test withdrawal using the original public URL before approving any school image.

### Worker token

Generate a different random value per environment using `openssl rand -hex 32` in a private terminal. Put the value in `DISPATCH_SECRET` and save the same value in the password manager for Vault. Leave out the word `Bearer`. No deployment token or service-role key belongs in this field.

## 5. Apply the database and deploy functions

**Existing project checkpoint.** Back up the database and media, verify you can restore them, and record the current migration list. If tables already exist but history is empty, compare the schema with [0001](../backend/supabase/migrations/0001_initial_schema.sql) before changing anything. Have the database maintainer reconcile the history. Reapplying the historical snapshot can duplicate policies. Review duplicate `school_settings` rows before 0006. Migrations 0002 and 0005 deactivate earlier staff and unpublish legacy gallery rows for review. Preserve outstanding browser-only records from the old site. Schedule a maintenance window for an existing live installation.

Open a dedicated terminal from the repository root. Replace the reference below with the target **Supabase** reference. Keep this terminal in `backend` for the remaining CLI commands. Check the project shown at every prompt.

```bash
cd backend
export PROJECT_REF='replace-with-staging-project-reference'
export EDGE_ENV='.env.staging'
npx --yes supabase@3.8.0 login
npx --yes supabase@3.8.0 migration list --remote="$PROJECT_REF"
npx --yes supabase@3.8.0 db push --remote="$PROJECT_REF" --dry-run
```

On a fresh database expect 0001 through 0006. Review the proposed changes. For a **brand-new disposable staging project only**, run the following once if you want sample programs, categories and FAQs.

```bash
npx --yes supabase@3.8.0 db push --remote="$PROJECT_REF" --include-seed
```

For **production or an existing database**, use this command instead. It leaves the local seed out.

```bash
npx --yes supabase@3.8.0 db push --remote="$PROJECT_REF"
```

Verify migration history, upload the completed secrets file and deploy the seven functions. The repository’s [function configuration](../backend/supabase/config.toml) delegates checks to each handler. Preserve it. Avoid a blanket JWT override.

```bash
npx --yes supabase@3.8.0 migration list --remote="$PROJECT_REF"
npx --yes supabase@3.8.0 secrets set --remote="$PROJECT_REF" --env-file "$EDGE_ENV"
npx --yes supabase@3.8.0 secrets list --remote="$PROJECT_REF"
npx --yes supabase@3.8.0 functions deploy --remote="$PROJECT_REF" --use-api \
  submit-enquiry media-sign media-finalize media-list media-publish media-withdraw dispatch-jobs
npx --yes supabase@3.8.0 functions list --remote="$PROJECT_REF"
```

Expect matching migration versions, all application secret names and all seven functions. Keep command output private. If a database password is requested, enter it at the prompt. Keep it out of shell history. Check the [CLI reference](https://supabase.com/docs/reference/cli/supabase-db-push), [function deployment](https://supabase.com/docs/guides/functions/deploy) and [secret management](https://supabase.com/docs/guides/functions/secrets) if your CLI differs.

## 6. Configure Auth and create the first owner

In the **target Supabase dashboard** complete these steps. The local TOML file alone does not configure hosted Auth.

1. Under Authentication, enable email/password login, disable public sign-ups and enable [TOTP enrolment and verification](https://supabase.com/docs/guides/auth/auth-mfa/totp). Set the Auth Site URL to this environment’s website origin.
2. Add the exact `/auth/callback` URL in [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls). Add `http://localhost:3000/auth/callback` only in a development or test project. On Vercel Preview the app prefers `https://${VERCEL_URL}/auth/callback` for resets. Add that exact deployment callback too. Start recovery on that deployment hostname so the browser returns to the same host with its recovery cookie. Update the entry after a deployment hostname changes.
3. Check the SMTP settings from step 4 and keep the standard recovery email [confirmation link](https://supabase.com/docs/guides/auth/auth-email-templates) using `{{ .ConfirmationURL }}`. In Authentication → Users create an email/password user for the first owner. Verify the person and their mailbox before marking the address confirmed. Use a unique temporary password through a private channel. Copy the user’s **Auth UUID**.
4. For the first owner only, open SQL Editor in the same project. Replace all three placeholders below. The example links a confirmed account or reactivates its matching disabled staff row after migration. Check the UUID and email together. Never run it for a new employee once an owner exists.

```sql
insert into public.admins (auth_user_id, email, full_name, role, is_active)
select u.id, u.email, 'REPLACE_WITH_OWNER_NAME', 'owner', true
from auth.users as u
where u.id = 'REPLACE_WITH_AUTH_UUID'::uuid
  and lower(u.email) = lower('REPLACE_WITH_OWNER_EMAIL')
  and u.email_confirmed_at is not null
  and not exists (
    select 1 from public.admins where role = 'owner' and is_active
  )
on conflict (auth_user_id) do update
set email = excluded.email, full_name = excluded.full_name,
    role = 'owner', is_active = true
where not public.admins.is_active
returning id, role, is_active;
```

Expect one row with `owner` and `true`. Zero rows means an owner already exists, the account is already active, or the confirmed identity did not match. Inspect the intended project and record before proceeding. A name containing a single quote needs two single quotes in SQL.

### Deploy the frontend and verify sign-in

1. Set the five frontend variables for the correct Vercel environment under **Project Settings → Environment Variables**. Enable [system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables) so the app receives `VERCEL_ENV` and `VERCEL_URL`. Never supply these manually. Deploy the selected branch from Vercel’s project page. Create a fresh deployment after [environment changes](https://vercel.com/docs/environment-variables). Browser values are compiled during the build.
2. Open the deployed URL. If the generated hostname changed, update Turnstile widget hostnames, the function origin and hostname lists, and the Auth callback allowlist. After editing the backend secrets file, repeat the `secrets set` command against the same remote. Keep the site restricted to the testing team until the staging checks pass.
3. Open `/little-masters-control`. Sign in, scan the QR code in an authenticator app and enter its code. Owners require this second factor (AAL2). Use **Forgot password?** to choose a new password of at least 12 characters. Open the recovery email in the same browser and finish promptly. The app uses a separate 15-minute recovery cookie. A verified authenticator is still required when enrolled.
4. For each additional person, create an individual confirmed Auth user first. In **Staff Access**, enter the correct UUID, matching email and name, then assign the minimum role. Review inactive users before reactivation, especially legacy rows whose roles were reset by migration 0002. A second verified owner helps with recovery. Never share an authenticator or log in with another staff member’s account.

## 7. Prepare reviewed content and start the worker

A new unseeded project has no programs or categories. The dashboard edits existing programs. The SQL below creates missing classes as **inactive** and categories as empty. Run it once in the target SQL Editor after migration, only for classes the school offers. Existing rows are preserved.

```sql
insert into public.programs
  (slug, name, age_group, timing, badge_color, short_description,
   full_description, display_order, is_active)
select slug, name, '', '', colour, '', '', position, false
from (values
  ('playgroup', 'Playgroup', 'yellow', 1),
  ('nursery', 'Nursery', 'orange', 2),
  ('lkg', 'Junior KG (LKG)', 'blue', 3),
  ('ukg', 'Senior KG (UKG)', 'green', 4)
) as classes(slug, name, colour, position)
on conflict (slug) do nothing;

insert into public.gallery_categories (slug, name, display_order)
values ('classrooms', 'Classrooms & Spaces', 1),
       ('activities', 'Creative Activities', 2),
       ('celebrations', 'Celebrations & Festivals', 3),
       ('sports', 'Sports & Play', 4),
       ('school-moments', 'School Moments', 5)
on conflict (slug) do nothing;
```

- In **Settings**, enter the school name, tagline, accurate session, phone, WhatsApp including country code, monitored email, address, hours, exact HTTPS directions link and Instagram profile. Keep admissions closed during setup. Refresh after creating the first settings row.
- In **Programs**, fill age bands, timings, descriptions and learning objectives. Review the `key_features` array in Table Editor → `public.programs`. Set `is_active` true there for each ready class. Keep the slugs exactly as shown. Check the public class pages.
- In **Website Content**, review and save the hero, welcome, principal and uniform sections. Add approved FAQs, notices, events and testimonials from the dashboard. Owner edits can appear immediately. Review any static text in `frontend/src/features` before launch. Test school dates in India time.
- In **Gallery**, add photos only after checking permission for public website use. Keep permission evidence private. Enter its reference, source, title, alt text, category, optional caption and crop focus. A homepage order from 1 to 6 features a photo. Editors can submit drafts. A verified owner reviews the preview and evidence, then publishes or withdraws. Do not upload the private Instagram review stills as public content.
- In Supabase, follow [schedule and verify the worker](../backend/README.md#schedule-and-verify-the-worker) now. Email and photo cleanup both depend on the worker. Test the schedule before opening admissions.

## 8. Test staging

From a separate terminal at the repository root run the route test below. It assumes all four classes are active and the origin is reachable without a Vercel login. On a protected preview run the test locally with staging settings and check the hosted routes in an authorised browser. Keep deployment protection enabled.

```bash
node frontend/tests/routes.mjs https://staging.school.example
```

### Acceptance checklist

- [ ] Check the [24 routes](architecture/Nextjs-route-checklist.csv), desktop and mobile navigation, direct reloads, two homepage anchors, unknown URL 404s, `/admin` redirects, `/robots.txt` and `/sitemap.xml`. Verify canonical links use the intended domain. Preview requests no indexing.
- [ ] Test owner MFA, logout, recovery, an expired link and a deactivated account. Confirm an editor sees photo drafts only. Confirm an admissions user sees just assigned enquiries.
- [ ] With admissions closed, confirm class enquiry buttons disappear and a general contact message still gets a reference. In staging set an academic session and open admissions. Submit one synthetic admission with a controlled parent email. Check the reference in the dashboard from another browser, assign it, add notes and schedule an India-time follow-up.
- [ ] Verify a school alert and a parent receipt in the test inboxes. The dashboard’s `accepted` means Resend accepted the request. Check actual receipt or bounce in Resend. Verify a contact without an email creates only a school alert.
- [ ] Upload a test JPEG, PNG or WebP up to 5 MB. Check signed review, no public draft, owner publication, homepage, gallery, keyboard controls, filters and withdrawal. Confirm the prior public URL stops serving the photo after cleanup.
- [ ] Verify production settings contain no test records, demo flag, local URLs or staging keys. Confirm backup restoration and record the known-good deployment and commit before the switch.

## 9. Go live and maintain the site

1. Repeat steps 3–8 for production with its own accounts and secrets. In the backend terminal set `PROJECT_REF` to the production reference and `EDGE_ENV=.env.production` before running **any** commands. Check the remote history and dry run again. Omit `--include-seed`. Never copy the test database into production.
2. In Vercel confirm the production branch and domain. Add the domain and follow [Vercel’s DNS instructions](https://vercel.com/docs/domains/working-with-domains/add-a-domain) for that exact project. Preserve Resend and school email records. Choose one canonical hostname and redirect alternate domains. Verify HTTPS and the final origin in all services. Ensure the production deployment was built with production values.
3. Confirm the site, contact channels, staff login and worker are healthy. Open admissions only with school approval, a nonempty academic session and active classes. Record the release and hand over account access via the school password manager. Only the assigned team should see family records.
4. On later releases check migration history, apply reviewed forward migrations, deploy changed functions, rebuild the frontend and repeat acceptance checks. Check quotas and unresolved emails or removals regularly. Rotate compromised secrets at their provider and update the matching destinations. Update the Vault and function copies of the worker token together.
5. If a release fails, close admissions and keep a verified phone contact visible. Restore a compatible known-good Vercel deployment and matching function versions. A frontend rollback does not undo database migrations or restore hidden photos. Preserve new enquiries and use a reviewed corrective migration or tested database recovery procedure. Keep access policies in effect.

For specific failures use the [troubleshooting table](../backend/README.md#troubleshooting).
