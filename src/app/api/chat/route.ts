import { NextRequest, NextResponse } from "next/server";
import { chatSender, handleChat, handleVisitorMessage } from "@/lib/chat-lead";
import { availableNow, MAX_MESSAGE, visitorConversation } from "@/lib/chat-store";
import { getSiteContent } from "@/lib/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COOKIE = "chat";
const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

/** The visitor's own conversation, found only through their cookie, and whether Ammar is available. */
export async function GET(request: NextRequest) {
  const watching = request.nextUrl.searchParams.get("watching") === "1";
  try {
    const [conversation, available] = await Promise.all([
      visitorConversation(request.cookies.get(COOKIE)?.value, watching),
      availableNow(),
    ]);
    return json({ conversation: conversation ?? null, available });
  } catch {
    return json({ error: true }, 503);
  }
}

export async function POST(request: NextRequest) {
  // Browsers can't send JSON to another site without permission, which this route never gives.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return json({}, 415);
  let body: { answers?: unknown; website?: unknown; text?: unknown };
  try {
    const raw = await request.text();
    if (raw.length > 20000) return json({}, 413);
    body = JSON.parse(raw) ?? {};
  } catch {
    return json({}, 400);
  }
  const sender = chatSender(await getSiteContent());
  if (body.answers) {
    const h = request.headers;
    const ip = h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
    const { key, ...result } = await handleChat(body.answers, body.website, ip, sender);
    const response = json({ ...result, live: Boolean(key) });
    if (key)
      response.cookies.set(COOKIE, key, {
        httpOnly: true,
        sameSite: "strict",
        secure: h.get("x-forwarded-proto") === "https",
        path: "/",
        maxAge: 30 * 86400,
      });
    return response;
  }
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text || text.length > MAX_MESSAGE)
    return json({ ok: false, message: "Please shorten your message." }, 400);
  try {
    return json(await handleVisitorMessage(request.cookies.get(COOKIE)?.value, text, sender));
  } catch {
    return json({ ok: false, message: "That didn’t send. Please try again." }, 503);
  }
}
