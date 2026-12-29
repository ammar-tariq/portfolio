"use server";
import { headers } from "next/headers";
import { handleContact } from "@/lib/contact-mail";
import type { ContactResult } from "./intents";

export async function sendMessage(_previous: ContactResult, data: FormData): Promise<ContactResult> {
  const h = await headers();
  const ip = h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "";
  return handleContact(data, ip);
}
