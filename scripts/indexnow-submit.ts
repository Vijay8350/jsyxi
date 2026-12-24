/*
 * Submit the site's URLs to IndexNow (Bing, Yandex, Seznam, Naver share submissions), so new and
 * changed pages are crawled within hours instead of waiting for discovery. Bing also powers
 * Copilot and ChatGPT search results.
 *
 *   npm run seo:indexnow                      # every URL in https://jsyxi.com/sitemap.xml
 *   npm run seo:indexnow -- /blog/my-post     # only the given paths or full URLs
 *
 * Needs INDEXNOW_KEY in the environment and the key served at https://jsyxi.com/indexnow.txt.
 */
import { SITE_URL } from "../src/lib/seo";

async function main() {
  const key = process.env.INDEXNOW_KEY;
  if (!key) throw new Error("INDEXNOW_KEY is not set");
  const host = new URL(SITE_URL).host;
  const keyLocation = `${SITE_URL}/indexnow.txt`;

  const served = await fetch(keyLocation).then((r) => (r.ok ? r.text() : ""));
  if (served.trim() !== key) throw new Error(`${keyLocation} does not serve the current INDEXNOW_KEY (deploy first)`);

  const args = process.argv.slice(2);
  let urls: string[];
  if (args.length) {
    urls = args.map((a) => (a.startsWith("http") ? a : SITE_URL + (a.startsWith("/") ? a : "/" + a)));
  } else {
    const xml = await fetch(`${SITE_URL}/sitemap.xml`).then((r) => r.text());
    urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  }
  urls = [...new Set(urls)].filter((u) => new URL(u).host === host);
  if (!urls.length) throw new Error("No URLs to submit");

  // IndexNow accepts up to 10,000 URLs per request.
  for (let i = 0; i < urls.length; i += 10_000) {
    const urlList = urls.slice(i, i + 10_000);
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key, keyLocation, urlList }),
    });
    // 200 = accepted, 202 = accepted and key validation pending; anything else is an error.
    console.log(`IndexNow: ${urlList.length} URLs -> HTTP ${res.status} ${res.statusText}`);
    if (res.status !== 200 && res.status !== 202) {
      console.error(await res.text());
      process.exitCode = 1;
    }
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
