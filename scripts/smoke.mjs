const base = (process.env.BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
const failures = [];
const results = [];

async function request(path, { admin = false } = {}) {
  const response = await fetch(`${base}${path}`, { redirect: admin ? "manual" : "follow" });
  results.push(`${response.status} ${path}${response.url && response.url !== `${base}${path}` ? ` → ${new URL(response.url).pathname}` : ""}`);
  return response;
}

const publicPaths = ["/", "/tentang", "/bidang-praktik", "/bidang-praktik/kredit-macet", "/bidang-praktik/lelang", "/bidang-praktik/perceraian", "/bidang-praktik/retainer-lawyer", "/glosarium", "/insight", "/kontak", "/kebijakan-privasi"];
for (const path of publicPaths) {
  try {
    const response = await request(path);
    if (!response.ok) {
      failures.push(`${path} returned HTTP ${response.status}`);
      continue;
    }
    const html = await response.text();
    if (/\[(?:VERIFIKASI|PERLU DATA)/i.test(html)) failures.push(`${path} contains an unresolved public placeholder`);
    if (!/<title>[^<]+<\/title>/i.test(html)) failures.push(`${path} has no title`);
    if ((html.match(/<h1\b/gi) || []).length !== 1) failures.push(`${path} must contain exactly one H1`);
    if (!/<link\b[^>]*rel=["']canonical["'][^>]*href=["'][^"']+/i.test(html)) failures.push(`${path} has no canonical`);
    if (/name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html)) failures.push(`${path} has noindex`);
    if (path === "/") {
      const blocks = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
      if (!blocks.length) failures.push("/ has no JSON-LD");
      for (const [, block] of blocks) {
        try { JSON.parse(block); } catch { failures.push("/ contains invalid JSON-LD"); }
      }
      if (!/FAQPage/.test(html)) failures.push("/ has no FAQPage structured data");
    }
  } catch (error) {
    failures.push(`${path}: ${error instanceof Error ? error.message : "request failed"}`);
  }
}

try {
  const sitemapResponse = await request("/sitemap.xml");
  const sitemapText = await sitemapResponse.text();
  const sitemapPaths = [...sitemapText.matchAll(/<loc>([^<]+)<\/loc>/gi)].map(([, loc]) => new URL(loc).pathname);
  for (const path of publicPaths) if (!sitemapPaths.includes(path)) failures.push(`/sitemap.xml is missing ${path}`);
} catch (error) { failures.push(`/sitemap.xml validation: ${error instanceof Error ? error.message : "request failed"}`); }

for (const path of ["/robots.txt", "/sitemap.xml", "/icon-om.png", "/opengraph-image"]) {
  try {
    const response = await request(path);
    if (!response.ok) failures.push(`${path} returned HTTP ${response.status}`);
  } catch (error) {
    failures.push(`${path}: ${error instanceof Error ? error.message : "request failed"}`);
  }
}

try {
  const admin = await request("/admin", { admin: true });
  if ([301, 302, 303, 307, 308].includes(admin.status)) {
    const location = admin.headers.get("location") || "";
    if (!/login|sso|auth/i.test(location)) failures.push(`/admin redirected to an unexpected location (${admin.status})`);
  } else if (admin.ok) {
    const html = await admin.text();
    if (!/login|masuk/i.test(html)) failures.push("/admin returned 200 without an obvious login gate");
  } else if (![401, 403].includes(admin.status)) failures.push(`/admin returned unexpected HTTP ${admin.status}`);
} catch (error) {
  failures.push(`/admin: ${error instanceof Error ? error.message : "request failed"}`);
}

console.log(`Smoke target: ${base}`);
for (const result of results) console.log(result);
if (failures.length) {
  console.error("Smoke failures:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log("Smoke checks passed. Browser console, visual layout, and authenticated CMS flows require separate browser/manual verification.");
}
