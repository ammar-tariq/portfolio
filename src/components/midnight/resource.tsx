import { Up } from "@/components/midnight/up";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/providers/site-shell";
import { Intro, Actions, Section, Row } from "./shared";
import { JsonLd } from "@/components/seo/json-ld";
import { getSiteContent } from "@/lib/content";
import { routeMetadata, siteUrlFrom, breadcrumbJsonLd } from "@/lib/seo";
import { publicProjects } from "@/lib/project-helpers";
import { guides, specialistServices } from "@/data/resources";
import { ChecklistPrint } from "./checklist-print";

export type ResourceProps = { params: Promise<{ slug: string }> };
type Category = "services" | "guides";
function getResource(category: Category, slug: string) {
  const items = category === "guides" ? guides : specialistServices;
  const entry = items.find((item) => item.slug === slug);
  if (!entry) notFound();
  return entry;
}

export async function resourceMetadata(category: Category, { params }: ResourceProps) {
  const item = getResource(category, (await params).slug);
  return routeMetadata(await getSiteContent(), {
    title: item.title,
    description: item.description,
    path: "/" + category + "/" + item.slug,
    type: category === "guides" ? "article" : "website",
  });
}
export async function Resource({ category, params }: ResourceProps & { category: Category }) {
  const c = await getSiteContent();
  const item = getResource(category, (await params).slug);
  const isGuide = category === "guides";
  const checklist = item.slug === "app-handover-checklist";
  const parent = isGuide ? "Guides" : "Services";
  const site = siteUrlFrom(c);
  const url = site + "/" + category + "/" + item.slug;
  const project = publicProjects(c.projects).find((p) => p.slug === item.caseSlug);
  const related = guides.filter((g) => g.slug !== item.slug && g.intent === item.intent);
  const service = specialistServices.find((s) => s.intent === item.intent);
  return (
    <SiteShell
      content={c}
      intro={
        <Intro
          eyebrow={parent + " / " + c.profile.name}
          heading={item.title}
          copy={item.description}
          aside={
            <>
              <h2>On this page</h2>
              {item.sections.map((s, i) => (
                <Row key={s.heading} title={s.heading} hint="" href={"#step-" + (i + 1)} />
              ))}
            </>
          }
        >
          {checklist ? (
            <ChecklistPrint />
          ) : (
            <Actions
              primary={item.intent === "repair" ? "Discuss an existing app" : "Start a project"}
              to={"/contact?intent=" + item.intent}
              secondary={parent}
              next={"/" + category}
            />
          )}
        </Intro>
      }
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": isGuide ? "Article" : "Service",
              name: item.title,
              description: item.description,
              url,
              ...(isGuide
                ? { headline: item.title, author: { "@id": site + "/#person" } }
                : { provider: { "@id": site + "/#person" } }),
            },
            breadcrumbJsonLd(site, [
              { name: c.profile.name, url: site },
              { name: parent, url: site + "/" + category },
              { name: item.title, url },
            ]),
          ],
        }}
      />
      {item.sections.map((s, i) => (
        <Section
          id={"step-" + (i + 1)}
          label={(checklist ? "Checklist" : parent) + " / 0" + (i + 1)}
          title={s.heading}
          key={s.heading}
        >
          <p>{s.body}</p>
          {s.points &&
            (checklist ? (
              <div className="checklist">
                {s.points.map((text) => (
                  <label key={text}>
                    <input type="checkbox" />
                    {text}
                  </label>
                ))}
              </div>
            ) : (
              <ul>
                {s.points.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            ))}
        </Section>
      ))}
      <Section label="Further reading" title="Explore the work">
        {project && (
          <Link className="folio-row" href={"/work/" + project.slug}>
            <strong>{project.title} <Up /></strong>
            <span>{project.tagline}</span>
          </Link>
        )}
        {isGuide && service && (
          <Link className="folio-row" href={"/services/" + service.slug}>
            {service.title} →
          </Link>
        )}
        {related.map((g) => (
          <Link className="folio-row" key={g.slug} href={"/guides/" + g.slug}>
            {g.title} →
          </Link>
        ))}
        <Link className="inline-action" href="/guides">
          All guides →
        </Link>
      </Section>
    </SiteShell>
  );
}
