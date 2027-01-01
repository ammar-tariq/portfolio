import { intents, isIntent, type Intent } from "@/app/contact/intents";

/** What the chat asks for. Shared by the browser and the server. */
export type ChatAnswers = {
  kind?: Intent;
  details?: string;
  app?: string;
  company?: string;
  timing?: string;
  budget?: string;
  name?: string;
  email?: string;
};
export type ChatStep = keyof ChatAnswers;

export const timings = ["As soon as possible", "In 1 to 3 months", "Later", "I’m not sure yet"];
export const emailPattern = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;

type Question = {
  label: string;
  ask: string;
  placeholder?: string;
  choices?: readonly string[];
  /** The choice that stands for no answer. */
  skip?: string;
  max: number;
};
export const kindLabels = Object.entries(intents).map(([id, item]) => ({
  id: id as Intent,
  label: item.label,
}));

export function question(step: ChatStep, answers: ChatAnswers): Question {
  switch (step) {
    case "kind":
      return {
        label: "Enquiry",
        ask: "What do you need?",
        placeholder: "Or describe it in your own words",
        max: 1500,
      };
    case "details":
      return {
        label: "Details",
        ask: {
          build: "What should a customer be able to do with it?",
          repair: "What goes wrong, and when?",
          role: "What is the role, and what is your team building?",
          other: "What would you like to tell Ammar?",
        }[answers.kind ?? "other"],
        placeholder: "A sentence or two is enough",
        max: 1500,
      };
    case "app":
      return {
        label: "App",
        ask: "Where can Ammar see the app? A link is best, or just say web, iOS or Android.",
        placeholder: "Link or platform",
        max: 300,
      };
    case "company":
      return {
        label: "Company",
        ask: "Which company is it?",
        placeholder: "Company name",
        skip: "I’d rather not say",
        max: 120,
      };
    case "timing":
      return { label: "Timing", ask: "When would you like it ready?", choices: timings, max: 60 };
    case "budget":
      return {
        label: "Budget",
        ask: "Do you have a budget range in mind? It helps Ammar suggest a first release that fits.",
        placeholder: "Your range and currency",
        skip: "I’m not sure yet",
        max: 120,
      };
    case "name":
      return { label: "Name", ask: "What’s your name?", placeholder: "Your name", max: 60 };
    case "email":
      return {
        label: "Email",
        ask: "And where should Ammar reply?",
        placeholder: "you@company.com",
        max: 254,
      };
  }
}

const orders: Record<Intent, ChatStep[]> = {
  build: ["kind", "details", "timing", "budget", "name", "email"],
  repair: ["kind", "details", "app", "timing", "budget", "name", "email"],
  role: ["kind", "details", "company", "name", "email"],
  other: ["kind", "details", "name", "email"],
};
export const stepsFor = (kind?: Intent) => orders[kind ?? "build"];

/** The first question still open, or undefined once everything is answered. */
export function nextStep(answers: ChatAnswers) {
  return stepsFor(answers.kind).find((step) => !answers[step]);
}

/** A plain reading of the first message, used when they type instead of choosing. */
export function guessKind(text: string): Intent {
  if (/\b(hir(e|ing)|job|role|position|vacancy|recruit\w*|full[- ]time|contractor)\b/i.test(text))
    return "role";
  if (/\b(crash\w*|bug\w*|broken|fix\w*|repair|existing|rejected|slow|update my|take over)\b/i.test(text))
    return "repair";
  // Someone stuck on an app they made with an AI tool needs a repair, not a new build.
  if (/\b(stuck|lovable|replit|vibe[- ]?cod\w*|(can[’']?t|cannot|won[’']?t|trouble|failed to) deploy\w*)\b/i.test(text))
    return "repair";
  if (/\b(app|build|website|dashboard|platform|mvp|idea|booking\w*)\b/i.test(text)) return "build";
  return "other";
}

/** Reads untrusted input into answers, dropping anything unexpected. */
export function readAnswers(input: unknown): ChatAnswers {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  if (!isIntent(raw.kind)) return {};
  const answers: ChatAnswers = { kind: raw.kind };
  for (const step of stepsFor(raw.kind)) {
    const value = raw[step];
    if (step === "kind" || typeof value !== "string") continue;
    answers[step] = value.trim().slice(0, question(step, answers).max);
  }
  return answers;
}
