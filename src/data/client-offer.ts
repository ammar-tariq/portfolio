// Client-facing copy for the hero, services, and contact sections. It lives in
// code, not Mongo, so the stored profile text can keep serving the resume.
export const LEAD_PROJECT_SLUG = "flagship-towing";

export const clientOffer = {
  pitch: "Senior full-stack engineer with 8+ years of experience. I build the whole product: web and mobile apps, the backend, and the dashboard your team runs it from.",
  /** The hero, where the heading above it already says "Senior full-stack engineer". */
  heroIntro:
    "8+ years of experience building the whole product: web and mobile apps, the backend, and the dashboard your team runs it from.",
  support:
    "You get the app your customers use, the admin panel your team runs it from, and the backend behind both, from one senior engineer.",
  availability: "Remote worldwide · freelance and project work",
  callLabel: "Book a call",
} as const;

/** In the order they appear on the page. */
export const clientPackages = [
  {
    id: "web-app",
    title: "Web app or dashboard",
    price: "Quoted after a call",
    summary: "A customer-facing web product or an internal tool, built in React or Next.js on its own API.",
    includes: [
      "Responsive web app in React or Next.js",
      "Sign-in, staff roles and permissions",
      "Node.js API, database and integrations",
      "Deployment and handover notes",
    ],
    note: "Hosting, third-party services and ongoing support are separate costs.",
    example: { slug: "flagship-towing", label: "Web signup and staff dashboard" },
    intent: "build",
    action: "Start a project",
  },
  {
    id: "new-app",
    title: "Mobile app, start to store",
    price: "Quoted after a call",
    summary: "A first release of your mobile app, scoped from your idea or your finished designs.",
    includes: [
      "Mobile app for iOS and Android",
      "Web admin panel for your team",
      "Accounts, payments, and the API behind them",
      "Release on both stores",
    ],
    note: "Store fees, hosting and ongoing support are separate costs.",
    example: { slug: "flagship-towing", label: "Membership flow" },
    intent: "build",
    action: "Start a project",
  },
  {
    id: "ai-built-app",
    title: "Finish an AI-built app",
    price: "Quoted after a call",
    summary:
      "You built it with Lovable, Bolt, Replit, Cursor or a similar tool, and now it won’t deploy or it breaks with real users. I get it live and make it safe to run.",
    includes: [
      "Deployment to hosting, a domain and accounts you own",
      "Sign-in, payments and data that hold up outside the preview",
      "A security pass for exposed keys and open database access",
      "App Store and Google Play release, if it’s a mobile app",
    ],
    note: "I read the code before quoting, and tell you plainly if a part is cheaper to rebuild than repair.",
    example: null,
    intent: "repair",
    action: "Tell me where it’s stuck",
  },
  {
    id: "fix-and-improve",
    title: "Fix and improve",
    price: "Quoted after a call",
    summary: "I take over an existing web or mobile product to clear faults, add a platform or ship new features.",
    includes: [
      "Crashes, sign-in and payment faults first",
      "New features in React, React Native and Node.js",
      "Updates released to the web, the App Store and Google Play",
    ],
    note: "I’ll confirm access, scope and release risks before quoting changes.",
    example: { slug: "soundseen", label: "Example of a payment flow" },
    intent: "repair",
    action: "Discuss a fix",
  },
  {
    id: "app-check",
    title: "App check",
    price: "Free",
    summary: "A review of a live product that is drawing complaints or has gone too long without an update.",
    includes: [
      "A walkthrough of one public customer flow",
      "A written list of the faults I find",
      "Fixes in priority order, ready to hand to any developer",
    ],
    note: "The free check covers a public customer journey. It excludes code review and fixes.",
    example: null,
    intent: "repair",
    action: "Request a free check",
  },
] as const;
