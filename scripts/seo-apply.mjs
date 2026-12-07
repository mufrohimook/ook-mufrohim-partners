import { readFile, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(await readFile(path.join(root, 'seo.config.json'), 'utf8'));
const start = '<!-- seo:head:start -->';
const end = '<!-- seo:head:end -->';
const escapeHtml = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

function urlFor(file) {
  const base = config.siteUrl.replace(/\/$/, '');
  return file === 'index.html' ? `${base}/` : `${base}/${file}`;
}

function buildBlock(file, page) {
  const url = urlFor(file);
  const imagePath = config.ogImagePath && path.join(root, config.ogImagePath);
  let imageUrl = '';
  if (imagePath) imageUrl = `${config.siteUrl.replace(/\/$/, '')}/${config.ogImagePath.replace(/^\//, '')}`;
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}">`,
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:site_name" content="${escapeHtml(config.name)}">`,
    `<meta property="og:locale" content="${escapeHtml(config.locale)}">`,
    `<meta name="twitter:card" content="${imageUrl ? 'summary_large_image' : 'summary'}">`,
    `<meta name="twitter:title" content="${title}">`,
    `<meta name="twitter:description" content="${description}">`,
    `<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">`
  ];
  if (imageUrl && imagePath) tags.splice(9, 0,
    `<meta property="og:image" content="${imageUrl}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${escapeHtml(config.name)}">`,
    `<meta name="twitter:image" content="${imageUrl}">`
  );
  return `${start}\n${tags.join('\n')}\n${end}`;
}

for (const [file, page] of Object.entries(config.pages ?? {})) {
  const fullPath = path.join(root, file);
  await access(fullPath);
  if (!page.title || !page.description) throw new Error(`Missing title/description in config for ${file}`);
  const original = await readFile(fullPath, 'utf8');
  if (!/<head\b[^>]*>[\s\S]*?<\/head>/i.test(original)) throw new Error(`No head element in ${file}`);
  const updated = original.replace(/<head\b([^>]*)>([\s\S]*?)<\/head>/i, (_head, attrs, body) => {
    let clean = body.replace(/<!-- seo:head:start -->[\s\S]*?<!-- seo:head:end -->\s*/g, '');
    clean = clean.replace(/<title\b[^>]*>[\s\S]*?<\/title\s*>/gi, '');
    clean = clean.replace(/<meta\b[^>]*(?:name\s*=\s*["'](?:description|robots|twitter:[^"']+)["']|property\s*=\s*["']og:[^"']+["'])[^>]*>/gi, '');
    clean = clean.replace(/<link\b[^>]*rel\s*=\s*["']canonical["'][^>]*>/gi, '');
    return `<head${attrs}>${clean.trim()}\n${buildBlock(file, page)}\n</head>`;
  }).replace(/<html\b([^>]*)>/i, (_tag, attrs) => {
    const cleanAttrs = attrs.replace(/\s+lang\s*=\s*(["']).*?\1/i, '');
    return `<html${cleanAttrs} lang="${escapeHtml(config.language || 'id')}">`;
  });
  if (updated !== original) await writeFile(fullPath, updated);
}
console.log(`Applied SEO head metadata to ${Object.keys(config.pages ?? {}).length} configured pages.`);
