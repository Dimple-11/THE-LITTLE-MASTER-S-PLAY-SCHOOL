# Development Roadmap
## The Little Master's Play Way School

### P0: Critical Security and Application-Breaking Issues

#### TASK-P0-01: Fix malformed .gitignore
- **Priority:** P0
- **Dependencies:** None
- **Files affected:** `.gitignore`
- **Expected outcome:** Valid ignore patterns; secrets and build artifacts ignored.
- **Acceptance criteria:** `git status` no longer tracks `.env`, `dist/`, `node_modules/`.

#### TASK-P0-02: Secure admin authentication
- **Priority:** P0
- **Dependencies:** Supabase project
- **Files affected:** `src/admin/AdminLogin.tsx`, `src/admin/AdminPage.tsx`, `src/App.tsx`, `supabase/schema.sql`
- **Expected outcome:** Admin access requires valid Supabase Auth session; local demo mode clearly marked.
- **Acceptance criteria:** No length-based password acceptance; route guard redirects unauthenticated users.

#### TASK-P0-03: Enforce admin role in RLS
- **Priority:** P0
- **Dependencies:** TASK-P0-02
- **Files affected:** `supabase/schema.sql`
- **Expected outcome:** Only users in `admins` table can perform writes.
- **Acceptance criteria:** Non-admin authenticated users cannot insert/update/delete.

#### TASK-P0-04: Protect admin routes
- **Priority:** P0
- **Dependencies:** TASK-P0-02
- **Files affected:** `src/App.tsx`, `src/admin/AdminPage.tsx`
- **Expected outcome:** `/admin/*` requires authentication.
- **Acceptance criteria:** Unauthenticated navigation to `/admin` shows login; no admin data loads.

#### TASK-P0-05: Add file size limits and validation
- **Priority:** P0
- **Dependencies:** None
- **Files affected:** `src/admin/modules/GalleryModule.tsx`
- **Expected outcome:** Reject oversized/invalid uploads with clear message.
- **Acceptance criteria:** Files >5MB rejected; non-image types rejected.

### P1: Core Website and Admission Functionality

#### TASK-P1-01: Optimize logo and images
- **Priority:** P1
- **Dependencies:** None
- **Files affected:** `public/logo.png`, `src/**` image references
- **Expected outcome:** Faster LCP; smaller payload.
- **Acceptance criteria:** Logo <200KB; lazy loading on below-fold images.

#### TASK-P1-02: Wire CMS hero title
- **Priority:** P1
- **Dependencies:** None
- **Files affected:** `src/pages/Home.tsx`
- **Expected outcome:** Hero headline editable from admin.
- **Acceptance criteria:** Changing hero title in CMS updates homepage.

#### TASK-P1-03: Wire principal's message CMS to About page
- **Priority:** P1
- **Dependencies:** None
- **Files affected:** `src/pages/About/OurStory.tsx`, `src/admin/modules/ContentModule.tsx`
- **Expected outcome:** Principal message editable and displayed.
- **Acceptance criteria:** CMS edits reflect on `/about/principal`.

#### TASK-P1-04: Implement Supabase Storage for gallery
- **Priority:** P1
- **Dependencies:** Supabase project
- **Files affected:** `src/services/store.ts`, `src/admin/modules/GalleryModule.tsx`
- **Expected outcome:** Images stored in object storage; DB stores URLs.
- **Acceptance criteria:** Uploads succeed and render from storage URL.

#### TASK-P1-05: Add gallery categories to Supabase
- **Priority:** P1
- **Dependencies:** TASK-P1-04
- **Files affected:** `src/services/store.ts`, `supabase/schema.sql`
- **Expected outcome:** Categories managed in DB.
- **Acceptance criteria:** `getGalleryCategories` reads from Supabase when configured.

#### TASK-P1-06: Configure Supabase environment
- **Priority:** P1
- **Dependencies:** Supabase project creation
- **Files affected:** `.env`
- **Expected outcome:** Live DB mode active.
- **Acceptance criteria:** `isSupabaseConfigured()` returns true; data persists server-side.

#### TASK-P1-07: Add spam protection to enquiry form
- **Priority:** P1
- **Dependencies:** None
- **Files affected:** `src/components/common/AdmissionModal.tsx`, `src/services/store.ts`
- **Expected outcome:** Reduced spam submissions.
- **Acceptance criteria:** Honeypot field + basic rate limiting in place.

### P2: Backend, Database and Admin Dashboard

#### TASK-P2-01: Create versioned database migrations
- **Priority:** P2
- **Dependencies:** None
- **Files affected:** `supabase/migrations/*`
- **Expected outcome:** Reproducible schema changes.
- **Acceptance criteria:** Migration files run in order to build schema.

