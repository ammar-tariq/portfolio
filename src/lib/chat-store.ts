import { createHash, randomBytes } from "node:crypto";
import mongoose from "mongoose";
import { connectDb } from "@/lib/db";
import { hasMongo } from "@/lib/env";
import { ChatStateModel, ConversationModel } from "@/models";

export type ChatMessage = { id: string; from: "visitor" | "owner"; text: string; at: string };
export type NewConversation = {
  kind: string;
  name: string;
  email: string;
  details: { label: string; value: string }[];
};
type Row = NewConversation & {
  _id: mongoose.Types.ObjectId;
  messages: { _id: mongoose.Types.ObjectId; from: "visitor" | "owner"; text: string; at: Date }[];
  unread: boolean;
  lastAt: Date;
  seenAt: Date;
  emailedAt: Date;
  createdAt: Date;
};

export const MAX_MESSAGE = 2000;
const MAX_MESSAGES = 300;
const AVAILABLE_FOR = 2 * 3600000;

const hash = (key: string) => createHash("sha256").update(key).digest("hex");
const validKey = (key?: string): key is string => typeof key === "string" && /^[\w-]{43}$/.test(key);
const publicMessages = (row: Row): ChatMessage[] =>
  row.messages.map((m) => ({ id: String(m._id), from: m.from, text: m.text, at: m.at.toISOString() }));

/** Saves a conversation and returns the key that only this visitor's browser keeps. */
export async function startConversation(input: NewConversation) {
  if (!hasMongo()) return;
  await connectDb();
  const key = randomBytes(32).toString("base64url");
  const row = await ConversationModel.create({ ...input, keyHash: hash(key), lastAt: new Date() });
  return { key, id: String(row._id) };
}

export async function visitorConversation(key: string | undefined, watching: boolean) {
  if (!validKey(key) || !hasMongo()) return;
  await connectDb();
  const now = new Date();
  const row = await ConversationModel.findOne({ keyHash: hash(key) }).lean<Row>();
  if (!row) return;
  if (watching) await ConversationModel.updateOne({ _id: row._id }, { $max: { seenAt: now } });
  return { id: String(row._id), kind: row.kind, name: row.name, messages: publicMessages(row) };
}

/** Adds a visitor's message. `first` is true when Ammar had nothing unread, which is when an email goes out. */
export async function addVisitorMessage(key: string | undefined, text: string) {
  if (!validKey(key) || !hasMongo()) return;
  await connectDb();
  const at = new Date();
  const before = await ConversationModel.findOneAndUpdate(
    { keyHash: hash(key), [`messages.${MAX_MESSAGES - 1}`]: { $exists: false } },
    { $push: { messages: { from: "visitor", text, at } }, $set: { lastAt: at, unread: true } },
  ).lean<Row>();
  return before
    ? { id: String(before._id), name: before.name, email: before.email, first: !before.unread }
    : undefined;
}

export async function availableNow() {
  if (!hasMongo()) return false;
  await connectDb();
  const state = await ChatStateModel.findById("chat").lean<{ availableUntil?: Date }>();
  return Boolean(state?.availableUntil && state.availableUntil > new Date());
}
export async function setAvailable(on: boolean) {
  await connectDb();
  await ChatStateModel.updateOne(
    { _id: "chat" },
    { $set: { availableUntil: new Date(on ? Date.now() + AVAILABLE_FOR : 0) } },
    { upsert: true },
  );
}
/** Keeps the switch on while the admin page is open, and never turns it on. */
export async function keepAvailable() {
  const now = new Date();
  await ChatStateModel.updateOne(
    { _id: "chat", availableUntil: { $gt: now } },
    { $set: { availableUntil: new Date(now.getTime() + AVAILABLE_FOR) } },
  );
}

const validId = (id: unknown): id is string => typeof id === "string" && /^[a-f\d]{24}$/.test(id);

export async function listConversations() {
  await connectDb();
  const rows = await ConversationModel.find().sort({ lastAt: -1 }).limit(100).lean<Row[]>();
  return rows.map((row) => ({
    id: String(row._id),
    kind: row.kind,
    name: row.name,
    unread: row.unread,
    lastAt: row.lastAt.toISOString(),
    preview: (row.messages.at(-1)?.text ?? row.details[0]?.value ?? "").slice(0, 90),
  }));
}
export async function readConversation(id: unknown) {
  if (!validId(id)) return;
  await connectDb();
  const row = await ConversationModel.findByIdAndUpdate(id, { $set: { unread: false } }).lean<Row>();
  if (!row) return;
  return {
    id,
    kind: row.kind,
    name: row.name,
    email: row.email,
    details: row.details.map(({ label, value }) => ({ label, value })),
    startedAt: row.createdAt.toISOString(),
    here: Date.now() - row.seenAt.getTime() < 20000,
    messages: publicMessages(row).map((m, i) => {
      const at = row.messages[i].at;
      const state = at <= row.seenAt ? "seen" : at <= row.emailedAt ? "emailed" : "waiting";
      return { ...m, state };
    }),
  };
}
export async function addOwnerMessage(id: unknown, text: string) {
  if (!validId(id)) return false;
  await connectDb();
  const at = new Date();
  const result = await ConversationModel.updateOne(
    { _id: id },
    { $push: { messages: { from: "owner", text, at } }, $set: { lastAt: at, unread: false } },
  );
  return result.modifiedCount === 1;
}
export async function deleteConversation(id: unknown) {
  if (!validId(id)) return;
  await connectDb();
  await ConversationModel.deleteOne({ _id: id });
}
export async function unreadConversations() {
  if (!hasMongo()) return 0;
  try {
    await connectDb();
    return await ConversationModel.countDocuments({ unread: true });
  } catch {
    return 0;
  }
}

/** Takes the replies a visitor hasn't seen after a short wait, so each is emailed once. */
export async function takeUnseenReplies(id: unknown, wait: number) {
  if (!validId(id)) return;
  await connectDb();
  const row = await ConversationModel.findById(id).lean<Row>();
  if (!row) return;
  const after = Math.max(row.seenAt.getTime(), row.emailedAt.getTime());
  const waiting = row.messages.filter((m) => m.from === "owner" && m.at.getTime() > after);
  const last = waiting.at(-1)?.at;
  if (!last || Date.now() - last.getTime() < wait) return;
  const claimed = await ConversationModel.updateOne(
    { _id: id, emailedAt: row.emailedAt, seenAt: row.seenAt },
    { $set: { emailedAt: last } },
  );
  if (!claimed.modifiedCount) return;
  return {
    name: row.name,
    email: row.email,
    replies: waiting.map((m) => m.text),
    /** Puts the replies back when the email could not be sent. */
    undo: () =>
      ConversationModel.updateOne({ _id: id, emailedAt: last }, { $set: { emailedAt: row.emailedAt } }),
  };
}
export async function conversationsWithReplies() {
  await connectDb();
  const recent = new Date(Date.now() - 7 * 86400000);
  const rows = await ConversationModel.find({ lastAt: { $gt: recent }, "messages.from": "owner" })
    .select("_id")
    .lean<Row[]>();
  return rows.map((row) => String(row._id));
}
