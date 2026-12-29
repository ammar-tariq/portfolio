// Share the same allowlists across the landing page, link builder and visit API.
export function publicPath(value: unknown) {
  if (typeof value !== "string" || !value.startsWith("/")) return "";
  const path = value.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  if (
    !/^\/(?:about|work(?:\/[a-z0-9_-]{1,140})?|contact|engineering|resume|privacy|terms|blog|services(?:\/[a-z0-9-]+)?|guides(?:\/[a-z0-9-]+)?)?$/.test(
      path,
    )
  )
    return "";
  return path;
}
export function campaignTag(input: unknown) {
  return typeof input === "string" && /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(input) ? input.toLowerCase() : "";
}

export function referringHost(raw: unknown) {
  if (typeof raw !== "string" || !raw) return "";
  try {
    const u = new URL(raw.includes("://") ? raw : "https://" + raw);
    if (!["https:", "http:"].includes(u.protocol) || u.username || u.password || u.hostname.length > 200)
      return "";
    return u.hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function sourceFor(domain: string, tag: string) {
  if (tag) return tag;
  const hosts: Record<string, string> = {
    "chatgpt.com": "chatgpt",
    "chat.openai.com": "chatgpt",
    "claude.ai": "claude",
    "perplexity.ai": "perplexity",
    "gemini.google.com": "gemini",
    "copilot.microsoft.com": "copilot",
    "linkedin.com": "linkedin",
    "lnkd.in": "linkedin",
    "github.com": "github",
    "upwork.com": "upwork",
    "twine.net": "twine",
    "whatsapp.com": "whatsapp",
    "wa.me": "whatsapp",
    "mail.google.com": "email",
    "outlook.live.com": "email",
    "bing.com": "bing",
    "duckduckgo.com": "duckduckgo",
    "search.yahoo.com": "yahoo",
  };
  for (const [host, label] of Object.entries(hosts))
    if (domain === host || domain.endsWith("." + host)) return label;
  if (/^(?:www\.)?google\.(?:com|[a-z]{2}|(?:co|com)\.[a-z]{2})$/.test(domain)) return "google";
  return domain || "direct / unknown";
}
export type FirstTouch = {
  landing: string;
  source: string;
  medium: string;
  campaign: string;
  referrer: string;
};
let memory: FirstTouch | undefined;
const key = "portfolio-first-touch";
export function firstTouch() {
  if (memory) return memory;
  const landing = publicPath(location.pathname);
  if (!landing) return;
  try {
    const saved = sessionStorage.getItem(key);
    if (saved) {
      const data = JSON.parse(saved);
      if (data && publicPath(data.landing))
        return (memory = {
          landing: publicPath(data.landing),
          referrer: referringHost(data.referrer),
          source: campaignTag(data.source),
          medium: campaignTag(data.medium),
          campaign: campaignTag(data.campaign),
        });
    }
  } catch {
    /* Storage is optional. */
  }
  const tags = new URLSearchParams(location.search);
  const domain = referringHost(document.referrer);
  memory = {
    landing,
    source: campaignTag(tags.get("utm_source")),
    medium: campaignTag(tags.get("utm_medium")),
    campaign: campaignTag(tags.get("utm_campaign")),
    referrer: domain === referringHost(location.origin) ? "" : domain,
  };
  try {
    sessionStorage.setItem(key, JSON.stringify(memory));
  } catch {}
  return memory;
}
