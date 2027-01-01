import type { Profile } from "@/types/content";
export type FaqItem = { question: string; answer: string };

export function hiringFaq(profile: Pick<Profile, "name" | "firstName" | "title" | "location">): FaqItem[] {
  return [
    {
      question: "How much will my app cost?",
      answer:
        "It depends on scope. One core flow costs far less than an app with payments, several staff roles and an admin dashboard. Tell me the first thing the app has to do. I’ll outline a first release and list optional features separately before quoting.",
    },
    {
      question: "Can you take over an existing app?",
      answer:
        "Yes. Send me the public store link and the main problem. I’ll check that flow for free. Code review, fixes and releases are scoped and quoted as separate work.",
    },
    {
      question: "Who owns the code and store accounts?",
      answer:
        "Ownership and handover terms are agreed in writing before development starts. I recommend keeping the store, hosting and source control accounts in your company’s name from day one and inviting developers to them.",
    },
    {
      question: "What happens if a store rejects the app?",
      answer:
        "I review the feedback, tell you whether the product or its listing has to change and agree a resubmission plan with you. The final decision is always Apple’s or Google’s.",
    },
    {
      question: "How will we work across time zones?",
      answer:
        "I’m based in " +
        profile.location +
        ". We set overlapping hours, a demo schedule and one place for decisions, so you can follow progress between calls.",
    },
    {
      question: "What happens after launch?",
      answer:
        "Handover covers source access, build instructions, accounts and release steps. We can agree a support period for fixes and a separate schedule for updates.",
    },
  ];
}
