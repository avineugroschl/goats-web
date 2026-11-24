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

// Same values the apps and the admin court form use for `setting`.
export const SETTINGS = ["Indoor", "Outdoor"] as const;
export type CourtSetting = (typeof SETTINGS)[number];

export const HOOPS_MIN = 1;
export const HOOPS_MAX = 40;

// Step order. The progress bar and Back/Next both derive from this list.
export const STEPS = ["where", "court", "access", "photo", "review"] as const;
export type StepId = (typeof STEPS)[number];

export const TXT = {
  back: "Back",
  next: "Next",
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
    hoops: "Hoops",
    errKind: "Pick the kind of place",
    errSetting: "Pick indoor or outdoor",
  },
  access: {
    title: "Hours and how to get in",
    hours: "Hours",
    hoursPh: "Daily 6am to 10pm",
    access: "How players get in",
    accessPh: "Drop-in price, rental, membership",
    booking: "Booking link",
    bookingPh: "https://",
    phone: "Phone",
    phonePh: "(732) 555 0100",
    errAccess: "Say how players get in",
    errBooking: "Check the link",
  },
  photo: {
    title: "Photo and description",
    add: "Add a photo",
    change: "Change photo",
    description: "Description",
    descriptionPh: "What should players know before they come?",
    errPhoto: "Add a photo of the court",
    errDescription: "Add a short description",
  },
  review: {
    title: "Review your court",
    hint: "This is how it looks in the app.",
    edit: "Edit",
    liveNote: "Live as soon as you pay. Cancel any time.",
    pay: "Pay and go live",
    backToReview: "Back to review",
    rows: { where: "Where", court: "Court", access: "Hours and access", photo: "Photo and description" },
  },
} as const;

export const DESCRIPTION_MAX = 400;
