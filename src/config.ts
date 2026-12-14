export const APP_URL =
  (import.meta.env.PUBLIC_APP_URL as string | undefined) ??
  "https://app.deloadapp.io";

export const API_BASE_URL =
  (import.meta.env.PUBLIC_API_BASE_URL as string | undefined) ??
  "https://app.deloadapp.io";

const trimmedAppUrl = APP_URL.replace(/\/+$/, "");
export const SIGN_IN_URL = `${trimmedAppUrl}/sign-in`;
export const SIGN_UP_URL = `${trimmedAppUrl}/sign-up`;

// Sign-up mode. PUBLIC_SIGNUP_MODE=open (production since 7 Dec 2026): every
// sign-up button is "Start free trial" and prices show. Otherwise (the
// default, and CI's first build) the button is "Join Waitlist": the coach
// app's sign-up page shows its own waitlist form in that mode, so both go to
// the same address. The site's own waitlist page (/beta) is gone (simple
// site, 8 Dec 2026); /beta forwards to sign-up.
export const SIGNUP_MODE: "waitlist" | "open" =
  (import.meta.env.PUBLIC_SIGNUP_MODE as string | undefined)?.trim() === "open" ? "open" : "waitlist";
export const IS_OPEN = SIGNUP_MODE === "open";
/** The free trial, the same length everywhere (founder, 2026-11-12). */
export const TRIAL_DAYS = 14;
export const TRIAL_LABEL = `Start ${TRIAL_DAYS}-day free trial`;
export const PRIMARY_CTA = IS_OPEN
  ? { label: "Start free trial", href: SIGN_UP_URL }
  : { label: "Join Waitlist", href: SIGN_UP_URL };

// The app hosts the one copy of the legal pages (they changed with the beta
// decisions; two copies drifted). The site's /privacy and /terms forward there.
export const PRIVACY_URL = `${trimmedAppUrl}/privacy`;
export const TERMS_URL = `${trimmedAppUrl}/terms`;

// Account deletion (/delete-account, the page the app stores link; native
// apps plan Task 41). Athletes can delete on the web too: the athlete app's
// Profile, under Your data. Deletion requests and privacy questions go to the
// privacy contact (founder, 8 Dec; the coach web's and the apps' privacy
// docs use it for deletion too). SUPPORT_EMAIL is for general support.
export const ATHLETE_PROFILE_URL = `${trimmedAppUrl}/athlete-ui/profile`;
export const SUPPORT_EMAIL = "deload@deloadfit.com";
export const PRIVACY_EMAIL = "privacy@deloadapp.io";

// Prices stay hidden during the private beta (founder, 2026-10-19). The tier
// data below is kept for when they're published: PUBLIC_SHOW_PRICES=1. Open
// sign-up always shows them: a free trial needs a price to go with it.
export const SHOW_PRICES =
  IS_OPEN || (import.meta.env.PUBLIC_SHOW_PRICES as string | undefined)?.trim() === "1";

export const TURNSTILE_SITE_KEY =
  (import.meta.env.PUBLIC_TURNSTILE_SITE_KEY as string | undefined) ?? "";

export const SITE_NAME = "Deload";
export const SITE_TAGLINE = "Programs in your style, drafted by AI";

export const SITE_DESCRIPTION =
  "AI drafts every program in your style. You edit, send, and get your evenings back. Free for your athletes.";

