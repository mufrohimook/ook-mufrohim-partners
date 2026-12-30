import { readFile, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(await readFile(path.join(root, 'seo.config.json'), 'utf8'));
const start = '<!-- seo:head:start -->';
const end = '<!-- seo:head:end -->';
const escapeHtml = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const siteBase = config.siteUrl.replace(/\/$/, '');

function urlFor(file) {
  const base = config.siteUrl.replace(/\/$/, '');
  return `${base}/${file}`;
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

function jsonLdFor(file, page) {
  const orgId = `${siteBase}/#organization`;
  const siteId = `${siteBase}/#website`;
  const graph = [{
    '@context': 'https://schema.org', '@type': ['LegalService', 'Organization'], '@id': orgId,
    name: config.name, url: `${siteBase}/index.html`, description: config.description,
    areaServed: 'Indonesia',
    knowsAbout: (config.practiceAreas || []).map(area => area.name),
    ...(config.logoPath && { logo: `${siteBase}/${config.logoPath.replace(/^\//, '')}` }),
    ...(config.telephone && { telephone: config.telephone }), ...(config.email && { email: config.email }),
    ...((config.address?.streetAddress || config.address?.addressLocality || config.address?.addressCountry) && {
      address: { '@type': 'PostalAddress', ...(config.address.streetAddress && { streetAddress: config.address.streetAddress }),
        ...(config.address.addressLocality && { addressLocality: config.address.addressLocality }),
        ...(config.address.addressRegion && { addressRegion: config.address.addressRegion }),
        ...(config.address.postalCode && { postalCode: config.address.postalCode }),
        ...(config.address.addressCountry && { addressCountry: config.address.addressCountry }) }
    }),
    ...(config.openingHours && { openingHours: config.openingHours }),
    ...(config.foundingYear && { foundingDate: `${config.foundingYear}` }),
    ...(config.sameAs?.length && { sameAs: config.sameAs })
  }, { '@context': 'https://schema.org', '@type': 'WebSite', '@id': siteId, name: config.name, url: `${siteBase}/index.html`, inLanguage: 'id', publisher: { '@id': orgId } }];
  if (file !== 'index.html') {
    const crumbs = [{ name: 'Beranda', item: `${siteBase}/index.html` }];
    if (['litigasi.html', 'corporate.html', 'debt-recovery.html'].includes(file)) crumbs.push({ name: 'Layanan', item: `${siteBase}/layanan.html` });
    crumbs.push({ name: page.title.split(' | ')[0], item: urlFor(file) });
    graph.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: item.item })) });
  }
  const practice = (config.practiceAreas || []).find(area => area.url === file);
  if (practice) graph.push({ '@context': 'https://schema.org', '@type': 'Service', name: practice.name, description: practice.description, provider: { '@id': orgId }, areaServed: 'Indonesia' });
  if (file === 'tentang.html') {
    graph.push({ '@context': 'https://schema.org', '@type': 'AboutPage', name: page.title, url: urlFor(file), about: { '@id': orgId } });
    for (const person of config.attorneys || []) if (person.name) graph.push({ '@context': 'https://schema.org', '@type': 'Person', name: person.name, ...(person.jobTitle && { jobTitle: person.jobTitle }), ...(person.memberOf && { memberOf: person.memberOf }), ...(person.alumniOf && { alumniOf: person.alumniOf }), ...(person.sameAs?.length && { sameAs: person.sameAs }), ...(person.url && { url: person.url }), worksFor: { '@id': orgId } });
  }
  return graph.map(value => `<script type="application/ld+json">${JSON.stringify(value)}</script>`).join('\n');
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
    clean = clean.replace(/<!-- seo:jsonld:start -->[\s\S]*?<!-- seo:jsonld:end -->\s*/g, '');
    clean = clean.replace(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script\s*>/gi, '');
    return `<head${attrs}>${clean.trim()}\n${buildBlock(file, page)}\n<!-- seo:jsonld:start -->\n${jsonLdFor(file, page)}\n<!-- seo:jsonld:end -->\n</head>`;
  }).replace(/<html\b([^>]*)>/i, (_tag, attrs) => {
    const cleanAttrs = attrs.replace(/\s+lang\s*=\s*(["']).*?\1/i, '');
    return `<html${cleanAttrs} lang="${escapeHtml(config.language || 'id')}">`;
  }).replace(/<main\b(?![^>]*\bid\s*=)([^>]*)>/i, '<main id="main"$1>')
    .replace(/href=(['"])index\.html\1/gi, 'href="/index.html"')
    .replace(/href=(['"])\/(?!index\.html)\1/gi, 'href="/index.html"')
    .replace(/href="\/index\.html""/gi, 'href="/index.html"')
    .replace(/<script src="script\.js"><\/script>/g, '<script src="script.js" defer></script>')
    .replace('<input id="name" name="name" required autocomplete="name">', '<input id="name" name="name" type="text" required autocomplete="name">');
  const withInsightNav = /href=["']insight\.html["']/.test(updated) ? updated : updated.replace(/(<a(?: class="[^"]*")? href="artikel\.html">Artikel<\/a>)/, '<a href="insight.html">Insight</a>$1');
  const withLogo = withInsightNav.replace('<span class="mark">OMP</span>', '<img class="brand-mark" src="assets/omp-mark.svg" alt="">');
  if (withLogo !== original) await writeFile(fullPath, withLogo);
}
console.log(`Applied SEO head metadata to ${Object.keys(config.pages ?? {}).length} configured pages.`);
