// Tells Bing and the other IndexNow search engines which live pages changed.
// Usage: node scripts/indexnow.mjs [--dry-run] [/path ...]   No paths means every page in the live sitemap.
const site = "https://ammartariq.com";
const key = "576e4f1acea04a92b5accaebde487fc7";
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const wanted = args.filter((arg) => arg !== "--dry-run");

async function read(path) {
  const response = await fetch(site + path, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${path} returned ${response.status}`);
  return response.text();
}

const published = [...(await read("/sitemap.xml")).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
const urlList = wanted.length
  ? wanted.map((path) => {
      const url = new URL(path, site).href.replace(/\/$/, "");
      if (!published.includes(url)) throw new Error(`${path} is not in the live sitemap`);
      return url;
    })
  : published;
if (!urlList.length) throw new Error("The live sitemap has no pages");
if ((await read(`/${key}.txt`)).trim() !== key) throw new Error("The IndexNow key file does not match");

console.log(urlList.join("\n"));
if (dryRun) {
  console.log(`Dry run: ${urlList.length} pages, nothing sent.`);
} else {
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList }),
    signal: AbortSignal.timeout(20_000),
  });
  // 200 means received. 202 means received while the key is still being checked.
  if (![200, 202].includes(response.status))
    throw new Error(`IndexNow returned ${response.status}: ${(await response.text()).slice(0, 300)}`);
  console.log(`Sent ${urlList.length} pages. IndexNow returned ${response.status}.`);
}
