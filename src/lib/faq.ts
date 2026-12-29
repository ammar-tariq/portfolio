import type { Profile } from "@/types/content";
export type FaqItem = { question: string; answer: string };

export function hiringFaq(profile: Pick<Profile, "name" | "firstName" | "title" | "location">): FaqItem[] {
  return [
    {
      question: "How much will my app cost?",
      answer:
        "An app with one booking flow takes less work than one with payments, multiple staff roles and a dispatch dashboard. Send me the first task a customer needs to complete. I’ll outline a first release and separate the optional features before quoting.",
    },
    {
      question: "Can you take over an existing app?",
      answer:
        "Yes. Share a public store link and the problem you’re seeing. I can check that flow for free. Code review, fixes and releases are separate work we can scope together.",
    },
    {
      question: "Who owns the code and store accounts?",
      answer:
        "We agree ownership and handover terms in writing before development. I recommend using your company’s store, hosting and source control accounts from the start, with invitations for developers.",
    },
    {
      question: "What happens if a store rejects the app?",
      answer:
        "I’ll review the feedback, explain which changes affect the product or its listing and agree on a resubmission plan with you. Apple and Google make the final review decisions.",
    },
    {
      question: "How will we work across time zones?",
      answer:
        "I’m based in " +
        profile.location +
        ". We agree on overlapping hours, a schedule for demos and a place to record decisions so you can review progress between calls.",
    },
    {
      question: "What happens after launch?",
      answer:
        "We plan the handover around source access, build instructions, accounts and release steps. We can agree on a support period for fixes and a separate schedule for updates.",
    },
  ];
}
