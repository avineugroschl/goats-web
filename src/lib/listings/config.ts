// Paid listings: the one place for price, option lists, step order and every
// user-facing string in the listing flow. Pages and server code read from
// here so the sales page, the walkthrough and My courts can never disagree.
//
// All strings are DRAFT until Avi approves them. Keep them here, not inline.

export const LISTING_PRICE = {
  amount: 10,
  label: "$10 a month",
} as const;

// The "kind of place" tag. No longer asked in the walkthrough (Avi,
// 2026-12-08: not shown on the listing, and confusing). Kept so the admin tab
// can still label listings made before then.
export const FACILITY_KINDS = [
  { id: "rental_gym", label: "Rental gym" },
  { id: "training", label: "Training facility" },
  { id: "private_gym", label: "Private gym" },
  { id: "other", label: "Other" },
] as const;
export type FacilityKindId = (typeof FACILITY_KINDS)[number]["id"];

// The lists below are the SAME values, in the same order, as the Add Court form
// in the apps (iOS AddCourtScreen, Android equivalent) and the admin court form
// (src/app/admin/courts/CourtForm.tsx). A court made from a paid listing must
// be indistinguishable from any other court, so change them together.
export const SETTINGS = ["Indoor", "Outdoor"] as const;
export type CourtSetting = (typeof SETTINGS)[number];
export const ACCESS_TYPES = ["Public", "Private", "Membership"] as const;
export type AccessType = (typeof ACCESS_TYPES)[number];
export const CONDITIONS = ["Below Average", "Okay", "Solid", "Good", "Very Good"] as const;
export type CourtCondition = (typeof CONDITIONS)[number];
export const THREE_POINT_LINES = ["None", "High School", "Old NCAA", "FIBA", "NBA"] as const;
export type ThreePointLine = (typeof THREE_POINT_LINES)[number];

export const HOOPS_MIN = 1;
export const HOOPS_MAX = 40;

// How /list asks for a new court (Avi, 2026-12-09): true = one plain form on
// one page, the same form as the Court page in My courts. false = the six
// stepped screens (Airbnb style, built 2026-12-08), kept whole so the switch
// back is this one word.
export const LIST_AS_FORM = true;

// Step order. The progress bar and Back/Next both derive from this list.
export const STEPS = ["where", "contact", "court", "booking", "photo", "review"] as const;
export type StepId = (typeof STEPS)[number];

// Unfinished drafts one account can hold at a time.
export const MAX_DRAFTS = 3;

