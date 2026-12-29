"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, X } from "lucide-react";
import {
  emailPattern,
  guessKind,
  kindLabels,
  nextStep,
  question,
  stepsFor,
  type ChatAnswers,
  type ChatStep,
} from "@/lib/chat-steps";
import { trackEvent } from "@/lib/analytics-events";
import { STARTED } from "./chat-launcher";

type Message = { id: string; from: "visitor" | "owner"; text: string };
type Conversation = { name: string; messages: Message[] };
const DRAFT = "chat-draft";

const store = (area: "localStorage" | "sessionStorage", key: string, value?: string) => {
  try {
    if (value === undefined) window[area].removeItem(key);
    else window[area].setItem(key, value);
  } catch {
    /* Private browsing can refuse storage. The chat still works. */
  }
};
function savedDraft(): ChatAnswers {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT) || "{}") ?? {};
  } catch {
    return {};
  }
}
const hasStarted = () => {
  try {
    return localStorage.getItem(STARTED) !== null;
  } catch {
    return false;
  }
};
const shown = (step: ChatStep, answers: ChatAnswers) =>
  step === "kind" ? kindLabels.find((item) => item.id === answers.kind)?.label : answers[step];

export default function ChatPanel({
  owner,
  calendar,
  onClose,
}: {
  owner: string;
  calendar: string;
  onClose: () => void;
}) {
  const [answers, setAnswers] = useState<ChatAnswers>(savedDraft);
  const [editing, setEditing] = useState<ChatStep>();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [available, setAvailable] = useState<boolean>();
  const [offline, setOffline] = useState(false);
  const [conversation, setConversation] = useState<Conversation | null>();
  const [sent, setSent] = useState<{ confirmed: boolean; live: boolean; email: string }>();
  const panel = useRef<HTMLElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);
  const trap = useRef<HTMLInputElement>(null);
  const started = useRef(false);

  const load = useCallback(async () => {
    if (document.hidden) return;
    try {
      const response = await fetch("/api/chat?watching=1", { cache: "no-store" });
      if (!response.ok) throw new Error();
      const body = await response.json();
      setOffline(false);
      setAvailable(body.available);
      setConversation(body.conversation);
      if (body.conversation) {
        const last = body.conversation.messages.findLast((m: Message) => m.from === "owner");
        store("localStorage", STARTED, last?.id ?? "");
      } else store("localStorage", STARTED);
    } catch {
      setOffline(true);
      // A visitor with a conversation waits for it. For anyone else the questions still work by email.
      if (!hasStarted()) setConversation((now) => now ?? null);
    }
  }, []);

  const chatting = Boolean(conversation);
  const waiting = conversation !== null;
  useEffect(() => {
    const first = setTimeout(load);
    const timer = setInterval(load, waiting ? 4000 : 30000);
    document.addEventListener("visibilitychange", load);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, [waiting, load]);

  const step = editing ?? nextStep(answers);
  const asking = conversation === null && !sent;
  const current = asking && step ? question(step, answers) : undefined;
  const messages = conversation?.messages.length ?? 0;

  useEffect(() => {
    field.current?.focus({ preventScroll: true });
  }, [step, chatting, asking]);
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [step, messages, chatting, asking, sent, error]);

  // Phones shrink the visible area for the keyboard without resizing the page.
  useEffect(() => {
    const view = window.visualViewport;
    const fit = () => {
      panel.current?.style.setProperty("--view", view!.height + "px");
      panel.current?.style.setProperty("--view-top", view!.offsetTop + "px");
      log.current?.scrollTo({ top: log.current.scrollHeight });
    };
    view?.addEventListener("resize", fit);
    view?.addEventListener("scroll", fit);
    return () => {
      view?.removeEventListener("resize", fit);
      view?.removeEventListener("scroll", fit);
    };
  }, []);

  function answer(value: string, chosen = false) {
    const clean = value.trim();
    if (!step || !current) return;
    if (!clean) return setError("Please type an answer, or choose one above.");
    if (clean.length > current.max) return setError(`Please keep this under ${current.max} characters.`);
    if (step === "email" && !emailPattern.test(clean))
      return setError("That email address doesn’t look right. Please check it.");
    if (!started.current) {
      started.current = true;
      trackEvent("contact_start", { method: "chat" });
    }
    const next: ChatAnswers = { ...answers };
    if (step === "kind") {
      const kind = chosen ? kindLabels.find((item) => item.label === clean)?.id : guessKind(clean);
      next.kind = kind ?? "other";
      if (!chosen) next.details = clean;
    } else next[step] = clean;
    setAnswers(next);
    store("sessionStorage", DRAFT, JSON.stringify(next));
    setEditing(undefined);
    setText("");
    setError("");
  }

  async function post(body: object) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return await response.json();
    } catch {
      return { message: "The connection dropped. Please try again." };
    } finally {
      setBusy(false);
    }
  }
  async function send() {
    const result = await post({ answers, website: trap.current?.value });
    if (result.status !== "sent") {
      setError(result.message || "That didn’t send. Please try again.");
      if (result.step) setEditing(result.step);
      return;
    }
    trackEvent("contact_sent", { method: answers.kind ?? "other" });
    setSent({ confirmed: result.confirmed, live: result.live, email: answers.email ?? "" });
    store("sessionStorage", DRAFT);
    if (result.live) {
      store("localStorage", STARTED, "");
      await load();
    }
  }
  async function say() {
    const clean = text.trim();
    if (!clean || busy) return;
    const result = await post({ text: clean });
    if (!result.ok) return setError(result.message || "That didn’t send. Please try again.");
    setText("");
    await load();
  }

  const steps = stepsFor(answers.kind);
  const done = steps.filter((item) => answers[item] && item !== editing);
  const long = !current || step === "kind" || step === "details";
  const input = {
    value: text,
    maxLength: 2000,
    "aria-label": current?.ask ?? "Your message",
    "aria-invalid": Boolean(error) || undefined,
    "aria-describedby": error ? "chat-error" : undefined,
    placeholder: current?.placeholder ?? (current ? "Or type your answer" : "Write a message"),
  };

  return (
    <section
      ref={panel}
      className="chat-panel"
      role="dialog"
      aria-label={"Chat with " + owner}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
    >
      <header>
        <div>
          <strong>Chat with {owner}</strong>
          <span data-on={available || undefined}>
            {available
              ? `${owner} is available now`
              : available === undefined
                ? "Replies by email"
                : `${owner} is away and will reply by email`}
          </span>
        </div>
        <button type="button" onClick={onClose} aria-label="Close chat">
          <X aria-hidden />
        </button>
      </header>

      <div className="chat-log" ref={log} role="log" aria-label="Conversation" tabIndex={0}>
        {conversation === undefined && (
          <p className="chat-note">
            {offline ? "The connection dropped. Trying again…" : "Opening the chat…"}
          </p>
        )}
        {asking && (
          <>
            <p className="chat-in">
              Hi, I’m the automated assistant here. I’ll take a few details and pass them to {owner}.
            </p>
            {done.map((item) => (
              <div key={item} className="chat-turn">
                <p className="chat-in">{question(item, answers).ask}</p>
                <p className="chat-out">{shown(item, answers)}</p>
                {!editing && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(item);
                      setText(item === "kind" ? "" : (answers[item] ?? ""));
                      setError("");
                    }}
                    aria-label={"Change your answer: " + question(item, answers).label}
                  >
                    Change
                  </button>
                )}
              </div>
            ))}
            {current && <p className="chat-in">{current.ask}</p>}
            {!current && (
              <p className="chat-in">
                Thanks, {answers.name?.split(" ")[0]}. Check your answers above, then send them to {owner}.
              </p>
            )}
          </>
        )}
        {sent && (
          <>
            <p className="chat-in">
              {owner} has your enquiry.
              {sent.confirmed ? ` A confirmation is on its way to ${sent.email}.` : ""}
            </p>
            <p className="chat-in">
              {!sent.live
                ? `${owner} will reply by email.`
                : available
                  ? `${owner} is available and can join you here. If you leave, the reply will come by email.`
                  : `${owner} is away right now and will reply by email. You can add anything else below.`}{" "}
              Prefer to talk? <a href={calendar}>Book a call</a>
            </p>
          </>
        )}
        {conversation && !sent && (
          <p className="chat-in">
            Welcome back{conversation.name ? ", " + conversation.name.split(" ")[0] : ""}. {owner} has your
            enquiry. Prefer to talk? <a href={calendar}>Book a call</a>
          </p>
        )}
        {conversation?.messages.map((m) => (
          <div key={m.id} className="chat-turn">
            {m.from === "owner" && <span className="chat-from">{owner}</span>}
            <p className={m.from === "owner" ? "chat-in chat-owner" : "chat-out"}>{m.text}</p>
          </div>
        ))}
        {error && (
          <p id="chat-error" className="chat-error" role="alert">
            {error}
          </p>
        )}
      </div>

      <footer>
        {current && (step === "kind" || current.choices || current.skip) && (
          <div className="chat-choices">
            {(step === "kind"
              ? kindLabels.map((item) => item.label)
              : [...(current.choices ?? []), ...(current.skip ? [current.skip] : [])]
            ).map((choice) => (
              <button key={choice} type="button" onClick={() => answer(choice, true)}>
                {choice}
              </button>
            ))}
          </div>
        )}
        {asking && !step && (
          <>
            <button
              type="button"
              className="chat-send"
              onClick={() => busy || void send()}
              aria-disabled={busy}
            >
              {busy ? "Sending…" : `Send to ${owner}`}
            </button>
            <p className="chat-note">
              You’ll get one confirmation email. See the <Link href="/privacy">privacy policy</Link>.
            </p>
          </>
        )}
        {(current || conversation) && (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (current) answer(text);
              else void say();
            }}
          >
            {long ? (
              <textarea
                {...input}
                ref={(node) => void (field.current = node)}
                rows={2}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }}
              />
            ) : (
              <input
                {...input}
                key={step}
                ref={(node) => void (field.current = node)}
                type={step === "email" ? "email" : "text"}
                autoComplete={step === "email" ? "email" : step === "name" ? "name" : "off"}
                onChange={(event) => setText(event.target.value)}
              />
            )}
            <button type="submit" aria-label={current ? "Next" : "Send message"} aria-disabled={busy}>
              <ArrowUp aria-hidden />
            </button>
          </form>
        )}
        <input ref={trap} className="chat-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden />
      </footer>
    </section>
  );
}
