# Bugs and Issues
## The Little Master's Play Way School

### BUG-001
- **Description:** `.gitignore` contains a PowerShell heredoc wrapper instead of plain ignore patterns.
- **Severity:** Medium
- **File path:** `.gitignore`
- **Reproduction:** Open `.gitignore`; first line is `@"`.
- **Expected behaviour:** Valid gitignore patterns only.
- **Actual behaviour:** Git may misinterpret wrapper lines; protection unreliable.
- **Recommended fix:** Replace file contents with standard ignore patterns.

### BUG-002
- **Description:** Admin authentication is client-side only with weak fallback passwords.
- **Severity:** High
- **File path:** `src/admin/AdminPage.tsx`, `src/admin/AdminLogin.tsx`
- **Reproduction:** Open `/admin`; enter any password with >=6 characters in local mode.
- **Expected behaviour:** Secure authentication against Supabase or a protected credential store.
- **Actual behaviour:** Access granted without server validation.
- **Recommended fix:** Enforce Supabase Auth sessions; remove length-based fallback; add route guard.

### BUG-003
- **Description:** No file size limit on gallery uploads.
- **Severity:** Medium
- **File path:** `src/admin/modules/GalleryModule.tsx`
- **Reproduction:** Upload a very large image via Gallery manager.
- **Expected behaviour:** Reject files above a defined limit (e.g. 5MB).
- **Actual behaviour:** File converted to base64 and stored regardless of size.
- **Recommended fix:** Add size check and user-facing error; implement storage with limits.

### BUG-004
- **Description:** Hero headline is hardcoded and not bound to CMS title.
- **Severity:** Low
- **File path:** `src/pages/Home.tsx`
- **Reproduction:** Edit "Hero Big Headline" in admin CMS; reload home.
- **Expected behaviour:** Updated headline appears.
- **Actual behaviour:** Title remains "Little Steps, Big Dreams!".
- **Recommended fix:** Bind `heroContent?.title` to headline.

### BUG-005
- **Description:** Principal's message CMS content is not rendered on About/Principal page.
- **Severity:** Medium
- **File path:** `src/pages/About/OurStory.tsx`, `src/admin/modules/ContentModule.tsx`
- **Reproduction:** Edit principal message in CMS; visit `/about/principal`.
- **Expected behaviour:** Updated message displayed.
- **Actual behaviour:** Static text remains.
- **Recommended fix:** Fetch `page_content` for `principals_message` in PrincipalsMessage component.

### BUG-006
- **Description:** Official logo PNG is 1.47MB, impacting load time.
- **Severity:** Medium
- **File path:** `public/logo.png`
- **Reproduction:** Inspect file size / Lighthouse.
- **Expected behaviour:** Optimized image (<200KB).
- **Actual behaviour:** Large PNG served to all pages.
- **Recommended fix:** Compress/convert to WebP; provide smaller variants.

### BUG-007
- **Description:** No `prefers-reduced-motion` support.
- **Severity:** Low
- **File path:** `src/**`
- **Reproduction:** Enable reduced motion in OS; animations still run.
- **Expected behaviour:** Animations disabled/reduced.
- **Actual behaviour:** Full animations.
- **Recommended fix:** Add media query handling and `useReducedMotion`.

### BUG-008
- **Description:** Desktop dropdowns are hover-only and not keyboard accessible.
- **Severity:** Medium
- **File path:** `src/components/navbar/Navbar.tsx`
- **Reproduction:** Tab through navbar with keyboard.
- **Expected behaviour:** Dropdowns toggle via click/keyboard.
- **Actual behaviour:** Hover only.
- **Recommended fix:** Add click + keyboard (Enter/Space/Esc) handlers and focus management.

### BUG-009
- **Description:** Admission modal lacks focus trap and ESC handling.
- **Severity:** Medium
- **File path:** `src/components/common/AdmissionModal.tsx`
- **Reproduction:** Open modal; press Tab/Escape.
- **Expected behaviour:** Focus trapped; ESC closes.
- **Actual behaviour:** Focus escapes; ESC not handled.
- **Recommended fix:** Implement focus trap and keydown listener.

