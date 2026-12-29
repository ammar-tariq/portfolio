import { savedCopy, storeCopy, storeScreenshots } from "@/data/store-screenshots";
import { allScreenshots } from "@/lib/project-media";
import { flagshipCopy, legacyFlagship } from "@/data/flagship";
import type { Industry, Project } from "@/types/content";
import { LEAD_PROJECT_SLUG } from "@/data/client-offer";

export function projectLiveLabel(project: Project) {
  return project.liveLabel ?? "Live";
}

export function listedProjects(projects: Project[]) {
  const listed = projects.filter((project) => project.listed !== false);
  // The lead case study comes first; everything else keeps its stored order.
  return [
    ...listed.filter((project) => project.slug === LEAD_PROJECT_SLUG),
    ...listed.filter((project) => project.slug !== LEAD_PROJECT_SLUG),
  ];
}

export function featuredProjects(projects: Project[]) {
  return publicProjects(projects).filter((project) => project.featured);
}

// The live record was saved under a longer address. next.config.ts redirects the old one.
const canonicalSlugs: Record<string, string> = { "icatm-inventory-cataloging": "icatm" };

export function publicProjects(projects: Project[]) {
  const seen = new Set<string>();
  return listedProjects(projects)
    .map((project) => {
      const slug = canonicalSlugs[project.slug];
      return slug ? { ...project, slug } : project;
    })
    .filter((project) => {
      if (!project.slug || project.status === "internal" || seen.has(project.slug)) return false;
      seen.add(project.slug);
      return true;
    })
    .map(publicCaseStudy)
    .map(withStoreScreenshots);
}

// An app with no screenshots in the project editor shows the ones from its store listing.
// Imported ones stay, and load from a saved copy where there is one.
function withStoreScreenshots(project: Project): Project {
  const local = (list?: Project["screenshots"]) =>
    list?.map((shot) => ({ ...shot, src: savedCopy(shot.src) }));
  const store = storeScreenshots[project.slug];
  if (!store || allScreenshots(project).length)
    return {
      ...project,
      screenshots: local(project.screenshots),
      iosScreenshots: local(project.iosScreenshots),
      androidScreenshots: local(project.androidScreenshots),
    };
  const shots = (platform: "ios" | "android", label: string) =>
    store[platform].map((_, i) => ({
      src: storeCopy(project.slug, platform, i),
      alt: `${project.title} ${label} screenshot ${i + 1}`,
    }));
  return { ...project, iosScreenshots: shots("ios", "iOS"), androidScreenshots: shots("android", "Android") };
}

export function getProject(projects: Project[], slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function industryLabels(project: Project, industries: Industry[]) {
  return project.industries.map((id) => industries.find((item) => item.id === id)?.label ?? id);
}

export function industryLabel(project: Project, industries: Industry[]) {
  return industryLabels(project, industries).join(" · ");
}

export function projectHeroEyebrow(project: Project, industries: Industry[]) {
  return [industryLabel(project, industries), project.year, project.role.split("·")[0]?.trim()]
    .filter(Boolean)
    .join(" · ");
}

export function hasIndustry(project: Project, id: string) {
  return project.industries.includes(id);
}

export function activeIndustries(projects: Project[], industries: Industry[]) {
  const used = new Set(listedProjects(projects).flatMap((project) => project.industries));
  return industries.filter((industry) => used.has(industry.id));
}

export function relatedProjects(project: Project, projects: Project[], limit = 3) {
  const others = publicProjects(projects).filter((item) => item.slug !== project.slug);
  return others
    .map((item) => {
      const industries = item.industries.filter((id) => project.industries.includes(id)).length;
      const technologies = item.technologies.filter((tech) => project.technologies.includes(tech)).length;
      return {
        item,
        score: industries * 3 + technologies + (item.featured ? 1 : 0),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.item);
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Keep the public story consistent across visibly rendered pages, feeds, and schema.
// Live media, order, dates and links still come from the project editor.
function publicCaseStudy(project: Project): Project {
  if (project.slug === "icatm") {
    // These five versioned resources returned 404. Preserve replacement uploads.
    const screenshots = project.screenshots?.filter(
      (shot) => !/\/upload\/v178699(?:709[89]|710[0-2])\/portfolio\/projects\/icatm\//.test(shot.src),
    );
    return { ...project, screenshots };
  }
  if (project.slug !== "flagship-towing") {
    // Store ratings change, and these stored copies carry no date.
    const outcome = project.outcome
      ?.replace("10K+ downloads, 4.3 rating.", "10K+ downloads.")
      .replace("Home of Fashion. 5.0 rating.", "Home of Fashion.");
    return outcome === project.outcome ? project : { ...project, outcome };
  }
  // The old records disagree on the Node framework and contain an undated rating.
  const updated = { ...project };
  for (const key of Object.keys(legacyFlagship) as (keyof typeof legacyFlagship)[]) {
    if (JSON.stringify(project[key]) === JSON.stringify(legacyFlagship[key]))
      Object.assign(updated, { [key]: flagshipCopy[key] });
  }
  return updated;
}
