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
| Walkthrough | `src/app/list/page.tsx` |
| My courts | `src/app/my-courts/page.tsx` |
| Listing status (read side), all server calls | `src/lib/listings/status.ts` |
| Address lookup + map pin | `src/components/listing/AddressPicker.tsx` |
| "Your court is live" page | `src/app/list/live/page.tsx` |
| Sales pages | `src/app/list-a-court/`, `src/app/advertise/` |
| Site nav for those pages, home page entry cards | `src/components/site/` |
| Admin "Paid Listings" tab | `src/app/admin/PaidListingsTab.tsx` |
| Local test mode | `npm run dev:local` + `local-listings.sh` in the app repo |

## Change log

- 2026-11-24: Operator portal marked legacy. No behaviour change. Links to it
  are still in place and come out with the home page redesign.
- 2026-11-24: Paid listing walkthrough, sign-in, saved drafts and My courts built on branch `paid-listings` (local only). Payment, address lookup and sales pages not built yet.
- 2026-11-24: Operator portal UNLINKED on the branch: home nav link and sitemap entry replaced by List a court / Advertise. The /operator pages still work by direct URL.
- 2026-11-24: Payment (Stripe checkout through the server), live page, edit mode, My courts states, address lookup with map pin, sales pages, home entry cards and the admin Paid Listings tab built. Also fixed in shared code: `auth-context.tsx` kept `loading` false before the profile arrived, which bounced a direct visit to /admin.
