import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getSiteContent } from "@/lib/content";
import { publicProjects } from "@/lib/project-helpers";
import { guides, specialistServices } from "@/data/resources";
import { siteUrlFrom } from "@/lib/seo";
import { OG_SIZE } from "@/lib/og";

const pages = new Map([
  ["home", "Apps for service businesses"],
  ["engineering", "Senior React Native & Full-Stack Engineer"],
  ["services", "Mobile app development and repair"],
  ["about", "About the engineer"],
  ["work", "Mobile app case studies"],
  ["resume", "Engineering CV"],
  ["contact", "Start a project or discuss a role"],
  ["guides", "Guides for app owners"],
  ["privacy", "Privacy policy"],
  ["terms", "Terms of service"],
]);
for (const guide of guides) pages.set("guides/" + guide.slug, guide.title);
for (const service of specialistServices) pages.set("services/" + service.slug, service.title);

// The URL selects a public page. It never accepts arbitrary text or remote image URLs.
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const key = (await params).slug.join("/");
  const content = await getSiteContent();
  const project = publicProjects(content.projects).find((p) => key === "work/" + p.slug);
  const title = project?.title || pages.get(key);
  if (!title) return new Response(null, { status: 404 });
  const art = await readFile(join(process.cwd(), "public/portfolio/share-art.jpg"));
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        background: "#080f24",
        color: "#f8faff",
        borderBottom: "9px solid #386aff",
        paddingLeft: 70,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", width: 590 }}>
        <div style={{ color: "#a5c6ff", fontSize: 30, marginBottom: 38 }}>{content.profile.name}</div>
        <div
          style={{
            display: "flex",
            fontSize: title.length > 42 ? 58 : 73,
            lineHeight: 1.06,
            fontWeight: 700,
            letterSpacing: "-0.05em",
          }}
        >
          {title.slice(0, 74)}
        </div>
        <div style={{ display: "flex", marginTop: 52, color: "#a5c6ff", fontSize: 24 }}>
          {project ? "Case study  /  " : ""}
          {new URL(siteUrlFrom(content)).host}
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="" width={535} height={409} src={"data:image/jpeg;base64," + art.toString("base64")} />
    </div>,
    {
      ...OG_SIZE,
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400", "X-Robots-Tag": "noindex" },
    },
  );
}
