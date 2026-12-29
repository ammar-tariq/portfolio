import assert from "node:assert/strict";
import test from "node:test";
import { campaignTag, publicPath, referringHost, sourceFor } from "../src/lib/attribution";
import { handleContact, type Enquiry } from "../src/lib/contact-mail";
import { legacyFlagship } from "../src/data/flagship";
import { publicProjects } from "../src/lib/project-helpers";
import { staticContent } from "../src/lib/static-content";
import { llmsText, llmsFullText } from "../src/lib/llm-text";
import { projectJsonLd } from "../src/lib/seo";
import { existsSync } from "node:fs";
import { savedCopy, storeCopy, storeScreenshots } from "../src/data/store-screenshots";
import { allScreenshots } from "../src/lib/project-media";
import { appTheme, appThemes, sculptureStops } from "../src/data/app-themes";
import { resumeDocumentHtml } from "../src/lib/resume-templates/render";
import type { JobApplication } from "../src/types/application";
import { confirmationEmail, replyEmail } from "../src/lib/branded-email";
import { handleChat } from "../src/lib/chat-lead";
import { POST as postChat } from "../src/app/api/chat/route";
import mongoose from "mongoose";
import { NextRequest } from "next/server";
import { POST as recordVisit } from "../src/app/api/visit/route";
import { OutcomeModel, PageViewModel } from "../src/models";

test("campaign data excludes raw queries and private paths", () => {
  assert.equal(publicPath("/work/flagship-towing?utm_source=email#overview"), "/work/flagship-towing");
  for (const path of [
    "/admin",
    "/admin/login",
    "/r/example",
    "/api/visit",
    "/work/../admin",
    "https://example.com",
  ])
    assert.equal(publicPath(path), "");
  assert.equal(campaignTag("abc@example.com"), "");
  assert.equal(campaignTag("Marine-batch_1"), "marine-batch_1");
  assert.equal(referringHost("https://www.linkedin.com/posts/123?q=hello"), "linkedin.com");
  assert.equal(sourceFor("chatgpt.com", ""), "chatgpt");
  assert.equal(sourceFor("google.co.uk", ""), "google");
  assert.equal(sourceFor("linkedin.com", "email"), "email");
  assert.equal(sourceFor("", ""), "direct / unknown");
  assert.equal(sourceFor("fakegithub.com", ""), "fakegithub.com");
});

test("only distinct public cases reach visible lists, feeds and software metadata", () => {
  const c = staticContent();
  const record = c.projects[0];
  const expected = publicProjects(c.projects).length;
  c.projects.push(
    record,
    { ...record, slug: "hidden-study", listed: false },
    { ...record, slug: "internal-study", status: "internal" },
  );
  const work = publicProjects(c.projects);
  assert.equal(work.length, expected);
  assert.equal(work[0].slug, "flagship-towing");
  const schema = projectJsonLd(c, work[0]);
  assert.equal(schema.name, "Flagship Towing");
  assert.ok(!("creator" in schema));
  assert.doesNotMatch(JSON.stringify(work[0]), /MERN|Express|NestJS|App Store \(5\.0\)/);
  for (const text of [llmsText(c), llmsFullText(c)]) {
    assert.match(text, /ammartariq\.com\/engineering/);
    assert.match(text, /\/work\/flagship-towing/);
    assert.doesNotMatch(
      text,
      /hidden-study|internal-study|ammartariq\.com\/(portfolio|skills|architecture|experience|open-source|ai|philosophy)\b/,
    );
  }
});

test("legacy Flagship copy never overrides an editor's new text", () => {
  const flagship = publicProjects(staticContent().projects)[0];
  const edited = { ...flagship, ...legacyFlagship, description: "Approved team description" };
  const [result] = publicProjects([edited]);
  assert.equal(result.description, edited.description);
  assert.equal(result.outcome, flagship.outcome);
  assert.deepEqual(result.technologies, flagship.technologies);
});

