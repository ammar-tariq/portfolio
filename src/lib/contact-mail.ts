import nodemailer from "nodemailer";
import { createHash } from "node:crypto";
import { intents, isIntent, type ContactResult } from "@/app/contact/intents";

const attempts = new Map<string, { expires: number; count: number }>();
// Bound memory and avoid persisting addresses. The reverse proxy should also cap requests.
export function limited(key: string, limit: number, period = 600000) {
  const now = Date.now();
  for (const [id, item] of attempts) if (item.expires <= now) attempts.delete(id);
  const bucket = attempts.get(key) ?? { count: 0, expires: now + period };
  attempts.set(key, bucket);
  return ++bucket.count > limit;
}

export type Enquiry = { subject: string; replyTo: string; text: string };
function mailer() {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return;
  const port = Number(process.env.SMTP_PORT || 465);
  const smtp = nodemailer.createTransport({
    host: process.env.SMTP_HOST?.trim() || "smtp.gmail.com",
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user, pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  return { smtp, user };
}
export async function deliverEnquiry(enquiry: Enquiry) {
  const mail = mailer();
  if (!mail) return false;
  const to = process.env.CONTACT_EMAIL?.trim() || process.env.NOTIFY_EMAIL?.trim() || mail.user;
  const receipt = await mail.smtp.sendMail({ from: mail.user, to, ...enquiry });
  return receipt.accepted.length > 0;
}

export type VisitorMail = Enquiry & { to: string; from: string; html: string };
/** Mail to a visitor. Automatic mail is marked so out-of-office replies ignore it. */
export async function deliverToVisitor({ from, to, automatic, ...message }: VisitorMail & { automatic?: boolean }) {
  const mail = mailer();
  if (!mail) return false;
  const receipt = await mail.smtp.sendMail({
    ...message,
    from: { name: from, address: mail.user },
    to: { name: "", address: to },
    ...(automatic && {
      headers: { "Auto-Submitted": "auto-replied", "X-Auto-Response-Suppress": "All" },
    }),
  });
  return receipt.accepted.length > 0;
}

export async function handleContact(
  data: FormData,
  ip: string,
  send = deliverEnquiry,
): Promise<ContactResult> {
  const intent = data.get("intent");
  const values: Record<string, string> = {};
  const fail = (message: string, field?: string): ContactResult => ({
    status: "error",
    message,
    values,
    field,
    intent: isIntent(intent) ? intent : undefined,
  });
  if (!isIntent(intent) || data.get("website")) return fail("Please check the form or email me directly.");
  const choice = intents[intent];
  const entry = (key: string) => {
    const v = data.get(key);
    return typeof v === "string" ? v.trim() : "";
  };
  const fields = [["email", "Email"], ["message", choice.message], ...choice.extras];
  for (const [key] of fields) {
    const max = key === "message" ? 4000 : key === "email" ? 254 : 300;
    values[key] = entry(key).slice(0, max);
    if (entry(key).length > max) return fail("Please shorten your " + key + " and try again.", key);
  }
  if (!/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(values.email))
    return fail("Enter a valid reply email.", "email");
  if (!values.message) return fail("Please include a message.", "message");
  if (intent === "repair" && !values.app) return fail("Include the public app link or platform.", "app");
  const network = createHash("sha256")
    .update(ip || "local")
    .digest("hex");
  // Check the sender first so one blocked network cannot use up the shared allowance.
  if (limited(network, 5) || limited("total", 100))
    return fail("Too many attempts. Try again in ten minutes or email me directly.");
  try {
    const accepted = await send({
      subject: "Website enquiry — " + choice.title,
      replyTo: values.email,
      text: fields
        .filter(([key]) => values[key])
        .map(([key, label]) => label + "\n" + values[key])
        .join("\n\n"),
    });
    if (accepted)
      return {
        status: "sent",
        intent,
        message: "Thanks. Your message has been sent. I’ll respond by email.",
      };
  } catch {
    /* Keep mail server details and enquiry data out of logs. */
  }
  return fail("Your message hasn’t been confirmed. Please use the direct email link below.");
}
