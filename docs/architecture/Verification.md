# Next.js migration verification

Local checks on 24 December 2026 used Node 24.19.0, pnpm 10.34.10 and Chromium. The [staging checklist](Nextjs-route-checklist.csv) remains open for a hosted environment.

| Check | Local result |
| --- | --- |
| Installation and compilation | Frozen lockfile install, TypeScript, ESLint and Next.js production builds passed. Both the fixture preview and a build configured for an isolated HTTP stand-in were exercised. |
| Routing | All 24 public pages returned 200 and the expected canonical path. The two invalid URLs returned 404. Legacy staff redirects preserved suffix and query. The staff response had no-store and noindex headers. Sitemap covered all 24 public destinations. |
| Browser | All 24 destinations loaded directly and after reload at 375 and 1440 CSS pixels. No page errors or horizontal document overflow were observed. The two home anchors cleared the sticky header. |
| Visual review | Compared the homepage with the pre-migration design. The layout, classroom artwork and typography were retained. See [desktop](../../output/preview/home-desktop.png) and [phone](../../output/preview/home-mobile.png). |
| Enquiries | With a simulated Turnstile widget and submission responses, each class opened with its own preselection and a blank age field. A failed admission retained input and retried with a fresh token and the original request ID. Contact sent no child fields and stayed available after admissions closed. |
| Gallery | Used the school emblem as a test image in a local 15-record fixture. Checked 12 initial items, pagination, category filtering, arrow keys and Escape. The real Instagram frames remain in private review. |
| Dashboard | Local development login, all 11 tabs, notes, India-time follow-up and logout passed. The production-style demo disabled form submissions and the local staff login. |
| Data and functions | PGlite with simulated Supabase roles and claims applied migrations 0001–0006 and the seed. The rollback SQL suite passed. All seven Deno functions passed type checking. Mock HTTP tests covered enquiry save, replay, validation, origin denial, challenge rejection and throttling. |
| Production settings | The Vercel configuration guard rejected incomplete settings and demo mode. It accepted an example complete HTTPS configuration. |

## Release work

- Verify the published school details and data, including timetable, phone, email and exact map location. Verify photo consent and source files before publishing.
- Apply migrations to an isolated Supabase project. Test Auth, MFA, recovery links, role changes, content writes, assigned enquiries and any existing data migration with real provider accounts.
- Validate both forms with real Turnstile tokens. Check Resend delivery and retries, Cron, Cloudinary upload signatures, draft access, metadata stripping, publication, removal and cache invalidation.
- Test a Vercel preview and recovery allowlist. Verify mobile performance under throttling, backup restoration and rollback before switching the domain.

The current editor role covers photo drafts. Owners directly manage other content. Editorial draft approval for non-photo content, bulk exports, a public document library and a visit booking calendar remain outside this migration.
