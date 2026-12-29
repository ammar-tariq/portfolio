"use client";

import { useState } from "react";
import { campaignTag } from "@/lib/attribution";

export function CampaignLink({
  site,
  projects,
}: {
  site: string;
  projects: { title: string; slug: string }[];
}) {
  const [source, setSource] = useState("email");
  const [medium, setMedium] = useState("outreach");
  const [campaign, setCampaign] = useState("");
  const [path, setPath] = useState("/");
  const [copied, setCopied] = useState("");
  const url = new URL(path, site);
  const valid = Boolean(campaignTag(source) && campaignTag(medium) && campaignTag(campaign));
  url.search = new URLSearchParams({
    utm_source: campaignTag(source),
    utm_medium: campaignTag(medium),
    utm_campaign: campaignTag(campaign),
  }).toString();
  const input = "mt-2 w-full rounded-lg border border-line bg-bg px-3 py-2 text-fg";
  return (
    <details>
      <summary className="cursor-pointer font-medium">Create a campaign link</summary>
      <p className="mt-2 text-sm text-muted">
        Use a shared tag for a batch or channel. Anyone can forward this link. Leave out names, addresses and
        private IDs.
      </p>
      <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <label>
          Destination
          <select className={input} value={path} onChange={(e) => setPath(e.target.value)}>
            <option value="/">Home</option>
            <option value="/engineering">Engineering</option>
            <option value="/work">All work</option>
            <option value="/services">Services</option>
            {projects.map((p) => (
              <option key={p.slug} value={"/work/" + p.slug}>
                {p.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Source
          <input
            className={input}
            maxLength={64}
            value={source}
            onChange={(e) => setSource(e.target.value)}
          />
        </label>
        <label>
          Medium
          <input
            className={input}
            maxLength={64}
            value={medium}
            onChange={(e) => setMedium(e.target.value)}
          />
        </label>
        <label>
          Campaign
          <input
            className={input}
            maxLength={64}
            placeholder="marine-batch-1"
            value={campaign}
            onChange={(e) => setCampaign(e.target.value)}
          />
        </label>
      </div>
      {valid ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            readOnly
            aria-label="Campaign URL"
            className="min-w-0 flex-1 rounded border p-2 text-sm"
            onFocus={(e) => e.target.select()}
            value={url.href}
          />
          <button
            className="cursor-pointer rounded border px-4 py-2 text-sm"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url.href);
                setCopied(url.href);
              } catch {
                setCopied("manual");
              }
            }}
          >
            {copied === url.href ? "Copied" : copied === "manual" ? "Select and copy manually" : "Copy link"}
          </button>
        </div>
      ) : (
        <p className="mt-3 text-xs text-muted">
          Fill in all three tags with letters, numbers, dashes or underscores.
        </p>
      )}
    </details>
  );
}
