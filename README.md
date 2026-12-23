# The Little Master’s Play Way School

This workspace contains a Next.js 16 App Router website and a Supabase backend. The public school site uses React 19, TypeScript, Tailwind 3 and bundled fonts. Staff sign in at `/little-masters-control`. The legacy `/admin` URL redirects there and preserves the path and query string.

## Run locally

Use Node 24 and pnpm 10.34.10. Run these commands at the repository root.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the homepage](http://localhost:3000) or [staff sign-in](http://localhost:3000/little-masters-control). With no Supabase configuration, development uses sample content and shows a button to fill the local demo login. The dashboard keeps temporary changes in memory. Reloading resets those changes. Public forms and uploads are disabled in this mode.

For a production-style local preview with sample content, leave Supabase unset and run both commands with the demo flag.

```sh
NEXT_PUBLIC_DEMO_MODE=true pnpm build
NEXT_PUBLIC_DEMO_MODE=true pnpm start
```

In another terminal, run the checks below. The route test expects the four standard programs to be active and a running server. An optional final argument selects its origin.

```sh
pnpm typecheck
pnpm lint
node frontend/tests/routes.mjs http://localhost:3000
```

## Connect staging

1. Follow the [backend guide](backend/README.md) to provision isolated Supabase Auth, apply the migrations, configure function secrets and deploy the seven Edge Functions. Configure Turnstile, Resend, Cloudinary and the recurring delivery and removal worker.
2. Copy [frontend/.env.example](frontend/.env.example) to `frontend/.env.local`. Set the variables below, restart development or rebuild the production bundle. Only publishable values belong in browser configuration.
3. Add the staging origin and its `/auth/callback` to the Supabase recovery allowlist. Use an exact staging hostname for Turnstile and include that origin in the backend’s allowed origins.
4. Create a verified owner account, link it to the staff table and enrol a TOTP authenticator. Use synthetic records to test admission and contact submissions, message delivery, staff access, photo approval, withdrawal, sign-out and password recovery.

| Frontend variable | Value |
| --- | --- |
| `SITE_URL` | Canonical HTTPS origin for metadata and authentication |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public widget key for the site |
| `NEXT_PUBLIC_DEMO_MODE` | Leave false with live services. Set true only for an isolated preview without Supabase |

The public site uses a separate anonymous Supabase client. RLS enforces visibility. An empty database returns empty lists and missing settings close admissions. Both public forms wait for the backend to return a confirmed reference. Contact messages stay available when admissions close.

## Staff access

| Role | Available workflows |
| --- | --- |
| Owner with MFA | Review staff access, assign enquiries, manage site content and settings, approve and withdraw photos, inspect email job status |
| Admissions | Search assigned records, update status, enter private notes and schedule follow-up in India time |
| Editor | Upload private photo drafts and check their review status |

Create individual users in Supabase Auth first. Owners can link their existing UUIDs in Staff Access. Check the name, email and UUID before granting access. Page and program edits are published directly by the owner. The photo review queue is separate from the public gallery.

## Deploy on Vercel

Choose the Next.js preset with `frontend` as the root directory, Node 24, the workspace lockfile and the default Next.js output. Give the build access to the workspace files above the project root. Use separate Preview and Production variables. A production Vercel build rejects missing settings and demo mode. Preview and demo pages request no indexing. Never place privileged database credentials, Cloudinary signing keys, Turnstile secrets or Resend keys in the frontend.

**Before cutover**, back up data and rehearse the migrations in staging. Migration 0002 deactivates previous staff pending role review. Migration 0005 hides existing gallery photos pending permission review. Resolve duplicate settings before 0006. Check for outstanding browser-only records from the old site before retiring it. Keep the previous deployment available for rollback and keep the backend write restrictions in effect.

Verify the domain, school phone, email, address, directions, timings, classes and session with the school. The seed is for local use. Import only reviewed content to production. The Instagram profile is [@the_little_masters_play_school](https://www.instagram.com/the_little_masters_play_school/). The three review stills in `output/gallery` are outside the website. Keep that folder private. Use cleared originals with a permission reference in the staff gallery. The homepage displays approved photos when available.

## Project references

- [Local verification and remaining release checks](docs/architecture/Verification.md)
- [Route checklist](docs/architecture/Nextjs-route-checklist.csv)
- [Migration plan](docs/architecture/Nextjs-migration.md), [backend proposal](docs/architecture/Backend-plan.md) and [design specification](docs/design/School-website-plan.md) record the planning decisions and future work.
