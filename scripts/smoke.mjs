const base = (process.env.BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
const origin = new URL(base).origin;
const failures = [];
const results = [];
const publicPaths = [
  "/", "/tentang", "/bidang-praktik", "/bidang-praktik/litigasi", "/bidang-praktik/corporate",
  "/bidang-praktik/debt-recovery", "/bidang-praktik/employment", "/bidang-praktik/intellectual-property",
  "/bidang-praktik/corporate-retainer", "/bidang-praktik/perceraian-hukum-keluarga", "/bidang-praktik/kredit-macet",
  "/bidang-praktik/lelang", "/glosarium", "/faq", "/profesional/ook-mufrohim", "/insight", "/kontak", "/kebijakan-privasi",
];
const titles = new Map();
const descriptions = new Map();
const htmlByPath = new Map();
const internalLinks = new Set();

async function get(path, options) {
  const response = await fetch(`${base}${path}`, options);
  results.push(`${response.status} ${path}${response.url && response.url !== `${base}${path}` ? ` → ${new URL(response.url).pathname}` : ""}`);
  return response;
}

function attr(html, tag, key, value) {
  const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return html.match(new RegExp(`<${tag}\\b(?=[^>]*\\b${key}=["']${escaped}["'])[^>]*\\bcontent=["']([^"']*)["']`, "i"))?.[1] || "";
}

for (const path of publicPaths) {
  try {
    const response = await get(path);
    if (!response.ok) { failures.push(`${path} returned HTTP ${response.status}`); continue; }
    const html = await response.text();
    htmlByPath.set(path, html);
    const title = html.match(/<title>([^<]*)<\/title>/i)?.[1] || "";
    const description = attr(html, "meta", "name", "description");
    const canonical = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i)?.[1] || "";
    const ogTitle = attr(html, "meta", "property", "og:title");
    const ogDescription = attr(html, "meta", "property", "og:description");
    const ogUrl = attr(html, "meta", "property", "og:url");
    const ogImage = attr(html, "meta", "property", "og:image");
    const h1Count = (html.match(/<h1\b/gi) || []).length;
    if (!title || !description || !canonical || !ogTitle || !ogDescription || !ogUrl || !ogImage) failures.push(`${path} is missing required metadata`);
    if (title.length > 60 || description.length < 120 || description.length > 155) failures.push(`${path} metadata length out of range (title ${title.length}, description ${description.length})`);
    const expectedCanonical = path === "/" ? "https://www.ookmufrohim.com" : `https://www.ookmufrohim.com${path}`;
    if (canonical !== expectedCanonical || ogUrl !== canonical) failures.push(`${path} canonical or og:url does not match the www canonical`);
    if (h1Count !== 1) failures.push(`${path} must have one H1, found ${h1Count}`);
    if (/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html)) failures.push(`${path} is noindex`);
    if (/\[(?:PERLU DATA|VERIFIKASI|KONFIRMASI)/i.test(html)) failures.push(`${path} contains an unresolved placeholder`);
    const lower = html.toLocaleLowerCase("id");
    for (const [term, regex] of [["winrate", /winrate/i], ["terbaik", /terbaik/i], ["nomor 1", /\bnomor\s+1\b(?!\s+tahun\s+\d{4})/i], ["nomor satu", /nomor\s+satu/i], ["pasti menang", /pasti\s+menang/i], ["dijamin", /dijamin/i], ["garansi", /garansi/i], ["termurah", /termurah/i], ["tarif", /\btarif\b/i], ["testimoni", /testimoni/i]]) if (regex.test(lower)) failures.push(`${path} contains prohibited term ${term}`);
    if (titles.has(title)) failures.push(`${path} duplicates title from ${titles.get(title)}`); else titles.set(title, path);
    if (descriptions.has(description)) failures.push(`${path} duplicates description from ${descriptions.get(description)}`); else descriptions.set(description, path);
    for (const match of html.matchAll(/<img\b([^>]*)>/gi)) if (!/\balt\s*=/.test(match[1])) failures.push(`${path} contains an image without alt`);
    const blocks = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    for (const [, raw] of blocks) { try { JSON.parse(raw); } catch { failures.push(`${path} has invalid JSON-LD`); } }
    for (const match of html.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)) {
      try { const url = new URL(match[1], `https://www.ookmufrohim.com${path}`); if (url.hostname === "www.ookmufrohim.com" && !url.pathname.startsWith("/api/")) internalLinks.add(url.pathname); } catch {}
    }
    results.push(`  metadata: title ${title.length}, description ${description.length}; H1 ${h1Count}; JSON-LD ${blocks.length}`);
  } catch (error) { failures.push(`${path}: ${error instanceof Error ? error.message : "request failed"}`); }
}

