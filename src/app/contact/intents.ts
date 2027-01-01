export const intents = {
  build: {
    label: "New project",
    title: "Start a project",
    hint: "Tell me what you want a customer to do and how your team handles it today.",
    next: [
      "I read your message and reply by email.",
      "We walk through one real task on a call.",
      "You get an outline of the first release and a quote.",
    ],
    message: "What should a customer be able to do?",
    extras: [
      ["timeline", "Target launch date"],
      ["budget", "Budget range and currency"],
    ],
  },
  repair: {
    label: "Existing app",
    title: "Fix or improve an app",
    hint: "I can check one public flow for free and suggest a first fix. Please leave out credentials and customer data.",
    next: [
      "I read your message and reply by email.",
      "I check the public flow you describe, free.",
      "You get a suggested first fix. Paid work starts only if you want it.",
    ],
    message: "What goes wrong and when?",
    extras: [["app", "Public app link or platform"]],
  },
  role: {
    label: "Hiring",
    title: "Discuss a role",
    hint: "Share the role, what your team is building and a good time to meet.",
    next: [
      "I read the role and reply by email.",
      "We find a time that suits your team.",
      "I can walk through any project here in detail.",
    ],
    message: "Role description or job link",
    extras: [
      ["company", "Company"],
      ["arrangement", "Work arrangement and location"],
      ["interview", "Interview times and time zone"],
    ],
  },
  other: {
    label: "Something else",
    title: "Get in touch",
    hint: "Send me a note or pick a time for a call.",
    next: [
      "I read your message and reply by email.",
      "If a call is easier, we pick a time.",
    ],
    message: "Message",
    extras: [],
  },
} as const;
export type Intent = keyof typeof intents;
export function isIntent(value: unknown): value is Intent {
  return typeof value === "string" && Object.hasOwn(intents, value);
}
export type ContactResult = {
  status: "idle" | "sent" | "error";
  message: string;
  values?: Record<string, string>;
  /** The enquiry type this result belongs to. */
  intent?: Intent;
  /** The input that needs attention, when there is one. */
  field?: string;
};
