// Saves local copies of the store images listed in src/data/store-screenshots.json.
// Google and Apple sometimes refuse direct image requests, which leaves an empty frame.
// Run: node scripts/save-store-screenshots.mjs
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import sharp from "sharp";
const list = JSON.parse(readFileSync("src/data/store-screenshots.json", "utf8"));
for (const [slug, platforms] of Object.entries(list)) {
  mkdirSync("public/portfolio/store/" + slug, { recursive: true });
  for (const [platform, urls] of Object.entries(platforms))
    for (const [i, url] of urls.entries()) {
      const file = `public/portfolio/store/${slug}/${platform}-${i + 1}.webp`;
      if (existsSync(file)) continue;
      const big = url.replace(/=w\d+$/, "=w720").replace(/\/\d+x\d+bb\.\w+$/, "/720x0w.webp");
      for (let attempt = 1; ; attempt++) {
        const response = await fetch(big);
        if (response.ok) {
          const image = Buffer.from(await response.arrayBuffer());
          await sharp(image).resize({ width: 640, withoutEnlargement: true }).webp({ quality: 78 }).toFile(file);
          break;
        }
        if (attempt === 5) throw new Error(`${response.status} for ${file}`);
        await new Promise((done) => setTimeout(done, 1500 * attempt));
      }
    }
}