try {
  const sitemapResponse = await get("/sitemap.xml");
  const sitemapText = await sitemapResponse.text();
  const sitemapUrls = [...sitemapText.matchAll(/<loc>([^<]+)<\/loc>/gi)].map(([, loc]) => loc.trim());
  const sitemapPaths = sitemapUrls.map((url) => new URL(url).pathname);
  for (const path of publicPaths) if (!sitemapPaths.includes(path)) failures.push(`/sitemap.xml is missing ${path}`);
  for (const url of sitemapUrls) {
    const parsed = new URL(url);
    if (parsed.origin !== "https://www.ookmufrohim.com") failures.push(`noncanonical sitemap URL: ${url}`);
    if (/\/admin|\/api\/|perceraian$|retainer-lawyer$/.test(parsed.pathname)) failures.push(`private or alias URL in sitemap: ${url}`);
    const response = await get(parsed.pathname);
    if (!response.ok) failures.push(`sitemap URL ${parsed.pathname} returned HTTP ${response.status}`);
  }
} catch (error) { failures.push(`/sitemap.xml: ${error instanceof Error ? error.message : "request failed"}`); }

for (const path of internalLinks) {
  if (publicPaths.includes(path) || path.startsWith("/#") || path === "/") continue;
  if (path.startsWith("/admin") || path.startsWith("/api/")) continue;
  try { const response = await get(path); if (!response.ok) failures.push(`internal link ${path} returned HTTP ${response.status}`); }
  catch (error) { failures.push(`internal link ${path}: ${error instanceof Error ? error.message : "request failed"}`); }
}

for (const [alias, destination] of [["/bidang-praktik/perceraian", "/bidang-praktik/perceraian-hukum-keluarga"], ["/bidang-praktik/retainer-lawyer", "/bidang-praktik/corporate-retainer"]]) {
  const response = await get(alias, { redirect: "manual" });
  const location = response.headers.get("location") || "";
  if (![301, 308].includes(response.status) || !location.endsWith(destination)) failures.push(`${alias} should permanently redirect to ${destination}`);
}

const robots = await get("/robots.txt");
if (!/^Sitemap:\s*https:\/\/www\.ookmufrohim\.com\/sitemap\.xml\s*$/mi.test(await robots.text())) failures.push("robots.txt has no canonical Sitemap directive");
const llms = await get("/llms.txt");
if (!llms.ok) failures.push("/llms.txt is unavailable");
const llmsText = await llms.text();
if (/\/bidang-praktik\/(?:perceraian|retainer-lawyer)(?:\s|\)|$)/i.test(llmsText)) failures.push("llms.txt contains an alias service URL");

console.log(`Smoke target: ${base} (${origin})`);
for (const result of results) console.log(result);
if (failures.length) { console.error("Smoke failures:"); for (const failure of failures) console.error(`- ${failure}`); process.exitCode = 1; }
else console.log(`Smoke passed: ${publicPaths.length} public routes, metadata uniqueness, JSON-LD, sitemap, robots, llms, internal links, and permanent aliases verified.`);
