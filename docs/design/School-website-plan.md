# School website & photography plan

The Little Master’s Play Way School | 24 December 2026 | Design handoff

## A playful welcome for families

Keep the approved illustrated opening. Use genuine school photographs to answer a different question for parents, “What will my child actually see and do here?”

### What stays
The school logo, two-line “Little Steps, Big Dreams!” heading, yellow underline, classroom illustration and pastel program cards form the approved homepage. On phones, keep both main actions above the illustration. Use one short introduction and show the academic session from settings.

### What changes next
Place “Life at Our School” immediately after the program cards. Feature up to six photographs selected by staff. Link to the complete Campus Photo Gallery at /gallery. Keep the same order on mobile. The layout, review process and delivery pipeline below are proposed work.

### What belongs in each space
| Surface | Visual source |
| --- | --- |
| Opening and programs | Existing classroom artwork, mascot icons and small decorative shapes. |
| Campus gallery and photo previews | Real photographs from verified school posts or school originals. Exclude stock, generated scenes, posters and screenshots. |
| Uniform and activity pages | Keep uniform references in the dress section. Use verified photos where a page shows the actual campus. Keep general teaching illustrations visibly illustrative. |

The PDF includes the approved homepage and three real activity stills selected from the school’s Instagram reels. These are for school review. Confirm permission for website use before publication.

## Colour, type and components

Use generous cream space around the illustration and white space around photographs. Let the colours in the school uniform carry across the page without tinting the photos.

### Palette
| Token | Value | Use |
| --- | --- | --- |
| Ink | #172F56 | Main headings, navigation, outlines and dark callout background |
| Royal blue | #214FBD | Primary actions, links and keyboard focus on light surfaces |
| Sunshine | #FFD047 | Enquire Now, with ink text. Hover changes to #FFC025 |
| Paper | #FFF9EB | Hero, form and warm section backgrounds |
| Coral | #DF501E | Second line of the large headline. Use #AD410D for small orange text |
| Slate | #41516B | Introduction and supporting copy on light backgrounds |
| White | #FFFFFF | Header, gallery base and text on royal blue |

### Typography
| Element | Family and weight | Size and spacing |
| --- | --- | --- |
| Hero title | Fredoka 600 | clamp(56px, 6.55vw, 90px), line height 1.02, tracking -0.012em |
| Mobile hero | Fredoka 600 | Up to 850px use clamp(42px, 12vw, 70px) |
| Section title | Fredoka 600 | clamp(32px, 3.48vw, 49px), line height 1.18 |
| Card title | Fredoka 600 | 20 to 23px, 24px on small screens. Gallery titles 20px |
| Introduction | Quicksand 600 | 17 to 20px, 16px on phones, line height 1.6, max 43ch |
| Body and labels | Quicksand 500 to 700 | Body 16px, card body 15px, labels 14px, form fields 16px |

### Controls and surfaces
Primary buttons use Fredoka 550 at 18px, 54px height, 26px side padding and 30px radius. Use white on royal blue for Our Programs, an ink outline for Contact Us and ink on yellow for Enquire Now. Retain 48px body buttons on compact screens. Aim for at least 44px touch areas throughout.

Use a 3px focus ring with 4px offset and a light alternative on dark surfaces. Give hover a 2px lift over 200ms. Disable decorative movement for reduced motion. Use a visible label for every action and keep text off busy photos.

## Layout and parent journeys

Use the same left and right alignment for the hero, programs and photo section. The main width is min(90%, 1220px). Leave 56 to 95px between major sections and 100px scroll clearance for the sticky header.

### Responsive layout
| Viewport | Navigation and hero | Programs / photo columns |
| --- | --- | --- |
| 1200px and wider | White 88px sticky header. Hero splits 45% copy and 55% artwork. | 4 / 3 |
| 851 to 1199px | 76px header, menu button, side-by-side hero. | 2 / 2 |
| 621 to 850px | 76px header, centred copy over artwork up to 540px wide. | 2 / 2 |
| Up to 620px | 68px header, compact wordmark, enquiry and menu controls. | 1 / 1 |