/** Main navigation, header and footer (simple site, 8 Dec 2026). */
export const NAV = [
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

// ---------------------------------------------------------------------------
// Pricing: Individuals vs Teams. Shown with PUBLIC_SHOW_PRICES=1 or open sign-up.
// ---------------------------------------------------------------------------

export interface PricingTier {
  name: string;
  price: string;
  cadence?: string;
  /** A team plan's per-coach line under the price ("+ $79/mo per coach"). */
  perSeat?: string;
  blurb: string;
  cta: { label: string; href: string };
  highlight?: boolean;
  badge?: string;
  /** A feature that isn't live yet carries soon: true and shows a Soon tag. */
  features: (string | { label: string; soon: true })[];
}

/**
 * Teams billing (founder, 2026-11-02): a team is Pro or Elite plus a seat for
 * each Coach or Admin besides the owner, billed to the owner and prorated
 * from the day they join. Viewers are free. A Pro seat adds 25 athletes to
 * the roster the team shares; Elite has no cap. Keep in sync with the
 * backend's SEAT_PRICE_USD and SEAT_CLIENT_ALLOWANCE
 * (deload-backend src/lib/teamSeats.ts).
 */
export const TEAM_SEATS = {
  pro: { priceUsd: 79, clientsPerSeat: 25 as number | null },
  elite: { priceUsd: 99, clientsPerSeat: null as number | null },
} as const;

// 2026-10 pricing (founder, 2026-10-22). Individual tiers are the standard
// monthly rates; the Founders rate renders as a banner above the cards
// (FOUNDERS_OFFER below). Keep in sync with the backend's TIER_DETAILS
// (deload-backend src/lib/subscriptions.ts) — the API serves the same numbers
// at GET /pricing. Monthly only: there is no annual plan. Team plans are the
// same Pro and Elite plans plus seats (TEAM_SEATS above); the old Studio
// ($199, 5 coaches) and Performance ($399, 15 coaches) plans are retired.
export const PRICING: {
  individuals: PricingTier[];
  teams: PricingTier[];
} = {
  individuals: [
    {
      name: "Solo",
      price: "$149",
      cadence: "/mo",
      blurb: "One coach, up to 25 athletes: a full personal roster.",
      cta: { label: TRIAL_LABEL, href: "" },
      features: [
        "AI program generation and editing in plain English",
        "Full edit history on every program",
        "Athlete app and messaging",
        "Program import from Excel, Word, PDF, CSV, a Google Sheets link or pasted text",
      ],
    },
    {
      name: "Pro",
      price: "$199",
      cadence: "/mo",
      blurb: "One coach, up to 50 athletes: for growing past 25 or running groups.",
      cta: { label: TRIAL_LABEL, href: "" },
      highlight: true,
      features: [
        "Everything in Solo, plus…",
        "Optimized long programs (8+ weeks)",
        "Roster triage + automations",
        { label: "Accounting and reports", soon: true },
        "Priority support",
      ],
    },
    {
      name: "Elite",
      price: "$249",
      cadence: "/mo",
      blurb: "One coach, more than 50 athletes, no cap: built to scale online programs and growth.",
      cta: { label: TRIAL_LABEL, href: "" },
      features: [
        "Everything in Pro, plus…",
        "No athlete cap",
        { label: "White-label client portal", soon: true },
        "Advanced AI agent customization",
        "Dedicated onboarding call",
      ],
    },
  ],
  teams: [
    {
      name: "Pro team",
      price: "$199",
      cadence: "/mo",
      perSeat: `+ $${TEAM_SEATS.pro.priceUsd}/mo per coach`,
      blurb: `Your Pro plan covers you and 50 athletes. Each coach you add is $${TEAM_SEATS.pro.priceUsd}/mo and adds ${TEAM_SEATS.pro.clientsPerSeat} athletes to the roster your team shares.`,
      cta: { label: TRIAL_LABEL, href: "" },
      features: [
        "Everything in Pro, for every coach",
        "Owner, Admin, Coach and Viewer roles; Viewers are free",
        "Assign coaches to athletes, or let every coach see the roster",
        "Seats prorated from the day a coach joins",
      ],
    },
    {
      name: "Elite team",
      price: "$249",
      cadence: "/mo",
      perSeat: `+ $${TEAM_SEATS.elite.priceUsd}/mo per coach`,
      blurb: `No athlete cap for the whole team. Each coach you add is $${TEAM_SEATS.elite.priceUsd}/mo.`,
      cta: { label: TRIAL_LABEL, href: "" },
      highlight: true,
      badge: "Growing teams",
      features: [
        "Everything in Elite, for every coach",
        "One uncapped roster the team shares",
        "Org-level defaults and a shared protocol library",
        "An audit trail of every admin action",
      ],
    },
    {
      name: "Enterprise",
      price: "Custom",
      blurb: "Multi-location groups, franchises and large gyms.",
      cta: { label: "Contact us", href: "/contact" },
      features: [
        "Everything in Elite team, plus…",
        "Multi-location management",
        "Single sign-on and directory provisioning",
        "Dedicated success manager",
        "Negotiated Stripe processing rate",
      ],
    },
  ],
};

/**
 * The Founders offer (founder, 2026-10-22): what joining the waitlist buys.
 * One source for the /pricing banner and
 * the fine print under each of them. With open sign-up it stays on pricing as
 * a limited offer (founder, 2026-11-12).
 */
const UPGRADE_TERMS =
  "Upgrade discount: 25% off Pro or Elite from the day a Founders-rate coach moves up, for as long as they stay on that plan; it covers one upgrade, and a later move to a different plan is at the standard price.";
export const FOUNDERS_OFFER = IS_OPEN
  ? {
      /** The one-line note under the home hero's buttons. */
      pitch: `${TRIAL_DAYS}-day free trial. Founders Rate while it lasts: Solo at $99/mo instead of $149.`,
      perks: [
        `A ${TRIAL_DAYS}-day free trial of the full platform`,
        "The Founders Rate: the Solo plan at $99/mo instead of $149, for as long as you keep it",
        "25% off one future upgrade to Pro or Elite, for as long as you stay on it",
      ],
      /** Pricing-page banner. */
      headline: "Founders Rate: the Solo plan at $99/mo, for as long as you keep it",
      body:
        `A limited offer for coaches who join now. Start with a ${TRIAL_DAYS}-day free trial; after it, Solo is $99/mo instead of $149 for as long as you keep it, and moving up to Pro or Elite later comes with 25% off that plan.`,
      cta: { label: "Start free trial", href: "" },
      /** The stipulations, kept short and shown wherever the offer is. */
      finePrint:
        `Founders Rate: the Solo plan at $99/mo for coaches who sign up while the offer runs, for as long as they keep that plan; one per account, not transferable. It is a limited offer and can end for new sign-ups at any time; a Founders Rate already granted stays at $99. ${UPGRADE_TERMS} Prices are monthly, in USD, billed through Stripe.`,
    }
  : {
      /** The one-line pitch next to every Join Waitlist button. */
      pitch: "Join the waitlist for early access, the Founders Rate and 25% off a future upgrade.",
      perks: [
        "Early access to the full platform",
        "The Founders Rate: the Solo plan at $99/mo instead of $149, for as long as you keep it",
        "25% off one future upgrade to Pro or Elite, for as long as you stay on it",
      ],
      /** Pricing-page banner. */
      headline: "Founders Rate: the Solo plan at $99/mo, for as long as you keep it",
      body:
        "For coaches who take part in the beta: the private beta from the waitlist, or the public beta once it opens. Beta coaches use Deload free while the beta runs; when we launch, their Solo plan is $99/mo instead of $149, and moving up to Pro or Elite comes with 25% off that plan.",
      cta: { label: "Join the waitlist", href: "" },
      /** The stipulations, kept short and shown wherever the offer is. */
      finePrint:
        `Founders Rate: the Solo plan at $99/mo for coaches who took part in the beta (private or public) before launch, for as long as they keep that plan; one per account, not transferable. ${UPGRADE_TERMS} Prices are monthly, in USD, billed through Stripe; plans and prices may change before launch, but a Founders Rate already granted stays at $99.`,
    };

/**
 * Beta banners rendered above the tier cards on /pricing (the individual
 * banner is FOUNDERS_OFFER). Comped beta owners' seats are comped too
 * (deload-backend src/lib/teamSeats.ts), so beta teams pay nothing until launch.
 */
export const BETA_OFFERS: Record<
  "individuals" | "teams",
  { headline: string; body: string; cta: { label: string; href: string } } | null
> = {
  individuals: { headline: FOUNDERS_OFFER.headline, body: FOUNDERS_OFFER.body, cta: FOUNDERS_OFFER.cta },
  // The team banner is a beta offer; with open sign-up the Enterprise tier's
  // Contact us covers multi-location teams.
  teams: IS_OPEN
    ? null
    : {
        headline: "Bring your team into the beta: seats are free while it runs",
        body:
          "Beta coaches can invite their coaches now, and nobody pays for a seat until launch. Running several locations? Get in touch.",
        cta: { label: "Join the waitlist", href: "" },
      },
};

/**
 * Payments note under the tier cards. The marketplace fee is live on
 * production, decided by the server at checkout (deload-backend
 * src/lib/marketplaceAttribution.ts): 0% when the buyer came through the
 * seller's share link (?ref=) within 30 days and didn't visit Deload's own
 * marketplace in the 30 days before checkout; otherwise 15%.
 */
export const PAYMENTS_NOTE =
  "Sell your programs, paid straight to your own Stripe account: 0% Deload fee on buyers from your own link, 15% on buyers Deload brings you. A buyer counts as yours if they came through your link in the last 30 days and didn't browse Deload's marketplace in that time.";

// Pricing's questions, three of them (simple site, 8 Dec 2026).
export const faqs = [
  {
    q: "Does it really sound like me?",
    a: "It learns from the programs you bring in and the changes you make. The more you use it, the more it writes like you.",
  },
  {
    q: "What do my athletes see?",
    a: "Today's workout with the weights worked out, a quick way to log it, their progress, and messages with you. On any phone, in the browser. Apps for iPhone and Android are on the way.",
  },
  {
    q: IS_OPEN ? "How do I start?" : "How do I get access?",
    a: IS_OPEN
      ? `Sign up and start a ${TRIAL_DAYS}-day free trial. Coaches who join while the Founders Rate runs pay $99/mo for Solo instead of $149, plus 25% off one upgrade. Your athletes use Deload free.`
      : "Join the waitlist and we'll invite you. It's free during the beta, and at launch beta coaches get the Founders Rate (Solo at $99/mo instead of $149) plus 25% off one upgrade.",
  },
];
