# What is old and what is current

This file is the register of code that is no longer the way forward. Read it
before changing anything. Every file listed as "whole file" also carries a
`LEGACY since <date>` banner at its top.

Rules:
- Do not add features to anything listed here.
- New work goes in its own clearly named place, never inside an old file.
- When something moves from current to old, add a dated line to the change log
  at the bottom and a row to the table, in the same commit.

## Old operator portal (retired from 2026-11-24)

The $25 a month operator package: apply, wait for approval, manage a court from
a dashboard. Replaced by two separate self-serve products: paid listings
($10 a month per facility, live on payment) and advertising.

| What | Where | Still running? | Replaced by |
|---|---|---|---|
| Operator sign-in page | `src/app/operator/page.tsx`, `layout.tsx` (whole files) | Yes | Sign-in on `/list` |
| Operator signup, 3 steps | `src/app/operator/signup/page.tsx` (whole file) | Yes | `/list` walkthrough |
| Dashboard shell and paywall | `src/app/operator/dashboard/layout.tsx` (whole file) | Yes, for existing operators | `/my-courts` |
| Dashboard pages: stats, court editor, notifications, settings, add court | `src/app/operator/dashboard/**` (whole files) | Yes, for existing operators | `/my-courts` |
| Reservations calendar | `src/app/operator/dashboard/calendar/page.tsx` (whole file) | No. Off since launch (`RESERVATIONS_ENABLED = false`) | Nothing. The booking link covers it |
| Court seat activation | `src/components/ActivateCourtModal.tsx` (whole file) | Yes | One subscription per facility |
| Court switcher | `src/components/CourtSwitcher.tsx`, `src/lib/selected-court.tsx` (whole files) | Yes | Not needed |
| Access and trial rules | `src/lib/operator-access.ts` (whole file) | Yes | Listing status worked out from Stripe |
| Signup email checks | `src/lib/email-validation.ts`, `src/mailcheck.d.ts` (whole files) | Yes | Not carried over |
| Applications tab in admin | `ApplicationsTab` in `src/app/admin/page.tsx` (part of file) | Yes, expected to sit empty | "Paid listings" admin section |
| Operator types | `OperatorApplication`, `NewCourtData`, `Reservation`, `OperatorRecord`, `OperatorProfile`, operator fields on `Court` in `src/lib/types.ts` (part of file) | Yes | Listing types in `src/lib/listings/` |
| Operator profile loading | operator parts of `src/lib/auth-context.tsx` (part of file) | Yes, admin sign-in depends on it | New pages read only the signed-in user |
| Feature flags | `src/lib/features.ts` | Yes | Not needed by new code |
| "Court Operators" nav link | was in `src/app/page.tsx` | REMOVED 2026-11-24 | "List a court" and "Advertise" links |
| `/operator` in the sitemap | was in `src/app/sitemap.ts` | REMOVED 2026-11-24 | `/list-a-court`, `/advertise` |

Server side (Stripe, emails, application triggers) lives in the app repo:
`~/StudioProjects/GoatsApp/Goat`, see its own `LEGACY.md`.

## Current (paid listings, started 2026-11-24)

Filled in as each piece is built.

