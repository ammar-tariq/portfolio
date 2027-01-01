import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { screenImage, showcaseThemes } from "@/components/midnight/phones";
import { shareColors } from "@/data/app-themes";
import { shareStack } from "@/data/share-stack";
import { guides, specialistServices } from "@/data/resources";
import { getSiteContent } from "@/lib/content";
import { optimizeImageUrl } from "@/lib/media-url";
import { OG_SIZE } from "@/lib/og";
import { publicProjects } from "@/lib/project-helpers";
import { previewScreens } from "@/lib/project-media";
import { siteUrlFrom } from "@/lib/seo";

type Picture = "apps" | "stack" | "art";
type Page = { title: string; line: string; picture: Picture };

const pages = new Map<string, Page>([
  [
    "home",
    {
      title: "iPhone and Android app developer",
      line: "Apps for payments, music, dating, smart lighting and more, with the dashboards behind them.",
      picture: "apps",
    },
  ],
  [
    "work",
    { title: "Mobile app case studies", line: "Real apps, what I built and how they work.", picture: "apps" },
  ],
  [
    "services",
    {
      title: "Mobile app development and repair",
      line: "A new app, a takeover or a free app check.",
      picture: "apps",
    },
  ],
  [
    "engineering",
    {
      title: "Senior React Native & Full\u2011Stack Engineer",
      line: "Apps, dashboards, APIs, work history and CV.",
      picture: "stack",
    },
  ],
  [
    "about",
    {
      title: "Ammar Tariq",
      line: "Mobile and full-stack engineer. I build the app, the dashboard and the API.",
      picture: "stack",
    },
  ],
  ["resume", { title: "Resume", line: "Senior React Native and full-stack engineer.", picture: "stack" }],
  [
    "contact",
    {
      title: "Start a project or discuss a role",
      line: "Tell me about your app, or ask for a free app check.",
      picture: "stack",
    },
  ],
  [
    "guides",
    { title: "Guides for app owners", line: "Handovers, releases and launch checks.", picture: "art" },
  ],
  ["privacy", { title: "Privacy policy", line: "", picture: "art" }],
  ["terms", { title: "Terms of service", line: "", picture: "art" }],
]);
for (const guide of guides)
  pages.set("guides/" + guide.slug, { title: guide.title, line: "A guide for app owners.", picture: "art" });
for (const service of specialistServices)
  pages.set("services/" + service.slug, {
    title: service.title,
    line: "iPhone, Android and web dashboards.",
    picture: "apps",
  });

const assets = join(process.cwd(), "public/portfolio");
const uri = (type: string, data: Buffer) => `data:image/${type};base64,${data.toString("base64")}`;

// The same hosts next.config.ts allows for images.
const imageHosts = /^(res\.cloudinary\.com|([\w-]+\.)+(googleusercontent|mzstatic)\.com)$/;

async function readScreen(src: string) {
  if (src.startsWith("/portfolio/") && !src.includes(".."))
    return readFile(join(process.cwd(), "public", src));
  const url = new URL(optimizeImageUrl(src, 720));
  if (url.protocol !== "https:" || !imageHosts.test(url.hostname)) throw new Error("Unexpected image host");
  const response = await fetch(url, { signal: AbortSignal.timeout(4000), redirect: "error" });
  if (!response.ok) throw new Error(`${response.status} for a preview screen`);
  return Buffer.from(await response.arrayBuffer());
}

type Screen = { src: string; ratio: number; device: boolean };

/**
 * Each screen, ready to place. One that cannot be loaded is left out.
 * Store images often include their own phone and headline, so those stand as posters, not in a device.
 */
async function loadScreens(sources: string[], device: boolean): Promise<Screen[]> {
  const loaded = await Promise.allSettled(
    sources.map(async (source) => {
      const { data, info } = await sharp(await readScreen(source))
        .resize({ width: 600 })
        .jpeg({ quality: 88 })
        .toBuffer({ resolveWithObject: true });
      return { src: uri("jpeg", data), ratio: info.height / info.width, device };
    }),
  );
  return loaded.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
}