#### TASK-P2-02: Add missing indexes
- **Priority:** P2
- **Dependencies:** TASK-P2-01
- **Files affected:** `supabase/schema.sql` / migrations
- **Expected outcome:** Improved query performance.
- **Acceptance criteria:** Indexes on FKs and filter columns.

#### TASK-P2-03: Add server-side validation
- **Priority:** P2
- **Dependencies:** Supabase Edge Functions or RLS checks
- **Files affected:** `src/services/store.ts`, Supabase policies
- **Expected outcome:** Invalid data rejected at DB boundary.
- **Acceptance criteria:** Malformed inserts fail.

#### TASK-P2-04: Admin CRUD for gallery categories
- **Priority:** P2
- **Dependencies:** TASK-P1-05
- **Files affected:** `src/admin/modules/GalleryModule.tsx`
- **Expected outcome:** Admins can add/edit/delete categories.
- **Acceptance criteria:** Category changes persist and reflect in public gallery.

#### TASK-P2-05: Per-page titles and metadata
- **Priority:** P2
- **Dependencies:** None
- **Files affected:** `src/App.tsx`, `src/pages/*`
- **Expected outcome:** Route-specific document titles.
- **Acceptance criteria:** Each route sets a unique title.

#### TASK-P2-06: Add structured data (JSON-LD)
- **Priority:** P2
- **Dependencies:** None
- **Files affected:** `index.html`, `src/pages/*`
- **Expected outcome:** SEO structured data present.
- **Acceptance criteria:** Organization/School schema validates.

#### TASK-P2-07: Upgrade vulnerable dependencies
- **Priority:** P2
- **Dependencies:** None
- **Files affected:** `package.json`, `pnpm-lock.yaml`
- **Expected outcome:** No high/moderate advisories.
- **Acceptance criteria:** `pnpm audit` clean (or documented exceptions).

### P3: Advanced Animations, Interactions and Learning Games

#### TASK-P3-01: Add reduced-motion support
- **Priority:** P3
- **Dependencies:** None
- **Files affected:** `src/**`
- **Expected outcome:** Respect OS reduced-motion preference.
- **Acceptance criteria:** Animations disabled when preference set.

#### TASK-P3-02: Add scroll reveals
- **Priority:** P3
- **Dependencies:** None
- **Files affected:** `src/pages/Home.tsx`, `src/pages/About/OurStory.tsx`
- **Expected outcome:** Subtle section entrance animations.
- **Acceptance criteria:** Reveals trigger once on viewport entry; performant.

#### TASK-P3-03: Add page transitions
- **Priority:** P3
- **Dependencies:** None
- **Files affected:** `src/App.tsx`
- **Expected outcome:** Smooth route transitions.
- **Acceptance criteria:** No layout shift or jank.

#### TASK-P3-04: Keyboard-accessible dropdowns
- **Priority:** P3
- **Dependencies:** None
- **Files affected:** `src/components/navbar/Navbar.tsx`
- **Expected outcome:** Dropdowns usable via keyboard.
- **Acceptance criteria:** Tab/Enter/Space/Esc work.

#### TASK-P3-05: Focus trap in modal
- **Priority:** P3
- **Dependencies:** None
- **Files affected:** `src/components/common/AdmissionModal.tsx`
- **Expected outcome:** Accessible modal.
- **Acceptance criteria:** Focus trapped; ESC closes.

#### TASK-P3-06: Code-split admin bundle
- **Priority:** P3
- **Dependencies:** None
- **Files affected:** `src/App.tsx`, `vite.config.ts`
- **Expected outcome:** Smaller main bundle.
- **Acceptance criteria:** Admin loaded lazily.

### P4: Optimisation, SEO and Deployment

#### TASK-P4-01: Add error boundary
- **Priority:** P4
- **Dependencies:** None
- **Files affected:** `src/App.tsx`
- **Expected outcome:** Graceful error fallback.
- **Acceptance criteria:** Render errors show fallback UI.

#### TASK-P4-02: Configure custom domain and metadata
- **Priority:** P4
- **Dependencies:** Deployment
- **Files affected:** `public/sitemap.xml`, `public/robots.txt`
- **Expected outcome:** Correct production URLs.
- **Acceptance criteria:** Sitemap matches deployed domain.

#### TASK-P4-03: Add pagination to admin lists
- **Priority:** P4
- **Dependencies:** None
- **Files affected:** `src/admin/modules/*`
- **Expected outcome:** Better performance with large datasets.
- **Acceptance criteria:** Lists paginated.

#### TASK-P4-04: Lighthouse/Core Web Vitals pass
- **Priority:** P4
- **Dependencies:** TASK-P1-01, TASK-P3-01
- **Files affected:** `src/**`
- **Expected outcome:** Good CWV scores.
- **Acceptance criteria:** LCP <2.5s, CLS <0.1 on mobile.