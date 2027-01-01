import { Up } from "@/components/midnight/up";
import Link from "next/link";
import { SiteShell } from "@/components/providers/site-shell";
import {
  Architecture,
  Intro,
  Actions,
  Team,
  CaseRows,
  Section,
  selectedWork,
} from "@/components/midnight/shared";
import { SectionNav } from "@/components/midnight/section-nav";
import { JsonLd } from "@/components/seo/json-ld";
import { getSiteContent } from "@/lib/content";
import { routeMetadata, siteUrlFrom } from "@/lib/seo";
import { publicProjects } from "@/lib/project-helpers";

const title = "Senior Full-Stack Engineer";

export async function generateMetadata() {
  const content = await getSiteContent();
  return routeMetadata(content, {
    title,
    description:
      content.profile.name +
      "’s engineering portfolio. Explore React and Next.js web apps, React Native apps, Node.js APIs, technical decisions, work history, open source and CV.",
    type: "profile",
    path: "/engineering",
  });
}
export default async function Engineering() {
  const content = await getSiteContent();
  const { profile, social, experience, openSourceProjects } = content;
  const work = selectedWork(content);
  const cases = publicProjects(content.projects);
  const site = siteUrlFrom(content);
  const flagship = cases.find((p) => p.slug === "flagship-towing");
  return (
    <SiteShell
      content={content}
      feature="engineering"
      intro={
        <Intro
          eyebrow={profile.name + " / " + profile.location}
          heading={title}
          copy={"I build web apps in React and Next.js, mobile apps in React Native, and the Node.js APIs behind them. " + profile.availability + "."}
          aside={
            <>
              <h2>Engineering experience</h2>
              <CaseRows projects={work} technical />
            </>
          }
        >
          <Actions primary="Discuss a role" to="/contact?intent=role" secondary="View CV" next="/resume" />
          <div className="at-social">
            <a href={"mailto:" + profile.email}>{profile.email}</a>
            <a href={social.github}>GitHub <Up /></a>
            <a href={social.linkedin}>LinkedIn <Up /></a>
          </div>
        </Intro>
      }
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          "@id": site + "/engineering#profile",
          url: site + "/engineering",
          name: profile.name + " — " + title,
          mainEntity: { "@id": site + "/#person" },
        }}
      />
      <SectionNav
        label="Engineering sections"
        items={["Projects", "Architecture", "Experience", "Skills", "Open source"].map((label) => ({
          id: label.toLowerCase().replace(" ", "-"),
          label,
        }))}
        action={{ href: "/contact?intent=role", label: "Discuss a role" }}
      />
      <Section id="projects" label="Selected projects" title="My contribution">
        {work.map((project) => (
          <article key={project.slug}>
            <h3>
              <Link href={"/work/" + project.slug + "#engineering"}>{project.title} <Up /></Link>
            </h3>
            <p>
              <Team project={project} content={content} />
            </p>
            <p>
              {project.slug === "soundseen"
                ? "I connected artist search, profiles and show listings to the marketplace API. RTK Query caches the results as listeners move between screens."
                : project.slug === "icatm"
                  ? "I built the mobile catalog and integrated the inventory APIs. Search stays within the selected category so a technician can narrow the list of parts one level at a time."
                  : project.engineering?.[0] || project.solution || project.description}
            </p>
          </article>
        ))}
      </Section>
      <Section
        id="architecture"
        label="Architecture"
        title={flagship ? "One membership, three interfaces" : "System design"}
      >
        {flagship ? (
          <>
            <Architecture />
            <p>
              On Flagship Towing, a boater signs up on the web. The mobile app reads the same membership that
              staff manage on the dashboard. Keeping one record avoids reconciling separate customer lists.
            </p>
            <Link className="inline-action" href="/work/flagship-towing#engineering">
              Read the design trade-off →
            </Link>
          </>
        ) : (
          content.architecture.systemArchitecture.map((layer) => (
            <article key={layer.id}>
              <h3>{layer.label}</h3>
              <p>{layer.detail}</p>
            </article>
          ))
        )}
      </Section>
      <Section id="experience" label="Timeline" title="Experience">
        {experience.map((job) => (
          <article key={job.id}>
            <span className="folio-label">{job.period}</span>
            <h3>
              {job.role} · {job.company}
            </h3>
            <p>{job.summary}</p>
            {!cases.some((p) => job.projects.includes(p.slug)) && job.responsibilities[0] && (
              <p>{job.responsibilities[0]}</p>
            )}
            <div className="folio-links">
              {cases
                .filter((p) => job.projects.includes(p.slug))
                .slice(0, 3)
                .map((p) => (
                  <Link key={p.slug} href={"/work/" + p.slug + "#engineering"}>
                    {p.title} <Up />
                  </Link>
                ))}
            </div>
          </article>
        ))}
        <Link className="inline-action" href="/resume">
          Full CV and print version →
        </Link>
      </Section>
      <Section id="skills" label="Skills" title="Tools in production">
        {["React Native", "TypeScript", "Node.js", "React", "MongoDB", "Stripe", "MQTT", "OpenAI API"].map(
          (tech) => {
            const evidence = cases.filter((p) => p.technologies.includes(tech)).slice(0, 3);
            return evidence.length ? (
              <div className="evidence-row" key={tech}>
                <strong>{tech}</strong>
                <div>
                  {evidence.map((p) => (
                    <Link href={"/work/" + p.slug + "#engineering"} key={p.slug}>
                      {p.title}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null;
          },
        )}
      </Section>
      <Section id="open-source" label="Open source" title="Read the code">
        {openSourceProjects.map((p) => (
          <article key={p.slug}>
            <h3>
              <a href={p.repoUrl}>{p.title} <Up /></a>
            </h3>
            <p>{p.description}</p>
            {p.demoUrl && <a href={p.demoUrl}>{p.demoLabel || "Demo"} <Up /></a>}
          </article>
        ))}
        <a className="inline-action" href={social.github}>
          More on GitHub <Up />
        </a>
      </Section>
    </SiteShell>
  );
}
