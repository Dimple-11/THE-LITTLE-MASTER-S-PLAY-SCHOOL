# Backend & Security Audit
## The Little Master's Play Way School

### Database Status
- PostgreSQL schema defined in `supabase/schema.sql` (12 tables).
- RLS enabled on all tables.
- Seed data in `supabase/seed.sql`.
- No versioned migrations; single SQL dump.
- Application runs in offline/demo mode when Supabase env vars are blank (current state).

### Authentication
- Supabase Auth attempted in `AdminLogin.tsx` via `signInWithPassword`.
- Fallback: if Supabase auth fails or is unconfigured, any password of length >= 6 (or demo passwords) grants access.
- Demo credentials published in README: `admin@thelittlemasters.edu.in` / `playway123`.
- No password hashing/management in local mode (plain comparison).

### RLS
- Public SELECT on published/active rows; public INSERT on admission_enquiries.
- Authenticated role has full CRUD on all tables.
- No admin-role check: any authenticated Supabase user is treated as admin.
- `admins` table exists but is not referenced by RLS policies or app code.

### API Security
- No backend API; client talks directly to Supabase via anon key.
- No server-side validation; validation is client-side only (Zod).
- No rate limiting on enquiry submissions.

### Storage
- No Supabase Storage integration.
- Images stored as base64 Data URLs in DB/localStorage.
- No file size or dimension limits; no optimization.

### Input Validation
- Zod schema on admission form (`AdmissionModal.tsx`).
- Admin forms rely on basic required attributes; no schema validation.
- No server-side sanitization.

### Credential Management
- `.env` is blank; `.env.example` uses placeholders.
- No secrets committed (verified by inspection).
- `.gitignore` is malformed (contains PowerShell wrapper), reducing protection effectiveness.

### Security Risks
1. Admin authentication is client-side only (`localStorage` flag); `/admin` route is not protected at router level.
2. Weak local-mode password acceptance (any >= 6 chars).
3. Demo credentials documented publicly.
4. Supabase RLS grants full access to any authenticated user; no admin role enforcement.
5. No CAPTCHA/rate limiting on public enquiry form (spam risk).
6. Unrestricted file uploads (base64) with no size limits (storage abuse / DoS).
7. Dependency vulnerabilities: 1 high (Zod), 2 moderate (React Router).
8. No global error boundary; potential unhandled errors.
9. Hardcoded domain in sitemap/robots.