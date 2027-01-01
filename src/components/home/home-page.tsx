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
      "Hire " +
      content.profile.name +
      " to build or improve iPhone and Android apps with web dashboards. Explore shipped work, engineering decisions and project options.",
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
          <dt>Engineer for the app, the staff dashboard and the backend</dt>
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
            <h3>Walk through one task</h3>
            <p>
              Show me the main thing people need to do in your app, such as send a payment, find a match or book
              a job. We’ll agree what the first release needs to include.
            </p>
          </li>
          <li>
            <h3>Try it on your phone</h3>
            <p>
              Review a working flow with your team. Follow what a user does into the dashboard and see what
              your team can do next.
            </p>
          </li>
          <li>
            <h3>Release and hand over</h3>
            <p>
              We’ll check the important paths on both platforms, prepare the store listings and document how
              to run and update the app.
            </p>
          </li>
        </ol>
      </Section>
      <AboutMe content={content} label="About me" title={"I’m " + content.profile.firstName + "."}>
        <p>
          I’m a mobile and full-stack engineer based in {content.profile.location}. I work with business
          owners and engineering teams on the parts of a product that need to fit together, from the first
          screen a customer sees to the tools staff use behind it.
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