export const TXT = {
  back: "Back",
  next: "Next",
  // The way out of an unfinished draft (Airbnb's host flow wording, 2026-12-08).
  exit: "Save and exit",
  cancelEdit: "Cancel",
  step: (n: number, total: number) => `Step ${n} of ${total}`,
  // The one-page form (LIST_AS_FORM).
  form: {
    title: "List your court",
    lead: "It goes live in the G.O.A.T.S app as soon as you pay.",
    saved: "Saved as you go",
  },
  signIn: {
    title: "Sign in to list your court",
    google: "Continue with Google",
    or: "or",
    email: "Email",
    // Business sign-in (2026-11-27): Google, or a link sent to the email.
    // No passwords. DRAFT, Avi approves.
    sendLink: "Email me a sign-in link",
    sending: "Sending",
    sentTitle: "Check your email",
    sentLead: (email: string) => `We sent a sign-in link to ${email}. Open it on this device to continue.`,
    resend: "Send it again",
    resent: "Sent again.",
    otherEmail: "Use a different email",
    confirmTitle: "Confirm your email",
    confirmLead: "Enter the email this link was sent to.",
    confirmWrong: "That is not the email this link was sent to.",
    go: "Continue",
    expired: "That link has already been used or is too old. Enter your email for a new one.",
    notReady: "Sign-in is not available yet.",
    errEmail: "Enter a valid email address",
    errTooMany: "Too many links requested. Try again in a few minutes.",
    errOther: "That did not work. Try again.",
  },
  live: {
    title: "Your court is live.",
    lead: (name: string) => `Players can see ${name} in the G.O.A.T.S app now.`,
    // No link to the website's court page (Avi, 2026-12-09: it shows almost
    // nothing). The app is where the court is; this opens the QR code on a
    // computer and the store on a phone.
    nextTitle: "Next: get verified",
    nextBody: "Free. You get a verified badge on your court and custom schedule management. You can also add venue tools for $20 a month: court announcements and promos, and push notifications to followers.",
    nextLink: "Get verified",
    mine: "Manage your court",
    waitingTitle: "Payment received.",
    waiting: "Your court is going live. This takes a few seconds.",
    slow: "It is taking longer than usual. Check My courts in a minute.",
  },
  status: {
    live: (d: string) => `Live. Renews ${d}`,
    liveNoDate: "Live",
    ending: (d: string) => `Live until ${d}, then it comes down`,
    pastDue: (d: string) => `Payment failed. Update your card by ${d}`,
    off: "Not listed",
    hidden: "Hidden from the app",
    removed: "Removed",
  },
  my: {
    edit: "Edit",
    view: "View",
    plan: "Manage plan",
    keep: "Keep it listed",
    card: "Update card",
    again: "List it again",
    errAction: "That did not work. Try again.",
    title: "My courts",
    signOut: "Sign out",
    add: "Add a court",
    untitled: "Untitled court",
    draft: (step: number, total: number) => `Draft, step ${step} of ${total}`,
    draftPlain: "Draft",
    resume: "Continue",
    remove: "Delete",
    removeAsk: "Delete this draft?",
    removeYes: "Yes, delete",
    removeNo: "Keep it",
    empty: "List your first court.",
    full: "Finish or delete a draft to start another.",
  },
  where: {
    title: "Where is it?",
    lead: "The name players know it by, and the exact spot on the map.",
    name: "Name",
    namePh: "What players call it",
    address: "Address",
    addressPh: "Start typing the address",
    mapHint: "Drag the pin onto the court",
    searching: "Searching",
    noMatch: "No match. Try the street address.",
    nearbyTitle: "Is it one of these?",
    nearbyLead: "These courts are already on G.O.A.T.S near that address.",
    nearbyYes: "Yes, it is already listed",
    nearbyNo: "No, mine is a different court",
    already: "That court is already on G.O.A.T.S, so there's nothing to list. If you run it, claim it for free and manage it from My courts.",
    claimIt: (name: string) => `Claim ${name}`,
    away: (m: number) => `${m} m away`,
    errName: "Add the name",
    errAddress: "Pick the address from the list",
  },
  // Step order and grouping are Avi's (2026-12-08): how to reach the place,
  // then the court itself, then the booking link by itself.
  contact: {
    title: "Hours and contact",
    lead: "Who can play, when you're open and how to reach you.",
    access: "Access",
    hours: "Hours",
    hoursPh: "Mon to Fri 6am to 10pm, Sat and Sun 8am to 8pm",
    phone: "Facility phone",
    phonePh: "(732) 555 0100",
    errAccess: "Pick who can play here",
    errHours: "Add the hours",
    errPhoneFormat: "Enter a valid phone number",
  },
  court: {
    title: "About the court",
    lead: "The basics players check before they come.",
    hoops: "Hoops",
    setting: "Setting",
    lights: "Lights for night play",
    yes: "Yes",
    no: "No",
    condition: "Court condition",
    threePoint: "Three-point line",
    errSetting: "Pick indoor or outdoor",
    errLights: "Pick yes or no",
    errCondition: "Pick the condition",
    errThreePoint: "Pick the three-point line",
  },
  booking: {
    title: "Booking link",
    lead: "Only if players can book court time online.",
    label: "Link",
    ph: "https://",
    info: "If players can book or pay for court time online, paste the link here. It adds a Book button to your court in the app. No online booking? Leave it empty.",
    err: "Enter a valid link, starting with https://",
    none: "None",
  },
  photo: {
    title: "Photo and description",
    lead: "One good photo and a few lines in your own words.",
    label: "Photo",
    add: "Add a photo",
    change: "Change photo",
    uploading: "Uploading",
    description: "Describe the court",
    descriptionInfo: "Good things to cover: how many full courts and half courts, when games usually run, what it costs, how to book or get in, and parking.",
    hint: "A wide photo of the court works best.",
    errPhoto: "Add a photo of the court",
    errUpload: "The photo did not upload. Try again.",
    errDescription: "Describe the court for players",
  },
  review: {
    title: "Review your court",
    lead: "Everything in one place. Fix anything here, then go live.",
    lightsYes: "lights",
    lightsNo: "no lights",
    condition: (c: string) => `${c} condition`,
    threePoint: (t: string) => (t === "None" ? "no three-point line" : `${t} three-point line`),
    edit: "Edit",
    pay: "Pay and go live",
    paying: "Opening payment",
    save: "Save changes",
    saving: "Saving",
    errPay: "That did not work. Check each step and try again.",
    backToReview: "Back to review",
    errFix: "Some details still need attention.",
  },
  // Headings on the court sheet: every field on one page (the review step and
  // the court's own page share it, 2026-12-09).
  sheet: { where: "Where", contact: "Hours and contact", court: "About the court", booking: "Booking link", photo: "Photo and description" },
} as const;