### Homepage order
1. Header and hero. Keep the school wordmark linked to home. Our Programs scrolls to the age cards. Contact Us opens /contact. Enquire Now opens the form. Hide admissions promotions when the school closes admissions.
2. Programs. Show Playgroup, Nursery, Junior KG and Senior KG in that order. Use #FFF3C8, #FFE6DA, #E2EFFF and #DCF6E9. Keep 18px gaps, 22px corners, an icon, age range, timings, summary, curriculum link and class-specific enquiry.
3. School photographs. Show the approved selection with a clear link to /gallery. Follow with the latest notice and welcome. Keep the “Why choose us” and activity illustrations separate from the photo grid.
4. School information. Group facilities, uniform guidance, future events, enquiry prompt, contact details and directions. Skip empty sections. Keep detailed notices in Parents’ Corner.

### Other pages
About and Academics should link to the relevant program and approved gallery categories. On Admissions, lead with age criteria, documents, school hours and the next action. Show Contact, WhatsApp and the school’s verified map link together. Keep FAQs and uniform information in Parents’ Corner.

### Enquiry dialog
Use a native dialog up to 580px wide, 94% of the viewport and 92dvh tall with a 24px radius. Prefill the selected class and ask separately for age. Keep the close control visible at opening. Escape and Close return focus. Preserve typed values on a save failure and show a reference only after a confirmed database write.

## The real photo gallery

Three frames from the school’s own reels show colouring, letter practice and a team game. Review only. See page 9 for the original posts.

![Three photo previews from school reels](../../output/gallery/gallery-preview.png)

[Open the interactive photo preview](../../output/gallery/Life-at-our-school.html)

### Life at Our School

| Approved selection | Layout |
| --- | --- |
| None | Omit the homepage block. Keep /gallery available with a short message and a Contact the school link. |
| One or two | Centre a single photo up to 600px wide or use two equal columns. On phones stack them. |
| Three to six | Follow the responsive grid. Respect explicit staff order, then publication date. End with “View all photos” linking to /gallery. |
| More than six | Limit the homepage query to six featured records. Load the rest on /gallery. If nothing is featured, select the latest approved set. |

### Full gallery at /gallery
Use a 1220px limit and 20px gaps, 16px on phones. Give photos 4:3 frames, 16px corners and a staff-selected focal point. Limit titles to 48 characters and captions to 110. Review phone crops.

Start with All Photos. Hide empty categories. Wrap filters on phones, using aria-pressed and a visible active state. Load 12 photos per page. Preserve the filter and scroll position.

### Photo viewer
Open a native dialog from a labelled button. Show the full image up to 75dvh, caption and position. Use Previous, Next, arrow keys and Escape. Close returns focus to the same photo.

### Loading, empty and failure states
Reserve image space. On failure offer Retry. If a filter becomes empty, offer Show all photos.

## Photo selection sheet

Three activities are ready for review. Complete the set with a classroom, a reading corner and a school event from the Sainik Nagar campus. Where possible, use the original camera files for the final gallery.

### First six homepage subjects
| Slot | Subject | Framing and checks |
| --- | --- | --- |
| 01 | Classroom | A wide, daylight view from the doorway. Include tables and materials. Check cubby labels and boards. |
| 02 | Art activity | A close view of hands, brushes and colour. Keep the project in the centre. Remove signed artwork. |
| 03 | Team game | Review the teddy bear activity. Keep the hands and bear in the frame. |
| 04 | Reading corner | Photograph a low shelf, books or a reading circle. Check backgrounds and reflections. |
| 05 | Learning through play | Use a back view of letter practice. Keep the marker and letter choices visible. |
| 06 | School celebration | Show a completed display or group activity from a past event. Check everyone visible and all signs. |

### Expand the full gallery
Add a music activity, a finished craft, a planting activity, an outdoor game, classroom materials and a seasonal display when available. If an activity did not happen at this campus, choose a different verified moment. A smaller set of genuine photos is enough to launch.

### How to select an Instagram photo
1. Match the account to the school using a confirmed profile link or school contact. Record the post URL and carousel slide number in the private review sheet. Exclude reposts from other schools.
2. Check the image at full size. Prefer natural light, in-focus subjects and space around the action. Skip screenshots with social controls, collages, heavy filters, text promotions and low-resolution video frames.
3. Confirm who owns the photograph and the scope of permission. For identifiable children, follow the school’s written parent permission process for public website use. Instagram publication alone does not establish that permission.
4. Choose scenes without identifiable people while permissions are pending. Check badges, name tags, wall charts, reflections and private details. Strip location and camera metadata before publishing.