function request(intent: string) {
  const form = new FormData();
  form.set("intent", intent);
  form.set("email", "tester@example.com");
  form.set("message", "Full test enquiry");
  form.set("app", "Android");
  form.set("budget", "100 GBP");
  return form;
}
test("all four intents send only their own fields to a controlled mail sink", async () => {
  const deliveries: Enquiry[] = [];
  for (const type of ["build", "repair", "role", "other"]) {
    const response = await handleContact(request(type), "test", async (data) => {
      deliveries.push(data);
      return true;
    });
    assert.equal(response.status, "sent");
    assert.equal(response.values, undefined);
  }
  assert.equal(deliveries.length, 4);
  assert.match(deliveries[0].text, /100 GBP/);
  assert.match(deliveries[1].text, /Android/);
  assert.doesNotMatch(deliveries[2].text, /Android|100 GBP/);
  assert.equal(deliveries[2].replyTo, "tester@example.com");
});
test("invalid input, spam, rate limits and mail failures never report success", async () => {
  for (const [key, value] of [
    ["email", "person@example.com\r\nBcc: person@example.com"],
    ["website", "bot"],
    ["intent", "fake"],
    ["message", " "],
    ["app", ""],
    ["message", "x".repeat(4001)],
  ]) {
    const form = request("repair");
    form.set(key, value);
    const response = await handleContact(form, "invalid", async () => true);
    assert.equal(response.status, "error", key);
  }
  const failed = await handleContact(request("build"), "error", async () => {
    throw Error("unavailable");
  });
  assert.equal(failed.status, "error");
  assert.equal(failed.values?.message, "Full test enquiry");
  const mail = async () => true;
  for (let i = 0; i < 5; i++)
    assert.equal((await handleContact(request("build"), "limit", mail)).status, "sent");
  assert.equal((await handleContact(request("build"), "limit", mail)).status, "error");
});
test("each CV style links to the engineering route once enabled", () => {
  const content = staticContent();
  const sample = {
    resume: { experience: [], projects: [], skills: [], targetRole: "Engineer", summary: "Test" },
  } as unknown as JobApplication;
  const original = process.env.ENGINEERING_CV_LIVE;
  try {
    process.env.ENGINEERING_CV_LIVE = "false";
    assert.doesNotMatch(resumeDocumentHtml(content, sample), /ammartariq\.com\/engineering/);
    process.env.ENGINEERING_CV_LIVE = "true";
    for (const templateId of ["classic", "executive", "compact", "modern"] as const)
      assert.match(
        resumeDocumentHtml(content, sample, { templateId }),
        /href="https:\/\/ammartariq\.com\/engineering"/,
      );
  } finally {
    if (original === undefined) delete process.env.ENGINEERING_CV_LIVE;
    else process.env.ENGINEERING_CV_LIVE = original;
  }
});

