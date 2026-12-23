# Next.js migration plan

The Little Master’s Play Way School | Proposed migration | 24 December 2026

## Move the site in stages

Keep the approved design, existing links and Supabase backend. Move the frontend to the Next.js App Router on a separate branch and Vercel preview. Make the first preview prove that a parent can open the homepage, find a class and start an enquiry on a phone.

### Proposed decisions
| Area | Target | Reason |
| --- | --- | --- |
| Application | Next.js 16 App Router, compatible React 19 and React DOM, TypeScript, Node 24.x | Render public content in the initial HTML and keep interactive controls in small browser components. Pin supported patch versions at implementation. |
| Styling | Keep Tailwind 3.4, PostCSS, Lucide, Fredoka and Quicksand | Preserve the approved layout and isolate any visual changes caused by the framework move. |
| Backend | Supabase Postgres, Auth and Edge Functions | Keep validation and privileged writes in one place. Next.js serves pages and handles session-related routes. |
| Media and messaging | Cloudinary, Turnstile and Resend as proposed in the backend plan | These integrations have separate launch checks. Switching frameworks does not configure them. |
| Deployment | Vercel Next.js preset with frontend as the project root | Use the built-in server runtime for staff sessions, recovery callbacks and fresh school data. |

### Sequence and scope
1. Capture the approved Vite site, including work that has not yet been committed. Prepare a reversible Next.js branch. Keep the current school website available throughout migration.
2. Build the homepage and one academic program against explicit test fixtures. Move the remaining public pages after the navigation, typography and responsive comparisons pass.
3. Connect server reads, enquiry submission and staff sessions to staging. Build the backend changes alongside the page migration. Require both tracks to pass before accepting real records.
4. Verify the route checklist, rehearse rollback and then switch the production deployment. Defer the Tailwind upgrade, new booking system, new languages and dashboard redesign.

The companion Nextjs-route-checklist.csv maps every current public destination and both admin entry paths. All migration tests start as pending. This document records proposed work.

