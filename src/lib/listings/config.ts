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
  my: {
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
    backToReview: "Back to review",
    rows: { where: "Where", court: "About the court", details: "Court details", photo: "Photo and description" },
  },
} as const;

export const DESCRIPTION_MAX = 400;
