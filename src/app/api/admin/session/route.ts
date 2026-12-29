import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  // Public case studies ask this too, so a signed-out visitor is a normal answer.
  return NextResponse.json({ ok: Boolean(session?.user) });
}
