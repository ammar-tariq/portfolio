// Client-facing copy for the hero, services, and contact sections. It lives in
// code, not Mongo, so the stored profile text can keep serving the resume.
export const LEAD_PROJECT_SLUG = "flagship-towing";

export const clientOffer = {
  pitch: "I build iPhone and Android apps, and the web dashboards and backends behind them. My work covers payments, music, dating, smart lighting and boat towing.",
  support:
    "You get the app your customers use, the admin panel your team runs it from, and the backend behind both, from one senior engineer.",
  availability: "Remote worldwide · freelance and project work",
  callLabel: "Book a call",
} as const;

export const clientPackages = [
  {
    id: "app-check",
    title: "App check",
    price: "Free",
    summary: "For a business whose app is getting complaints or hasn't been updated in a while.",
    includes: [
      "I go through your app the way a customer would",
      "A plain list of what's breaking",
      "The order I'd fix it in, which you can hand to any developer",
    ],
  },
  {
    id: "fix-and-improve",
    title: "Fix and improve",
    price: "Quoted after a call",
    summary: "For an app that already exists and needs repairs, an Android or iPhone version, or new features.",
    includes: [
      "Crashes, login, and payment problems fixed first",
      "New features in React Native, React, or Node.js",
      "Updates released to the App Store and Google Play",
    ],
  },
  {
    id: "new-app",
    title: "New app, start to store",
    price: "Quoted after a call",
    summary: "For a founder or business with a new app to build, whether it’s an idea or already designed.",
    includes: [
      "iPhone and Android app",
      "Web admin panel for your team",
      "Accounts, payments, and the API behind them",
      "Release on both stores",
    ],
  },
] as const;
