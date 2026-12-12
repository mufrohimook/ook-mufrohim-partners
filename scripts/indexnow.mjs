const host = "www.ookmufrohim.com";
const key = "bfaecbddd9a40854ba2361d59a642de28dd180555b50dd3";
const keyLocation = `https://${host}/${key}.txt`;
const sitemapUrl = `https://${host}/sitemap.xml`;

const sitemap = await fetch(sitemapUrl);
if (!sitemap.ok) throw new Error(`Sitemap request failed with HTTP ${sitemap.status}`);
const xml = await sitemap.text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/gi)].map(([, url]) => url.trim());
if (!urlList.length) throw new Error("Sitemap contains no URLs.");

const keyResponse = await fetch(keyLocation);
if (!keyResponse.ok || (await keyResponse.text()).trim() !== key) {
  throw new Error("IndexNow key file is not reachable or does not match.");
}

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation, urlList }),
});

console.log(`IndexNow submitted ${urlList.length} sitemap URLs; HTTP ${response.status}.`);
if (!response.ok) process.exitCode = 1;
