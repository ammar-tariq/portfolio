import { SiteShell } from "@/components/providers/site-shell";
import { Intro, Actions, CaseRows, selectedWork } from "@/components/midnight/shared";
import { JsonLd } from "@/components/seo/json-ld";
import { routeMetadata, workPageGraphJsonLd } from "@/lib/seo";
import { WorkDirectory } from "@/components/work/work-directory";
import { getSiteContent } from "@/lib/content";
import { previewScreens } from "@/lib/project-media";
import { publicProjects, activeIndustries } from "@/lib/project-helpers";

export async function generateMetadata() {
  const c = await getSiteContent();
  return routeMetadata(c, {
    title: "Web and Mobile Case Studies",
    description:
      "Explore " +
      c.profile.name +
      "’s web and mobile projects by industry and technology. See the customer problem, personal contribution, technical decisions and store links.",
    path: "/work",
  });
}
export default async function Work() {
  const content = await getSiteContent();
  const projects = publicProjects(content.projects);
  return (
    <SiteShell
      content={content}
      intro={
        <Intro
          heading="Selected work"
          copy="See what customers can do, how staff manage it and what I built. Each case study includes the engineering decisions behind the product."
          aside={
            <>
              <h2>Start with these projects</h2>
              <CaseRows projects={selectedWork(content)} />
            </>
          }
        >
          <Actions primary="Browse all work" to="#projects" />
        </Intro>
      }
    >
      <JsonLd data={workPageGraphJsonLd(content)} />
      <WorkDirectory
        projects={projects.map((project) => {
          const { slug, title, tagline, description, challenge, technologies, industries } = project;
          return {
            screens: previewScreens(project),
            slug,
            title,
            tagline,
            description,
            challenge,
            technologies,
            industries,
          };
        })}
        industries={activeIndustries(projects, content.industries)}
      />
    </SiteShell>
  );
}
