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
`mx-auto max-w-[1344px] px-5 sm:px-8`. The top bar (`SiteNav`) is the exception: full width, logo at the left edge and account at the right, like AllTrails and Airbnb (Avi, 2026-12-08). The listing wizard and sign-in are
focused screens: wordmark only, no nav.

## Top bar and account

`SiteNav` is on every screen, including sign-in, the listing walkthrough and
My courts, and its layout never changes: goat icon + G.O.A.T.S wordmark (one
home link) at left; at right Browse courts, List a facility, Advertise, a teal
"Get the app" pill, then the account. The account is always a round button at the
far end, never a text link: signed out it is a person icon (goes to
/my-courts to sign in); signed in it shows the account's initial; its menu holds the email, My courts and Sign out. That menu
is the only place to sign out. Below 1024px all of it folds into "Menu".
`overlay` (home page only) changes the bar's colours to sit on the photograph,
never its layout. Icon 32px desktop, 28px phone, 8px gap. The wordmark is the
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
  starts clear and turns solid once the page scrolls.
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