export const DESCRIPTION_MAX = 400;
export const HOURS_MAX = 400; // same limit on the server (functions/src/listings.ts)

// ── Public site copy (home, facility page, advertising, nav, footer). ───────
// DRAFT until Avi approves. Redesign of 2026-11-25: every string on the public
// pages lives here so it can be reviewed in one place.
export const SITE_TXT = {
  nav: { courts: "Browse courts", list: "List a facility", advertise: "Advertise", app: "Get the app", signIn: "Sign in", bizSignIn: "Business sign in", signOut: "Sign out", deleteAccount: "Delete account", account: "Account", mine: "My courts", menu: "Menu", close: "Close" },
  store: {
    appStoreAlt: "Download on the App Store",
    playAlt: "Get it on Google Play",
    qrTitle: "Scan with your phone",
    // The page a QR scan or a shared link lands on (/download, /r/<code>).
    // It sends a phone on to its store by itself; this is what stays in the
    // browser afterwards, and what someone sees if the jump is blocked.
    getTitle: "Get the G.O.A.T.S app",
    getLead: "The pickup basketball app. See who's playing before you go.",
    getSite: "Go to the website",
  },
  home: {
    // Avi's original headline and line, restored 2026-11-26: a quick punchline
    // sold the product short.
    h1: "Improve your pickup basketball experience.",
    lead: "G.O.A.T.S is the pickup basketball app. We give you all the info you need to have a great run. No more guessing, show up and play.",
    heroAlt: "A pickup game in full swing on an outdoor teal court under trees, the players blurred with motion",
    // The cards are in src/lib/site/courts.ts.
    // The positioning (Avi, 2026-11-26): the app fits the way people already
    // play, and connects them. Shown as three icon points in their own section
    // after the courts row. DRAFT.
    pitchLabel: "Why players use G.O.A.T.S",
    pitch: [
      { title: "Skip the organizing", body: "Made for spontaneous players. Decide now, play now." },
      { title: "Connect with players", body: "Find the ballers in your community." },
      { title: "Jump right in", body: "Nothing to learn. The app fits into your game." },
    ],
    courtsTitle: "Find your spot anywhere",
    rowPrev: "Previous courts",
    rowNext: "More courts",
    // The app in use. The headline is Avi's from the original site. The three
    // write-ups are his originals with the clipped fragments smoothed into
    // full sentences (2026-11-26: not punchy, but not long either).
    featuresTitle: "Everything you need before, during, and after the game.",
    features: [
      {
        title: "Find courts",
        body: "Browse basketball courts with details that matter and commentary from the court.",
        shot: "/site/phones/list.jpg",
        alt: "The G.O.A.T.S court list: courts with photos, addresses, baskets, indoor or outdoor, hours and distance",
      },
      {
        title: "See who\u2019s playing",
        body: "See who\u2019s at each court right now, so you know what you\u2019re getting into.",
        shot: "/site/phones/checkins.jpg",
        alt: "A court page in the G.O.A.T.S app showing 2 people here and who they are",
      },
      {
        title: "Rate and get rated",
        body: "After you play with someone, you can rate each other\u2019s skills in 9 categories.",
        shot: "/site/phones/rate.jpg",
        alt: "The rate a player screen in the G.O.A.T.S app with sliders for IQ, passing, defense, rebounding and more",
      },
    ],
    // closeTitle is Avi's line from the original site, shown small under the
    // badges at the bottom of the page.
    closeTitle: "Download G.O.A.T.S, it\u2019s not a baaaahhh\u2019d decision.",
    favTitle: "Get notified when players check in at your favorite courts",
    iconAlt: "The G.O.A.T.S app icon",
  },
  // The web page for one court. The court's details stay in the app; this
  // says what is there. DRAFT.
  court: {
    appTitle: "See this court in the G.O.A.T.S app",
    // Five concrete things, then "And much more": four items alone read as
    // "this is all the app has" (Avi, 2026-11-26). No separate closing line
    // (Avi cut it). Only things the app really has. DRAFT.
    // Wording and order settled with Avi (2026-11-26). "Court photos", not
    // "Photos of the court": most courts have one photo.
    appItems: [
      "Who\u2019s checked in right now",
      "Court chat and comments from players",
      "Alerts when players check in",
      "Court photos",
      "Hours, lights, hoops...",
      "And much more",
    ],
    nearbyTitle: "Courts nearby",
  },
  footer: {
    players: "Players",
    business: "Business",
    list: `List a facility \u00b7 $${LISTING_PRICE.amount}/month`,
    advertise: "Advertise on G.O.A.T.S",
    legal: "Legal",
    areas: "Courts by area",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    deletion: "Account Deletion",
    contact: "Contact",
  },
  list: {
    metaTitle: "List your facility",
    metaDescription: `List your gym or training facility on G.O.A.T.S, the app basketball players use to find a place to play. ${LISTING_PRICE.label}, cancel any time.`,
    // Avi's hero (2026-11-27): two short lines, no subtext, then the button.
    h1: "List your gym. Get more players.",
    // The card under the hero: what a listing does, in the Nextdoor icon-item
    // pattern. Every item is something the app really shows for a listing.
    getTitle: "What you get",
    gets: [
      { title: "Get found nearby", body: "Players use G.O.A.T.S to find courts near them. Your gym shows in the list and on the map." },
      { title: "Show what you offer", body: "Your photo, hours, phone and a description of the court, the cost or anything else." },
      { title: "Take bookings", body: "Add your booking link and a Book court button sends players straight to it." },
      { title: "Automatic check-ins", body: "Players can see who’s at the court with automatic check-ins, and a regular crowd grows." },
    ],
    closeTitle: "Put your gym on the map",
    eligTitle: "Who pays, and who lists free",
    eligPaid: "For gyms, training facilities and any court that players book or pay to use.",
    eligFree: "Have a regular pickup court? Add it free with Add Court in the app.",
    priceNote: "Live in minutes. Cancel any time.",
    cta: "List your facility",
    photoAlt: "An indoor basketball gym with a wood floor, red walls and a backboard at the far end",
    stepsTitle: "How it works",
    steps: [
      { title: "Fill in the details", body: "Name, address, hoops, hours. A few minutes." },
      { title: "Add a photo and a description", body: "Tell players about your gym." },
      { title: "Pay, and you’re live", body: "Your gym is in the app right away." },
    ],
    faqTitle: "FAQs",
    faq: [
      { q: "Do I need the app to list?", a: "No. You list and manage your gym right here on the website." },
      { q: "Can I change it later?", a: "Yes. Edit the details or the photo any time from My courts." },
      { q: "Can I cancel?", a: "Any time, from My courts. Your gym stays up until the end of the month you paid for." },
      { q: "What if I have more than one location?", a: `List each one. It’s ${LISTING_PRICE.label} for each.` },
    ],
  },
  ad: {
    metaTitle: "Advertise to basketball players",
    metaDescription: "Reach pickup basketball players on G.O.A.T.S with your tournament, league, paid run, training program, camp or product.",
    // Modelled on Nextdoor's "Reach more local customers on Nextdoor".
    h1: "Reach local players on G.O.A.T.S",
    lead: "Promote your tournament, league, camp or brand to players in your area.",
    cta: "Ask about advertising",
    photoAlt: "A basketball on a blue outdoor court beside the shadow of a hoop",
    whatTitle: "What you can promote",
    whats: [
      { title: "Tournaments, leagues and paid runs", body: "Fill your bracket, your season or your run with players who already play nearby." },
      { title: "Trainers and camps", body: "Reach players who want to get better." },
      { title: "Brands and products", body: "Put your gear, products and brand in front of people who play." },
    ],
    formTitle: "Tell us what you have in mind",
    // Under the form, pointing facilities to the listing page (Nextdoor's ads
    // page ends the same way, on its free Business Page).
    crossSellQ: "Have a gym or training facility?",
    crossSellLink: `List it for ${LISTING_PRICE.label}`,
    name: "Name",
    email: "Email",
    message: "What do you want to promote, and where?",
    send: "Send inquiry",
    sending: "Sending",
    sent: "Sent. We\u2019ll reply by email.",
    errEmail: "Enter a valid email address",
    errMessage: "Tell us a little more",
    errSend: "That did not send. Try again.",
  },
} as const;
