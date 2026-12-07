import { readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(await readFile(path.join(root, 'seo.config.json'), 'utf8'));
const base = config.siteUrl.replace(/\/$/, '');
const escapeXml = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const urls = [];
for (const file of Object.keys(config.pages || {})) {
  const full = path.join(root, file);
  const html = await readFile(full, 'utf8');
  if (/name="robots"\s+content="[^"]*noindex/i.test(html)) continue;
  const modified = execFileSync('git', ['log', '-1', '--format=%cI', '--', file], { cwd: root, encoding: 'utf8' }).trim();
  const lastmod = modified || (await stat(full)).mtime.toISOString();
  urls.push({ loc: `${base}/${file}`, lastmod });
}
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(({loc,lastmod}) => `  <url><loc>${escapeXml(loc)}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`;
const target = path.join(root, 'sitemap.xml');
if ((await readFile(target, 'utf8').catch(() => '')) !== xml) await writeFile(target, xml);
console.log(`Generated sitemap.xml with ${urls.length} URLs.`);
