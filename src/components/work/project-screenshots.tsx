"use client";

import { useState, type ReactNode } from "react";
import { Apple, Clapperboard, Images, Smartphone } from "lucide-react";
import { TiltShine } from "@/components/ui/tilt-shine";
import { RemoteImage } from "@/components/ui/remote-image";
import { MediaDownloadAllButton, MediaDownloadButton } from "@/components/ui/media-download";
import type { Project, ProjectScreenshot } from "@/types/content";
import {
  androidScreenshots,
  fallbackScreenshots,
  hostedVideoSrc,
  iosScreenshots,
  videoEmbedSrc,
} from "@/lib/project-media";
import { cn } from "@/lib/cn";

// Match the actual asset rather than an array index so a CMS reorder stays correct.
function localScreenshot(src: string) {
  const match = src.match(/\/portfolio\/projects\/(flagship-towing|soundseen)\/([a-z-]+)\.png$/);
  if (!match) return;
  const [, slug, screen] = match;
  const names =
    slug === "flagship-towing"
      ? ["home", "memberships", "services", "safety", "emergency"]
      : ["onboarding", "login", "home", "listing", "search"];
  const index = names.indexOf(screen);
  return index >= 0 ? "/portfolio/" + slug + "-" + index + ".webp" : undefined;
}

function shotDownloadName(project: Project, platform: string, index: number, shot: ProjectScreenshot) {
  const label = shot.caption || shot.alt || `shot-${index + 1}`;
  return `${project.slug}-${platform}-${index + 1}-${label}`;
}

/** Width divided by height, guessed from the address until the image has loaded. */
function guessRatio(src: string) {
  const apple = src.match(/mzstatic\.com\/.*\/(\d+)x(\d+)bb/);
  if (apple) {
    // The address holds the box Apple fits the image in, and tall iPhone screens sit in a wider one.
    const box = Number(apple[1]) / Number(apple[2]);
    return box > 0.6 && box < 0.7 ? 9 / 19.5 : box;
  }
  if (/\/store\/(icatm|noqodi\/android|.*\/ios)/.test(src) && !/noqodi\/ios/.test(src)) return 9 / 19.5;
  return /googleusercontent\.com|\/store\/|\/flagship-towing\//.test(src) ? 9 / 16 : 9 / 19.5;
}

function ShotImage({ shot, children }: { shot: ProjectScreenshot; children: ReactNode }) {
  const [ratio, setRatio] = useState(() => guessRatio(shot.src));
  return (
    <div className="relative bg-bg-soft" style={{ aspectRatio: ratio }}>
      <RemoteImage
        src={shot.src}
        fallback={localScreenshot(shot.src)}
        alt={shot.alt}
        fill
        sizes="(max-width: 640px) 45vw, (max-width: 1024px) 28vw, 180px"
        className="object-contain object-center"
        onSize={setRatio}
      />
      {children}
    </div>
  );
}

function ScreenshotGrid({
  project,
  platform,
  screenshots,
}: {
  project: Project;
  platform: string;
  screenshots: ProjectScreenshot[];
}) {
  return (
    <ul className="shot-strip mt-5">
      {screenshots.map((shot, index) => (
        <li key={shot.src}>
          <TiltShine>
            <figure className="shot-frame bg-bg-elevated">
              <ShotImage shot={shot}>
                <MediaDownloadButton
                  src={shot.src}
                  name={shotDownloadName(project, platform, index, shot)}
                  className="absolute top-2 right-2 z-10"
                />
              </ShotImage>
              {shot.caption ? (
                <figcaption className="border-t border-line px-3 py-2 text-center text-xs text-muted">
                  {shot.caption}
                </figcaption>
              ) : null}
            </figure>
          </TiltShine>
        </li>
      ))}
    </ul>
  );
}

function ProjectVideo({ project, heading = "h3" }: { project: Project; heading?: "h2" | "h3" }) {
  const embed = videoEmbedSrc(project);
  const file = hostedVideoSrc(project);
  if (!embed && !file) return null;
  const Heading = heading;
  return (
    <section className="mt-14">
      <Heading className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.22em] text-accent uppercase">
        <Clapperboard className="h-3.5 w-3.5" aria-hidden />
        Video
      </Heading>
      <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-bg-elevated">
        {embed ? (
          <div className="relative aspect-video">
            <iframe
              src={embed}
              title={`${project.title} video`}
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <video src={file} controls playsInline className="aspect-video w-full bg-bg-soft" />
        )}
      </div>
    </section>
  );
}

function ScreenshotPlatforms({ project, heading = "h3" }: { project: Project; heading?: "h2" | "h3" }) {
  const ios = iosScreenshots(project);
  const android = androidScreenshots(project);
  const fallback = fallbackScreenshots(project);
  const hasIos = ios.length > 0;
  const hasAndroid = android.length > 0;
  const hasFallback = fallback.length > 0;
  const [platform, setPlatform] = useState<"ios" | "android">(hasIos ? "ios" : "android");

  if (!hasIos && !hasAndroid && !hasFallback) return null;

  const Heading = heading;
  const shots = hasIos || hasAndroid ? (platform === "ios" ? ios : android) : fallback;
  const platformKey = hasIos || hasAndroid ? platform : "shots";
  const downloadItems = shots.map((shot, index) => ({
    src: shot.src,
    name: shotDownloadName(project, platformKey, index, shot),
  }));

  return (
    <section className="mt-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Heading className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.22em] text-accent uppercase">
          <Images className="h-3.5 w-3.5" aria-hidden />
          Screenshots
        </Heading>
        <div className="flex flex-wrap items-center gap-2">
          <MediaDownloadAllButton
            items={downloadItems}
            label={hasIos || hasAndroid ? `Download ${platform}` : "Download all"}
          />
          {hasIos && hasAndroid ? (
            <div className="flex gap-2" role="tablist" aria-label="Screenshot platform">
              <PlatformTab
                selected={platform === "ios"}
                onClick={() => hasIos && setPlatform("ios")}
                label="iOS"
                icon={Apple}
                disabled={!hasIos}
              />
              <PlatformTab
                selected={platform === "android"}
                onClick={() => hasAndroid && setPlatform("android")}
                label="Android"
                icon={Smartphone}
                disabled={!hasAndroid}
              />
            </div>
          ) : null}
        </div>
      </div>
      <ScreenshotGrid project={project} platform={platformKey} screenshots={shots} />
    </section>
  );
}

function PlatformTab({
  selected,
  onClick,
  label,
  icon: Icon,
  disabled,
}: {
  selected: boolean;
  onClick: () => void;
  label: string;
  icon: typeof Apple;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      disabled={disabled}
      onClick={onClick}
      data-cursor={disabled ? undefined : "link"}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[11px] tracking-[0.16em] uppercase transition-colors duration-300",
        disabled
          ? "cursor-not-allowed border-line text-subtle/40"
          : selected
            ? "border-accent bg-accent-soft text-accent"
            : "border-line text-subtle hover:border-line-strong hover:text-fg",
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {label}
    </button>
  );
}

export function ProjectMedia({ project, heading = "h3" }: { project: Project; heading?: "h2" | "h3" }) {
  return (
    <>
      <ProjectVideo project={project} heading={heading} />
      <ScreenshotPlatforms project={project} heading={heading} />
    </>
  );
}