### Caption example for a matching photo
Title “Colour mixing”. Caption “Exploring new colours with paint and brushes.” Alt text “A child mixes blue and yellow paint in a white tray.” Describe what is actually visible. Leave names and individual ages out.

## From draft to publication

The gallery manager should let staff select, check, publish and withdraw a photo without opening Cloudinary or editing a database. Show one clear status per item and display specific errors beside the affected photo.

### Staff workflow
| Step | What the administrator sees | Required behaviour |
| --- | --- | --- |
| Select | Add photos, previews and per-file progress | Accept JPEG, PNG and WebP up to 5 MB per file. Explain how to export unsupported phone formats. |
| Save draft | Private thumbnail and upload result | Save each file independently. Retry failed items. An upload alone never publishes a photograph. |
| Describe | Title, category, caption, alt text and crop | Require an accurate title, category and alt text. Keep filenames and social captions out of public fields. |
| Review | Full photo plus desktop and phone crops | Check source, rights, permissions, metadata and visible details. Record reviewer and date privately. |
| Publish | Publish photo and Feature on homepage | Limit publication to approved items. Confirm the save, show the public preview and allow reordering. |
| Withdraw | Unpublish and a separate Delete action | Hide from every listing, revoke delivery, invalidate cached copies and check the old URL. Confirm deletion separately. |

### Editorial controls
Use Draft, In review, Published and Withdrawn filters with counts. Let staff move items up or down without dragging. After an image replacement, return the item to review. Require a new crop and approval for the new file. Do not bulk-approve people or permissions.

### Private review record
Keep the source post, slide number, school file reference, review result, permission reference, reviewer, timestamps and any withdrawal request in an access-controlled staff record. Use an opaque reference for supporting permission documents. Keep those documents and student identities out of website responses, repository files and analytics.

### If permission changes
The school contact should be able to locate an asset by internal reference, unpublish it immediately and verify every appearance. Record when removal was requested and confirmed. If cache removal fails, show staff a pending task and retry. A public photo may already have been saved by others.

## Implementation plan

Keep React and Vite on Vercel. Use Supabase for account roles, content, review records and server functions. Use Cloudinary for image delivery and resizing. The browser should receive only the data and sizes needed for the current screen.

### Where to make changes
| Project area | Work |
| --- | --- |
| SchoolIntro.tsx and school.css | Preserve the approved layout. Keep the program grid in SchoolIntro. Place the preview directly after SchoolIntro in Home.tsx. |
| Home.tsx and LifeAtSchool/Activities.tsx | Share PhotoGrid, PhotoViewer and one publication query. Move the existing homepage gallery up from below the uniform section. |
| GalleryModule.tsx | Replace the single base64 “Save & Publish” flow with draft uploads, review, status, featured selection and removal. |
| store.ts and types/index.ts | Remove production local gallery fallback. Read categories from the database. Return explicit save, empty and error states. |
| backend/supabase/migrations | Add a migration for protected media, review state, default unpublished, ordering and staff roles. Let PostgreSQL supply UUIDs. |

### Delivery and access
1. Verify the staff session and active role in a server function. Issue signed upload parameters for a specific asset. Keep Cloudinary secrets and Supabase privileged keys server-side. Validate the file type, decoded dimensions, size and upload result on the trusted path.
2. Keep originals and drafts authenticated. Store protected asset identifiers and review data separately from the public gallery fields. Only approved, published records may produce public display copies. Avoid hotlinking to Instagram.
3. Use a restricted public view containing the gallery ID, category, title, caption, alt text, delivery version, dimensions and sort order. Test anonymous reads and administrative changes with Supabase row-level policies. Never return the private review record in a public select.
4. On withdrawal, remove the listing first, delete the display copy and invalidate its derivatives. Check the response from the provider. Track failures for retry. Back up database records and permitted media separately.

### Image delivery targets
Prefer originals at least 1600px on the long edge. Review smaller Instagram originals at their native size and avoid upscaling. Produce 400, 800 and 1200px responsive previews and a contained viewer image up to 1600px. Choose an efficient format and quality per browser. Lazy-load the grid and fetch the viewer asset on demand. Aim for 150 KB or less per ordinary thumbnail.

