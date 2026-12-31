# GOATS website design guide

Short on purpose. Read it before changing any public page. Copy is in
`SITE_TXT` (`src/lib/listings/config.ts`); real-court data is in
`src/lib/site/courts.ts`.

## The model

The site is modelled on **AllTrails** (alltrails.com): a directory of real
places whose product is the app. Copy its mechanics before inventing any:
a full-bleed photograph hero with the top bar laid over it and the headline
centred (`PhotoHero`, shared by the home, facility and advertising pages); a
row of real-place cards (photo, name, area, one line of details joined with middle dots); then
the app shown in use. One difference, on purpose: AllTrails pushes use of the
website, GOATS pushes the download, so the store badges are the hero's only
action and there is no search. The two business pages follow Airbnb's
host page, ClassPass's partner page and Yelp's ads page (looked at
2026-11-26): the headline and first section are about what the owner gains,
then three benefits, how it works, questions and one action. They do not tour
what players see, show app screenshots, or pre-answer objections (no "we'll
reply by email", no "promotions are labelled"): Avi found that defensive.
Since 2026-11-27 both pages are modelled on **Nextdoor for Business** (Avi's
pick): its "Create your Business Page" page for the facility page and its
local ads page for advertising. Shared pieces: short headline, one button in
the hero, `IconPoints` (icon, short title, one sentence) for what you get or
what you can promote, plain facts, no stats or testimonials. Avi asked for it
not to be salesy (no "when they're looking to play" lines). Facility hero is
Avi's: "List your gym. Get more players.", no subtext, button, price line.
The advertising page ends on a link to the facility page, as Nextdoor's ads
page ends on its free Business Page. Copy context: `.claude/product-marketing.md`.

## Shared pieces (change these, not the pages)

| What | Where |
|---|---|
| Top bar, phone menu | `src/components/site/SiteNav.tsx` |
| Footer | `src/components/Footer.tsx` |
| Store badges + QR popup | `src/components/site/StoreBadges.tsx` |
| Primary button and text link styles | `src/components/site/styles.ts` |
| Photo hero for the three landing pages | `src/components/site/PhotoHero.tsx` |
| QR popup | `src/components/site/QrModal.tsx` |
| Phone frame, pinned-phone features, court row, scroll reveal | `src/components/site/Phone.tsx`, `FeatureScroller.tsx`, `CourtRow.tsx`, `Reveal.tsx` |
| Home page court cards (real courts) | `src/lib/site/courts.ts` |
| Form controls, wizard frame | `src/components/listing/ui.tsx` |
| Tokens and the hero animation | `src/app/globals.css` (`@theme`, "Home hero") |

Every public page is `bg-paper` + `SiteNav` + `Footer`, content in
`mx-auto max-w-site px-5 sm:px-8`. `max-w-site` is 1344px on every laptop and grows on desktop monitors (to 2240px), and `max-w-list` is the 880px column, growing to 1120px (2026-12-31, after the site looked like a narrow strip on an iMac). From 2000px (`3xl:`) grids gain a column and the hero gets larger. That includes the browse-by-area index, the area pages and My courts (widened 2026-12-09). Browse courts (/courts) and the court page stay a single 880px (`max-w-list`) column with one-column lists: Avi tried them at full width with two-column lists the same day and wanted them back ("too wide"). Reading pages (privacy, terms, account deletion) and the focused screens (sign-in, the listing form) also stay narrow. The top bar (`SiteNav`) is the exception: full width, logo at the left edge and account at the right, like AllTrails and Airbnb (Avi, 2026-12-08). The listing wizard and sign-in are
focused screens: wordmark only, no nav.

## Top bar and account

`SiteNav` is on every screen, including sign-in, the listing walkthrough and
My courts, and its layout never changes: goat icon + G.O.A.T.S wordmark (one
home link) at left; at right Browse courts, List a facility, Advertise, a teal
"Get the app" pill, then the account. The account is always a round button at the
far end, never a text link, and it shows ONLY when signed in (2026-12-14: a
site account is for facilities, so signed-out visitors see no sign-in in the
bar; "Business sign in" is in the footer). Signed in it shows the account's initial; its menu holds the email and Sign out. That menu
is the only place to sign out. Signed in, "My courts" is its own link in the bar, before "Get the app", and the first row of the phone menu (Avi, 2026-12-09: it should not hide in the account menu). Below 1024px all of it folds into "Menu".
The bar has two looks only (Avi, 2026-12-09: "shouldn't be changing colors so much"): clear with white type at the very top of a photo hero (`overlay`), and solid cream with the hairline from the first scroll onward and on every other page. No dark glass, no charcoal over dark sections, no see-through. The layout never changes. Icon 32px desktop, 28px phone, 8px gap. The wordmark is the
`.wordmark` class (Syne ExtraBold, +0.05em); set only size and colour. The
footer uses the same icon + wordmark lockup. The name is written "G.O.A.T.S",
with the dots, everywhere a visitor reads it (Avi, 2026-11-26); never "GOATS".

## Type

- **Player headline:** Archivo ExtraBold, stretched to 125% width, sentence
  case, via `font-[family-name:var(--font-headline)] [font-stretch:125%]`.
  Avi's pick (option F of six tried on the real hero, 2026-11-25): the width
  echoes the G.O.A.T.S logo without repeating it. Used for the `h1` on every photo hero (`heroH1` in `PhotoHero.tsx`), e.g. the home `h1`
  ("Who's at the court?"), white on the hero photo, 40px phone, 78px desktop.
  Section headings and form pages stay DM Sans.
- **Everything else:** DM Sans. Page `h1` 40 to 64px bold, tracking -0.03em;
  `h2` 30 to 40px bold; body 16 to 20px; form text never under 16px.
- **Syne:** wordmark only. (Tried as the hero headline; too wide at phone size.
  Barlow Condensed was also tried and dropped.)

## Colour roles

| Token | Role |
|---|---|
| `paper` #FBFAF7 | The one page colour. No alternating bands; photos supply the colour. |
| `line-warm` | The one hairline: card borders and list rules. Not between page sections; cream sections are separated by space alone (Avi, 2026-11-26). |
| `ink` | Text and the secondary (black) button. |
| `teal` | The one primary action per view, progress, current-page underline. |
| `surface-dark` | Charcoal: app captures, the hero sheet, the download section, footer. |
| `surface-raised` | A lifted row on charcoal: check-in row, chips, notification. |
| `coral` | Activity only: the check-in dot. Also form errors (`coral-dark`). Never buttons. |

## Showing the app

- A court's photo, name and details always belong to that court.
- App screenshots are real captures, shown on charcoal with the 28px
  `rounded-media` radius and no caption (Avi, 2026-11-25: captions under
  screenshots felt odd; other product sites do not use them). Never invent a
  check-in count or build a fake notification; use a real capture or nothing.
- "Get the app" in the top bar opens the QR code on desktop and the store on a
  phone. The QR popup is a title and the code only.
- Browse courts has its own, shorter photo hero (`compact`) with the search in
  it. In local test mode `/api/courts` borrows the live site's public list so
  the page is viewable.
- The home page does not push the web court directory (it has little to
  offer): no search, no "Browse courts" links in the page body. The top bar
  and footer links are enough.

## Photography

The home hero is `public/site/hero-pickup.jpg` (an outdoor pickup game on a
teal court, players motion-blurred so no faces; Avi's pick 2026-11-26, "more
flavor"), full bleed under a 45% black scrim so white type reads. It is atmosphere, not a
specific court, so it carries no court name or activity. Court cards use each
court's own app photo. Pick hero photos with people playing over empty courts.

## Motion

Learned from AllTrails and Strava, whose pages feel alive because of a few
specific things. All of it is an enhancement: with reduced motion or no script
every page is complete and still.

- **Top bar stays with you** (`SiteNav`): sticky everywhere; on a photo hero it
  starts clear and turns solid cream once the page scrolls, and stays cream.
- **Hero** (`PhotoHero`, styles in `globals.css` "Motion"): the photograph eases
  back slightly while the headline, line and buttons rise in. All three heroes
  are the same height.
- **Court row** (`CourtRow`): swipe it, or page with the arrows on desktop;
  photos zoom a touch on hover.
- **Pinned phone** (`FeatureScroller`, home, desktop only): one phone stays put
  while you scroll past each feature and its screen cross-fades to match.
  Below 1024px each feature has its own phone.
- **Reveal** (`Reveal` + `data-reveal`): a block rises in the first time it
  scrolls into view. Use it on a few blocks per page, not every element.

## Rules that keep coming up

- Store badges are equal height and are the main action on the home page.
- Money never changes court order. Advertising is inquiry only.
- Class-name constants shared with server pages must live in a file without
  `"use client"` (`styles.ts`).

## Home page order (2026-11-26)

Hero (photo, Avi's headline and subtext, store badges) → court row ("Find
your spot anywhere") → hairline → phones section ("Everything you need before,
during, and after the game") → three icon points (no heading, no line above)
→ dark sign-off (notification line, badges, small pun line) → footer. The
three points must not sit directly under the court row (reads as a grid) or
under the phones heading (reads as before/during/after).

## Owner side (2026-12-09)

Avi's steer after a first pass built from floating rounded cards: "you lean
too heavily on cards... more functional and less pretty... clearer edges and
borders and less floating stuff". My courts and the court dashboard are a WORK
SURFACE, modelled on Stripe's dashboard, and look different from the public
pages on purpose:

- White page edge to edge; cream side rail with a firm `border-line` edge;
  sections divided by plain rules (`card` in `CourtShell.tsx` is a ruled
  block, not a card). No shadows. A bordered box (`box`, 10px radius) only for
  real objects: a table, a tile row, a notice, the unlock steps.
- **Court dashboard** (`/my-courts/c/<courtId>`, `CourtShell`): court switcher,
  then Court / Schedule / Announcements / Notifications / Plan down the left
  (a scrolling tab row under 1024px); current section has a teal bar at its
  left edge. Stats is built but off (`STATS_ENABLED` in `lib/owners/config`).
- **Court page = one plain form** (`components/owners/CourtForm.tsx`): two
  columns of uniform 44px boxes and dropdowns, no section labels, latitude and
  longitude boxes under the pin map, a small photo with Change photo. Avi
  wanted it like the old admin portal, not the wizard's big choice buttons
  (those stay in the wizard and its review step, `CourtFields.tsx`). One Save
  in a bar that appears at the bottom when something changed.
- The side rail is `rail` (#F1EFE9, a warm grey a step darker than the cream
  top bar) with a `line` edge; the current section is a grey row with a teal
  bar. Keep it neutral: the same cream as the top bar, charcoal and pale teal
  were all tried and dropped on 2026-12-09 ("clashes", "gimmicky").
- Sections: Court, Schedule (free once verified), Announcements, Promo,
  Notifications (those three are venue tools), Plan.
- Top bar, signed in: My courts is an outlined pill right of "Get the app",
  evenly spaced with the account button, never filled, not even on its own pages.
  Filled black, a teal tint and coral were all tried and dropped (coral: Avi,
  "looks terrible").
- `/list` is the same plain form as the Court page (`LIST_AS_FORM` in
  `lib/listings/config`; false brings back the six stepped screens, kept whole).
- Tools wording follows what Avi wrote for the old live operator dashboard
  (Court banner, Auto-expire, Court promo, followers, Structured schedule,
  Date-specific overrides, "Also set as court banner"), in sentence case.
- **More photos** sit on the Court page under the cover photo, free for every
  verified owner. Not a section of their own.
- **Locks always show both steps** (`UnlockSteps`): 1. Get verified (free),
  2. Add venue tools, $20 a month. Never imply verification is the only gate.
- **Plan** holds billing plus "Remove from the app": hide (keeps paying),
  delete the listing, or (claimed court) stop managing.
- **My courts** is one bordered list of rows, not a tile grid.
- **Wizard panel** is plain charcoal: step count, title, one line. No drawing.
- **No links to the website court page and no "see it in the app" button** for
  owners (the QR version was "comical"); no mock previews of the app.
- Owner words: Announcement, Promo, Notifications, Schedule.
- Stripe payment page: the goat-and-wordmark image (`public/site/goats-lockup.png`,
  on cream; Stripe turns transparency black), product names "Court Listing" /
  "Venue Tools" with no description, and only "Cancel any time." under the button.
