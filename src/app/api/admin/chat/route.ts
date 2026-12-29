import { NextRequest, NextResponse } from "next/server";
import { chatSender, emailMissedReplies, emailUnseenReplies, REPLY_WAIT } from "@/lib/chat-lead";
import {
  addOwnerMessage,
  availableNow,
  deleteConversation,
  keepAvailable,
  listConversations,
  MAX_MESSAGE,
  readConversation,
  setAvailable,
} from "@/lib/chat-store";
import { getSiteContent } from "@/lib/content";
import { hasMongo } from "@/lib/env";
import { getSession } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request: NextRequest) {
  if (!(await getSession())?.user) return json({}, 401);
  if (!hasMongo()) return json({ error: "Chat needs the database. MONGODB_URI is not set." }, 503);
  try {
    const open = await readConversation(request.nextUrl.searchParams.get("id"));
    await keepAvailable();
    const [conversations, available] = await Promise.all([listConversations(), availableNow()]);
    void getSiteContent()
      .then((content) => emailMissedReplies(chatSender(content)))
      .catch(() => undefined);
    return json({ conversations, available, open: open ?? null });
  } catch {
    return json({ error: "Could not reach the database." }, 503);
  }
}

export async function POST(request: NextRequest) {
  if (!(await getSession())?.user) return json({}, 401);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return json({}, 415);
  let body: { available?: unknown; id?: unknown; text?: unknown; remove?: unknown };
  try {
    body = (await request.json()) ?? {};
  } catch {
    return json({}, 400);
  }
  try {
    if (typeof body.available === "boolean") await setAvailable(body.available);
    else if (body.remove === true) await deleteConversation(body.id);
    else {
      const text = typeof body.text === "string" ? body.text.trim() : "";
      if (!text || text.length > MAX_MESSAGE || !(await addOwnerMessage(body.id, text)))
        return json({ error: "That reply could not be saved." }, 400);
      const id = String(body.id);
      const sender = chatSender(await getSiteContent());
      setTimeout(() => void emailUnseenReplies(id, sender).catch(() => undefined), REPLY_WAIT + 1000).unref();
    }
    return json({ ok: true });
  } catch {
    return json({ error: "Could not reach the database." }, 503);
  }
}
