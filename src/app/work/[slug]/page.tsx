import { Up } from "@/components/midnight/up";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/providers/site-shell";
import { AdminViewerProvider } from "@/components/providers/admin-viewer";
import { SectionNav } from "@/components/midnight/section-nav";
import { AppPreview, hasPreview } from "@/components/midnight/phones";
import { Actions, Architecture, Intro, ProjectRow, Section, Team } from "@/components/midnight/shared";
import { ProjectMedia } from "@/components/work/project-screenshots";
import { ProjectView } from "@/components/analytics/project-view";
import { JsonLd } from "@/components/seo/json-ld";
import { projectGraphJsonLd, routeMetadata } from "@/lib/seo";
import { getPublicProject, getSiteContentForParams } from "@/lib/content";
import { projectLiveLabel, publicProjects, relatedProjects } from "@/lib/project-helpers";
import { allScreenshots, previewScreens } from "@/lib/project-media";

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  return publicProjects((await getSiteContentForParams()).projects).map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const result = await getPublicProject((await params).slug);
  if (!result) return { title: "Not found", robots: { index: false, follow: false } };
  const { project: p, content } = result;
  return routeMetadata(content, {
    title:
      p.slug === "flagship-towing"
        ? "Flagship Towing | Member App and Admin Dashboard"
        : p.title + " | " + p.seoLabel,
    description: p.seoDescription,
    path: "/work/" + p.slug,
    type: "article",
    // Saving a project stores its first screenshot or logo as ogImage, and a phone screen or logo
    // is cropped badly in a wide preview. The generated card shows two whole screens instead.
    ogTitle: `${p.title} | App case study by ${content.profile.name}`,
    ogDescription: `${p.tagline.trim().replace(/[.\s]*$/, ".")} See the screens, what I built and how it works.`,
    imageAlt: `${p.title}: ${p.tagline}`,
    modifiedTime: p.updatedAt,
    keywords: [p.title, ...p.technologies],
  });
}
export default async function CaseStudy({ params }: Props) {
  const result = await getPublicProject((await params).slug);
  if (!result) notFound();
  const { project: p, content } = result;
  const flagship = p.slug === "flagship-towing";
  const related = relatedProjects(p, content.projects);
  const screens = previewScreens(p);
  const preview = hasPreview(p.slug, screens);
  const media = allScreenshots(p).length || p.video || p.videoUrl;
  const employer = content.experience.find((e) => e.projects.includes(p.slug));
  const facts = [
    ["My role", p.role],
    ["Team", employer?.company],
    ["Year", p.year],
    ["Built with", p.technologies.slice(0, 5).join(", ")],
  ].filter(([, value]) => value);
  return (
    <SiteShell
      content={content}
      app={p.slug}
      intro={
        <Intro
          back
          heading={p.title}
          copy={p.tagline}
          aside={
            preview ? (
              <AppPreview slug={p.slug} title={p.title} screens={screens} />
            ) : (
              <>
                <h2>At a glance</h2>
                <dl className="at-facts">
                  {facts.map(([name, value]) => (
                    <div key={name}>
                      <dt>{name}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )
          }
        >
          {preview && (
            <p>
              <Team content={content} project={p} />
            </p>
          )}
          <div className="at-social">
            {p.liveUrl && <a href={p.liveUrl}>{projectLiveLabel(p)} <Up /></a>}
            {p.appStoreUrl && <a href={p.appStoreUrl}>App Store <Up /></a>}
            {p.webUrl && <a href={p.webUrl}>{p.webLabel || "Website"} <Up /></a>}
            {p.github && <a href={p.github}>GitHub <Up /></a>}
          </div>
          <Actions
            primary="Discuss a similar project"
            secondary="Discuss a role"
            next="/contact?intent=role"
          />
        </Intro>
      }
    >
      <JsonLd data={projectGraphJsonLd(content, p)} />
      <ProjectView slug={p.slug} />
      <SectionNav
        label={p.title + " sections"}
        items={[
          { id: "overview", label: "Overview" },
          ...(media ? [{ id: "screens", label: "Screens" }] : []),
          { id: "engineering", label: "Engineering" },
          ...(related.length ? [{ id: "related", label: "More work" }] : []),
        ]}
        action={{ href: "/contact?intent=build", label: "Discuss a project" }}
      />
      <Section
        id="overview"
        label="Overview"
        title={flagship ? "From signup to help on the water" : "What the app does"}
      >
        <p>{p.description}</p>
        {p.challenge && (
          <article>
            <h3>The problem</h3>
            <p>{p.challenge}</p>
          </article>
        )}
        {p.solution && (
          <article>
            <h3>What I worked on</h3>
            <p>{p.solution}</p>
          </article>
        )}
        {p.outcome && (
          <article>
            <h3>Delivery</h3>
            <p>{p.outcome}</p>
          </article>
        )}
      </Section>
      {p.slug === "icatm" && (
        <Section label="Catalog walkthrough" title="How a pump becomes a stock record">
          <p>
            Two technicians can describe the same spare part in different words. In iCATM the mobile interface
            guides both through the same set of fields.
          </p>
          <ol className="steps">
            <li>
              <h3>Category</h3>
              <p>Browse the equipment catalog or search within the current group.</p>
            </li>
            <li>
              <h3>Noun</h3>
              <p>Choose the type of part, such as a pump.</p>
            </li>
            <li>
              <h3>Modifier</h3>
              <p>Distinguish a centrifugal pump from a booster pump.</p>
            </li>
            <li>
              <h3>Attributes</h3>
              <p>Enter the part specifications, stock number and location using the matching template.</p>
            </li>
          </ol>
          <p>I built the React Native screens and connected them to the catalog and authentication APIs.</p>
        </Section>
      )}
      {p.slug === "soundseen" && (
        <Section label="Listener journey" title="From artist search to a live show">
          <p>
            A listener discovers a local artist, opens their profile and checks upcoming shows. The artist can
            claim that profile, publish a listing and receive support through Stripe.
          </p>
          <article>
            <h3>What changes between screens</h3>
            <p>
              I used React Navigation for the flow between listings and profiles, and RTK Query to cache
              artist and show data from the API. A listener can revisit a profile, but the schedule may have
              changed since their last visit.
            </p>
          </article>
          <article>
            <h3>A case to check before release</h3>
            <p>
              Move a show to a new time, then reopen the artist from a saved search. Check that the listing
              and the artist profile agree after a refresh, including after a lost connection.
            </p>
          </article>
        </Section>
      )}
      {media ? (
        <section id="screens" className="project-media">
          <span className="folio-label">{p.title} / Product tour</span>
          <AdminViewerProvider>
            <ProjectMedia project={p} heading="h2" />
          </AdminViewerProvider>
        </section>
      ) : null}
      <Section
        id="engineering"
        label="Engineering"
        title={flagship ? "A single membership record" : "Technical decisions"}
      >
        {flagship && (
          <>
            <Architecture />
            <p>
              The signup site, member app and staff tools all read the same membership through a shared API.
              Separate records would let each client evolve independently, but a change made by staff could
              take time to reach a boater’s phone.
            </p>
            <article>
              <h3>A failure case to test</h3>
              <p>
                What happens when a boater loses signal after a renewal? I would check that the app
                distinguishes unavailable data from an expired membership and keeps emergency contact options
                accessible.
              </p>
            </article>
            <article>
              <h3>What I’d improve</h3>
              <p>
                Show when coverage was last checked and give members a clear way to retry after reconnecting.
              </p>
            </article>
          </>
        )}
        <article>
          <h3>My role</h3>
          <p>
            <Team project={p} content={content} />
          </p>
          {p.engineering?.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </article>
        {p.architecture.length > 0 && (
          <article>
            <h3>System design</h3>
            <ul>
              {p.architecture.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </article>
        )}
        <article>
          <h3>Technology</h3>
          <p>{p.technologies.join(" · ")}</p>
        </article>
        <div className="folio-links">
          <Link href="/engineering">Engineering portfolio →</Link>
          <Link href="/services">Services →</Link>
        </div>
      </Section>
      {related.length > 0 && (
        <Section id="related" label="More work" title="Related projects">
          {related.map((other) => (
            <ProjectRow key={other.slug} project={other} />
          ))}
        </Section>
      )}
    </SiteShell>
  );
}
