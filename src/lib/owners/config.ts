// Court owners: claiming a court that is already on G.O.A.T.S, getting a paid
// listing verified, and the venue tools add-on. Started 2026-11-28.
// Price, option lists and every user-facing string for those screens live
// here, so the court page, My courts and the tools page can never disagree.
// Server twin: functions/src/owners.ts (limits, email wording).

export const TOOLS_PRICE = { amount: 20, label: "$20 a month" } as const;

export const ROLES = [
  { id: "Owner", label: "Owner" },
  { id: "Manager", label: "Manager" },
  { id: "Staff", label: "Staff" },
] as const;
export type RoleId = (typeof ROLES)[number]["id"];

// How long a status line shows. Must match STATUS_DAYS in owners.ts.
export const STATUS_DAYS = [
  { id: "1", label: "1 day" },
  { id: "7", label: "1 week" },
  { id: "30", label: "1 month" },
  { id: "90", label: "3 months" },
] as const;

export const PUSHES_PER_DAY = 2; // owners.ts PUSHES_PER_DAY
export const STATUS_MAX = 120;
export const DEAL_MAX = 120;
export const MESSAGE_MAX = 200;
// Longer than a listing's 400: a claimed court arrives with its G.O.A.T.S Take,
// and some Takes run past 400. Must match OWNED_DESCRIPTION_MAX in owners.ts.
export const DESCRIPTION_MAX = 1000;

