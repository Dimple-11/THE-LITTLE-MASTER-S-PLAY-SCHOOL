# Repository Overview
## The Little Master's Play Way School

### 1. Project Architecture
- **Type:** Single-page application (SPA) with client-side routing.
- **Frontend:** React 18 + TypeScript + Vite 6.
- **Styling:** Tailwind CSS 3.4 with a custom brand palette.
- **Animations:** Framer Motion, canvas-confetti.
- **Routing:** React Router DOM 6 (`BrowserRouter`).
- **Forms:** React Hook Form + Zod.
- **Backend (optional):** Supabase (PostgreSQL + Auth + Storage) via `@supabase/supabase-js`.
- **Offline fallback:** All data persisted to `localStorage` when Supabase is not configured.
- **Deployment target:** Cloudflare Pages (SPA `_redirects`).

### 2. Repository Root Layout
Project lives in `The_Little_Master/`. Root of repo (`School/`) contains only the project folder and `.git`.

Key top-level files:
- `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`
- `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`
- `tailwind.config.js`, `postcss.config.js`
- `index.html`
- `.env`, `.env.example`, `.gitignore`
- `README.md`

Folders:
- `src/` — application source
- `public/` — static assets served as-is (`logo.png`, `robots.txt`, `sitemap.xml`, `_redirects`)
- `assets/` — original branding assets (`logo.png`, `Dress.png`) (not served directly)
- `supabase/` — `schema.sql`, `seed.sql`
- `dist/` — production build output (generated)
- `docs/audit/` — this audit documentation

### 3. Source Folder Structure
```
src/
  main.tsx                 # React root mount
  App.tsx                  # Route definitions + global layout
  vite-env.d.ts
  admin/
    AdminPage.tsx          # Admin shell + data loading
    AdminLayout.tsx        # Sidebar layout
    AdminLogin.tsx         # Login form (demo creds)
    modules/               # Overview, Admissions, Gallery, Events, Announcements, Programs, Settings, Content, Testimonials/FAQs
  components/
    navbar/Navbar.tsx
    footer/Footer.tsx
    common/AdmissionModal.tsx
    games/LittleLearnersCorner.tsx
    illustrations/*        # SVG/vector illustrations
  pages/
    Home.tsx
    About/{About,OurStory}.tsx
    Academics/Academics.tsx
    LifeAtSchool/Activities.tsx
    Admissions/Admissions.tsx
    Contact/Contact.tsx
  lib/supabase.ts          # Supabase client factory
  services/store.ts         # DataStore (Supabase or localStorage)
  styles/index.css
  types/index.ts
```

### 4. Technology Stack
| Layer | Technology |
|---|---|
| UI | React 18.3, TypeScript 5.7 |
| Build | Vite 6.1 |
| Styling | Tailwind CSS 3.4, PostCSS, Autoprefixer |
| Animation | Framer Motion 12.4, canvas-confetti |
| Routing | React Router DOM 6.29 |
| Forms | React Hook Form 7.54, Zod 3.24 |
| Icons | Lucide React |
| Backend | Supabase JS 2.48 (optional) |
| DB | PostgreSQL (Supabase) |
| Package manager | pnpm (lockfile present) |

### 5. Main Entry Points
- `index.html` — HTML shell, fonts, meta tags, favicon `/logo.png`.
- `src/main.tsx` — mounts `<App />` into `#root`.
- `src/App.tsx` — defines all routes and global providers (Navbar, Footer, AdmissionModal).

### 6. Routing Architecture
- `/admin/*` → `AdminPage` (own layout, no public Navbar/Footer).
- `*` → public layout with Navbar + Footer + routes:
  - `/`, `/about`, `/about/*`, `/academics`, `/academics/:slug`, `/academics/approach`
  - `/activities`, `/gallery`, `/celebrations`, `/events`
  - `/admissions`, `/admissions/*`
  - `/contact`, `/privacy-policy`
  - `*` → `NotFound`

### 7. Backend Architecture
- Optional Supabase client created in `src/lib/supabase.ts` based on `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`.
- `isSupabaseConfigured()` gates all DB calls.
- `DataStore` in `src/services/store.ts` implements a dual-mode (Supabase vs localStorage) repository for settings, programs, gallery, events, announcements, testimonials, FAQs, page content, admissions.
- Gallery categories are localStorage-only even in Supabase mode.
- No server-side API, no Edge Functions, no middleware.

### 8. Database Architecture
- Schema in `supabase/schema.sql` (12 tables: admins, school_settings, admission_enquiries, programs, gallery_categories, gallery, events, announcements, testimonials, faqs, documents, page_content).
- RLS enabled on all tables with public read for published/active rows and public insert for enquiries; authenticated users get full access.
- `supabase/seed.sql` provides initial settings, programs, categories, FAQs, page content.
- No migration versioning; single schema dump.

### 9. Deployment Setup
- Build: `tsc -b && vite build` → `dist/`.
- SPA fallback: `public/_redirects` (`/* /index.html 200`).
- `public/robots.txt`, `public/sitemap.xml`.
- Cloudflare Pages compatible.

### 10. Important Dependencies
- `@supabase/supabase-js`, `react-router-dom`, `framer-motion`, `react-hook-form`, `zod`, `canvas-confetti`, `lucide-react`, `clsx`, `tailwind-merge`.
- Dev: Vite, TypeScript, Tailwind, PostCSS, Autoprefixer, types.

### 11. Known Configuration Notes
- `.env` is currently blank (offline/demo mode).
- `.gitignore` is malformed (contains a PowerShell heredoc wrapper instead of being a plain ignore file).
- `assets/Dress.png` (uniform reference) is not served publicly; only `assets/logo.png` is mirrored to `public/logo.png`.
- No test framework or test files present.
- No lint script in `package.json`.