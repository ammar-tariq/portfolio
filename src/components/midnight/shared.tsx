import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import type { SiteContent, Project } from "@/types/content";
import { publicProjects } from "@/lib/project-helpers";
import { previewScreens } from "@/lib/project-media";
import { appTheme } from "@/data/app-themes";
import { Up } from "./up";
import { profilePhotoSrc } from "@/lib/media-url";
import { RemoteImage } from "@/components/ui/remote-image";

export function Actions({
  primary = "Start a project",
  to = "/contact?intent=build",
  secondary = "Engineering & CV",
  next = "/engineering",
} = {}) {
  return (
    <div className="at-actions">
      <Link className="at-pill at-primary" href={to}>
        {primary}
        <ArrowUpRight aria-hidden />
      </Link>
      <Link className="at-pill at-secondary" href={next}>
        {secondary}
        <ArrowRight aria-hidden />
      </Link>
    </div>
  );
}

export function Intro({
  heading,
  copy,
  children,
  aside,
  back,
  eyebrow,
}: {
  heading: string;
  copy: string;
  children?: ReactNode;
  aside: ReactNode;
  back?: boolean;
  eyebrow?: string;
}) {
  return (
    <div className="at-sub">
      <div className="at-intro">
        {eyebrow ? (
          <span className="at-eyebrow">{eyebrow}</span>
        ) : (
          <Link className="at-back" href={back ? "/work" : "/"}>
            <ArrowLeft aria-hidden />
            {back ? "All work" : "Home"}
          </Link>
        )}
        <h1>{heading}</h1>
        <p>{copy}</p>
        {children}
      </div>
      <div className="at-detail">{aside}</div>
    </div>
  );
}

export function Row({ href, title, hint }: { href: string; title: string; hint: string }) {
  return (
    <Link href={href} className="at-row">
      <span>
        <strong>{title}</strong>
        {hint && <small>{hint}</small>}
      </span>
      <ArrowUpRight aria-hidden />
    </Link>
  );
}

export function Section({
  id,
  label,
  title,
  aside,
  children,
}: {
  id?: string;
  label: string;
  title: string;
  /** Extra content under the heading, beside the main column. */
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="folio-section" id={id}>
      <div>
        <span className="folio-label">{label}</span>
        <h2>{title}</h2>
        {aside}
      </div>
      <div className="folio-copy">{children}</div>
    </section>
  );
}

/** A linked project with a small screen beside it. */
export function ProjectRow({ project }: { project: Project }) {
  const screen = previewScreens(project).at(-1);
  return (
    <Link href={"/work/" + project.slug} className="folio-row" data-thumb={Boolean(screen)} {...appTheme(project.slug)}>
      {screen && (
        <span className="row-thumb">
          <RemoteImage src={screen} alt="" fill sizes="80px" className="object-cover object-top" />
        </span>
      )}
      <strong>
        {project.title} <Up />
      </strong>
      <span>{project.tagline}</span>
    </Link>
  );
}

export function CaseRows({ projects, technical = false }: { projects: Project[]; technical?: boolean }) {
  return (
    <>
      {projects.map((p) => (
        <Row
          key={p.slug}
          title={p.title}
          hint={technical ? p.technologies.slice(0, 4).join(" · ") : p.tagline}
          href={"/work/" + p.slug + (technical ? "#engineering" : "#overview")}
        />
      ))}
    </>
  );
}

export function selectedWork(content: SiteContent) {
  const projects = publicProjects(content.projects);
  const preferred = ["flagship-towing", "soundseen", "icatm"];
  const rank = (project: Project) =>
    preferred.includes(project.slug) ? preferred.indexOf(project.slug) : preferred.length;
  return projects.sort((a, b) => rank(a) - rank(b)).slice(0, 3);
}

export function Team({ content, project }: { content: SiteContent; project: Project }) {
  const employer = content.experience.find((e) => e.projects.includes(project.slug));
  return (
    <span>
      {[project.role, employer?.company ? "Team at " + employer.company : undefined, project.year]
        .filter(Boolean)
        .join(" · ")}
    </span>
  );
}

export function Portrait({ content }: { content: SiteContent }) {
  const photo = profilePhotoSrc(content.profile, content.social);
  return photo ? (
    <div className="portrait">
      <RemoteImage src={photo} alt={content.profile.name} width={320} height={320} sizes="200px" />
    </div>
  ) : null;
}

export function Architecture() {
  return (
    <div className="blueprint">
      <div className="blueprint-clients">
        <span>Web signup</span>
        <span>Member app</span>
        <span>Staff dashboard</span>
      </div>
      <span className="blueprint-api">Shared membership API</span>
      <span className="blueprint-store">Membership record</span>
    </div>
  );
}