| What | Where |
|---|---|
| Price, option lists, step order, every string | `src/lib/listings/config.ts` |
| Draft type, save/load, photo upload, "is this step done" | `src/lib/listings/drafts.ts` |
| Button, Field, chips, counter, step frame | `src/components/listing/ui.tsx` |
| Sign-in screen | `src/components/listing/SignIn.tsx` |
| Business accounts (owners, advertisers): a separate pool of users from the app's players, signed in with Google or an emailed link, no passwords (2026-11-27) | `bizAuth` / `bizDb` / `bizStorage` / `bizFunctions` in `src/lib/firebase.ts`, `src/lib/business-auth.tsx` |
| Walkthrough | `src/app/list/page.tsx` |
| My courts | `src/app/my-courts/page.tsx` |
| Listing status (read side), all server calls | `src/lib/listings/status.ts` |
| Address lookup + map pin | `src/components/listing/AddressPicker.tsx` |
| Google Maps loader + address search (browser key `NEXT_PUBLIC_GOOGLE_MAPS_KEY`; replaced OpenStreetMap/Leaflet 2026-11-26) | `src/lib/google-maps.ts`, court page embed in `src/components/site/CourtMap.tsx` |
| Rough visitor city for the /courts starting sort (from Vercel's IP headers) | `src/app/api/geo/route.ts` |
| "Your court is live" page | `src/app/list/live/page.tsx` |
| Sales pages | `src/app/list-a-court/`, `src/app/advertise/` |
| Design guide | `DESIGN.md` |
| Shared top bar, store badges, link styles, home hero | `src/components/site/` (`SiteNav.tsx`, `StoreBadges.tsx`, `styles.ts`, `CourtHero.tsx`) |
| Real courts shown on public pages (photo, facts, captured activity) | `src/lib/site/courts.ts`, photos in `public/site/courts/` |
| Public site copy (home, facility, advertising, nav, footer) | `SITE_TXT` in `src/lib/listings/config.ts` |
| App capture crops used on the public pages | `public/site/app-court-*.jpg` (cut from `public/screenshot-court-detail-new.png`) |
| Admin "Paid Listings" tab | `src/app/admin/PaidListingsTab.tsx` |
| Local test mode | `npm run dev:local` + `local-listings.sh` in the app repo; `local-seed-courts.mjs` copies 8 real courts in; `local-stripe.sh` forwards Stripe test payments |
| Court owners: claim a court, get a listing verified, venue tools ($20 a month), all copy and price (2026-11-28) | `src/lib/owners/` (config.ts, status.ts), `src/components/owners/` |
| Claim page ("Own this place?" at the bottom of a court page links here) | `src/app/claim/[courtId]/` |
| Get verified | `src/app/my-courts/verify` |
| Court dashboard (2026-12-09): one court's Court, Photos, Stats, Announcements, Notifications and Plan sections behind a sidebar and court switcher. Replaces `my-courts/manage`, `my-courts/tools` and `my-courts/court`, which now only redirect | `src/app/my-courts/c/[courtId]/`, frame and access in `src/components/owners/CourtShell.tsx` |
| Every court field, shared by the wizard steps, the wizard's review sheet and the dashboard's Court section | `src/components/listing/CourtFields.tsx` |
| "See it in the app" (QR on a computer, store on a phone); owners are never linked to the website court page | `src/components/owners/SeeInApp.tsx` |
| Admin "Owners" tab (approve, decline, remove owner, last active) | `src/app/admin/OwnersTab.tsx` |
| App-style court card on the review step | `src/components/listing/AppCourtCard.tsx` |
| Local test inbox (every email and sign-in link, local mode only) | `src/app/dev/inbox`, `src/app/api/dev/inbox` |
| Delete a business account (link at the bottom of My courts) | `src/app/my-courts/delete` |
| Admin sign-in on /admin itself (player-pool admin, email+password or Google); /admin no longer depends on the old /operator sign-in | `src/app/admin/AdminSignIn.tsx` |

## Change log

- 2026-11-24: Operator portal marked legacy. No behaviour change. Links to it
  are still in place and come out with the home page redesign.
- 2026-11-24: Paid listing walkthrough, sign-in, saved drafts and My courts built on branch `paid-listings` (local only). Payment, address lookup and sales pages not built yet.
- 2026-11-24: Operator portal UNLINKED on the branch: home nav link and sitemap entry replaced by List a court / Advertise. The /operator pages still work by direct URL.
- 2026-11-24: Payment (Stripe checkout through the server), live page, edit mode, My courts states, address lookup with map pin, sales pages, home entry cards and the admin Paid Listings tab built. Also fixed in shared code: `auth-context.tsx` kept `loading` false before the profile arrived, which bounced a direct visit to /admin.
- 2026-11-25: Public site redesign on branch `paid-listings` (local only): one top bar and footer on every public page, new home page built on the 175th and Amsterdam capture, reworked /list-a-court and /advertise, walkthrough bottom bar now scrolls with the page and names what is still needed. `src/components/site/Doors.tsx` removed (replaced by two links on the home page).
- 2026-11-25 (later): Second design pass. Home page rebuilt around `CourtHero` (real 175th and Amsterdam photo that settles into its court page), real courts in `src/lib/site/courts.ts`, goat icon beside the wordmark in `SiteNav`, single page colour (beige bands removed), Barlow Condensed for the home headline only, compact "N fields need attention" summary in the walkthrough. Design rules now live in `DESIGN.md`.
- 2026-11-28: Court owners built on `paid-listings` (local only): claiming (free, Avi confirms by phone), Get verified for listings, venue tools add-on ($20 a month: status line, deal, message players, stats), admin Owners tab, local test inbox. The old operator dashboard's status line / promo / notifications reuse the SAME court fields, so the apps show them with no change. Walkthrough: map hidden until an address is picked, review step shows an app-style card and a summary per section, live page points to Get verified.
- 2026-11-28 (later): business account deletion (My courts -> Delete account); /admin has its own sign-in and Sign Out returns to it (was: bounced signed-out visitors to the home page, and only /operator could sign an admin in). `/delete-account` business section now points to the self-serve delete.
- 2026-12-09: Court dashboard built on `paid-listings` (local only). Decisions (Avi): claimers edit every field like listers; verified courts get a photo gallery; stats and all venue tools stay $20, verified only; no trials; no app changes. Owner words are "Announcement", "Promo", "Notifications" again (same court fields). Top bar cut to two looks and "My courts" is a bar link when signed in. Wizard: court drawing removed, review step is the whole court on one sheet. "Own this place?" moved under the court's name. `/my-courts/manage`, `/my-courts/tools`, `/my-courts/court` and `/list?edit=` redirect to the dashboard.
- 2026-12-09 (later): dashboard reworked flat (see DESIGN.md "Owner side"); Photos tab folded into the Court page and free for verified owners; Schedule section added (venue tools); Stats switched off by `STATS_ENABLED`; Plan gained hide / delete / stop managing; "See it in the app" removed; My courts is a bordered list. Stripe checkout shows the wordmark image and fewer words.
