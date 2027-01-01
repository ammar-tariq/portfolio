import Link from "next/link";
import { Hero } from "@/components/hero/hero";
import { SiteShell } from "@/components/providers/site-shell";
import { JsonLd } from "@/components/seo/json-ld";
import { HOME_TITLE, homeGraphJsonLd, routeMetadata } from "@/lib/seo";
import { getSiteContent } from "@/lib/content";
import { AboutMe } from "@/components/midnight/about-me";
import { ProjectRow, Section } from "@/components/midnight/shared";
import { showcaseThemes } from "@/components/midnight/phones";
import { previewScreens } from "@/lib/project-media";
import { publicProjects } from "@/lib/project-helpers";
import { Offers, Questions } from "./offers";

export async function homeMetadata() {
  const content = await getSiteContent();
  return routeMetadata(content, {
    title: HOME_TITLE,
    description:
      content.profile.name +
      " is a senior full-stack engineer with 8+ years of experience. Web apps, iOS and Android apps, APIs and dashboards, from first build to release.",
    path: "/",
  });
}
export async function HomePage() {
  const content = await getSiteContent();
  const projects = publicProjects(content.projects);
  const released = projects.filter((p) =>
    [p.liveUrl, p.appStoreUrl].some((url) => /(play\.google|apps\.apple)\.com/.test(url ?? "")),
  );
  return (
    <SiteShell content={content} intro={<Hero profile={content.profile} />} feature="home">
      <JsonLd data={homeGraphJsonLd(content)} />
      <dl className="proof">
        <div>
          <dt>Years building software</dt>
          <dd>{content.profile.yearsExperience}+</dd>
        </div>
        <div>
          <dt>Apps I’ve worked on in the App Store or Google Play</dt>
          <dd>{released.length}</dd>
        </div>
        <div>
          <dt>Engineer across web, mobile and backend</dt>
          <dd>1</dd>
        </div>
      </dl>
      <Offers content={content} />
      <Section label="In production" title="More work">
        {projects
          .filter((p) => !showcaseThemes[p.slug] && previewScreens(p).length)
          .slice(0, 3)
          .map((p) => (
            <ProjectRow key={p.slug} project={p} />
          ))}
        <Link className="inline-action" href="/work">
          Browse all projects →
        </Link>
      </Section>
      <Section label="How we work" title="From first call to launch">
        <ol className="steps">
          <li>
            <h3>Define the first release</h3>
            <p>
              We start with the one flow your product depends on, agree what version one has to include and
              leave the rest for later.
            </p>
          </li>
          <li>
            <h3>Review working builds</h3>
            <p>
              You and your team use working versions in the browser and on your own phones, so problems surface
              before launch.
            </p>
          </li>
          <li>
            <h3>Launch and hand over</h3>
            <p>
              I test the critical flows, handle deployment and store submission, and document how to run
              and update the product.
            </p>
          </li>
        </ol>
      </Section>
      <AboutMe content={content} label="About me" title={"I’m " + content.profile.firstName + "."}>
        <p>
          I’m a full-stack engineer based in {content.profile.location}. I work
          with business owners and engineering teams, and I carry a feature the whole way: the screen, the API
          and the admin tools behind it.
        </p>
        <div className="folio-links">
          <Link href="/about">About me →</Link>
          <Link href="/engineering">Engineering & CV →</Link>
        </div>
      </AboutMe>
      <Questions content={content} />
    </SiteShell>
  );
}
