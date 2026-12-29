import { createHash, createHmac } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import geoip from "geoip-lite";
import { connectDb } from "@/lib/db";
import { hasMongo } from "@/lib/env";
import { clientIp, isPrivateIp } from "@/lib/client-ip";
import { normalizeReferrer } from "@/lib/analytics";
import { campaignTag, publicPath, sourceFor } from "@/lib/attribution";
import { PageViewModel, OutcomeModel } from "@/models";
import { outcomeNames } from "@/lib/analytics-events";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function visitorHash(ip: string) {
  const payload = ip + ":" + new Date().toISOString().slice(0, 10);
  const secret = process.env.AUTH_SECRET;
  return secret
    ? createHmac("sha256", secret).update(payload).digest("hex")
    : createHash("sha256").update(payload).digest("hex");
}
export async function POST(request: NextRequest) {
  const ok = () => NextResponse.json({ ok: true });
  const invalid = () => NextResponse.json({ ok: false }, { status: 400 });
  if (Number(request.headers.get("content-length")) > 4096) return invalid();
  const body = await request.json().catch(() => null);
  const path = publicPath(body?.path);
  if (!path || !body || typeof body !== "object") return invalid();
  const event = body.event;
  if (event !== undefined && !outcomeNames.includes(event)) return invalid();
  if (
    !hasMongo() ||
    /bot|spider|crawler|preview|facebookexternalhit/i.test(request.headers.get("user-agent") || "")
  )
    return ok();
  const host = request.headers.get("host") ?? undefined;
  const referrer = normalizeReferrer(typeof body.referrer === "string" ? body.referrer : "", host);
  const attribution = {
    path,
    landing: publicPath(body.landing) || path,
    referrer,
    source: sourceFor(referrer, campaignTag(body.source)),
    medium: campaignTag(body.medium),
    campaign: campaignTag(body.campaign),
  };
  try {
    await connectDb();
    if (event) {
      const method = ["build", "repair", "role", "other", "chat", "calendly", "whatsapp", "upwork", "print"].includes(
        body.method,
      )
        ? body.method
        : "";
      await OutcomeModel.create({ ...attribution, event, method });
    } else {
      const ip = clientIp(request);
      const local = isPrivateIp(ip);
      const geo = ip && !local ? geoip.lookup(ip) : null;
      await PageViewModel.create({
        ...attribution,
        entry: body.entry === true,
        country: geo?.country ?? (local ? "Local / private IP" : "Unknown"),
        region: geo?.region ?? "",
        city: geo?.city ?? "",
        lat: geo?.ll?.[0],
        lng: geo?.ll?.[1],
        visitorHash: visitorHash(ip || "unknown"),
      });
    }
  } catch {
    console.error("Visit reporting unavailable");
    return NextResponse.json({ ok: false }, { status: 503 });
  }
  return ok();
}