/** A phone or a poster, placed by its middle. A tall one runs off the bottom of the card. */
function Phone({
  screen,
  center,
  top,
  turn,
  scale = 1,
}: {
  screen: Screen;
  center: number;
  top: number;
  turn: number;
  scale?: number;
}) {
  const width = Math.round((screen.ratio < 1.95 ? 296 : 270) * scale);
  const bezel = screen.device ? 8 : 0;
  const radius = (screen.device ? 34 : 24) * scale;
  return (
    <div
      style={{
        display: "flex",
        position: "absolute",
        left: center - width / 2 - bezel - 2,
        top,
        padding: bezel,
        borderRadius: radius + bezel,
        background: "#07090f",
        border: "2px solid rgba(226,234,250,0.55)",
        boxShadow: "0 26px 60px rgba(0,0,0,0.55)",
        transform: `rotate(${turn}deg)`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt=""
        src={screen.src}
        width={width}
        height={Math.round(width * screen.ratio)}
        style={{ borderRadius: radius }}
      />
    </div>
  );
}

// The URL selects a public page. It never accepts arbitrary text or image URLs.
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const key = (await params).slug.join("/");
  const content = await getSiteContent();
  const project = publicProjects(content.projects).find((p) => key === "work/" + p.slug);
  const page: Page | undefined = project
    ? { title: project.title, line: project.tagline, picture: "apps" }
    : pages.get(key);
  if (!page) return new Response(null, { status: 404 });

  // The screen at the front comes last.
  const sources = project
    ? showcaseThemes[project.slug]
      ? [screenImage(project.slug, "rear"), screenImage(project.slug, "front")]
      : previewScreens(project)
    : page.picture === "apps"
      ? ["zeus-lights", "soundseen", "flagship-towing"].map((slug) => screenImage(slug, "front"))
      : [];
  const screens = await loadScreens(sources, !project || Boolean(showcaseThemes[project.slug]));
  const stack = page.picture === "stack";
  const colors = shareColors(project?.slug);
  let art: string | undefined;
  if (!screens.length) {
    const sculpture = sharp(join(assets, "sculpture.webp")).resize({ width: 1040 });
    if (project) sculpture.tint(colors.line);
    art = uri("png", await sculpture.png().toBuffer());
  }
  const font = await readFile(join(assets, "share-title.ttf"));
  const host = new URL(siteUrlFrom(content)).host;
  const { title, line } = page;
  const size = title.length > 38 ? 58 : title.length > 22 ? 66 : 78;

  const image = new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        overflow: "hidden",
        backgroundColor: colors.background,
        backgroundImage: [
          `radial-gradient(circle at 1130px 560px, ${colors.secondGlow} 0px, ${colors.secondGlowEnd} 330px)`,
          `radial-gradient(circle at 930px 250px, ${colors.glow} 0px, ${colors.glowEnd} 470px)`,
        ].join(", "),
        color: "#f8faff",
      }}
    >
      {screens.length === 3 && (
        <>
          <Phone screen={screens[0]} center={758} top={150} turn={-9} scale={0.8} />
          <Phone screen={screens[1]} center={1078} top={150} turn={9} scale={0.8} />
          <Phone screen={screens[2]} center={918} top={66} turn={0} scale={0.94} />
        </>
      )}
      {screens.length === 2 && (
        <>
          <Phone screen={screens[0]} center={786} top={110} turn={-7} scale={0.92} />
          <Phone screen={screens[1]} center={1018} top={50} turn={5} />
        </>
      )}
      {screens.length === 1 && <Phone screen={screens[0]} center={930} top={56} turn={4} />}
      {art && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt=""
          src={art}
          width={540}
          style={
            stack
              ? { position: "absolute", right: -40, top: -95, opacity: 0.75 }
              : { position: "absolute", right: 30, top: 100 }
          }
        />
      )}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          width: stack ? "100%" : 640,
          height: "100%",
          paddingLeft: 64,
          paddingRight: stack ? 64 : 24,
        }}
      >
        <div style={{ display: "flex", color: colors.soft, fontSize: 28 }}>
          {project ? "App case study" : stack ? host : content.profile.name}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: stack ? 12 : 22,
            maxWidth: 800,
            fontSize: stack && title.length < 22 ? 92 : size,
            lineHeight: 1.06,
            letterSpacing: "-0.035em",
            textWrap: "balance",
          }}
        >
          {title.length > 74 ? title.slice(0, 73).trimEnd() + "…" : title}
        </div>
        {line && (
          <div
            style={{
              display: "flex",
              marginTop: stack ? 16 : 24,
              maxWidth: 800,
              fontSize: 31,
              lineHeight: 1.32,
              color: "#dbe5fa",
              textWrap: "balance",
            }}
          >
            {line.length > 120 ? line.slice(0, 119).trimEnd() + "…" : line}
          </div>
        )}
        {stack ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 36 }}>
            {shareStack.map((tool) => (
              <div
                key={tool.name}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 167,
                  height: 116,
                  borderRadius: 18,
                  backgroundColor: "rgba(16,26,48,0.86)",
                  border: "1px solid rgba(165,198,255,0.26)",
                  fontSize: 22,
                }}
              >
                <svg
                  width="46"
                  height="46"
                  viewBox="0 0 24 24"
                  fill={tool.color}
                  style={{ marginBottom: 10 }}
                >
                  <path d={tool.path} />
                </svg>
                {tool.name}
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{ display: "flex", alignItems: "center", marginTop: 40, fontSize: 25, color: colors.soft }}
          >
            <div
              style={{ width: 44, height: 4, marginRight: 18, borderRadius: 2, background: colors.line }}
            />
            {project ? `${content.profile.name}  ·  ` : ""}
            {host}
          </div>
        )}
      </div>
    </div>,
    { ...OG_SIZE, fonts: [{ name: "Geist", data: font, weight: 600, style: "normal" }] },
  );
  // Chat apps skip heavy images, and a JPEG of these is several times smaller than a PNG.
  const jpeg = await sharp(Buffer.from(await image.arrayBuffer()))
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
  // Try again soon when a screen was missing, rather than keep the poorer card for a day.
  const complete = screens.length === sources.length;
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": complete ? "public, max-age=3600, s-maxage=86400" : "public, max-age=60, s-maxage=60",
      "X-Robots-Tag": "noindex",
    },
  });
}
