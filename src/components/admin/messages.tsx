"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AdminBadge, AdminButton, AdminPageHeader, AdminPanel } from "@/components/admin/admin-ui";
import { cn } from "@/lib/cn";
import { kindLabels } from "@/lib/chat-steps";

type Summary = { id: string; kind: string; name: string; unread: boolean; lastAt: string; preview: string };
type Open = {
  id: string;
  kind: string;
  name: string;
  email: string;
  details: { label: string; value: string }[];
  startedAt: string;
  here: boolean;
  messages: {
    id: string;
    from: "visitor" | "owner";
    text: string;
    at: string;
    state: "seen" | "emailed" | "waiting";
  }[];
};
type Data = { conversations: Summary[]; available: boolean; open: Open | null };

const kindName = (id: string) => kindLabels.find((item) => item.id === id)?.label ?? id;
const when = (at: string) =>
  new Date(at).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
const states = { seen: "Seen", emailed: "Sent by email", waiting: "Not seen yet" };

export function Messages({ initial }: { initial: string }) {
  const [id, setId] = useState(initial);
  const [data, setData] = useState<Data>();
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const current = useRef(id);

  const load = useCallback(async (wanted: string) => {
    try {
      const response = await fetch("/api/admin/chat?id=" + wanted, { cache: "no-store" });
      if (response.status === 401) return setError("Your session has ended. Sign in again.");
      const body = await response.json();
      // A slower answer for another conversation must not replace the open one.
      if (current.current !== wanted) return;
      if (body.error) return setError(body.error);
      setError("");
      setData(body);
    } catch {
      setError("Connection lost. Trying again.");
    }
  }, []);

  useEffect(() => {
    current.current = id;
    const refresh = () => !document.hidden && void load(id);
    refresh();
    const timer = setInterval(refresh, 4000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [id, load]);

  const open = data?.open?.id === id ? data.open : null;
  const count = open?.messages.length;
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [id, count]);

  async function post(body: object) {
    setBusy(true);
    try {
      const response = await fetch("/api/admin/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) setError(result.error || "That didn’t work. Please try again.");
      return response.ok;
    } catch {
      setError("Connection lost. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  function select(next: string) {
    setId(next);
    setDraft("");
    window.history.replaceState(null, "", "/admin/messages" + (next ? "?id=" + next : ""));
  }
  async function reply() {
    const text = draft.trim();
    if (!text || busy) return;
    if (await post({ id, text })) {
      setDraft("");
      await load(id);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Overview"
        title="Messages"
        description="Conversations from the chat on your site. If a visitor has left, your reply goes to their email after 45 seconds."
        actions={
          <button
            type="button"
            role="switch"
            aria-checked={Boolean(data?.available)}
            disabled={!data || busy}
            onClick={async () => {
              if (await post({ available: !data?.available })) await load(id);
            }}
            className="inline-flex h-11 items-center gap-3 rounded-lg border border-line px-4 text-sm disabled:opacity-50"
          >
            <span
              aria-hidden
              className={cn(
                "flex h-5 w-9 items-center rounded-full p-0.5 transition-colors",
                data?.available ? "justify-end bg-emerald-600" : "justify-start bg-fg/25",
              )}
            >
              <i className="h-4 w-4 rounded-full bg-white" />
            </span>
            Available to chat
          </button>
        }
      />
      <p className="text-sm text-muted">
        {data?.available
          ? "Visitors see that you’re available. This turns off two hours after you close this page."
          : "Visitors are told you’re away and will reply by email. You can still reply here."}
      </p>
      {error ? (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      ) : null}
      {data && !data.conversations.length ? (
        <AdminPanel className="p-6 text-sm text-muted">
          No conversations yet. They appear here when a visitor finishes the chat.
        </AdminPanel>
      ) : null}
      {data?.conversations.length ? (
        <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
          <ul className={cn("space-y-1 lg:block", id && "hidden")}>
            {data.conversations.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => select(item.id)}
                  aria-current={item.id === id ? "true" : undefined}
                  className={cn(
                    "w-full rounded-lg border px-3 py-3 text-left",
                    item.id === id ? "border-accent/50 bg-accent/10" : "border-line hover:bg-fg/5",
                  )}
                >
                  <span className="flex items-center justify-between gap-2 text-sm">
                    <strong className="truncate font-medium">{item.name}</strong>
                    {item.unread && item.id !== id ? <AdminBadge tone="accent">New</AdminBadge> : null}
                  </span>
                  <span className="mt-1 block truncate text-sm text-muted">{item.preview}</span>
                  <span className="mt-1 block text-xs text-subtle">
                    {kindName(item.kind)} · {when(item.lastAt)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {open ? (
            <AdminPanel className="flex min-w-0 flex-col">
              <div className="border-b border-line p-4">
                <button
                  type="button"
                  className="mb-3 text-sm text-accent lg:hidden"
                  onClick={() => select("")}
                >
                  All conversations
                </button>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-medium">
                      {open.name} {open.here ? <AdminBadge tone="ok">In the chat now</AdminBadge> : null}
                    </h2>
                    <a className="text-sm break-all text-accent" href={"mailto:" + open.email}>
                      {open.email}
                    </a>
                  </div>
                  <AdminButton
                    variant="danger"
                    disabled={busy}
                    onClick={async () => {
                      if (!window.confirm(`Delete the conversation with ${open.name}? This can’t be undone.`))
                        return;
                      if (await post({ id, remove: true })) select("");
                    }}
                  >
                    Delete
                  </AdminButton>
                </div>
                <dl className="mt-4 space-y-2 text-sm">
                  {[{ label: "Enquiry", value: kindName(open.kind) }, ...open.details].map((item) => (
                    <div key={item.label} className="grid grid-cols-[80px_1fr] gap-3">
                      <dt className="text-subtle">{item.label}</dt>
                      <dd className="break-words whitespace-pre-wrap">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div
                ref={log}
                role="log"
                aria-label="Messages"
                tabIndex={0}
                className="max-h-[45vh] min-h-32 space-y-3 overflow-y-auto p-4"
              >
                {open.messages.length ? null : (
                  <p className="text-sm text-muted">No messages yet. Say hello.</p>
                )}
                {open.messages.map((m) => (
                  <div
                    key={m.id}
                    className={cn("flex flex-col", m.from === "owner" ? "items-end" : "items-start")}
                  >
                    <p
                      className={cn(
                        "max-w-[85%] rounded-2xl px-3.5 py-2 text-sm break-words whitespace-pre-wrap",
                        m.from === "owner" ? "bg-accent/20" : "bg-fg/8",
                      )}
                    >
                      {m.text}
                    </p>
                    <span className="mt-1 text-xs text-subtle">
                      {when(m.at)}
                      {m.from === "owner" ? " · " + states[m.state] : ""}
                    </span>
                  </div>
                ))}
              </div>
              <form
                className="flex items-end gap-2 border-t border-line p-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  void reply();
                }}
              >
                <textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                      event.preventDefault();
                      void reply();
                    }
                  }}
                  rows={2}
                  maxLength={2000}
                  aria-label={"Reply to " + open.name}
                  placeholder="Write a reply"
                  className="min-w-0 flex-1 resize-none rounded-lg border border-line bg-bg px-3 py-2 text-base sm:text-sm"
                />
                <AdminButton type="submit" disabled={busy || !draft.trim()}>
                  Send
                </AdminButton>
              </form>
            </AdminPanel>
          ) : (
            <p className={cn("p-6 text-sm text-muted", !id && "hidden lg:block")}>
              {id ? "Loading the conversation, or it no longer exists." : "Choose a conversation."}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