### BUG-010
- **Description:** Dependency vulnerabilities (1 high Zod, 2 moderate React Router).
- **Severity:** Medium
- **File path:** `package.json`, `pnpm-lock.yaml`
- **Reproduction:** `pnpm audit`.
- **Expected behaviour:** No high/moderate advisories.
- **Actual behaviour:** 3 vulnerabilities.
- **Recommended fix:** Upgrade zod and react-router-dom to patched versions (test for breaking changes).

### BUG-011
- **Description:** Single static page title; no per-route titles/metadata.
- **Severity:** Low
- **File path:** `index.html`, `src/App.tsx`
- **Reproduction:** Navigate routes; browser title unchanged.
- **Expected behaviour:** Route-specific titles.
- **Actual behaviour:** One title for all routes.
- **Recommended fix:** Set `document.title` per route via effect or helmet.

### BUG-012
- **Description:** Images stored as base64 Data URLs instead of Supabase Storage.
- **Severity:** Medium
- **File path:** `src/services/store.ts`, `src/admin/modules/GalleryModule.tsx`
- **Reproduction:** Upload gallery image; inspect DB/localStorage.
- **Expected behaviour:** Files in object storage with public URLs.
- **Actual behaviour:** Large base64 strings in DB/localStorage.
- **Recommended fix:** Implement Supabase Storage upload; store URLs.

### BUG-013
- **Description:** Gallery categories are localStorage-only even in Supabase mode.
- **Severity:** Low
- **File path:** `src/services/store.ts` (`getGalleryCategories`)
- **Reproduction:** Configure Supabase; categories still from localStorage.
- **Expected behaviour:** Categories fetched from DB.
- **Actual behaviour:** Always localStorage defaults.
- **Recommended fix:** Add Supabase branch to `getGalleryCategories`.

### BUG-014
- **Description:** RLS grants full access to any authenticated user; no admin role check.
- **Severity:** High
- **File path:** `supabase/schema.sql`
- **Reproduction:** Sign in as any Supabase user; perform admin CRUD.
- **Expected behaviour:** Only admins (via `admins` table) can write.
- **Actual behaviour:** Any authenticated user has full access.
- **Recommended fix:** Add role-based RLS policies referencing `admins.auth_user_id`.

### BUG-015
- **Description:** No spam protection on admission enquiry form.
- **Severity:** Medium
- **File path:** `src/components/common/AdmissionModal.tsx`
- **Reproduction:** Submit form repeatedly.
- **Expected behaviour:** CAPTCHA/rate limiting.
- **Actual behaviour:** Unlimited submissions.
- **Recommended fix:** Add honeypot + rate limiting; CAPTCHA if needed.

### BUG-016
- **Description:** No scroll reveals or page transitions.
- **Severity:** Low
- **File path:** `src/App.tsx`, `src/pages/*`
- **Reproduction:** Navigate/scroll; no entrance animations.
- **Expected behaviour:** Subtle reveals/transitions.
- **Actual behaviour:** None.
- **Recommended fix:** Add `whileInView` reveals and `AnimatePresence` route transitions sparingly.

### BUG-017
- **Description:** Admin login password placeholder contains control characters.
- **Severity:** Low
- **File path:** `src/admin/AdminLogin.tsx`
- **Reproduction:** Inspect placeholder.
- **Expected behaviour:** Clean placeholder.
- **Actual behaviour:** Garbled placeholder.
- **Recommended fix:** Replace placeholder with normal text.

### BUG-018
- **Description:** No global error boundary.
- **Severity:** Low
- **File path:** `src/App.tsx`
- **Reproduction:** Trigger render error.
- **Expected behaviour:** Fallback UI.
- **Actual behaviour:** White screen.
- **Recommended fix:** Add ErrorBoundary component.

### BUG-019
- **Description:** Admin bundle not code-split from main bundle.
- **Severity:** Low
- **File path:** `vite.config.ts`, `src/App.tsx`
- **Reproduction:** Build; admin code in main index chunk.
- **Expected behaviour:** Lazy-loaded admin chunk.
- **Recommended fix:** Use `React.lazy` for AdminPage.

### BUG-020
- **Description:** Hardcoded domain in sitemap and robots.
- **Severity:** Low
- **File path:** `public/sitemap.xml`, `public/robots.txt`
- **Reproduction:** Inspect files.
- **Expected behaviour:** Configurable domain.
- **Actual behaviour:** `thelittlemasters.edu.in` hardcoded.
- **Recommended fix:** Update during deployment or template.