test("form errors name the field to fix and the enquiry they belong to", async () => {
  for (const [key, value] of [
    ["email", "nope"],
    ["message", " "],
    ["app", ""],
  ]) {
    const form = request("repair");
    form.set(key, value);
    const response = await handleContact(form, "fields", async () => true);
    assert.equal(response.field, key);
    assert.equal(response.intent, "repair");
  }
});
test("one blocked network cannot use up the shared enquiry allowance", async () => {
  const mail = async () => true;
  for (let i = 0; i < 150; i++) await handleContact(request("build"), "flood", mail);
  assert.equal((await handleContact(request("build"), "someone-else", mail)).status, "sent");
});
test("public case studies carry no undated store ratings", () => {
  const c = staticContent();
  const stored = c.projects.map((p) =>
    p.slug === "najednation"
      ? { ...p, outcome: "Live as Najednation — Home of Fashion. 5.0 rating. More." }
      : p,
  );
  const text = JSON.stringify(publicProjects(stored));
  assert.doesNotMatch(text, /\d\.\d rating/);
  assert.match(text, /Home of Fashion\. More\./);
});
test("the older stored iCATM address resolves to the public one", () => {
  const stored = staticContent().projects.map((p) =>
    p.slug === "icatm" ? { ...p, slug: "icatm-inventory-cataloging" } : p,
  );
  const slugs = publicProjects(stored).map((p) => p.slug);
  assert.equal(slugs.filter((slug) => slug === "icatm").length, 1);
  assert.ok(!slugs.includes("icatm-inventory-cataloging"));
});
test("stored visits keep campaign, source and location and drop everything else", async (t) => {
  const saved: Record<string, unknown>[] = [];
  const keep = async (doc: unknown) => void saved.push(doc as Record<string, unknown>);
  // No database is contacted. Both writes are captured in memory.
  t.mock.method(mongoose, "connect", async () => mongoose);
  t.mock.method(PageViewModel, "create", keep);
  t.mock.method(OutcomeModel, "create", keep);
  const original = process.env.MONGODB_URI;
  process.env.MONGODB_URI = "mongodb://stub.invalid/test";
  try {
    const send = (body: object, agent = "Mozilla/5.0") =>
      recordVisit(
        new NextRequest("http://localhost/api/visit", {
          method: "POST",
          headers: { "user-agent": agent, "x-real-ip": "8.8.8.8", host: "localhost" },
          body: JSON.stringify({ landing: "/", campaign: "marine-batch-1", source: "email", ...body }),
        }),
      );
    await send({ path: "/engineering", entry: true, email: "person@example.com" });
    await send({ path: "/contact", event: "contact_click", method: "upwork", message: "private" });
    await send({ path: "/", source: "", referrer: "https://chatgpt.com/c/private-id" });
    await send({ path: "/" }, "LinkedInBot/1.0");
  } finally {
    if (original === undefined) delete process.env.MONGODB_URI;
    else process.env.MONGODB_URI = original;
  }
  assert.equal(saved.length, 3);
  assert.equal(saved[0].entry, true);
  assert.equal(saved[0].campaign, "marine-batch-1");
  assert.equal(saved[0].country, "US");
  assert.equal(saved[1].method, "upwork");
  assert.equal(saved[2].source, "chatgpt");
  assert.equal(saved[2].referrer, "chatgpt.com");
  assert.doesNotMatch(JSON.stringify(saved), /person@|private|8\.8\.8\.8/);
});
test("every listed app has its own colours and an unknown one keeps the default", () => {
  for (const project of publicProjects(staticContent().projects)) {
    assert.ok(appThemes[project.slug], project.slug);
    for (const stop of sculptureStops(project.slug)!)
      assert.ok(stop.every((v) => Number.isInteger(v) && v >= 0 && v <= 255));
  }
  assert.deepEqual(appTheme("new-app"), {});
  assert.equal(sculptureStops("new-app"), undefined);
});
test("store screenshots fill in for an app without its own and never replace imported ones", () => {
  const projects = publicProjects(staticContent().projects);
  // Bar Genius has no store listing to read.
  assert.deepEqual(
    projects.filter((p) => !allScreenshots(p).length).map((p) => p.slug),
    ["bargenius"],
  );
  const zeus = staticContent().projects.find((p) => p.slug === "zeus-lights")!;
  const own = [{ src: "https://example.com/own.png", alt: "Own" }];
  const [saved] = publicProjects([{ ...zeus, androidScreenshots: own }]);
  assert.deepEqual(allScreenshots(saved), own);
});
test("every store screenshot has a saved copy, and a live import uses it", () => {
  for (const [slug, platforms] of Object.entries(storeScreenshots))
    for (const [platform, urls] of Object.entries(platforms))
      urls.forEach((url, i) => {
        assert.ok(existsSync("public" + storeCopy(slug, platform, i)), storeCopy(slug, platform, i));
        assert.equal(savedCopy(url.replace(/=w\d+$/, "=w400-rw")), storeCopy(slug, platform, i));
      });
  assert.equal(savedCopy("https://example.com/a.png"), "https://example.com/a.png");
});

