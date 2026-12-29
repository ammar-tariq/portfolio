"use client";
import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { sendMessage } from "./actions";
import { intents, type Intent } from "./intents";
import { trackEvent } from "@/lib/analytics-events";
import { CircleCheck } from "lucide-react";
import { Up } from "@/components/midnight/up";

export function ContactForm({
  intent,
  email,
  calendar,
}: {
  intent: Intent;
  email: string;
  calendar: string;
}) {
  const [state, action, pending] = useActionState(
    sendMessage,
    { status: "idle", message: "" },
    "/contact?intent=" + intent,
  );
  const started = useRef(false);
  const choice = intents[intent];
  const status = useRef<HTMLParagraphElement>(null);
  const form = useRef<HTMLFormElement>(null);
  // Switching the enquiry type keeps what was typed but drops the previous result.
  const result = state.intent && state.intent !== intent ? undefined : state;
  const invalid = (name: string) =>
    result?.status === "error" && result.field === name
      ? { "aria-invalid": true, "aria-describedby": "contact-error" }
      : {};
  useEffect(() => {
    if (state.status === "sent") trackEvent("contact_sent", { method: state.intent ?? "other" });
    if (state.status === "idle") return;
    const field = state.field && form.current?.elements.namedItem(state.field);
    if (field instanceof HTMLElement) field.focus();
    else status.current?.focus();
  }, [state]);
  return (
    <>
      {result?.status === "sent" ? (
        <div className="sent">
          <CircleCheck aria-hidden />
          <p role="status" ref={status} tabIndex={-1}>
            {result.message}
          </p>
          <div className="folio-links">
            <a href={calendar}>
              Book a call now <Up />
            </a>
            <Link href="/work">See my work →</Link>
          </div>
        </div>
      ) : (
        <form
          className="message-form"
          action={action}
          ref={form}
          onChange={() => {
            if (!started.current) {
              started.current = true;
              trackEvent("contact_start", { method: intent });
            }
          }}
        >
          <input type="hidden" name="intent" value={intent} />
          <label hidden aria-hidden>
            Website
            <input name="website" autoComplete="off" tabIndex={-1} />
          </label>
          <label>
            Your email
            <input
              type="email"
              name="email"
              defaultValue={state.values?.email}
              required
              autoComplete="email"
              maxLength={254}
              {...invalid("email")}
            />
          </label>
          <div className="extras">
            {choice.extras.map(([name, label]) => (
              <label key={name}>
                {label}
                {name === "app" ? "" : " (optional)"}
                <input
                  name={name}
                  required={name === "app"}
                  defaultValue={state.values?.[name]}
                  maxLength={300}
                  {...invalid(name)}
                />
              </label>
            ))}
          </div>
          <label>
            {choice.message}
            <textarea
              name="message"
              required
              rows={5}
              maxLength={4000}
              defaultValue={state.values?.message}
              {...invalid("message")}
            />
          </label>
          <small>
            I’ll use this information to reply to your enquiry. <Link href="/privacy">Privacy policy</Link>
          </small>
          <button type="submit" disabled={pending} className="folio-button">
            {pending ? (
              "Sending…"
            ) : (
              <>
                Send message <Up />
              </>
            )}
          </button>
          {result?.status === "error" && (
            <p role="alert" id="contact-error" ref={status} tabIndex={-1}>
              {result.message}
            </p>
          )}
        </form>
      )}
      <p>
        Direct email · <a href={"mailto:" + email}>{email}</a>
      </p>
    </>
  );
}
