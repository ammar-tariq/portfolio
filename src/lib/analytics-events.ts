import { firstTouch, publicPath } from "@/lib/attribution";

export const outcomeNames = [
  "contact_click",
  "email_click",
  "resume_click",
  "resume_print",
  "resume_download",
  "contact_start",
  "contact_sent",
  "hire_me_click",
  "engineering_click",
  "linkedin_click",
  "github_click",
] as const;

export type AnalyticsEvent = (typeof outcomeNames)[number] | "project_view";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(name: AnalyticsEvent, params: Record<string, string> = {}) {
  if (typeof window === "undefined") return;
  const path = publicPath(location.pathname);
  if (!path) return;
  const touch = firstTouch();
  const info = {
    ...params,
    page_location: location.origin + path,
    page_referrer: touch?.referrer ? "https://" + touch.referrer + "/" : "",
  };
  if (window.gtag) window.gtag("event", name, info);
  else (window.dataLayer ??= []).push({ event: name, ...info });
  if (name !== "project_view") {
    void fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...touch, path, event: name, method: params.method }),
      keepalive: true,
      referrerPolicy: "no-referrer",
    }).catch(() => undefined);
  }
}

export function eventForContactChannel(id: string): AnalyticsEvent {
  switch (id) {
    case "email":
      return "email_click";
    case "linkedin":
      return "linkedin_click";
    case "github":
      return "github_click";
    case "resume":
      return "resume_click";
    default:
      return "contact_click";
  }
}
