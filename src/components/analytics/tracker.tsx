"use client";

import { usePathname } from "next/navigation";
import { publicPath, firstTouch } from "@/lib/attribution";
import { trackEvent } from "@/lib/analytics-events";
import { useEffect, useRef } from "react";

const SESSION_KEY = "visit-session";
const STARTED_KEY = "visit-started";
const PATHS_KEY = "visit-paths";
const SENT_KEY = "visit-sent";

type VisitPath = { path: string; at: number };

function sessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(SESSION_KEY, id);
      sessionStorage.setItem(STARTED_KEY, String(Date.now()));
    }
    return id;
  } catch {
    return "";
  }
}

function recordPath(path: string) {
  try {
    const raw = sessionStorage.getItem(PATHS_KEY);
    const paths: VisitPath[] = raw ? (JSON.parse(raw) as VisitPath[]) : [];
    const last = paths[paths.length - 1];
    if (last?.path === path) return;
    paths.push({ path, at: Date.now() });
    sessionStorage.setItem(PATHS_KEY, JSON.stringify(paths.slice(-40)));
  } catch {
    /* ignore quota */
  }
}

function beacon(url: string, payload: unknown) {
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true,
    referrerPolicy: "no-referrer",
  }).catch(() => undefined);
}

let reported = false;
function sendPageView(path: string) {
  let entry = !reported;
  try {
    entry = !sessionStorage.getItem("visit-entry");
    if (entry) sessionStorage.setItem("visit-entry", "1");
  } catch {}
  reported = true;
  beacon("/api/visit", { ...firstTouch(), path, entry });
}

function sendSessionSummary() {
  try {
    if (sessionStorage.getItem(SENT_KEY)) return;
    const id = sessionStorage.getItem(SESSION_KEY);
    const startedAt = Number(sessionStorage.getItem(STARTED_KEY) ?? "");
    const raw = sessionStorage.getItem(PATHS_KEY);
    if (!id || !raw) return;
    sessionStorage.setItem(SENT_KEY, "1");
    beacon("/api/visit/session", {
      sessionId: id,
      paths: JSON.parse(raw) as VisitPath[],
      startedAt: startedAt || Date.now(),
      referrer: firstTouch()?.referrer,
    });
  } catch {
    /* ignore */
  }
}

export function AnalyticsTracker() {
  const pathname = publicPath(usePathname());
  const previous = useRef("");

  useEffect(() => {
    if (!pathname || pathname === previous.current) return;
    previous.current = pathname;
    sessionId();
    recordPath(pathname);
    sendPageView(pathname);
  }, [pathname]);

  useEffect(() => {
    const onHide = (event: PageTransitionEvent) => {
      if (event.persisted) return;
      sendSessionSummary();
    };
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link?.getAttribute("href") || event.defaultPrevented || !publicPath(location.pathname)) return;
      const url = new URL(link.href);
      const local = url.origin === location.origin;
      if (url.protocol === "mailto:") trackEvent("email_click");
      else if (local && url.pathname === "/resume") trackEvent("resume_click");
      else if (local && url.pathname === "/engineering") trackEvent("engineering_click");
      else if (local && url.pathname === "/contact") {
        const intent = url.searchParams.get("intent") || "other";
        trackEvent(intent === "role" ? "hire_me_click" : "contact_click", {
          method: ["build", "repair", "role"].includes(intent) ? intent : "other",
        });
      } else if (url.hostname === "calendly.com") trackEvent("contact_click", { method: "calendly" });
      else if (url.hostname === "wa.link") trackEvent("contact_click", { method: "whatsapp" });
      else if (url.hostname.endsWith("upwork.com")) trackEvent("contact_click", { method: "upwork" });
      else if (url.hostname === "github.com") trackEvent("github_click");
      else if (url.hostname.endsWith("linkedin.com")) trackEvent("linkedin_click");
    };
    window.addEventListener("pagehide", onHide);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("pagehide", onHide);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  return null;
}
