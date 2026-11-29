// Paid listings: the one place for price, option lists, step order and every
// user-facing string in the listing flow. Pages and server code read from
// here so the sales page, the walkthrough and My courts can never disagree.
//
// All strings are DRAFT until Avi approves them. Keep them here, not inline.

export const LISTING_PRICE = {
  amount: 10,
  label: "$10 a month",
} as const;

// The "kind of place" tag. `id` is stored on the listing; `label` is shown.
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

// Step order. The progress bar and Back/Next both derive from this list.
export const STEPS = ["where", "court", "details", "photo", "review"] as const;
export type StepId = (typeof STEPS)[number];

// Unfinished drafts one account can hold at a time.
export const MAX_DRAFTS = 3;

export const TXT = {
  back: "Back",
  next: "Next",
  // Shown above Back/Next while a step cannot continue yet.
  needed: "Still needed:",
  // Two or more fields: one compact summary that jumps to the first of them.
  neededMany: (n: number) => `${n} fields need attention`,
  neededLabels: { photo: "Photo", description: "Description" },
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
    errOther: "That did not work. Try again.",
  },
  live: {
    title: "Your court is live.",
    lead: (name: string) => `Players can see ${name} in the G.O.A.T.S app now.`,
    see: "See its page",
    nextTitle: "Next: get verified",
    nextBody: "A quick call confirms you run it. Verified courts get a badge in the app and can add venue tools.",
    nextLink: "Get verified",
    mine: "Go to My courts",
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
    name: "Name",
    namePh: "What players call it",
    address: "Address",
    addressPh: "Start typing the address",
    mapHint: "Drag the pin onto the building",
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
  court: {
    title: "About the court",
    kind: "Kind of place",
    setting: "Setting",
    access: "Access",
    hoops: "Hoops",
    lights: "Lights for night play",
    yes: "Yes",
    no: "No",
    errKind: "Pick the kind of place",
    errSetting: "Pick indoor or outdoor",
    errAccess: "Pick who can play here",
    errLights: "Pick yes or no",
  },
  details: {
    title: "Court details",
    condition: "Court condition",
    threePoint: "Three-point line",
    hours: "Hours",
    hoursPh: "Daily 6am to 10pm",
    phone: "Phone",
    phonePh: "(732) 555 0100",
    booking: "Booking link",
    bookingPh: "https://",
    errCondition: "Pick the condition",
    errThreePoint: "Pick the three-point line",
    errHours: "Add the hours",
    errPhone: "Add a phone number",
    errPhoneFormat: "Enter a valid phone number",
    errBooking: "Enter a valid link, starting with https://",
  },
  photo: {
    title: "Photo and description",
    add: "Add a photo",
    change: "Change photo",
    uploading: "Uploading",
    description: "Describe the court",
    descriptionPh: "What it costs to play, how to book or get in, the floor and rims, parking, anything a player should know before coming.",
    hint: "A wide photo of the court works best.",
    errPhoto: "Add a photo of the court",
    errUpload: "The photo did not upload. Try again.",
    errDescription: "Describe the court for players",
  },
  review: {
    title: "Review your court",
    hint: "This is how players see it in the app.",
    lightsYes: "lights",
    lightsNo: "no lights",
    condition: (c: string) => `${c} condition`,
    threePoint: (t: string) => (t === "None" ? "no three-point line" : `${t} three-point line`),
    edit: "Edit",
    liveNote: "Live as soon as you pay. Cancel any time.",
    pay: "Pay and go live",
    paying: "Opening payment",
    save: "Save changes",
    saving: "Saving",
    errPay: "That did not work. Check each step and try again.",
    backToReview: "Back to review",
    rows: { where: "Where", court: "About the court", details: "Court details", photo: "Photo and description" },
  },
} as const;

export const DESCRIPTION_MAX = 400;

// ── Public site copy (home, facility page, advertising, nav, footer). ───────
// DRAFT until Avi approves. Redesign of 2026-11-25: every string on the public
// pages lives here so it can be reviewed in one place.
export const SITE_TXT = {
  nav: { courts: "Browse courts", list: "List a facility", advertise: "Advertise", app: "Get the app", signIn: "Sign in", signOut: "Sign out", account: "Account", mine: "My courts", menu: "Menu", close: "Close" },
  store: {
    appStoreAlt: "Download on the App Store",
    playAlt: "Get it on Google Play",
    qrTitle: "Scan with your phone",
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
    list: "List a facility \u00b7 $10/month",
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
    metaDescription: "List your gym or training facility on G.O.A.T.S, the app basketball players use to find a place to play. $10 a month, cancel any time.",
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
      { q: "What if I have more than one location?", a: "List each one. It’s $10 a month for each." },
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
