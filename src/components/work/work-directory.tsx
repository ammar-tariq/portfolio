"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project, Industry } from "@/types/content";

type Entry = Pick<
  Project,
  "slug" | "title" | "tagline" | "description" | "challenge" | "industries" | "technologies"
>;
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
        {visible.map((p) => (
          <article key={p.slug}>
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
    </section>
  );
}
