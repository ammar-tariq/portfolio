export const intents = {
  build: {
    label: "New app",
    title: "Start a project",
    hint: "Tell me what you want a customer to do and how your team handles it today.",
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
    message: "What goes wrong and when?",
    extras: [["app", "Public app link or platform"]],
  },
  role: {
    label: "Hiring",
    title: "Discuss a role",
    hint: "Share the role, what your team is building and a good time to meet.",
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
