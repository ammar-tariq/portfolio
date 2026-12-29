"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { firstTouch, publicPath } from "@/lib/attribution";

function inject(id: string, src: string) {
  if (document.getElementById(id)) return;
  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

let initialized = false;
export function GoogleAnalytics({ gaId, gtmId }: { gaId?: string; gtmId?: string }) {
  const path = publicPath(usePathname());
  const last = useRef("");
  useEffect(() => {
    if (!path || (!gaId && !gtmId) || last.current === path) return;
    last.current = path;
    const landing = firstTouch();
    const info = {
      page_location: location.origin + path,
      page_path: path,
      page_referrer: landing?.referrer ? "https://" + landing.referrer + "/" : "",
      campaign_source: landing?.source || undefined,
      campaign_medium: landing?.medium || undefined,
      campaign_name: landing?.campaign || undefined,
    };
    window.dataLayer ??= [];
    if (gaId) {
      // The Google tag queue consumes the Arguments object for each command.
      window.gtag ??= function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer?.push(arguments);
      };
      if (!initialized) {
        initialized = true;
        window.gtag("js", new Date());
        window.gtag("config", gaId, { send_page_view: false, anonymize_ip: true, ...info });
        inject("ga-gtag", "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gaId));
      }
      window.gtag("event", "page_view", info);
    } else if (gtmId) {
      if (!initialized) {
        initialized = true;
        window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
        inject("gtm-js", "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(gtmId));
      }
      window.dataLayer.push({ event: "portfolio_page_view", ...info });
    }
  }, [path, gaId, gtmId]);
  return null;
}