export const OWN = {
  // The small line at the bottom of a court page.
  courtPage: { q: "Own this place?", link: "Claim this court" },

  claim: {
    signIn: "Sign in to claim this court",
    title: (name: string) => `Claim ${name}`,
    lead: "We confirm every owner with a quick call to the venue. Once you're verified, you can update the photo, hours, phone and description.",
    name: "Your name",
    role: "Your role",
    phone: "Phone",
    phoneHint: "We call the venue's listed number first. This one is in case we can't reach you there.",
    note: "Anything we should know",
    notePh: "Optional",
    send: "Send request",
    sending: "Sending",
    errName: "Add your name",
    errRole: "Pick your role",
    errPhone: "Enter a valid phone number",
    errSend: "That did not send. Try again.",
    errTooMany: "You have five open requests. Wait for those before asking for more.",
    sentTitle: "Request sent",
    sentLead: "We'll call to confirm, usually within two business days. You'll get an email once it's done.",
    mine: "Go to My courts",
    youOwn: "You manage this court",
    youOwnLead: "Update it any time from My courts.",
    takenTitle: "This court already has a verified owner",
    takenLead: "If that's wrong, email office@goatssportsapp.com and we'll look into it.",
    listedTitle: "This court is run by the business that listed it",
    listedLead: "If that's you, find it in My courts.",
    back: "Back to the court",
  },

  verify: {
    title: "Get verified",
    lead: (name: string) => `We'll confirm you run ${name} with a quick call. Verified courts get a badge in the app and can add venue tools.`,
    send: "Request verification",
    sentTitle: "Request sent",
    sentLead: "We'll call to confirm, usually within two business days. You'll get an email once it's done.",
  },

  // My courts rows that belong to owners.
  my: {
    verified: "Verified",
    getVerified: "Get verified",
    verifyPending: "Verification requested. We'll call to confirm.",
    claimPending: "Claim requested. We'll call to confirm.",
    claimOwned: "You manage this court",
    cancelRequest: "Cancel request",
    cancelAsk: "Cancel this request?",
    cancelYes: "Yes, cancel",
    cancelNo: "Keep it",
    editDetails: "Edit details",
    tools: "Venue tools",
    toolsOn: "Venue tools on",
  },

  // Editing a claimed court's basics.
  edit: {
    title: "Edit details",
    lead: "Changes show in the app right away.",
    photo: "Photo",
    change: "Change photo",
    uploading: "Uploading",
    hours: "Hours",
    hoursPh: "Daily 6am to 10pm",
    phone: "Phone",
    phonePh: "(732) 555 0100",
    booking: "Booking link",
    bookingPh: "https://",
    description: "Describe the court",
    descriptionPh: "What it costs to play, how to get in, the floor and rims, parking, anything a player should know before coming.",
    save: "Save changes",
    saving: "Saving",
    saved: "Saved. It's live in the app.",
    cancel: "Cancel",
    errHours: "Add the hours",
    errPhone: "Enter a valid phone number",
    errBooking: "Enter a valid link, starting with https://",
    errDescription: "Describe the court for players",
    errUpload: "The photo did not upload. Try again.",
    errSave: "That did not save. Try again.",
  },

  tools: {
    title: "Venue tools",
    // The four tools, in the IconPoints pattern used on the business pages.
    items: [
      { icon: "status", title: "Status line", body: "A short update at the top of your court page. Closed for an event, open run tonight, anything players should know." },
      { icon: "deal", title: "Deals", body: "Post an offer, like a free first visit. It shows on your court page." },
      { icon: "message", title: "Message your players", body: "Send a notification to everyone who saved your court." },
      { icon: "stats", title: "Court stats", body: "Check-ins, your busiest times and how many players saved your court." },
    ],
    add: "Add venue tools",
    adding: "Opening payment",
    cancelAny: "Cancel any time.",
    notVerified: "Venue tools are for verified owners.",
    notShowing: "This court is not showing in the app right now, so venue tools can't be added.",
    errStart: "That did not work. Try again.",

    on: (d: string) => `On. Renews ${d}`,
    ending: (d: string) => `On until ${d}`,
    pastDue: (d: string) => `Payment failed. Update your card by ${d}`,
    plan: "Manage plan",
    welcome: "Venue tools are on.",

    statsTitle: "This month",
    hereNow: "Here now",
    week: "Check-ins this week",
    month: "Check-ins in 30 days",
    saved: "Players who saved it",
    views: "Page views in 30 days",
    chartLabel: "Check-ins per day, last 14 days",
    busiestTitle: "Busiest times",
    busiestNone: "Busiest times show up after a few check-ins.",

    statusTitle: "Status line",
    statusLabel: "What players should know",
    statusPh: "Open run tonight, 7 to 10",
    statusFor: "Show it for",
    statusNow: "Showing now",
    statusUntil: (d: string) => `Until ${d}`,
    dealLabel: "The offer",
    dealTitle: "Deal",
    dealPh: "First visit free",
    dealNow: "Live now",
    notify: "Notify players who saved your court",
    notifyNone: "No notifications left today, so this goes up quietly.",
    post: "Post",
    update: "Update",
    remove: "Take down",
    posting: "Saving",
    posted: "Posted.",
    postedPushed: "Posted, and players were notified.",
    removed: "Taken down.",

    messageTitle: "Message your players",
    messageLabel: "Message",
    messagePh: "Open gym moved to 8pm tonight.",
    messageTo: (n: number) => (n === 1 ? "Goes to the 1 player who saved your court." : `Goes to the ${n} players who saved your court.`),
    messageToNone: "Goes to every player who saves your court.",
    send: "Send",
    sending: "Sending",
    sent: "Sent.",
    left: (n: number) => (n === 1 ? "1 notification left today" : `${n} notifications left today`),
    noneLeft: (when: string) => `No notifications left today. The next one is free from ${when}.`,
    errAction: "That did not work. Try again.",
    counter: (n: number, max: number) => `${n}/${max}`,
  },

  // Deleting a business account (2026-11-28). From the link at the bottom of
  // My courts. What happens is listed plainly before the button.
  del: {
    link: "Delete account",
    title: "Delete your business account",
    lead: (email: string) => `This deletes the business account for ${email}. Here's what happens:`,
    points: [
      "Courts you listed come off the app now and billing stops. The current month isn't refunded.",
      "Courts you claimed stay in the app. You just won't manage them anymore.",
      "Venue tools stop, and your drafts and saved card are removed.",
      "Your player account in the app isn't affected.",
    ],
    confirm: "I understand this can't be undone",
    button: "Delete account",
    deleting: "Deleting",
    keep: "Keep my account",
    err: "That did not work. Try again, or email office@goatssportsapp.com.",
    doneTitle: "Your account is deleted",
    doneLead: "We sent a confirmation to your email.",
    home: "Back to G.O.A.T.S",
  },
} as const;