### Technical references
[Cloudinary uploads](https://cloudinary.com/documentation/upload_images) · [Media access](https://cloudinary.com/documentation/control_access_to_media) · [Asset deletion](https://cloudinary.com/documentation/delete_assets) · [Supabase API access](https://supabase.com/docs/guides/api/securing-your-api)

## Release checklist

Review the design on a staging URL using the same published records parents will see. Keep actual student images out of public previews until their use there has been approved. The school owns the final content decision.

### Work sequence and handoff
| Phase | Owner | Completion check |
| --- | --- | --- |
| 1. Source | School coordinator | Use the three shortlisted reels to locate original files. Record each source and permission decision privately. |
| 2. Prepare | Designer and coordinator | Choose the homepage order, write concise captions and alt text, inspect crops and confirm accurate campus details. |
| 3. Connect | Developer | Apply the database migration, protect drafts, configure Cloudinary and verify publish and withdrawal from a second browser. |
| 4. Build the gallery | Developer and designer | Use shared components on both pages. Check all photo counts, filters, keyboard controls and touch interactions. |
| 5. Release | Owner and developer | Approve final public content, test enquiry delivery, deploy and record the release date and rollback version. |

### Acceptance tests
1. Check widths of 320, 375, 390, 620, 850, 1024, 1200 and 1440px. Test browser zoom at 200%. Verify visible navigation, header clearance, readable titles and no sideways scrolling.
2. Try zero, one, two, six and thirteen photographs. Verify that phone crops keep the subject visible. Check that only the next page is fetched on Load more and the grid does not jump as images load.
3. Open the viewer using Enter and Space. Check next, previous, Escape, keyboard focus and a screen reader announcement. Verify that no action depends on hovering or swiping.
4. Test a rejected file, slow upload, failed database save, unauthorised staff account and interrupted withdrawal. Confirm that another device sees the same published gallery and cannot fetch drafts.
5. Verify the school’s real phone number, WhatsApp, map pin, session, program timings and admission status. Confirm the same class appears in the form and the saved enquiry. A failed submission must not show a success reference.
6. On Vercel, set frontend as the project root, Vite as the framework and dist as the output. Configure the SPA rewrite. Directly open and refresh /gallery, /admissions and /admin. Check image loading and contact links from a phone.

### After launch
Assign a gallery owner. Review featured photos and storage usage monthly and act on removal requests immediately. If a release breaks the gallery, disable the preview and roll back the interface while preserving all withdrawals.

[School contact page](https://thelittlemasterspl.wixsite.com/thelittlemastersplay) · [Vite routing on Vercel](https://vercel.com/docs/frameworks/frontend/vite)

## Instagram photo review

The school identified [@the_little_masters_play_school](https://www.instagram.com/the_little_masters_play_school/). The [school introduction](https://www.instagram.com/the_little_masters_play_school/reel/DhNl5S1Tzpy/) gives the Sainik Nagar, Uttam Nagar address. The three selected frames below come from its public activity reels.

### Selected stills
[Colouring together](https://www.instagram.com/the_little_masters_play_school/reel/DgkMFPNgW85/) at 11.99 seconds. Children use crayons beside picture cards at a blue table. The close view shows the materials and their hands.

[Find the first letter](https://www.instagram.com/the_little_masters_play_school/reel/DgkGQ17IeVo/) at 16.78 seconds. A pupil faces the whiteboard. The frame shows the marker, the drawn objects and the letters.

[Teddy bear teamwork](https://www.instagram.com/the_little_masters_play_school/reel/Dg-ORk7A3c1/) at 20.53 seconds. A child picks up a red teddy bear by a line of chairs during a team game.

### Gallery filters
Use Classrooms & Spaces, Creative Activities, Celebrations & Festivals, Sports & Play and School Moments. For the current preview the two learning activities fit Creative Activities and the teddy bear game fits Sports & Play.

### Before publishing
These are video frames with source overlays and compression. The gallery preview uses a 4:3 window and opens each full portrait frame. Request the matching camera originals where available. Record school approval and any required permissions in the review sheet. No photos have been posted to the live website.