[Next.js support policy](https://nextjs.org/support-policy) · [Installation](https://nextjs.org/docs/app/getting-started/installation) · [Vercel Node versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

## Prepare a reversible foundation

The existing frontend uses Vite 6, React 18, React Router 6 and a shared data store. Keep the current frontend directory and its public assets. Use independent previews for the Vite baseline and the migration branch.

### Before changing dependencies
1. Save the existing tracked changes and new UI files, including SchoolIntro.tsx, Classroom.tsx and school.css, in an approved baseline snapshot. Keep the gallery review material outside the deployable app. Record the commit, build settings and deployment URL.
2. Run the locked baseline build and record screenshots at 375, 768, 1200 and 1440px. Capture page titles, incoming anchors, initial JavaScript and mobile loading measurements. Record existing defects separately.
3. Move frontend/src/pages to frontend/src/features and update imports while Vite still runs. Next.js treats src/pages as a router. These files currently export multiple screen components. Verify the Vite build again before converting routes.

### Build changes on the migration branch
| File or folder | Planned change |
| --- | --- |
| frontend/package.json | Add next, compatible react, react-dom, matching types, @supabase/ssr and lint tooling. Check React peer support for Framer Motion, React Hook Form, Lucide and confetti. Resolve conflicts without forcing installation. |
| Root scripts and lockfile | Keep the pnpm workspace and a single pnpm-lock.yaml. Pin a compatible pnpm version. Use pnpm --dir frontend for scripts because the root and frontend package names match. Update the root wrappers and CI together. |
| frontend/tsconfig.json | Preserve strict checks and the @/* alias. Add the Next.js plugin, generated types and next-env.d.ts. Drop the Vite Node project reference when unused. Keep public and config files at the frontend root. |
| frontend/src/app | Create layout.tsx, (site)/layout.tsx, (site)/page.tsx and not-found.tsx. Keep staff routes outside the public layout. Import index.css before school.css at the root. |

### Build gate
Use next dev, next build and next start. Run ESLint and TypeScript checks separately. Confirm the new homepage and one program load on direct refresh in the production build. Keep the old Vite build reproducible from its snapshot. Avoid a public catch-all that turns every URL into the homepage.

[Official Vite migration guide](https://nextjs.org/docs/app/guides/migrating/from-vite) · [Source folders](https://nextjs.org/docs/app/api-reference/file-conventions/src-folder) · [Next.js 16 changes](https://nextjs.org/docs/app/guides/upgrading/version-16)

## Preserve every school link

The current App.tsx defines 24 public destinations across four program slugs and the other public pages. Keep exact URLs. Under frontend/src/app, use (site) to share the public navigation and footer without adding a URL segment.

### Routing map
| Current URLs | Next.js placement and checks |
| --- | --- |
| / | (site)/page.tsx. Preserve the illustrated hero, #our-programs and #school-uniform. Test both anchors from another page and after a hard refresh. |
| /about and four subpages | (site)/about/page.tsx and nested story, philosophy, principal and facilities pages. Reuse the individual exports from About and OurStory. |
| /academics and five subpages | Create academics/page.tsx, a fixed approach/page.tsx and [slug]/page.tsx. Await params, match playgroup, nursery, lkg and ukg to active programs and return notFound() for unknown slugs. |
| /activities, /gallery, /celebrations, /events | Four independent pages under (site). Share data and components from the former LifeAtSchool module. Keep these paths at the root. |
| /admissions and four subpages | Create pages for the overview, process, eligibility, documents and faqs. Share the admission status and session across them. |
| /parents, /contact, /privacy-policy | Three pages under (site). Keep the privacy text separate from the interactive contact form. |
| /little-masters-control and /admin | Use (staff)/little-masters-control/[[...path]]/page.tsx for the canonical staff screen. Route /admin and its suffixes there with a temporary redirect, preserving query parameters. Handle legacy unknown suffixes like the current dashboard. |

### Navigation and search
Replace React Router Link and to with next/link and href. Use usePathname for active navigation and next/navigation only for imperative transitions. Remove BrowserRouter, manual scroll resets and RouteTitles after conversion. Check browser Back, keyboard navigation and sticky header offsets.

Use metadata and generateMetadata for titles, descriptions and canonical URLs. Generate sitemap.ts and robots.ts using the verified domain. The old sitemap has 17 entries. Include each indexable public page once. Exclude staff, auth and preview URLs. Add noindex to staff pages and previews. Replace the static sitemap and robots files together to prevent duplicate routes.

[Dynamic routes](https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes) · [Metadata](https://nextjs.org/docs/app/getting-started/metadata-and-og-images)

## Keep the approved interface

Render page copy, navigation links, program summaries and publication dates on the server. Send interactive code only where parents and staff use it. Preserve the current components and split them at the places where state or browser access begins.

### Component boundaries
| Surface | Server responsibility | Browser responsibility |
| --- | --- | --- |
| Public layout | Read public settings, supply the navigation data and render footer links. | Menu state, Escape, focus restoration and active route styling. |
| Home and academics | Render the hero, classroom illustration, program details, notices and future events. | Program enquiry buttons, selected animations and other event handlers. |
| Enquiry and contact | Pass the session, open status and approved list of classes. | A shared AdmissionProvider owns the dialog and selected class. Buttons pass a class value. Forms handle validation, challenge, retry and confirmation. |
| Gallery and FAQs | Return only published gallery metadata, first-page items, available categories and FAQs. | Category filters, Load more, photo dialog, keyboard controls and expandable questions. |
| Staff dashboard | Verify staff permissions and return only permitted data for the selected module. | Existing tabs, uploads, form drafts and confirmations. Keep admin scripts out of public routes. |

### Implementation notes
1. In (site)/layout.tsx, wrap the server-rendered children with a small client provider. Replace callbacks passed through server page props with client buttons that read provider state. Close the dialog on navigation and keep the selected class independent from the age field.
2. Keep window, document and localStorage calls in browser effects or event handlers. Client Components can still render on the server. Remove the AdminPage localStorage initializer. Load confetti on confirmed success. Use a consistent Asia/Kolkata calendar date for event filtering.
3. Preserve the Tailwind scan paths and colour variables. Replace the Google Fonts links from index.html with next/font or licensed local files. Update the Tailwind families and explicit font declarations in school.css. Check line breaks and fallback fonts.
4. Keep the hero’s SVG clip and image reference intact initially. Give ordinary images intrinsic dimensions. Use Cloudinary sizes or a custom loader for approved gallery images to avoid paying twice for transformations. Keep review-only reel stills outside public assets.

[Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) · [Images](https://nextjs.org/docs/app/getting-started/images) · [Fonts](https://nextjs.org/docs/app/getting-started/fonts)

## Connect Supabase safely

Separate the framework work from the backend work in Backend-plan.md. The Next.js preview can be developed with test fixtures while the enquiry transaction, staff policies and Cloudinary approval flow are built. Production must never silently switch to those fixtures.

### Data and identity
| Area | Implementation decision |
| --- | --- |
| Browser configuration | Replace import.meta.env.VITE_SUPABASE_URL with process.env.NEXT_PUBLIC_SUPABASE_URL. Move the browser-safe key to NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Add NEXT_PUBLIC_TURNSTILE_SITE_KEY. Configure each Vercel environment before building. |
| Private configuration | Keep Cloudinary API secrets, Resend credentials, Turnstile secret and privileged database credentials in the Supabase functions that use them. Keep the canonical SITE_URL in server configuration. Verify no secrets reach client props or bundles. |
| Public reads | Split services/store.ts into public read functions, staff operations and explicit demo fixtures. Use a public-only Supabase client without staff cookies for public data. Return empty lists as empty. Show a retry path on failure. |
| Staff sessions | Add separate request-scoped server and browser clients using @supabase/ssr. Use src/proxy.ts to refresh staff sessions. Verify claims and an active role in the server data layer and protected operations. Enforce row-level policies in Supabase. |
| Recovery | Add a dedicated callback and password-update flow. Update Supabase redirect allowlists and AdminLogin.tsx together. Test a valid link, expired link, logout and deactivation on both staff URLs. Plan for staff to sign in again at cutover. |

### Freshness rules
Start with request-time reads for live settings, gallery visibility, notices and events. Explicitly opt into request rendering where necessary, for example with connection() before database reads. Keep protected and cookie-bearing responses out of shared caches. Never cache private photo links. Introduce caching for stable content only after measuring and testing invalidation.

### Release dependency
Both forms call the same submit-enquiry function from the backend plan. The database supplies IDs. The server validates the challenge, admission status and request ID, then saves the enquiry and email jobs together. Retry with the same request ID and a fresh challenge. Show a reference only after a confirmed save. Never return success because a local copy exists.

[Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs) · [Request rendering](https://nextjs.org/docs/app/api-reference/functions/connection) · [Data fetching](https://nextjs.org/docs/app/getting-started/fetching-data)

## Test, deploy and roll back

A successful build is only the first check. Test an isolated Vercel preview using the route checklist and synthetic families. Capture results for the release candidate and keep the previous deployment available until the school accepts the switch.

### Acceptance checks
| Test | Evidence required before promotion |
| --- | --- |
| Build and assets | Fresh pnpm install --frozen-lockfile, lint, type check, production build and start pass on the pinned Node version. No missing assets, hydration warnings, unhandled browser errors or staff scripts in the initial public bundle. |
| Public pages | Open each URL directly, reload and follow its links. Inspect initial HTML for meaningful copy. Check metadata, canonical links, both homepage anchors, Back, sitemap and proper HTTP 404 responses for invalid paths. |
| Mobile and desktop | Compare with the approved screenshots. Check 320, 375, 768, 1200 and 1440px, 200% zoom, keyboard navigation, reduced motion and the gallery viewer. Compare median mobile loading and layout shift across three equivalent runs. |
| Enquiries | Select UKG on a phone, choose age separately, submit and verify the same reference on another device. Test retry, failed save, closed admissions, a general message and email downtime. |
| Staff and photos | Confirm anonymous and inactive accounts cannot read protected data. Check access by role. Upload a draft, verify it remains private, then publish and withdraw an approved test asset. Confirm removal on both public pages and at the delivery URL. |

### Vercel cutover
1. Remove the Vite entry point, plugin, generated config files, obsolete TypeScript build outputs and React Router once unused. Remove public/_redirects and any index.html rewrite. Update README, CI, .env.example and .gitignore for Next.js.
2. Keep frontend as root. Select the Next.js preset and clear old dist and static build overrides. Set the production domain, auth callbacks and Turnstile hostnames. Verify public variables were set at build time. Rehearse the switch without moving the live domain.
3. Promote a tested production build, verify the school contact details and run one controlled enquiry. Monitor routing failures, staff sign-in, submissions and photo visibility for the first school day.

### Rollback
On lost enquiries, private data exposure or broken critical routes, stop affected writes and restore the last compatible deployment. Keep database policies and photo withdrawals in place. A frontend rollback cannot reverse database changes. If the old build can falsely confirm saves, use a verified contact-only fallback until repaired. Reconcile pending requests before reopening.

[Vercel Next.js](https://vercel.com/docs/frameworks/full-stack/nextjs) · [Deployment rollback](https://vercel.com/docs/instant-rollback)
