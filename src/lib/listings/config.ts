// Paid listings: the one place for price, option lists, step order and every
// user-facing string in the listing flow. Pages and server code read from
// here so the sales page, the walkthrough and My courts can never disagree.
//
// All strings are DRAFT until Avi approves them. Keep them here, not inline.

export const LISTING_PRICE = {
  amount: 10,
  label: "$10 a month",
  per: "per facility",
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
  signIn: {
    title: "Sign in to list your court",
    google: "Continue with Google",
    or: "or",
    email: "Email",
    password: "Password",
    go: "Continue",
    toCreate: "New here? Create an account",
    toSignIn: "Have an account? Sign in",
    forgot: "Forgot password?",
    resetSent: "Check your email for a reset link.",
    errEmail: "Check the email",
    errPassword: "Use at least 6 characters",
    errWrong: "That email and password do not match.",
    errTaken: "That email already has an account. Sign in instead.",
    errOther: "That did not work. Try again.",
  },
  live: {
    title: "Your court is live.",
    lead: (name: string) => `Players can see ${name} in the G.O.A.T.S app now.`,
    see: "See it",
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
    already: "That court is already on G.O.A.T.S, so there is nothing to list.",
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
    errBooking: "Check the link",
  },
  photo: {
    title: "Photo and description",
    add: "Add a photo",
    change: "Change photo",
    uploading: "Uploading",
    description: "Describe the court",
    descriptionPh: "What it costs to play, how to book or get in, the floor and rims, parking, anything a player should know before coming.",
    errPhoto: "Add a photo of the court",
    errUpload: "The photo did not upload. Try again.",
    errDescription: "Describe the court for players",
  },
  review: {
    title: "Review your court",
    hint: "This is how it looks in the app.",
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

// ── Sales pages and site nav. DRAFT copy, all in one place for review. ──────
export const SITE_TXT = {
  nav: { courts: "Find courts", list: "List a court", advertise: "Advertise", app: "Get the app", mine: "My courts" },
  doors: {
    listTitle: "Run a gym or facility?",
    listBody: "Put your court in the app, next to the courts players already use.",
    listLink: "List a court",
    adTitle: "Want to reach basketball players?",
    adBody: "Tournaments, leagues, training, camps and brands.",
    adLink: "Advertise",
  },
  list: {
    metaTitle: "List your court",
    metaDescription: "Put your gym or basketball facility in the G.O.A.T.S app. $10 a month per facility, live as soon as you pay.",
    h1: "Get your court in front of players.",
    lead: "Your gym or facility in the G.O.A.T.S app, next to the courts players already use.",
    priceNote: "Live as soon as you pay. Cancel any time.",
    cta: "List your court",
    photoAlt: "An indoor basketball court with a wood floor",
    stepsTitle: "How it works",
    steps: [
      { title: "Tell us about the court", body: "Name, address, hoops, hours. A few minutes." },
      { title: "Add a photo and a description", body: "What it costs to play and how to get in." },
      { title: "Pay and you are live", body: "Your court is in the app right away." },
    ],
    getTitle: "What players see",
    gets: [
      "Your court on the map and in the list, like every other court",
      "Your photo, hours, phone and description",
      "A Book court button that goes to your own booking page",
      "Players checking in when they come to play",
    ],
    shotAlt: "A court page in the G.O.A.T.S app",
    faqTitle: "Questions",
    faq: [
      { q: "Who is this for?", a: "Places players pay or sign up to use: rental gyms, training facilities, private gyms. Public pickup courts are free and are added through the app." },
      { q: "How fast does it go live?", a: "As soon as your payment goes through. We look at every new court afterwards." },
      { q: "Can I change it later?", a: "Yes. Edit the details or the photo any time from My courts." },
      { q: "Can I cancel?", a: "Any time, from My courts. Your court stays up until the end of the month you paid for." },
      { q: "I have more than one location.", a: "List each one. It is $10 a month per facility." },
    ],
    closeTitle: "Ready when you are.",
  },
  ad: {
    metaTitle: "Advertise",
    metaDescription: "Reach pickup basketball players on G.O.A.T.S. For tournaments, leagues, trainers, camps and brands.",
    h1: "Reach basketball players.",
    lead: "For tournaments, leagues, trainers, camps and brands.",
    photoAlt: "A basketball on an outdoor court in the shadow of a hoop",
    whatTitle: "What you can promote",
    whats: [
      { title: "An event", body: "A tournament, a league season, an open run." },
      { title: "A service", body: "Training, camps, clinics." },
      { title: "A product", body: "Gear and anything else players use." },
    ],
    rule: "Every promotion is labelled, and none of it changes the order of the court list.",
    formTitle: "Tell us what you have in mind",
    formLead: "We will reply by email with options and prices.",
    name: "Name",
    email: "Email",
    message: "What do you want to promote, and where?",
    send: "Send",
    sending: "Sending",
    sent: "Sent. We will reply by email.",
    errEmail: "Check the email",
    errMessage: "Tell us a little more",
    errSend: "That did not send. Try again.",
  },
} as const;