const sender = {
  owner: "Ammar Tariq",
  email: "owner@example.com",
  site: "https://example.com",
  calendar: "https://example.com/call",
};
const chat = {
  kind: "build",
  details: "Book a boat clean",
  timing: "Later",
  budget: "Under 5000 GBP",
  name: "Sam Example",
  email: "sam@example.com",
};
function chatDelivery({ save = true, mail = true } = {}) {
  const sent: { to?: string; text: string; html?: string }[] = [];
  const saved: unknown[] = [];
  return {
    sent,
    saved,
    via: {
      save: async (input: unknown) => {
        saved.push(input);
        return save ? { key: "k", id: "1" } : undefined;
      },
      enquiry: async (m: { text: string }) => mail && Boolean(sent.push(m)),
      visitor: async (m: { to: string; text: string; html: string }) => mail && Boolean(sent.push(m)),
      alert: () => undefined,
    },
  };
}
test("a finished chat is saved, reaches Ammar and confirms once without repeating free text", async () => {
  const first = chatDelivery();
  const result = await handleChat({ ...chat, extra: "x" }, "", "chat-a", sender, first.via);
  assert.deepEqual(result, { status: "sent", confirmed: true, key: "k" });
  assert.equal(first.saved.length, 1);
  assert.match(first.sent[0].text, /Book a boat clean[\s\S]*Under 5000 GBP/);
  const { to, text, html = "" } = first.sent[1];
  assert.equal(to, chat.email);
  assert.match(text, /^Hi Sam,/);
  assert.doesNotMatch(text + html, /boat clean|5000|payment|invoice|deposit|\bpay\b/i);
  // The same address never gets a second confirmation that day, whoever types it.
  const again = chatDelivery();
  const repeat = await handleChat({ ...chat, email: "SAM@example.com" }, "", "chat-b", sender, again.via);
  assert.equal(repeat.confirmed, false);
  assert.equal(again.sent.length, 1);
});
test("chat delivery is honest when the database or mail is down, and rejects bad input", async () => {
  const noDb = chatDelivery({ save: false });
  const byMail = await handleChat({ ...chat, email: "a@example.com" }, "", "chat-c", sender, noDb.via);
  assert.equal(byMail.status, "sent");
  assert.equal(byMail.key, undefined);
  const noMail = chatDelivery({ mail: false });
  const stored = await handleChat({ ...chat, email: "b@example.com" }, "", "chat-d", sender, noMail.via);
  assert.deepEqual([stored.status, stored.confirmed], ["sent", false]);
  const neither = chatDelivery({ save: false, mail: false });
  assert.equal((await handleChat(chat, "", "chat-e", sender, neither.via)).status, "error");
  const none = chatDelivery();
  for (const [input, trap] of [
    [{ ...chat, name: "" }, ""],
    [{ ...chat, email: "x@example.com\r\nBcc: y@example.com" }, ""],
    [{ ...chat, kind: "__proto__" }, ""],
    [null, ""],
    [chat, "bot"],
  ])
    assert.equal((await handleChat(input, trap, "chat-f", sender, none.via)).status, "error");
  assert.equal(none.sent.length + none.saved.length, 0);
});
test("chat email escapes what people type and only greets plain names", () => {
  const visitor = { kind: "build" as const, name: "http://spam.example win" };
  assert.match(confirmationEmail(sender, visitor).text, /^Hi,/);
  assert.match(
    replyEmail(sender, { name: "Zoë" }, ["<b>1</b>\nTwo"]).html,
    /&#60;b&#62;1&#60;\/b&#62;<br>Two/,
  );
});
test("the chat route only accepts JSON", async () => {
  const url = "http://localhost/api/chat";
  const plain = new NextRequest(url, {
    method: "POST",
    body: "{}",
    headers: { "content-type": "text/plain" },
  });
  assert.equal((await postChat(plain)).status, 415);
});
