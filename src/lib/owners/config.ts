// Court owners: claiming a court that is already on G.O.A.T.S, getting a paid
// listing verified, and the venue tools add-on. Started 2026-11-28.
// Price, option lists and every user-facing string for those screens live
// here, so the court page, My courts and the tools page can never disagree.
// Server twin: functions/src/owners.ts (limits, email wording).

export const TOOLS_PRICE = { amount: 20, label: "$20 a month" } as const;

// The Stats section is built but switched off (Avi, 2026-12-09): with today's
// traffic most courts would show a page of zeros to someone paying for it.
// Turn it back on here when check-ins justify it; nothing else needs changing
// (the page, the server call and the wording are all still in place).
export const STATS_ENABLED = false;

export const ROLES = [
  { id: "Owner", label: "Owner" },
  { id: "Manager", label: "Manager" },
  { id: "Staff", label: "Staff" },
] as const;
export type RoleId = (typeof ROLES)[number]["id"];

// How long an announcement shows. The short choices are back from the old
// operator dashboard (2026-12-09). Must match STATUS_FOR in owners.ts.
export const STATUS_FOR = [
  { id: "1h", label: "1 hour" },
  { id: "eod", label: "End of day" },
  { id: "1d", label: "1 day" },
  { id: "7d", label: "1 week" },
  { id: "30d", label: "1 month" },
  { id: "90d", label: "3 months" },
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
  // Not "Own this place?": too narrow, since managers and staff claim courts
  // too (Avi, 2026-12-09).
  courtPage: { q: "Do you run this court?", link: "Claim it" },

  claim: {
    signIn: "Sign in to claim this court",
    title: (name: string) => `Claim ${name}`,
    lead: "We verify every owner. Once you're verified, you can update the court's details and photos.",
    name: "Your name",
    role: "Your role",
    email: "Email",
    phone: "Phone",
    phoneHint: "In case we need to reach you.",
    note: "Anything we should know",
    notePh: "Optional",
    send: "Send request",
    sending: "Sending",
    errName: "Add your name",
    errRole: "Pick your role",
    errEmail: "Enter a valid email address",
    errPhone: "Enter a valid phone number",
    errSend: "That did not send. Try again.",
    errTooMany: "You have five open requests. Wait for those before asking for more.",
    sentTitle: "Request sent",
    sentLead: "We'll review it, usually within two business days. You'll get an email once it's done.",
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
    // The pitch names the tools verification opens up, and that they are paid
    // (Avi, 2026-12-09). More photos is left out: too small a thing to pitch.
    lead: (name: string) => `Apply to be verified as the owner of ${name}. You get a verified badge on your court and custom schedule management. You can also add venue tools for ${TOOLS_PRICE.label}: court announcements and promos, and push notifications to followers.`,
    send: "Request verification",
    back: "Back to your court",
    sentTitle: "Request sent",
    sentLead: "We'll review it, usually within two business days. You'll get an email once it's done.",
  },

  // My courts rows that belong to owners.
  my: {
    verified: "Verified",
    getVerified: "Get verified",
    verifyPending: "Verification requested. You'll get an email once it's done.",
    claimPending: "Claim requested. You'll get an email once it's done.",
    claimOwned: "You manage this court",
    cancelRequest: "Cancel request",
    cancelAsk: "Cancel this request?",
    cancelYes: "Yes, cancel",
    cancelNo: "Keep it",
    toolsOn: "Venue tools on",
    toolsPastDue: (d: string) => `Venue tools payment failed. Update your card by ${d}`,
  },

  // One court's dashboard (2026-12-09): the old operator dashboard's shape
  // (sections down the side, a court switcher) in the site's cream theme.
  // Words an owner reads: "Announcement" and "Promo" are the old dashboard's
  // names for the court's status line and deal; the court fields underneath
  // are unchanged (operatorBanner, promo).
  dash: {
    manage: "Manage",
    allCourts: "All courts",
    switchCourt: "Switch court",
    missing: "That court is not in your account.",
    loadFailed: "This did not load. Check your connection and try again.",
    retry: "Try again",
    back: "My courts",
    nav: { court: "Court", schedule: "Schedule", stats: "Stats", announcements: "Announcements", promo: "Promo", notifications: "Notifications", plan: "Plan" },
    claimOwned: "You manage this court",
    freeCourt: "This court is now a free court on G.O.A.T.S. There is nothing to pay for or manage here.",

    // Court
    choose: "Choose",
    latitude: "Latitude",
    longitude: "Longitude",
    indoorLit: "Indoor courts are lit",
    bookingLabel: "Booking link (only if players can book online)",
    save: "Save changes",
    saving: "Saving",
    saved: "Saved. It's live in the app.",
    discard: "Discard",
    unsaved: "Unsaved changes",
    leaveUnsaved: "Leave without saving your changes?",
    errFix: "Some details still need attention.",
    errSave: "That did not save. Try again.",
    errUpload: "The photo did not upload. Try again.",
    closed: "This court is no longer listed, so its details can't be changed.",
    verifyTitle: "Get verified",
    verifyBody: `Free. You get a verified badge on your court and custom schedule management. You can also add venue tools for ${TOOLS_PRICE.label}: court announcements and promos, and push notifications to followers.`,

    // Locked sections. Two things open venue tools, and both are always
    // shown (Avi, 2026-12-09: it must be obvious that being verified is not
    // the only thing in the way; paying is too).
    lockTitle: "Part of venue tools",
    lockVerified: "For verified courts",
    step1: "Get verified",
    step1Body: "Free.",
    step1Done: "Verified",
    step1Pending: "Verification requested. You'll get an email once it's done.",
    step2: (p: string) => `Add venue tools, ${p}`,
    step2Body: "Court announcements and promos, and push notifications to followers. Cancel any time.",
    step2After: "After you're verified.",
    lockOff: "This court is not showing in the app right now, so venue tools can't be added.",
    addTools: "Add venue tools",
    adding: "Opening payment",
    errStart: "That did not work. Try again.",
    toolsWelcome: "Venue tools are on.",
    about: {
      schedule: { title: "Schedule", body: "A structured weekly schedule with date-specific overrides. Players see today's hours dynamically." },
      stats: { title: "Stats", body: "Who is at your court right now, check-ins by day and hour, page views and how many players saved your court." },
      announcements: { title: "Announcements", body: "A banner at the top of your court's page in the app. Use it for status updates, temporary notices, or daily messages." },
      promo: { title: "Promo", body: "When active, your court card gets a highlighted border in the app's court list and your promo text is shown." },
      notifications: { title: "Notifications", body: "Send push notifications to players who follow your court." },
    },

    // More photos (on the Court page, under the cover photo)
    galleryTitle: "Photo gallery",
    galleryLead: "Optional. Add as many additional photos as you like. They show in the court's gallery on the app.",
    galleryLocked: "Verified courts can add as many photos as they like.",
    addPhotos: "Add photos",
    uploadingN: (n: number, of: number) => `Uploading ${n} of ${of}`,
    removePhoto: "Remove",
    galleryFull: "That's as many photos as a court can hold. Remove one to add another.",
    galleryBatch: "Only the first 20 were added. Add the rest in another go.",
    schedTimes: "Add an opening and a closing time for every open day.",
    errGallery: "Some photos did not upload. Try again.",

    // Schedule
    schedOn: "Structured schedule",
    schedOnBody: "When it's on, players see today's hours dynamically based on the schedule below. When it's off, they see the Hours written on your Court page.",
    weekTitle: "Weekly schedule",
    dayClosed: "Closed",
    to: "to",
    days: { monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday", friday: "Friday", saturday: "Saturday", sunday: "Sunday" },
    specialTitle: "Date-specific overrides",
    specialLead: "Mark a date as closed or set custom hours. Overrides take priority over the weekly schedule.",
    specialAdd: "Add a date",
    specialDate: "Date",
    specialClosed: "Closed",
    specialHours: "Custom hours",
    specialRemove: "Remove",
    schedSave: "Save schedule",
    schedSaved: "Saved. It's live in the app.",

    // Stats
    statsTitle: "Stats",
    hereNow: (n: number) => (n === 1 ? "1 player here now" : `${n} players here now`),
    hereNone: "No one is checked in right now",
    anonymous: "Anonymous",
    tiles: { today: "Today", todaySub: "check-ins", days90: "Last 90 days", days90Sub: "check-ins", views: "Page views", viewsSub: "last 90 days", viewers: "Viewers", viewersSub: "last 90 days", ratings: "Player ratings", ratingsSub: "given at this court" },
    viewsTitle: "Page views per day",
    viewsLead: "Each time someone opens your court in the app.",
    checkInsTitle: "Check-ins per day",
    checkInsLead: "Each player counts once a day. Tap a day to see its hours.",
    dowTitle: "Average check-ins by day of the week",
    dowLead: "Last 90 days. Tap a day to see its hours.",
    savedTitle: "Followers",
    hourly: "By hour",
    hourlyAvg: "Average check-ins by hour",
    hourlyNone: "No check-ins on this day.",
    close: "Close",
    ranges: [{ id: "7", label: "7D" }, { id: "30", label: "30D" }, { id: "90", label: "3M" }],
    unitCheckIns: "check-ins",
    unitViews: "views",
    unitSaved: "followers",

    // Announcements and promo
    annTitle: "Court banner",
    annLead: "This message shows at the top of your court's page in the app. Use it for status updates, temporary notices, or daily messages.",
    annLabel: "Banner",
    annPh: 'e.g. "Courts are wet today, indoor only" or "New nets installed!"',
    annFor: "Auto-expire",
    annNow: "Showing now",
    annUntil: (d: string) => `Until ${d}`,
    promoTitle: "Court promo",
    promoLead: "When active, your court card gets a highlighted border in the app's court list and your promo text is shown.",
    promoLabel: "Promo text",
    promoPh: 'e.g. "50% off Tuesday evenings"',
    promoNow: "Promo active",
    notify: "Also send a notification to your followers",
    notifyNone: "No notifications left today, so this goes up quietly.",
    post: "Post",
    update: "Update",
    remove: "Take down",
    posting: "Saving",
    posted: "Posted.",
    postedPushed: "Posted, and players were notified.",
    removed: "Taken down.",

    // Notifications
    noteTitle: "Send a notification",
    noteHead: "Send push notifications to players who follow your court",
    noteLead: `Max ${PUSHES_PER_DAY} per day. Keep it short, this goes straight to their lock screen.`,
    noteLabel: "Message",
    notePh: 'e.g. "Open gym tonight 7-10pm!" or "New nets just installed, come check them out"',
    noteTo: (n: number) => (n === 1 ? "1 follower" : `${n} followers`),
    noteToAll: "Goes to players who follow your court",
    noteLeft: (n: number) => (n === 1 ? "1 send left today" : `${n} sends left today`),
    noteNoneLeft: (when: string) => `No sends left today. The next one opens up ${when}.`,
    alsoAnnounce: "Also set as court banner",
    send: "Send",
    sending: "Sending",
    sent: "Sent.",
    historyTitle: "Sent notifications",
    historyNone: "Notifications you send show up here.",
    sentTo: (n: number) => (n === 1 ? "Sent to 1 follower" : `Sent to ${n} followers`),
    notDelivered: "Not delivered",
    errAction: "That did not work. Try again.",

    // Plan
    planTitle: "Plan",
    planListing: "Court listing",
    planTools: "Venue tools",
    toolsOn: (d: string) => `On. Renews ${d}`,
    toolsOnNoDate: "On",
    toolsEnding: (d: string) => `On until ${d}`,
    toolsPastDue: (d: string) => `Payment failed. Update your card by ${d}`,
    toolsOff: "Not added",
    // Shown only while venue tools are on (2026-12-14).
    toolsWithListing: "Venue tools end when the listing does, and you aren't charged for them again.",
    hideTools: "Venue tools keep billing while it's hidden. Cancel them above if you don't want that.",
    delTools: "Venue tools end too.",
    planFree: "Free. Claimed courts cost nothing to manage.",
    billing: "Billing and receipts",

    // Taking a court down (Plan page). A court can always come off the app,
    // paid or not, and a listing can always be deleted.
    removeTitle: "Remove from the app",
    hide: "Hide from the app",
    hideBody: "Players stop seeing it right away. You keep paying while it's hidden, and can show it again any time.",
    show: "Show in the app",
    showBody: "It's hidden right now. Players can't see it.",
    del: "Delete this listing",
    delBody: "Comes off the app for good and billing stops now. The current month isn't refunded.",
    delAsk: "Delete it? This can't be undone.",
    delYes: "Yes, delete",
    delNo: "Keep it",
    leave: "Stop managing this court",
    leaveBody: "The court stays in the app as it is. You just won't manage it anymore, and any venue tools on it end.",
    leaveAsk: "Stop managing it?",
    leaveYes: "Yes, stop",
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
