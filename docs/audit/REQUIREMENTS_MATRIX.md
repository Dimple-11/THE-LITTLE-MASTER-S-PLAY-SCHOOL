# Requirements Matrix
## The Little Master's Play Way School

Statuses: COMPLETE, PARTIAL, MISSING, BROKEN, UNVERIFIED, NOT APPLICABLE.

| ID | Requirement | Status | File Location | Missing Work | Priority |
|---|---|---|---|---|---|
| A1 | Homepage | COMPLETE | `src/pages/Home.tsx` | None | P1 |
| A2 | Hero section | COMPLETE | `src/pages/Home.tsx` | Hero title not bound to CMS (hardcoded) | P3 |
| A3 | School introduction | COMPLETE | `src/pages/Home.tsx` | None | P1 |
| A4 | About Us | COMPLETE | `src/pages/About/About.tsx` | None | P1 |
| A5 | Our Story | COMPLETE | `src/pages/About/OurStory.tsx` | None | P2 |
| A6 | Our Philosophy | COMPLETE | `src/pages/About/OurStory.tsx` | None | P2 |
| A7 | Principal's Message | COMPLETE | `src/pages/About/OurStory.tsx`, `src/admin/modules/ContentModule.tsx` | Principal body CMS partially wired | P2 |
| A8 | Facilities | COMPLETE | `src/pages/About/OurStory.tsx` | None | P2 |
| A9 | Playgroup page | COMPLETE | `src/pages/Academics/Academics.tsx` | None | P1 |
| A10 | Nursery page | COMPLETE | `src/pages/Academics/Academics.tsx` | None | P1 |
| A11 | LKG page | COMPLETE | `src/pages/Academics/Academics.tsx` | None | P1 |
| A12 | UKG page | COMPLETE | `src/pages/Academics/Academics.tsx` | None | P1 |
| A13 | Learning Approach | COMPLETE | `src/pages/Academics/Academics.tsx` | None | P2 |
| A14 | Activities | COMPLETE | `src/pages/LifeAtSchool/Activities.tsx` | None | P2 |
| A15 | Photo Gallery | COMPLETE | `src/pages/LifeAtSchool/Activities.tsx` | Empty state present; no real photos | P1 |
| A16 | Events | COMPLETE | `src/pages/LifeAtSchool/Activities.tsx` | None | P1 |
| A17 | Admissions page | COMPLETE | `src/pages/Admissions/Admissions.tsx` | None | P1 |
| A18 | Admission Process | COMPLETE | `src/pages/Admissions/Admissions.tsx` | None | P1 |
| A19 | Age Eligibility | COMPLETE | `src/pages/Admissions/Admissions.tsx` | None | P1 |
| A20 | FAQs | COMPLETE | `src/pages/Admissions/Admissions.tsx` | None | P2 |
| A21 | Contact Us | COMPLETE | `src/pages/Contact/Contact.tsx` | None | P1 |
| A22 | Privacy Policy | COMPLETE | `src/pages/Contact/Contact.tsx` | None | P2 |
| A23 | Footer | COMPLETE | `src/components/footer/Footer.tsx` | None | P2 |
| B1 | Desktop navbar | COMPLETE | `src/components/navbar/Navbar.tsx` | None | P1 |
| B2 | Mobile navbar | COMPLETE | `src/components/navbar/Navbar.tsx` | None | P1 |
| B3 | Dropdown menus | COMPLETE | `src/components/navbar/Navbar.tsx` | None | P1 |
| B4 | Nested navigation | PARTIAL | `src/components/navbar/Navbar.tsx` | Only one level of dropdowns | P3 |
| B5 | Active route indicators | COMPLETE | `src/components/navbar/Navbar.tsx` | None | P2 |
| B6 | Sticky navigation | COMPLETE | `src/components/navbar/Navbar.tsx` | None | P2 |
| B7 | Mobile accordion menus | PARTIAL | `src/components/navbar/Navbar.tsx` | Mobile uses grouped cards, not accordion | P3 |
| B8 | Enquire Now button | COMPLETE | `src/components/navbar/Navbar.tsx`, `src/components/common/AdmissionModal.tsx` | None | P1 |
| B9 | Broken links | COMPLETE | `src/App.tsx` | All declared routes resolve | P2 |
| B10 | Accessibility (nav) | PARTIAL | `src/components/navbar/Navbar.tsx` | Missing skip link, focus trap, keyboard handling | P2 |
| C1 | Branding consistency | COMPLETE | `tailwind.config.js`, `src/**` | None | P1 |
| C2 | Logo implementation | COMPLETE | `public/logo.png`, `src/**` | None | P1 |
| C3 | Colour palette | COMPLETE | `tailwind.config.js` | None | P1 |
| C4 | Typography | COMPLETE | `index.html`, `tailwind.config.js` | None | P2 |
| C5 | Font loading | COMPLETE | `index.html` | None | P2 |
| C6 | Spacing | COMPLETE | `src/**` | None | P3 |
| C7 | Layout hierarchy | COMPLETE | `src/**` | None | P3 |
| C8 | Button consistency | PARTIAL | `src/**` | Ad-hoc button styles across pages | P3 |
| C9 | Cards | COMPLETE | `src/**` | None | P3 |
| C10 | Illustrations | COMPLETE | `src/components/illustrations/*` | None | P2 |
| C11 | Responsive layouts | PARTIAL | `src/**` | Runtime verification not performed | P2 |
| C12 | Empty states | COMPLETE | `src/pages/LifeAtSchool/Activities.tsx` | Gallery empty state present | P2 |
| C13 | Loading states | PARTIAL | `src/admin/modules/*`, `src/components/common/AdmissionModal.tsx` | Limited; no global loading | P3 |
| C14 | Error states | PARTIAL | `src/**` | No global error boundary; partial feedback | P2 |
| C15 | Accessibility | PARTIAL | `src/**` | No reduced motion, limited ARIA | P2 |
| C16 | Visual consistency | COMPLETE | `src/**` | None | P3 |
| D1 | Hero animations | COMPLETE | `src/pages/Home.tsx` | None | P2 |
| D2 | Scroll reveals | MISSING | `src/pages/*` | No whileInView/useInView usage | P3 |
| D3 | Floating illustrations | COMPLETE | `src/components/illustrations/FloatingDoodles.tsx` | None | P3 |
| D4 | Hover interactions | COMPLETE | `src/**` | None | P3 |
| D5 | Dropdown animations | COMPLETE | `src/components/navbar/Navbar.tsx` | None | P3 |
| D6 | Page transitions | MISSING | `src/App.tsx` | No AnimatePresence between routes | P3 |
| D7 | Gallery interactions | COMPLETE | `src/pages/LifeAtSchool/Activities.tsx` | None | P2 |
| D8 | Button interactions | COMPLETE | `src/**` | None | P3 |
| D9 | Loading animations | PARTIAL | `src/**` | Limited spinners | P3 |
| D10 | Mobile animation performance | UNVERIFIED | `src/**` | Needs device testing | P3 |
| D11 | Reduced-motion support | MISSING | `src/**` | No prefers-reduced-motion handling | P3 |
| E1 | Supabase connection | PARTIAL | `src/lib/supabase.ts` | Credentials blank; runs offline | P1 |
| E2 | PostgreSQL schema | COMPLETE | `supabase/schema.sql` | None | P1 |
| E3 | Database migrations | MISSING | `supabase/` | Single schema dump; no versioned migrations | P2 |
| E4 | Table relationships | PARTIAL | `supabase/schema.sql` | Limited FKs (gallery category, admins) | P2 |
| E5 | Data types | COMPLETE | `supabase/schema.sql`, `src/types/index.ts` | None | P2 |
| E6 | Indexes | PARTIAL | `supabase/schema.sql` | Missing indexes on several tables | P3 |
| E7 | Row Level Security | PARTIAL | `supabase/schema.sql` | Authenticated users have full access; no admin-role check | P1 |
| E8 | Authentication | PARTIAL | `src/admin/AdminLogin.tsx`, `src/lib/supabase.ts` | Weak local fallback; demo passwords | P1 |
| E9 | Session management | PARTIAL | `src/admin/AdminPage.tsx` | localStorage flag only; no Supabase session validation | P1 |
| E10 | API integration | PARTIAL | `src/services/store.ts` | Direct client SDK; no server API | P2 |
| E11 | Error handling | PARTIAL | `src/services/store.ts` | Many calls ignore errors; no user feedback | P2 |
| E12 | Data validation | PARTIAL | `src/components/common/AdmissionModal.tsx` | Client-side only; no server-side validation | P2 |
| E13 | Environment variables | COMPLETE | `.env.example`, `src/lib/supabase.ts` | None | P1 |
| F1 | Admin login | PARTIAL | `src/admin/AdminLogin.tsx` | Demo credentials; weak password rules | P1 |
| F2 | Authentication protection | PARTIAL | `src/admin/AdminPage.tsx`, `src/App.tsx` | Client-side localStorage only | P1 |
| F3 | Dashboard overview | COMPLETE | `src/admin/modules/OverviewModule.tsx` | None | P2 |
| F4 | Admission management | COMPLETE | `src/admin/modules/AdmissionsModule.tsx` | None | P1 |
| F5 | Gallery management | PARTIAL | `src/admin/modules/GalleryModule.tsx` | Base64 only; no size limit; no storage | P1 |
| F6 | Events management | COMPLETE | `src/admin/modules/EventsModule.tsx` | None | P2 |
| F7 | Announcements | COMPLETE | `src/admin/modules/EventsModule.tsx` | None | P2 |
| F8 | Programs management | COMPLETE | `src/admin/modules/ProgramsModule.tsx` | None | P2 |
| F9 | Testimonials | COMPLETE | `src/admin/modules/TestimonialsFaqsModule.tsx` | None | P2 |
| F10 | FAQ management | COMPLETE | `src/admin/modules/TestimonialsFaqsModule.tsx` | None | P2 |
| F11 | School settings | COMPLETE | `src/admin/modules/SettingsModule.tsx` | None | P1 |
| F12 | Website content management | PARTIAL | `src/admin/modules/ContentModule.tsx`, `src/pages/Home.tsx` | Hero title not bound; principal message not wired to About page | P2 |
| F13 | Media uploads | PARTIAL | `src/admin/modules/GalleryModule.tsx` | Base64 only; no optimization/storage | P1 |
| F14 | Publish/unpublish controls | COMPLETE | `src/admin/modules/*` | None | P2 |
| F15 | Website preview | COMPLETE | `src/admin/AdminLayout.tsx` | None | P3 |
| G1 | Admission enquiry form | COMPLETE | `src/components/common/AdmissionModal.tsx` | None | P1 |
| G2 | Form validation | COMPLETE | `src/components/common/AdmissionModal.tsx` | None | P1 |
| G3 | Database submission | PARTIAL | `src/services/store.ts` | Supabase if configured; always mirrored locally | P1 |
| G4 | Reference ID generation | COMPLETE | `src/services/store.ts` | None | P2 |
| G5 | Confirmation messages | COMPLETE | `src/components/common/AdmissionModal.tsx` | None | P2 |
| G6 | Spam protection | MISSING | `src/components/common/AdmissionModal.tsx` | No CAPTCHA/rate limiting | P2 |
| G7 | Admin enquiry list | COMPLETE | `src/admin/modules/AdmissionsModule.tsx` | None | P1 |
| G8 | Status management | COMPLETE | `src/admin/modules/AdmissionsModule.tsx` | None | P2 |
| G9 | Internal notes | COMPLETE | `src/admin/modules/AdmissionsModule.tsx` | None | P3 |
| G10 | Error handling | PARTIAL | `src/services/store.ts`, `src/components/common/AdmissionModal.tsx` | Errors logged; user feedback limited | P2 |
| H1 | Storage integration | MISSING | `src/services/store.ts` | No Supabase Storage usage | P1 |
| H2 | Image uploads | PARTIAL | `src/admin/modules/GalleryModule.tsx` | Base64 DataURL only | P1 |
| H3 | File validation | PARTIAL | `src/admin/modules/GalleryModule.tsx` | Type check only; no size/dimension | P2 |
| H4 | File size restrictions | MISSING | `src/admin/modules/GalleryModule.tsx` | None enforced | P1 |
| H5 | Image optimisation | MISSING | `src/**` | No compression/resizing | P2 |
| H6 | Gallery categories | PARTIAL | `src/services/store.ts` | Categories localStorage-only; no admin CRUD | P3 |
| H7 | Image metadata | PARTIAL | `src/admin/modules/GalleryModule.tsx` | Alt text/caption; no EXIF/copyright | P3 |
| H8 | Alt text | COMPLETE | `src/admin/modules/GalleryModule.tsx` | None | P2 |
| H9 | Publishing | COMPLETE | `src/admin/modules/GalleryModule.tsx` | None | P2 |
| H10 | Deletion | COMPLETE | `src/admin/modules/GalleryModule.tsx` | None | P2 |
| H11 | Empty states | COMPLETE | `src/pages/LifeAtSchool/Activities.tsx` | None | P2 |
| I1 | Bundle size | PARTIAL | `vite.config.ts` | vendor-utils ~327KB gz 88KB | P3 |
| I2 | JavaScript dependencies | PARTIAL | `package.json` | Audit found vulnerabilities | P3 |
| I3 | Image loading | PARTIAL | `src/**` | Only 2 lazy; 1.4MB logo | P2 |
| I4 | Lazy loading | PARTIAL | `src/**` | Limited lazy loading | P2 |
| I5 | Font loading | COMPLETE | `index.html` | None | P3 |
| I6 | Animation overhead | PARTIAL | `src/**` | Framer Motion heavy; no reduced motion | P3 |
| I7 | Unnecessary rendering | PARTIAL | `src/**` | Some large components | P3 |
| I8 | Database query efficiency | PARTIAL | `src/services/store.ts` | select *; no pagination | P3 |
| I9 | Core Web Vitals | UNVERIFIED | `dist/` | Needs Lighthouse | P3 |
| I10 | Mobile performance | UNVERIFIED | `src/**` | Needs device testing | P3 |
| J1 | Exposed credentials | COMPLETE | `.env`, `.env.example` | No secrets committed | P1 |
| J2 | Authentication vulnerabilities | PARTIAL | `src/admin/AdminLogin.tsx` | Demo passwords; weak local auth | P1 |
| J3 | Missing RLS policies | PARTIAL | `supabase/schema.sql` | Authenticated = full access; no role check | P1 |
| J4 | Public access to private records | COMPLETE | `supabase/schema.sql` | Enquiries insert-only; published filters | P1 |
| J5 | Unprotected admin routes | PARTIAL | `src/App.tsx`, `src/admin/AdminPage.tsx` | Client-side guard only | P1 |
| J6 | Input validation | PARTIAL | `src/**` | Client-side only | P2 |
| J7 | File upload security | PARTIAL | `src/admin/modules/GalleryModule.tsx` | No size/type server validation | P2 |
| J8 | Environment variable handling | COMPLETE | `src/lib/supabase.ts` | None | P2 |
| J9 | Dependency vulnerabilities | PARTIAL | `package.json` | 3 advisories (1 high, 2 moderate) | P2 |
| K1 | Metadata | PARTIAL | `index.html` | Single static meta; no per-page | P2 |
| K2 | Page titles | PARTIAL | `index.html` | Single title; no per-route titles | P2 |
| K3 | Sitemap | COMPLETE | `public/sitemap.xml` | Static | P3 |
| K4 | Robots.txt | COMPLETE | `public/robots.txt` | None | P3 |
| K5 | Open Graph | PARTIAL | `index.html` | Basic OG tags only | P3 |
| K6 | Structured data | MISSING | `index.html` | No JSON-LD | P3 |
| K7 | Cloudflare Pages compatibility | COMPLETE | `public/_redirects`, `vite.config.ts` | None | P1 |
| K8 | SPA routing | COMPLETE | `public/_redirects` | None | P1 |
| K9 | Build configuration | COMPLETE | `vite.config.ts` | None | P2 |
| K10 | Environment configuration | COMPLETE | `.env.example` | None | P2 |
| K11 | Custom domain readiness | PARTIAL | `public/sitemap.xml`, `public/robots.txt` | Hardcoded domain; needs config | P3 |