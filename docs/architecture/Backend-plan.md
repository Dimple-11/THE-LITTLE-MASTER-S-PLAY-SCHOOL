# Backend implementation plan

The Little Master’s Play Way School | Proposed architecture | 24 December 2026

## What to build first

Keep the React website on Vercel and use Supabase for accounts, PostgreSQL and server functions. Start with one measurable result. A parent submits an enquiry, gets a valid reference and a staff member sees it on another device.

### Service responsibilities
| Service | Responsibility | When it fails |
| --- | --- | --- |
| Vercel | Serve the Vite build, handle deep links and isolate preview environments. | Roll back the frontend to the last compatible deployment. |
| Supabase | Store school records, authorise staff, run transactions and schedule jobs. | Keep verified static information visible. Disable saves and show the school contact option. |
| Cloudflare Turnstile | Check public form submissions on the server before accepting new records. | Offer retry with a fresh challenge or a direct call. |
| Cloudinary | Protect gallery originals and deliver resized, approved photo copies. | Keep drafts private. Show available photos and retry failed uploads individually. |
| Resend | Send school alerts, optional parent receipts and account recovery email. | Preserve the enquiry. Show a pending notification in the dashboard and retry separately. |

### Where requests go
Parents and staff use the Vercel site. Public pages read published data through Supabase. Public forms, photo approvals and privileged staff actions go through Edge Functions. PostgreSQL stores the decisions. A scheduled worker delivers queued notifications independently.

### Why this order matters
The repository already defines 12 tables and an active-admin check. The current store generates text IDs such as enq- and gal- for UUID columns. An enquiry insert error is logged, the record is copied to browser storage and the form receives success. The contact form uses that same path.

The gallery currently saves base64 data and selects publication by default. Staff sign-in checks for a session in the interface, while database policies use a single active-admin test for all staff powers. Address these gaps before collecting real family information.

### Launch boundary
First release covers enquiries, contact messages, staff access, content editing, photo review, email and backups. Add appointment slots, recurring follow-ups, exports and trend reports after the first release passes its checks. Retain manual WhatsApp links. No new server to maintain or parent sign-in is proposed.

This is a plan based on the repository. It does not establish that a live database, email domain or Cloudinary account has been configured.

## Staff access and data protection

Invite staff individually. Use Supabase Auth to establish identity and the school’s active staff records to decide what each person may do. Check access before loading any dashboard module and on every protected operation.

### Proposed permissions
| Account | Can do | Boundaries |
| --- | --- | --- |
| Visitor | Read published content. Send an enquiry or contact message through a checked endpoint. | No direct submission table access, enquiry lookup, internal notes or draft photos. |
| Admissions staff | Search assigned enquiries, record calls, update status and arrange visits. | No photo publication, staff management, bulk export or permanent deletion. |
| Content editor | Edit school pages, events, FAQs and photo drafts. Submit changes for review. | No family records, permission evidence, approval or staff administration. |
| Owner | Manage staff, assign enquiries, publish content, approve photos, withdraw media and authorise exports. | Require a second factor for privileged actions. Protect the last active owner from removal. |

### Sign-in and recovery
1. Disable public staff registration. Create the first owner through a controlled setup step and bind the auth user ID to the reviewed staff record. Map existing administrator and staff records manually. Leave uncertain accounts inactive.
2. Replace the broad admin policy with separate policies per operation. Check both grants and row-level security. Deny self-promotion. Do not rely on hidden links, browser flags or editable profile fields.
3. Load only authorised tabs. Recheck active status after login and session changes. Revoke access on deactivation, clear cached staff data on logout and stop returning protected rows immediately.
4. Configure verified email delivery, allowed recovery URLs and a password-update screen. Test expired links, deactivated accounts and the second-factor recovery process with the owner.

### Production and demo separation
Move the local store into a development-only adapter with an explicit demo switch. Fail production builds missing required public configuration. Remove obsolete demo session flags and cached family records under an owner-approved migration procedure. Never delete the only copy of an outstanding enquiry during cutover.

### Data handling
Collect a parent name, phone, age band and class for admissions. Keep child name, email and message optional. Keep notes, consent evidence and enquiry records out of browser storage, public APIs, analytics and logs. Record actor, time, action and record ID in a restricted audit log. Agree retention and deletion periods with the school before launch. Archiving alone does not delete a record.

