"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AppPreview, hasPreview } from "@/components/midnight/phones";
import { appTheme } from "@/data/app-themes";
import type { Project, Industry } from "@/types/content";

type Entry = Pick<
  Project,
  "slug" | "title" | "tagline" | "description" | "challenge" | "industries" | "technologies"
> & { screens: string[] };
export function WorkDirectory({ projects, industries }: { projects: Entry[]; industries: Industry[] }) {
  const [industry, setIndustry] = useState("");
  const [query, setQuery] = useState("");
  const visible = projects.filter(
    (p) =>
      (!industry || p.industries.includes(industry)) &&
      [p.title, p.tagline, p.description, p.challenge, ...p.technologies]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  // Cards with app screens lead, so the first row shows real products.
  const ordered = [
    ...visible.filter((p) => hasPreview(p.slug, p.screens)),
    ...visible.filter((p) => !hasPreview(p.slug, p.screens)),
  ];
  return (
    <section className="directory" id="projects">
      <span className="folio-label">Case studies</span>
      <h2>All projects · {projects.length}</h2>
      <div className="filters">
        <label>
          Industry
          <select value={industry} onChange={(e) => setIndustry(e.target.value)}>
            <option value="">All industries ({projects.length})</option>
            {industries.map((i) => (
              <option key={i.id} value={i.id}>
                {i.label} ({projects.filter((p) => p.industries.includes(i.id)).length})
              </option>
            ))}
          </select>
        </label>
        <label>
          Project, problem or technology
          <input
            type="search"
            placeholder="Try membership, inventory or React Native"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <p aria-live="polite">
        {visible.length} of {projects.length} projects{" "}
        {industry || query ? (
          <button
            type="button"
            onClick={() => {
              setIndustry("");
              setQuery("");
            }}
          >
            Clear filters
          </button>
        ) : null}
      </p>
      <div className="project-grid">
        {ordered.map((p) => (
          <article key={p.slug} {...appTheme(p.slug)} data-preview={hasPreview(p.slug, p.screens)}>
            {hasPreview(p.slug, p.screens) && (
              <Link className="midnight card-preview" href={"/work/" + p.slug} tabIndex={-1} aria-hidden>
                <AppPreview slug={p.slug} title={p.title} screens={p.screens} />
              </Link>
            )}
            <span className="folio-label">
              {industries
                .filter((i) => p.industries.includes(i.id))
                .map((i) => i.label)
                .join(" · ")}
            </span>
            <h3>
              <Link href={"/work/" + p.slug}>
                {p.title}
                <ArrowUpRight size={21} aria-hidden />
              </Link>
            </h3>
            <p>{p.tagline}</p>
            <small>{p.technologies.slice(0, 4).join(" · ")}</small>
            <div className="folio-links">
              <Link href={"/work/" + p.slug + "#overview"}>Overview</Link>
              <Link href={"/work/" + p.slug + "#engineering"}>Engineering →</Link>
            </div>
          </article>
        ))}
      </div>
      {!visible.length && (
        <p className="empty">No project matches yet. Try a broader word such as “payments” or “chat”.</p>
      )}
    </section>
  );
}
