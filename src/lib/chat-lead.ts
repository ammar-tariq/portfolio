import { createHash } from "node:crypto";
import { intents } from "@/app/contact/intents";
import { sendAdminPush } from "./admin-push";
import { confirmationEmail, replyEmail, type Sender } from "./branded-email";
import {
  emailPattern,
  nextStep,
  question,
  readAnswers,
  stepsFor,
  timings,
  type ChatStep,
} from "./chat-steps";
import {
  addVisitorMessage,
  conversationsWithReplies,
  startConversation,
  takeUnseenReplies,
  type NewConversation,
} from "./chat-store";
import { deliverEnquiry, deliverToVisitor, handleContact, limited } from "./contact-mail";
import type { SiteContent } from "@/types/content";
import { siteOrigin } from "./env";

export type ChatResult = {
  status: "sent" | "error";
  message?: string;
  step?: ChatStep;
  /** The confirmation email was accepted by the mail server. */
  confirmed?: boolean;
  key?: string;
};

export function chatSender({ profile, social }: SiteContent): Sender {
  return {
    owner: profile.name,
    email: profile.email,
    site: siteOrigin(profile.website),
    calendar: social.calendly,
  };
}
const alertOwner = (title: string, body: string, id: string) =>
  sendAdminPush({ title, body, url: "/admin/messages?id=" + id }).catch(() => undefined);

const live = {
  save: startConversation as (input: NewConversation) => Promise<{ key: string; id: string } | undefined>,
  enquiry: deliverEnquiry,
  visitor: deliverToVisitor,
  alert: alertOwner as (title: string, body: string, id: string) => unknown,
};

/** Saves the finished chat, tells Ammar, then sends the visitor one confirmation. */
export async function handleChat(
  input: unknown,
  trap: unknown,
  ip: string,
  sender: Sender,
  via = live,
): Promise<ChatResult> {
  const answers = readAnswers(input);
  if (!answers.kind || trap)
    return { status: "error", message: "Please start again, or use the contact page." };
  const missing = nextStep(answers);
  if (missing) return { status: "error", message: "One answer is missing.", step: missing };
  const { kind, email = "", name = "" } = answers;
  if (!emailPattern.test(email))
    return { status: "error", message: "That email address doesn’t look right.", step: "email" };
  const data = new FormData();
  data.set("intent", kind);
  data.set("email", email);
  data.set("message", answers.details!);
  if (answers.app) data.set("app", answers.app);
  const details = stepsFor(kind)
    .filter((step) => step !== "kind" && step !== "name" && step !== "email")
    .map((step) => ({ label: question(step, answers).label, value: answers[step]! }));
  let saved: { key: string; id: string } | undefined;
  // The contact form's checks and limits apply here too. Either copy is enough for Ammar to have it.
  const result = await handleContact(data, ip, async ({ replyTo }) => {
    saved = await via.save({ kind, name, email, details }).catch(() => undefined);
    const mailed = await via
      .enquiry({
        subject: "Website chat — " + intents[kind].title,
        replyTo,
        text: [
          "Sent from the chat on the website.",
          "Name\n" + name,
          "Email\n" + email,
          ...details.map((item) => item.label + "\n" + item.value),
          ...(saved ? ["Reply in the chat\n" + sender.site + "/admin/messages?id=" + saved.id] : []),
        ].join("\n\n"),
      })
      .catch(() => false);
    return mailed || Boolean(saved);
  });
  if (result.status !== "sent") return { status: "error", message: result.message };
  if (saved) void via.alert("New chat: " + intents[kind].label, name + " sent an enquiry.", saved.id);
  let confirmed = false;
  const address = createHash("sha256").update(email.toLowerCase()).digest("hex");
  // Anyone can type any address, so each one gets a single confirmation a day.
  if (!limited("confirm:" + address, 1, 86400000) && !limited("confirm:total", 40, 3600000)) {
    const timing = timings.find((item) => item === answers.timing);
    confirmed = await via
      .visitor({
        to: email,
        from: sender.owner,
        replyTo: sender.email,
        automatic: true,
        ...confirmationEmail(sender, { kind, timing, name }),
      })
      .catch(() => false);
  }
  return { status: "sent", confirmed, key: saved?.key };
}

/** A later message in the visitor's own conversation. */
export async function handleVisitorMessage(key: string | undefined, text: string, sender: Sender) {
  const bucket = createHash("sha256")
    .update(key ?? "")
    .digest("hex");
  if (limited("chat:" + bucket, 20))
    return { ok: false, message: "Please wait a few minutes before sending more." };
  const saved = await addVisitorMessage(key, text);
  if (!saved) return { ok: false, message: "This conversation has ended. Please use the contact page." };
  void alertOwner((saved.name || "A visitor") + " in chat", text, saved.id);
  // One email per unread stretch. Further messages are already waiting in the admin.
  if (saved.first)
    void deliverEnquiry({
      subject: "Website chat — new message",
      replyTo: saved.email,
      text: [saved.name, text, "Reply in the chat\n" + sender.site + "/admin/messages?id=" + saved.id].join(
        "\n\n",
      ),
    }).catch(() => undefined);
  return { ok: true };
}

export const REPLY_WAIT = 45000;
/** Emails Ammar's replies to a visitor who hasn't seen them in the chat. */
export async function emailUnseenReplies(id: string, sender: Sender) {
  const waiting = await takeUnseenReplies(id, REPLY_WAIT);
  if (!waiting) return;
  const sent = await deliverToVisitor({
    to: waiting.email,
    from: sender.owner,
    replyTo: sender.email,
    ...replyEmail(sender, waiting, waiting.replies),
  }).catch(() => false);
  if (!sent) await waiting.undo();
}

let checked = 0;
/** Picks up replies whose timer was lost to a restart, at most every 30 seconds. */
export async function emailMissedReplies(sender: Sender) {
  if (Date.now() - checked < 30000) return;
  checked = Date.now();
  for (const id of await conversationsWithReplies()) await emailUnseenReplies(id, sender);
}
