import { Up } from "@/components/midnight/up";
import Link from "next/link";
import { Intro, Row, Section } from "@/components/midnight/shared";
import { SiteShell } from "@/components/providers/site-shell";
import { guides } from "@/data/resources";
import { getSiteContent } from "@/lib/content";
import { routeMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return routeMetadata(await getSiteContent(), {
    title: "App Development Guides",
    description:
      "Practical guides for app owners. Prepare for a handover, plan a release and check membership flows before launch.",
    path: "/guides",
  });
}
export default async function Guides() {
  const c = await getSiteContent();
  return (
    <SiteShell
      content={c}
      intro={
        <Intro
          heading="Guides for app owners"
          copy="Questions to take into a developer meeting, checks to run before launch and a printable handover list for your team."
          aside={
            <>
              <h2>Choose a guide</h2>
              {guides.map((guide) => (
                <Row key={guide.slug} title={guide.title} href={"/guides/" + guide.slug} hint="" />
              ))}
            </>
          }
        />
      }
    >
      <Section label="Resources" title="Where to start">
        {guides.map((guide) => (
          <Link className="folio-row" key={guide.slug} href={"/guides/" + guide.slug}>
            <strong>{guide.title} <Up /></strong>
            <span>{guide.description}</span>
          </Link>
        ))}
        <a className="inline-action" href={c.social.medium}>
          More writing on Medium <Up />
        </a>
      </Section>
    </SiteShell>
  );
}
