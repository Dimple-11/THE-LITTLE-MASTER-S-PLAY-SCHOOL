# P0.1 Production Security Hardening Report
## The Little Master's Play Way School

### Demo Authentication
- **Vulnerability:** Demo login accepted a documented password in all environments.
- **Risk level:** High
- **Fix implemented:** Demo authentication now gated behind `import.meta.env.DEV`; production fails closed when Supabase is not configured.
- **Test performed:** Code inspection + production build (import.meta.env.DEV is false in production).
- **Actual test result:** Demo login path is development-only; production bundle does not authenticate via `playway123` (verified by code path).
- **Remaining limitations:** Demo password string may still be present in source; production path is unreachable.

### Supabase RLS Deployment Readiness
- **Vulnerability:** Recursive admin checks and broad authenticated access.
- **Risk level:** High
- **Fix implemented:** Added `public.is_admin()` SECURITY DEFINER function; all protected-table policies now use it. Created versioned migration `supabase/migrations/0001_initial_schema.sql`.
- **Test performed:** Code inspection of schema.sql.
- **Actual test result:** RLS enabled on all 12 tables; admin policies reference active admin record.
- **Remaining limitations:** Not applied to a live database; no live verification performed.

### Rate Limiting
- **Vulnerability:** Only client-side login lockout existed.
- **Risk level:** Medium
- **Fix implemented:** None server-side (no custom backend in architecture).
- **Test performed:** Architecture inspection.
- **Actual test result:** Supabase Auth provides built-in rate limits; client lockout remains UI-only.
- **Remaining limitations:** No custom server-side rate limiting; rely on Supabase defaults.

### Image and File Security
- **Vulnerability:** No upload size/type enforcement.
- **Risk level:** Medium
- **Fix implemented:** Gallery uploads now validate MIME type (PNG/JPG/WebP/GIF) and enforce 5MB limit.
- **Test performed:** Code inspection.
- **Actual test result:** Oversized/invalid files rejected with alert.
- **Remaining limitations:** Validation is client-side only; storage still uses base64; no Supabase Storage yet.

### Dependency Vulnerabilities
- **Vulnerability:** 1 high (Zod), 2 moderate (React Router).
- **Risk level:** Medium/High
- **Fix implemented:** None (patched versions require major upgrades: Zod 4.x, React Router 7.x).
- **Test performed:** `pnpm audit`.
- **Actual test result:** 3 vulnerabilities remain.
- **Remaining limitations:** Major upgrades deferred to avoid breaking changes; track for future migration.

### Automated Security Tests
- **Vulnerability:** No test framework or tests exist.
- **Risk level:** Medium
- **Fix implemented:** None (no test runner installed; adding one would introduce new dependencies).
- **Test performed:** Manual browser verification of anonymous access and demo login.
- **Actual test result:** Anonymous users see login gate; demo login succeeds in dev.
- **Remaining limitations:** No automated test suite; manual verification only.

### Production-Readiness Checklist
- [x] Demo auth disabled outside development mode
- [x] Admin routes protected client-side
- [x] RLS policies role-based in schema
- [x] Versioned migration file created
- [x] Upload size/type validation added
- [ ] Live Supabase project configured and migrations applied
- [ ] Admin user record created in `admins` table
- [ ] Supabase Storage bucket and policies implemented
- [ ] Dependency vulnerabilities resolved
- [ ] Automated security tests added
- [ ] Demo mode disabled in production deployment

### Unresolved Risks
- Live database not configured or verified.
- No Supabase Storage.
- Dependency vulnerabilities remain.
- No automated tests.
- Client-side validation only for uploads.