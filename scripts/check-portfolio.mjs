// Run against a local, credential-free build. No external requests or live submissions.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import sharp from "sharp";

const base = "http://127.0.0.1:" + Number(process.env.PORT || 3218);
const redirects = {
  "work/icatm-inventory-cataloging": "/work/icatm",
  portfolio: "/work",
  experience: "/engineering#experience",
  skills: "/engineering#skills",
  architecture: "/engineering#architecture",
  "open-source": "/engineering#open-source",
  ai: "/services#ai",
  identity: "/about",
  philosophy: "/about#approach",
};
for (const [legacy, target] of Object.entries(redirects)) {
  const response = await fetch(base + "/" + legacy + "?utm_source=linkedin", { redirect: "manual" });
  assert.equal(response.status, 308, legacy);
  const location = new URL(response.headers.get("location"), base);
  assert.equal(location.pathname + location.hash, target);
  assert.equal(location.search, "?utm_source=linkedin");
}
for (const path of ["/missing", "/work/unknown"]) {
  assert.equal((await fetch(base + path)).status, 404, path);
}
assert.equal((await fetch(base + "/admin", { redirect: "manual" })).status, 307);
const xml = await (await fetch(base + "/sitemap.xml")).text();
const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
assert.ok(paths.includes("/engineering"));
assert.equal(paths.length, new Set(paths).size);
const titles = new Set();
const anchors = new Map();
const links = [];
for (const path of ["/robots.txt", "/llms.txt", "/llms-full.txt"]) {
  const response = await fetch(base + path);
  assert.equal(response.status, 200, path);
  const text = await response.text();
  assert.match(text, path === "/robots.txt" ? /Sitemap: .*\/sitemap\.xml/ : /\/engineering/);
}
// Screenshots must stay indexable for image search.
const picture = await fetch(base + "/_next/image?url=%2Flogo-at.png&w=128&q=75");
assert.equal(picture.status, 200);
assert.equal(picture.headers.get("x-robots-tag"), null);
assert.equal((await fetch(base + "/share/work/unknown")).status, 404);
for (const [data, status] of [
  [{ path: "/", entry: true }, 200],
  [{ path: "/admin" }, 400],
  [{ path: "/", event: "unknown" }, 400],
]) {
  const response = await fetch(base + "/api/visit", {
    method: "POST",
    headers: { "Content-Type": "application/json", "User-Agent": "QA Preview Bot" },
    body: JSON.stringify(data),
  });
  assert.equal(response.status, status);
}
for (const path of paths) {
  const res = await fetch(base + path, { headers: { "User-Agent": "Googlebot" }, redirect: "manual" });
  assert.equal(res.status, 200, path);
  const html = await res.text();
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title), path + " " + title);
  titles.add(title);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)/)?.[1];
  assert.equal(new URL(canonical).pathname, path);
  anchors.set(path, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  for (const [, href] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
    const url = new URL(href.replaceAll("&amp;", "&"), canonical);
    if (url.origin === new URL(canonical).origin && url.pathname !== "/blog") links.push({ path, url });
  }
  const og = html.match(/<meta property="og:image" content="([^"]+)/)?.[1];
  assert.ok(og, "missing social image for " + path);
  const card = new URL(og);
  // An admin can replace the home image. Every other page uses its generated card.
  if (path !== "/" || card.pathname.startsWith("/share/")) {
    assert.equal(card.pathname, "/share" + (path === "/" ? "/home" : path));
    const response = await fetch(base + card.pathname + card.search);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get("content-type"), "image/jpeg");
    const image = Buffer.from(await response.arrayBuffer());
    // WhatsApp leaves out large preview images.
    assert.ok(image.length < 300_000, path + " preview is " + image.length + " bytes");
    const { width, height } = await sharp(image).metadata();
    assert.deepEqual([width, height], [1200, 630], path);
  }
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, path);
  // iPhones draw this character as an emoji tile. Use the icon.
  assert.ok(!html.includes("↗"), "text arrow on " + path);
  if (path.startsWith("/work/"))
    for (const id of ["overview", "engineering"]) assert.ok(html.includes('id="' + id + '"'), path);
  for (const [, raw] of html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g))
    JSON.parse(raw);
}
for (const { path, url } of links) {
  assert.ok(anchors.has(url.pathname), path + " links to " + url.href);
  if (url.hash) assert.ok(anchors.get(url.pathname).has(url.hash.slice(1)), path + " links to " + url.href);
}
console.log(
  "Checked redirects, 404s, admin gate,",
  paths.length,
  "canonical pages and",
  links.length,
  "links.",
);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 930 }, colorScheme: "dark" });
  page.setDefaultTimeout(6500);
  const reports = [],
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/*", async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (url.origin !== base) return route.abort();
    if (url.pathname.startsWith("/api/visit")) {
      if (url.pathname === "/api/visit") reports.push(req.postDataJSON());
      return route.fulfill({ json: { ok: true } });
    }
    return route.continue();
  });
  await page.goto(base + "/?utm_source=email&utm_medium=outreach&utm_campaign=marine-batch-1&private=hidden");
  const art = page.locator("canvas[data-ready]");
  await art.waitFor();
  const frame = () => art.evaluate((c) => c.toDataURL("image/jpeg", 0.4).slice(-30000));
  const before = await frame();
  await page.waitForTimeout(200);
  assert.notEqual(before === (await frame()), true);
  await page.getByRole("button", { name: "Pause animation" }).click();
  await page.waitForTimeout(100);
  const paused = await frame();
  await page.waitForTimeout(170);
  assert.equal(paused === (await frame()), true);
  await page.getByRole("button", { name: "Resume animation" }).click();
  await page.locator(".at-field").press("Enter");
  await page.getByRole("button", { name: "Next project" }).click();
  assert.match(await page.locator(".at-description").innerText(), /SoundSeen/);
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(320);
  assert.equal(reports.filter((r) => !r.event).length, 1);
  assert.ok(page.url().includes("utm_source=email"));
  await page.locator(".about-me a[href='/engineering']").click();
  await page.waitForURL(base + "/engineering");
  await page.locator(".at-detail a").first().click();
  await page.waitForURL(base + "/work/flagship-towing#engineering");
  await page.waitForTimeout(400);
  const views = reports.filter((r) => !r.event);
  assert.deepEqual(
    views.map((v) => v.path),
    ["/", "/engineering", "/work/flagship-towing"],
  );
  assert.equal(views.filter((r) => r.entry).length, 1);
  assert.ok(views.every((r) => r.campaign === "marine-batch-1" && r.landing === "/" && r.source === "email"));
  await page.reload();
  await page.waitForTimeout(300);
  assert.equal(reports.filter((r) => r.entry).length, 1);
  assert.ok(!JSON.stringify(reports).includes("hidden"));
  await page.goto(base + "/work");
  const search = page.locator('input[type="search"]');
  await search.fill("membership");
  assert.match(await page.locator(".project-grid").innerText(), /Flagship Towing/);
  await search.fill("MQTT");
  assert.ok((await page.locator(".project-grid article").count()) > 0);
  await page.locator(".directory button").click();
  assert.equal(
    await page.locator(".project-grid article").count(),
    paths.filter((p) => p.startsWith("/work/")).length,
  );
  console.log("Checked motion, keyboard pulse, carousel, persistent attribution, deep links and filters.");
  for (const intent of ["build", "role", "repair", "other"]) {
    await page.goto(base + "/contact?intent=" + intent);
    await page.locator(".message-form").waitFor();
    assert.equal(await page.locator("input[name=budget]").count(), intent === "build" ? 1 : 0);
    assert.equal(await page.locator("input[name=app]").count(), intent === "repair" ? 1 : 0);
    if (
      intent === "build" &&
      !existsSync(".env") &&
      !existsSync(".env.local") &&
      !process.env.SMTP_USER &&
      process.env.TEST_MAIL_FALLBACK === "1"
    ) {
      await page.fill("[name=email]", "test@example.invalid");
      await page.fill("textarea", "Controlled local test");
      await page.getByRole("button", { name: "Send message" }).click();
      await page.locator(".message-form [role=alert]").waitFor();
      assert.equal(await page.locator("textarea").inputValue(), "Controlled local test");
      assert.ok(!JSON.stringify(reports).includes("test@example"));
    }
  }
  // The chat asks one question at a time and never claims success when nothing was delivered.
  if (process.env.TEST_MAIL_FALLBACK === "1") {
    await page.goto(base + "/");
    await page.getByRole("link", { name: "Start a chat" }).click();
    const chat = page.getByRole("dialog", { name: /Chat with/ });
    const say = async (text) => {
      const field = chat.locator("footer form :is(textarea, input)");
      await field.fill(text);
      await field.press("Enter");
    };
    await chat.getByRole("button", { name: "New project" }).click();
    await say("Controlled chat test");
    await chat.getByRole("button", { name: "Later" }).click();
    await chat.getByRole("button", { name: "I’m not sure yet" }).click();
    await say("Test Person");
    await say("not an address");
    await chat.getByRole("alert").waitFor();
    await say("chat@example.invalid");
    await chat.getByRole("button", { name: /^Send to/ }).click();
    await chat.getByRole("alert").waitFor();
    assert.equal(await chat.getByText("has your enquiry").count(), 0);
    assert.equal(await chat.getByText("Controlled chat test").count(), 1);
    assert.ok(!JSON.stringify(reports).includes("chat@example"));
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => document.activeElement?.className === "chat-launcher");
  }
  // Choosing another enquiry type must not throw away what was typed.
  await page.goto(base + "/contact?intent=build");
  await page.fill("[name=email]", "keep@example.invalid");
  await page.fill("textarea", "Typed before switching");
  await page.locator(".intent-tabs a[href*='intent=repair']").click();
  await page.locator("[name=app]").waitFor();
  assert.equal(await page.inputValue("[name=email]"), "keep@example.invalid");
  assert.equal(await page.inputValue("textarea"), "Typed before switching");
  // The browser accepts this address. The server rejects it and points at the field.
  await page.fill("[name=email]", "keep@example");
  await page.fill("[name=app]", "Android");
  await page.getByRole("button", { name: "Send message" }).click();
  await page.locator(".message-form [role=alert]").waitFor();
  assert.equal(await page.locator("[name=email]").getAttribute("aria-invalid"), "true");
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("name")), "email");
  assert.equal(await page.inputValue("textarea"), "Typed before switching");
  // A signed-out visitor should not see failed requests on a case study.
  const failures = [];
  page.on("response", (res) => res.status() >= 400 && failures.push(res.url()));
  await page.goto(base + "/work/flagship-towing", { waitUntil: "networkidle" });
  assert.deepEqual(failures, []);
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + "/");
  await page.locator(".at-menu").click();
  await page.locator("nav a[href='/engineering']").waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("nav a[href='/engineering']").isVisible(), false);
  // A tap on the dimmed page closes the menu and follows no link.
  await page.locator(".at-menu").click();
  await page.locator("nav a[href='/engineering']").waitFor();
  await page.mouse.click(195, 800);
  await page.locator("nav a[href='/engineering']").waitFor({ state: "hidden" });
  assert.equal(new URL(page.url()).pathname, "/");
  assert.equal(await page.locator(".midnight[data-motion]").getAttribute("data-motion"), "off");
  await page.locator(".at-hero .at-secondary").click();
  await page.waitForURL(base + "/work");
  // The demo passes one booking from the phone to the dashboard and back.
  await page.goto(base + "/");
  const demo = page.locator(".demo");
  await demo.getByRole("radio", { name: /Open studio/ }).check();
  await demo.getByRole("button", { name: "Book this class" }).click();
  await demo.locator(".demo-new").getByText("Open studio, 9:00 pm").waitFor();
  await demo.getByRole("button", { name: "Confirm" }).click();
  await demo.getByText("Confirmed. See you tonight.").waitFor();
  await demo.getByRole("button", { name: "Start again" }).click();
  await demo.getByRole("button", { name: "Book this class" }).waitFor();
  await page.locator(".about-me a[href='/engineering']").click();
  await page.waitForURL(base + "/engineering");
  await page.locator(".at-sub a[href='/resume']").click();
  await page.waitForURL(base + "/resume");
  await page.locator("a[href='/engineering']").first().waitFor();
  await page.emulateMedia({ media: "print" });
  assert.ok((await page.pdf({ format: "A4" })).length > 5000);
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 860 });
    await page.emulateMedia({ media: "screen" });
    for (const route of [
      "/",
      "/contact",
      "/engineering",
      "/work",
      "/work/flagship-towing",
      "/about",
      "/services",
    ]) {
      await page.goto(base + route, { waitUntil: "domcontentloaded" });
      const overflow = await page.evaluate(() =>
        [...document.querySelectorAll("a,h1,h2,h3,p,button,label,select,textarea,summary")]
          .filter((n) => {
            // These strips scroll sideways inside their own box.
            if (n.closest(".section-nav, .tiles")) return false;
            const r = n.getBoundingClientRect();
            return r.width && (r.right > innerWidth + 2 || r.left < -2);
          })
          .map((n) => n.className),
      );
      assert.deepEqual(overflow, [], width + " " + route + " " + overflow.join());
    }
  }
  const nojs = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  await nojs.route("**/*", (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
  await nojs.goto(base + "/");
  await nojs.locator(".at-hero h1").waitFor();
  await nojs.locator("nav a[href='/engineering']").waitFor();
  await nojs.locator(".at-case").click();
  await nojs.locator("#engineering").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Checked all four enquiry forms, mobile navigation, reduced motion, printable CV, five widths and no-JS access.",
  );
} finally {
  await browser.close();
}
