"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import "./chat.css";

const ChatPanel = dynamic(() => import("./chat-panel"), { ssr: false });
export const STARTED = "chat-started";
const read = () => {
  try {
    return localStorage.getItem(STARTED);
  } catch {
    return null;
  }
};

/** A button on Home. Once a conversation exists, it follows the visitor to other pages. */
export function ChatLauncher({ home, owner, calendar }: { home: boolean; owner: string; calendar: string }) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(home);
  const [fresh, setFresh] = useState(false);
  const button = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const check = () => {
      if (read() !== null) setShown(true);
      if (location.hash === "#chat") {
        setShown(true);
        setOpen(true);
      }
    };
    check();
    addEventListener("hashchange", check);
    return () => removeEventListener("hashchange", check);
  }, []);

  // While closed, look for a reply only when this browser has a conversation.
  useEffect(() => {
    if (open || !shown) return;
    const look = async () => {
      const seen = read();
      if (seen === null || document.hidden) return;
      try {
        const body = await (await fetch("/api/chat", { cache: "no-store" })).json();
        const last = body.conversation?.messages.findLast((m: { from: string }) => m.from === "owner");
        setFresh(Boolean(last && last.id !== seen));
      } catch {
        /* Try again at the next check. */
      }
    };
    void look();
    const timer = setInterval(look, 20000);
    return () => clearInterval(timer);
  }, [open, shown]);

  const close = useCallback(() => {
    setOpen(false);
    setFresh(false);
    if (location.hash === "#chat") history.replaceState(null, "", location.pathname + location.search);
    requestAnimationFrame(() => button.current?.focus());
  }, []);

  if (!shown) return null;
  return (
    <div className="chat">
      {open ? (
        <ChatPanel owner={owner} calendar={calendar} onClose={close} />
      ) : (
        <Link
          ref={button}
          className="chat-launcher"
          href="/contact"
          prefetch={false}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey) return;
            event.preventDefault();
            setOpen(true);
          }}
        >
          <MessageCircle aria-hidden />
          {fresh ? `${owner} replied` : "Start a chat"}
          {fresh && <i aria-hidden />}
        </Link>
      )}
    </div>
  );
}
