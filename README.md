# The Little Master’s Play Way School

This workspace contains a Next.js 16 App Router website and a Supabase backend. The public school site uses React 19, TypeScript, Tailwind 3 and bundled fonts. Staff sign in at `/little-masters-control`. The legacy `/admin` URL redirects there and preserves the path and query string.

## Start here

| Goal | Guide |
| --- | --- |
| Take over the repo and deploy the website | **[Complete setup and launch guide](docs/SETUP.md)** |
| Try the design without any provider accounts | [Local demo](#run-locally) |
| Run local Supabase, schedule delivery, monitor jobs or troubleshoot | [Backend runbook](backend/README.md) |

The two configuration templates serve different systems. [frontend/.env.example](frontend/.env.example) supplies Next.js and Vercel. [backend/.env.example](backend/.env.example) supplies Supabase Edge Functions. There is no root environment file. Do not commit filled-in copies.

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

Follow the [setup guide](docs/SETUP.md) in order. It covers provider accounts, environment values, migrations, the first owner, the scheduled worker, Vercel and the launch checklist. Use the same app with a separate staging project for end-to-end testing.

The public site uses a separate anonymous Supabase client. RLS enforces visibility. An empty database returns empty lists and missing settings close admissions. Both public forms wait for the backend to return a confirmed reference. Contact messages stay available when admissions close.

## Staff access

| Role | Available workflows |
| --- | --- |
| Owner with MFA | Review staff access, assign enquiries, manage site content and settings, approve and withdraw photos, inspect email job status |
| Admissions | Search assigned records, update status, enter private notes and schedule follow-up in India time |
| Editor | Upload private photo drafts and check their review status |

Create individual users in Supabase Auth first. Owners can link their existing UUIDs in Staff Access. Check the name, email and UUID before granting access. Page and program edits are published directly by the owner. The photo review queue is separate from the public gallery.

## Release notes

Vercel builds from `frontend`. A push does not apply the Supabase migrations or deploy functions. Before connecting an existing project, read the [migration checkpoint](docs/SETUP.md#5-apply-the-database-and-deploy-functions). Earlier staff require reactivation and legacy photos require permission review.

The confirmed school profile is [@the_little_masters_play_school](https://www.instagram.com/the_little_masters_play_school/). Review-only images and the illustrated review PDF are excluded from Git. Use approved originals for publication.

## Project references

- [Local verification and remaining release checks](docs/architecture/Verification.md)
- [Route checklist](docs/architecture/Nextjs-route-checklist.csv)
- [Migration plan](docs/architecture/Nextjs-migration.md), [backend proposal](docs/architecture/Backend-plan.md) and [design specification](docs/design/School-website-plan.md) record the planning decisions and future work.
