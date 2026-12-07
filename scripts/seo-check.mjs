import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(await readFile(path.join(root, 'seo.config.json'), 'utf8'));
const errors = [];
const fail = (file, message) => errors.push(`${file}: ${message}`);
const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const titles = new Map(), descriptions = new Map();
const publicFiles = Object.keys(config.pages || {});

for (const file of publicFiles) {
  const html = await readFile(path.join(root, file), 'utf8');
  const one = pattern => html.match(pattern)?.[1] || '';
  const title = one(/<title>(.*?)<\/title>/i);
  const description = one(/<meta name="description" content="([^"]*)"/i);
  const canonical = one(/<link rel="canonical" href="([^"]*)"/i);
  const ogTitle = one(/<meta property="og:title" content="([^"]*)"/i);
  const ogDescription = one(/<meta property="og:description" content="([^"]*)"/i);
  const ogUrl = one(/<meta property="og:url" content="([^"]*)"/i);
  for (const [label, value] of Object.entries({title, description, canonical, 'og:title':ogTitle, 'og:description':ogDescription, 'og:url':ogUrl})) if (!value) fail(file, `missing ${label}`);
  const expected = `${config.siteUrl.replace(/\/$/, '')}/${file}`;
  if (canonical !== expected || ogUrl !== expected || /example\.com/i.test(canonical + ogUrl)) fail(file, 'canonical/og:url does not match expected site URL');
  if (title.length > 60 || description.length < 120 || description.length > 155) fail(file, 'title/description length out of range');
  for (const [map, value, label] of [[titles,title,'title'],[descriptions,description,'description']]) { if (map.has(value)) fail(file, `duplicate ${label} with ${map.get(value)}`); else map.set(value,file); }
  if ((html.match(/<h1\b/gi)||[]).length !== 1) fail(file, 'H1 count is not one');
  if ([...html.matchAll(/<img\b([^>]*)>/gi)].some(m => !/\balt\s*=/.test(m[1]))) fail(file, 'image missing alt');
  for (const m of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { const data=JSON.parse(m[1]); if (!data || (typeof data==='object' && !Object.keys(data).length) || JSON.stringify(data).match(/"(?:"|TODO|\{\{|example\.com)/i)) fail(file,'JSON-LD empty or placeholder'); }
    catch { fail(file,'invalid JSON-LD'); }
  }
  for (const m of html.matchAll(/<a\b[^>]*\bhref="([^"#?]+\.html)(?:#[^"]*)?"[^>]*>/gi)) {
    const href=m[1];
    if (/^https?:\/\//i.test(href)) continue;
    const target=path.join(root,href.replace(/^\//,''));
    try { await access(target); } catch { fail(file,`internal HTML link missing: ${href}`); }
  }
}
const sitemap=await readFile(path.join(root,'sitemap.xml'),'utf8');
const sitemapUrls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
for (const file of publicFiles) if (!sitemapUrls.includes(`${config.siteUrl.replace(/\/$/,'')}/${file}`)) fail('sitemap.xml',`public page absent: ${file}`);
for (const url of sitemapUrls) { const file=url.split('/').at(-1); try { await access(path.join(root,file)); } catch { fail('sitemap.xml',`URL has no file: ${url}`); } }
if (!/^Sitemap:\s*https:\/\//mi.test(await readFile(path.join(root,'robots.txt'),'utf8'))) fail('robots.txt','missing Sitemap directive');
if (/TODO|\[DATA|\{\{|example\.com/i.test(await readFile(path.join(root,'llms.txt'),'utf8'))) fail('llms.txt','contains placeholder');
if (errors.length) { console.error(errors.join('\n')); process.exitCode=1; }
else console.log(`SEO check passed: ${publicFiles.length} pages, ${sitemapUrls.length} sitemap URLs, metadata/JSON-LD/links checked.`);
