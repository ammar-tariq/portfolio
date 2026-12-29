import { guides, specialistServices } from "@/data/resources";
import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getSiteContent } from "@/lib/content";
import { siteUrlFrom } from "@/lib/seo";
import { publicProjects } from "@/lib/project-helpers";
import { coverImage } from "@/lib/project-media";
import { absoluteUrl } from "@/lib/og";
import { LEGAL_UPDATED_ISO } from "@/lib/legal";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const content = await getSiteContent();
  const siteUrl = siteUrlFrom(content);
  const projects = publicProjects(content.projects);

  const legalUpdated = new Date(`${LEGAL_UPDATED_ISO}T00:00:00.000Z`);

  const work = projects.map((project) => {
    const image = absoluteUrl(coverImage(project), siteUrl);
    return {
      url: `${siteUrl}/work/${project.slug}`,
      ...(project.updatedAt && Number.isFinite(Date.parse(project.updatedAt))
        ? { lastModified: new Date(project.updatedAt) }
        : {}),
      changeFrequency: "monthly" as const,
      priority: project.featured ? 0.8 : 0.6,
      ...(image ? { images: [image] } : {}),
    };
  });

  return [
    {
      url: siteUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/work`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/services`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/resume`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...[
      "about",
      "contact",
      "engineering",
      "guides",
      ...guides.map((g) => "guides/" + g.slug),
      ...specialistServices.map((s) => "services/" + s.slug),
    ].map((section) => ({
      url: `${siteUrl}/${section}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    {
      url: `${siteUrl}/privacy`,
      lastModified: new Date("2026-12-29T00:00:00Z"),
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${siteUrl}/terms`,
      lastModified: legalUpdated,
      changeFrequency: "yearly",
      priority: 0.2,
    },
    ...work,
  ];
}
