import { intents, type Intent } from "@/app/contact/intents";

export type Sender = { owner: string; email: string; site: string; calendar: string };

const e = (value: string) => value.replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const font = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;";
const p = (value: string, style = "") =>
  `<p style="margin:0 0 18px;${font}font-size:16px;line-height:1.6;color:#33415f;${style}">${e(value).replace(/\n/g, "<br>")}</p>`;
const buttons = (main: [string, string], second: [string, string]) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 24px;"><tr>
<td bgcolor="#2457df" style="border-radius:99px;"><a href="${e(main[1])}" style="display:inline-block;padding:14px 24px;${font}font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">${e(main[0])}</a></td>
<td style="padding-left:20px;"><a href="${e(second[1])}" style="${font}font-size:15px;font-weight:600;color:#194dda;text-decoration:none;">${e(second[0])}</a></td>
</tr></table>`;

function layout(owner: string, preview: string, title: string, body: string, footer: string) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"><title>${e(title)}</title></head>
<body style="margin:0;padding:0;background:#edf2fb;">
<div style="display:none;max-height:0;overflow:hidden;">${e(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#edf2fb;"><tr><td align="center" style="padding:32px 14px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden;">
<tr><td bgcolor="#080d1c" style="background:#080d1c;background-image:linear-gradient(120deg,#080d1c 45%,#1d3f9c);padding:34px 32px 30px;border-bottom:3px solid #2759e7;">
<div style="${font}font-size:19px;font-weight:600;letter-spacing:-0.3px;color:#ffffff;">${e(owner)}</div>
<div style="${font}font-size:14px;color:#b4caff;padding-top:4px;">Mobile &amp; full-stack engineer</div>
<h1 style="margin:26px 0 0;${font}font-size:28px;line-height:1.2;letter-spacing:-0.8px;font-weight:600;color:#ffffff;">${e(title)}</h1>
</td></tr>
<tr><td style="padding:30px 32px 12px;">${body}</td></tr>
<tr><td style="padding:18px 32px 28px;border-top:1px solid #dfe7f5;">
<p style="margin:0;${font}font-size:13px;line-height:1.55;color:#5b6b8c;">${e(footer)}</p>
</td></tr></table></td></tr></table></body></html>`;
}

/** The first word of a name, only when it looks like one. */
function hello(name = "") {
  const first = name.trim().split(/\s+/)[0] ?? "";
  return /^[\p{L}\p{M}'’-]{1,24}$/u.test(first) ? `Hi ${first},` : "Hi,";
}
const signature = ({ owner, site }: Sender) => `${owner}\nMobile & full-stack engineer\n${site}`;
const host = (site: string) => site.replace(/^https?:\/\//, "");

/**
 * Confirms an enquiry from the site chat. Apart from a first name it repeats nothing the visitor
 * typed, because anyone can enter someone else's address. It never mentions payment.
 */
export function confirmationEmail(sender: Sender, visitor: { kind: Intent; timing?: string; name?: string }) {
  const { owner, site, calendar } = sender;
  const { kind, timing } = visitor;
  const first = owner.split(" ")[0];
  const greeting = hello(visitor.name);
  const thanks = `Thanks for getting in touch. ${first} has your enquiry and will reply to you personally, in the chat or by email.`;
  const facts = [["Enquiry", intents[kind].label], ...(timing ? [["Timing", timing]] : [])];
  const next = {
    build:
      "Think of one task a customer or your team does today. Walking through a real example is the quickest way to plan a first release.",
    repair: `${first} can check one public flow in your app for free. Please leave passwords and customer data out of email.`,
    role: "If you have a role description or a few times that suit your team, you can reply to this email with them.",
    other: "If there is anything to add, you can reply to this email.",
  }[kind];
  const footer = `You are getting this one-time confirmation because this address was entered in the chat on ${host(site)}. If that wasn’t you, you can ignore it.`;
  return {
    subject: `${first} has your enquiry`,
    text: [
      greeting,
      thanks,
      facts.map(([k, v]) => `${k}: ${v}`).join("\n"),
      "While you wait\n" + next,
      "Prefer to talk? Pick a time: " + calendar,
      "See recent apps: " + site + "/work",
      signature(sender),
      footer,
    ].join("\n\n"),
    html: layout(
      owner,
      `${first} will reply to you personally.`,
      "Your enquiry is in.",
      `${p(greeting, "color:#111d39;font-weight:600;")}${p(thanks)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;background:#f2f6ff;border-radius:12px;">
${facts
  .map(
    ([k, v]) =>
      `<tr><td style="padding:12px 18px;${font}font-size:14px;color:#5b6b8c;width:90px;">${e(k)}</td><td style="padding:12px 18px 12px 0;${font}font-size:15px;font-weight:600;color:#111d39;">${e(v)}</td></tr>`,
  )
  .join("\n")}
</table>
<h2 style="margin:0 0 6px;${font}font-size:17px;color:#111d39;">While you wait</h2>
${p(next)}${buttons(["Book a call", calendar], ["See recent apps", site + "/work"])}`,
      footer,
    ),
  };
}

/** Carries Ammar's chat replies to a visitor who has left the chat. */
export function replyEmail(sender: Sender, visitor: { name?: string }, replies: string[]) {
  const { owner, site, calendar } = sender;
  const first = owner.split(" ")[0];
  const greeting = hello(visitor.name);
  const footer = `You started this conversation in the chat on ${host(site)}. Reply to this email to reach ${first} directly.`;
  return {
    subject: `${first} replied to your message`,
    text: [greeting, ...replies, "Prefer to talk? Pick a time: " + calendar, signature(sender), footer].join(
      "\n\n",
    ),
    html: layout(
      owner,
      replies[0].slice(0, 120),
      `${first} replied.`,
      `${p(greeting, "color:#111d39;font-weight:600;")}${replies.map((text) => p(text)).join("")}${buttons(["Book a call", calendar], ["Open the chat", site + "/#chat"])}`,
      footer,
    ),
  };
}
