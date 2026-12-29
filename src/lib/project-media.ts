import type { Project, ProjectScreenshot } from "@/types/content";

export function shotsOf(list?: ProjectScreenshot[]) {
  return (list ?? []).filter((shot) => shot.src);
}

export function iosScreenshots(project: Project) {
  return shotsOf(project.iosScreenshots);
}

export function androidScreenshots(project: Project) {
  return shotsOf(project.androidScreenshots);
}

export function fallbackScreenshots(project: Project) {
  if (iosScreenshots(project).length || androidScreenshots(project).length) return [];
  return shotsOf(project.screenshots);
}

export function coverScreenshots(project: Project) {
  const ios = iosScreenshots(project);
  const android = androidScreenshots(project);
  const extra = shotsOf(project.screenshots);
  const preferred = ios.length >= 2 ? ios : [...ios, ...android, ...extra];
  const seen = new Set<string>();
  const unique: ProjectScreenshot[] = [];
  for (const shot of preferred) {
    if (seen.has(shot.src)) continue;
    seen.add(shot.src);
    unique.push(shot);
    if (unique.length === 3) break;
  }
  return unique;
}

export function allScreenshots(project: Project) {
  const ios = iosScreenshots(project);
  const android = androidScreenshots(project);
  if (ios.length || android.length) return [...ios, ...android];
  return shotsOf(project.screenshots);
}

// Positions of the clearest pair, back then front, where the first two say little on their own.
const previewPicks: Record<string, [number, number]> = {
  noqodi: [3, 2],
  "the-landing-list": [0, 3],
  "downtime-dating": [1, 3],
  manifestyrdreamz: [6, 3],
};

/** Two screens for a small preview, the one at the back first. */
export function previewScreens(project: Project) {
  const all = allScreenshots(project);
  const picked = previewPicks[project.slug]?.flatMap((i) => all[i] ?? []) ?? [];
  return (picked.length === 2 ? picked : coverScreenshots(project).slice(0, 2)).map((shot) => shot.src);
}

export function coverImage(project: Project) {
  return (
    project.ogImage ||
    project.banner ||
    allScreenshots(project)[0]?.src ||
    project.logo
  );
}

export function youtubeId(url: string) {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
  );
  return match?.[1];
}

export function vimeoId(url: string) {
  const match = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return match?.[1];
}

export function videoEmbedSrc(project: Project) {
  for (const raw of [project.videoUrl, project.video]) {
    const url = raw?.trim();
    if (!url) continue;
    const yt = youtubeId(url);
    if (yt) return `https://www.youtube-nocookie.com/embed/${yt}`;
    const vimeo = vimeoId(url);
    if (vimeo) return `https://player.vimeo.com/video/${vimeo}`;
  }
  return undefined;
}

export function hostedVideoSrc(project: Project) {
  for (const raw of [project.video, project.videoUrl]) {
    const url = raw?.trim();
    if (!url) continue;
    if (youtubeId(url) || vimeoId(url)) continue;
    return url;
  }
  return undefined;
}