[Supabase access grants](https://supabase.com/docs/guides/api/securing-your-api) · [Row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security)

## Enquiries that reach the school

Both forms call one Supabase Edge Function. An enquiry has a durable database record even if email is unavailable. A general contact message stays available when admissions are closed and never acquires invented child details.

### Request contract
| POST submit-enquiry | Proposed behaviour |
| --- | --- |
| Shared fields | kind, parent_name, phone, optional email, message, request_id and turnstile_token. Generate one random request ID per form submission. |
| Admission | Require child_age_group and an active interested_class. Accept optional child_name. Read the current session and admission status from school_settings. |
| Contact | Require a message. Omit child fields unless provided. Route to the same inbox with a Contact filter. |
| Success | Return 201 and reference_id after commit. An identical retry returns 200 with the original reference. Return no personal fields. |
| Errors | 400 invalid fields, 403 challenge failure, 409 closed admission or conflicting request, 429 rate limit, 503 temporary failure. Preserve typed values in memory. |

### Server sequence
1. Limit request size and frequency. Validate the allowed fields, lengths, phone format, optional email and class slug. Check the challenge on the server with the expected hostname and action. Each retry uses a new challenge and retains the request ID.
2. Replace direct public inserts with a server-only transaction. Enforce a unique request ID and compare the original payload on replay. Return the existing reference for an exact retry, including after admissions close. Reject changed content under the same ID.
3. For a new admission, check the current session and open flag in the transaction. Generate the row UUID and an independent unique reference in PostgreSQL. Set status to new. Only staff can change assignment, notes or status.
4. Insert the record and notification jobs atomically. Send the reference after commit. If the connection drops, retry with the same ID. On failure show a retry and verified phone link. Never show a success screen from a browser-only save.

### Staff inbox
Use server-side search, 25 rows per page and counts grouped by status. Keep new, contacted, scheduled_visit, enrolled and archived. Owners assign new records to staff. Record each status change with the staff ID and timestamp. Treat “no records” and “failed to load” as distinct states.

[Turnstile server validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) · [Supabase Edge Functions](https://supabase.com/docs/guides/functions)

## School photos and Cloudinary

Staff upload once from the gallery manager. Keep original media and permission records restricted. The public site receives only the display copies the school has approved. The three Instagram review frames remain outside the release until cleared.

### From upload to removal
| Operation | Server behaviour |
| --- | --- |
| POST media-sign | Verify the active editor or owner. Create a draft and issue signed parameters for one authenticated upload. Restrict asset ID, file type, destination and overwrite behaviour. |
| POST media-finalize | Check ownership and verify the uploaded asset with Cloudinary. Check decoded type, dimensions and size. Accept JPEG, PNG and WebP up to 5 MB. Reject mismatches and queue abandoned assets for cleanup. |
| Submit for review | Require category, title, alt text and a preview crop. Record source, reviewer and permission reference privately. Never assume that Instagram publication grants website permission. |
| POST media-publish | Owner approves the exact asset version. Create a separate public copy with location metadata removed. Verify delivery before exposing the row. Clean up partial copies on failure. |
| POST media-withdraw | Hide all appearances immediately in the database. Queue display-copy removal and cache invalidation. Verify old URLs and retry failures. Record pending removal until checked. |

### Gallery data model
Link each gallery ID to a protected media version and a dated approval. Store source, permission reference, reviewer, review date and withdrawal date separately from public fields. Keep the authority to sign uploads, publish and delete assets in server functions.

### Public gallery contract
Use the same query for Home and /gallery. Return only the public ID, category, title, caption, alt text, image sizes, focal point and versioned delivery URLs. Omit source links, consent evidence, management identifiers and draft URLs. Filter by current approval, publication state and active category in the database.

Show up to six featured photos at home, or the latest approved set if none are featured. Use 12 per page in the full gallery, ordered by display order and ID. Provide 400, 800 and 1200px variants where the source permits, and load a larger full frame only on selection.

### Failure and withdrawal rules
Save upload progress per file. Reject duplicate completion calls safely. Replacing an image requires a new review. Block a delayed publish job if staff withdrew the item or changed its version. Reconcile unlinked files daily. Withdrawal cannot recall copies someone already saved.

[Cloudinary uploads](https://cloudinary.com/documentation/upload_images) · [Protected media](https://cloudinary.com/documentation/control_access_to_media) · [Asset deletion](https://cloudinary.com/documentation/delete_assets)

## Database migration sequence

Use backend/supabase/migrations as the deployment history. The current schema.sql duplicates 0001_initial_schema.sql. Apply the initial schema once on a fresh project. Compare and baseline any existing deployment before adding migrations.

### Proposed changes
| Migration | Tables and decisions |
| --- | --- |
| 0002 Access | Constrain admins.role, require a linked active account for access and replace blanket policies. Add private audit_events. Allow only reviewed public columns on published content. |
| 0003 Intake | Extend admission_enquiries with kind, request_id, academic_session, assigned_to and next_follow_up_at. Make child fields conditional on kind. Add a unique request constraint and inbox indexes. Retain the unique reference constraint. |
| 0004 Delivery | Create private notification_jobs with a unique event and recipient key, related record ID, attempts, next run time, lease expiry, provider ID and outcome. Then create the intake transaction that writes both tables. |
| 0005 Media | Set gallery publication default to false. Keep protected asset versions and review evidence in private tables. Make gallery the approved display records. Add featured order, focal point, dimensions and version. Link category_id to the canonical category. |
| 0006 Content | Enforce one canonical school_settings row. Add explicit draft and publication timestamps, expiry for notices and updated_at checks to prevent silent edit conflicts. |
| 0007 Visits | Later, add visit_slots and visit_bookings. Store time as timezone-aware timestamps. Reserve capacity in a transaction and release on cancellation. Prevent duplicate bookings per enquiry and slot. |

### Migration safeguards
Back up live data first. Preserve existing references and backfill request IDs. Resolve duplicate settings with the owner. Match gallery category slugs to database IDs. Keep legacy images unpublished until reviewed. Never automatically import sample enquiries, local browser records or draft seed data.

Create the new tables and functions before switching the frontend. Enable the new submission route and retire direct public inserts in one controlled release. If the frontend must roll back, keep public writes restricted and provide contact details during the repair.

### Query design
Index enquiries by assignment, status and creation date, jobs by state and next run time, and gallery items by category and display order. Fetch dashboard totals as aggregates. Keep internal metadata outside public rows. Generate frontend types from the migrated schema and validate all incoming writes separately.

## School content and notifications

Keep school information consistent across the homepage, admissions pages, parent resources and dashboard. A staff change should have the same effect everywhere without a new website deployment.

### Content ownership
| Data | Rules |
| --- | --- |
| Settings and programs | One source for session, admission status, class, age range, hours, contacts and map link. Use stable program slugs. Reflect closed admissions in forms, buttons and the server check. |
| Notices and events | Publish by timestamp, respect expiry and pin priority. Interpret school calendar dates in Asia/Kolkata. Move completed events out of Upcoming. |
| Pages, FAQs and testimonials | Keep draft edits separate from live content. Only approved and published testimonials appear. Preview drafts only for authorised staff. |
| Documents | Store verified public prospectuses and circulars in a separate Supabase Storage bucket. Restrict uploads to staff. Keep family records and consent documents outside that public bucket. |

### Email delivery
1. A committed enquiry creates a school alert and an optional parent receipt. The alert links to the authenticated dashboard. The receipt includes the reference and a contact route. Avoid child details and internal notes in both.
2. A scheduled worker claims due jobs with a short lease. Use one stable Resend idempotency key per job across retries and keep a permanent delivery record in PostgreSQL. Distinguish accepted, delivered, bounced and failed where verified webhook events are available.
3. Retry temporary failures with increasing delays. Respect provider limits, avoid retrying permanent errors and surface unresolved jobs to the owner. Reconcile ambiguous sends before retrying beyond the provider’s deduplication period.
4. Configure a verified sending domain and recovery SMTP. Keep reminders optional. A full email quota cannot prevent admissions staff from seeing saved enquiries.

### Later additions
Use scheduled tasks for due follow-ups and visit reminders. Recheck cancellation before sending. Provide permission-checked exports with a date range, minimal fields and an audit record. Use aggregate queries for trends. Start with manual WhatsApp contact links.

[Supabase Cron](https://supabase.com/docs/guides/cron) · [Resend retry behaviour](https://resend.com/docs/dashboard/emails/idempotency-keys) · [Verified domains](https://resend.com/docs/dashboard/domains/introduction)

## Environments and running costs

Use local Supabase for development and isolated staging data for previews. Keep production credentials and real family records out of preview builds. Make the school the owner of the service accounts and document recovery contacts.

### Deployment settings
| Location | Configuration |
| --- | --- |
| Vercel | Set frontend as the project root, Vite as the framework, npm run build as the command and dist as the output. Add the single-page app rewrite. Test direct reloads of /gallery and both dashboard routes. |
| Browser | VITE_SUPABASE_URL, the existing VITE_SUPABASE_ANON_KEY or a coordinated switch to a publishable key, and VITE_TURNSTILE_SITE_KEY. Values in the browser bundle are public. |
| Supabase functions | Store the Turnstile secret, Cloudinary credentials, Resend API key, trusted origins, sender address, internal job authentication and any privileged Supabase key here. Never prefix secrets with VITE_. |
| Operations | Separate staging and production projects, mail recipients and media destinations. Configure allowed redirect URLs, usage alerts, daily backup checks and a named incident contact. |

### Budget assumptions
The low-cost option for a fee-charging school starts at US$20 per month for Vercel Pro with free backend tiers, subject to quotas. [Vercel pricing](https://vercel.com/pricing) · [Hobby terms](https://vercel.com/legal/terms)

[Supabase Free](https://supabase.com/pricing) includes a 500 MB database and can pause after one inactive week. Use it for testing. For a dependable admissions service, the recommended starting budget includes Supabase Pro at US$25 per month. Combined base estimate is US$45 per month before tax, domain fees, additional seats or overages.

[Cloudinary Free](https://cloudinary.com/documentation/billing_and_plans) shares 25 monthly credits across storage, delivery and transformations. Monitor bandwidth and image variants. [Resend Free](https://resend.com/docs/knowledge-base/account-quotas-and-limits) allows 100 transactional emails daily and 3,000 monthly. Allow for fewer than 50 pairs of notifications per day when recovery or reminder emails also run.

Use free tiers for development, configure quota warnings before launch and prioritise database availability over paid photo features. Keep staging local if a second hosted project would incur extra compute charges.

### Backup and recovery
Propose daily encrypted off-site database exports and separate protected media backups. Limit access and test a staging restore quarterly. Aim for at most one day of data loss and restoration within one school day, subject to a successful rehearsal. Reapply withdrawals and deletions before reopening restored data.

[Database backups](https://supabase.com/docs/guides/platform/backups) · [Function secrets](https://supabase.com/docs/guides/functions/secrets) · [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)

## Implementation and release checks

Ship small, testable changes in dependency order. Use synthetic families and approved test assets in staging. Keep a dated record of the results for each release.

### Delivery order
| Milestone | Main files | Completion evidence |
| --- | --- | --- |
| 1. Access | backend/supabase/migrations, AdminLogin.tsx, AdminPage.tsx | Bootstrap owner, invite staff and test anonymous, inactive and role-limited access including direct database requests. |
| 2. Enquiries | functions/submit-enquiry, services/store.ts, AdmissionModal.tsx, Contact.tsx | Submit from a phone and find the same reference from another browser. Repeated submission creates one row. |
| 3. Delivery | functions/dispatch-jobs, Cron, dashboard inbox | Force an email failure. Verify that the record survives, staff see the failure and a retry sends one receipt. |
| 4. Gallery | Media functions, GalleryModule.tsx, Home.tsx, Activities.tsx | Upload a draft. Verify anonymous access is denied. Approve, publish, withdraw and confirm removal on both pages and at the media URL. |
| 5. Content | SettingsModule, ContentModule, EventsModule, public pages | Edit a session and timings once. Check every public entry point. Confirm that expired notices and unpublished content stay hidden. |
| 6. Release | Vercel project, Supabase project, runbook | Verify backups, recovery, quotas and production configuration. Run a labelled smoke test and remove the test record. |

### Stop the launch if any of these fail
1. Production is missing configuration and silently enters demo mode. A failed save shows a reference or an empty table shows samples. No family data may be cached locally by the application.
2. A direct browser write bypasses intake checks. Closed admissions still accept a new application, or a general contact message wrongly requires a class.
3. A staff member can read records outside their role, approve their own access or open private media through a public URL. A failed withdrawal appears complete.
4. A timeout creates duplicate rows or repeated messages. Password recovery fails. Staff cannot tell whether an enquiry was saved when email is down.

### Handover
The school owner confirms access roles, retention periods, gallery permissions and the backup contact. The developer supplies a migration log, recovery instructions, test results and a rollback procedure. Review service usage weekly during admissions season.
