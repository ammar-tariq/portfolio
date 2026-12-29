import listings from "./store-screenshots.json";

/**
 * Screenshots from each app's own store listing, read with the admin's store import on 2026-12-30.
 * The images are copied to public/portfolio/store by scripts/save-store-screenshots.mjs.
 */
export const storeScreenshots: Record<string, { ios: string[]; android: string[] }> = listings;

// The same image comes in many sizes, so compare addresses without the size.
const key = (url: string) => url.replace(/=[^=/]*$/, "").replace(/(mzstatic\.com\/.*)\/[^/]+$/, "$1");
export const storeCopy = (slug: string, platform: string, index: number) =>
  `/portfolio/store/${slug}/${platform}-${index + 1}.webp`;

const copies = new Map(
  Object.entries(storeScreenshots).flatMap(([slug, platforms]) =>
    Object.entries(platforms).flatMap(([platform, urls]) =>
      urls.map((url, i) => [key(url), storeCopy(slug, platform, i)] as const),
    ),
  ),
);

/** The saved copy of a store image, or the address unchanged when there is none. */
export const savedCopy = (url: string) => copies.get(key(url)) ?? url;
