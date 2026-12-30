const { requireConfig, supabase } = require('../lib/supabase-server');

const esc = value => String(value || '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
function renderMarkdown(source) {
  return String(source || '').split(/\r?\n/).map(line => {
    const safe = esc(line).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
    if (/^### /.test(line)) return `<h3>${safe.slice(4)}</h3>`;
    if (/^## /.test(line)) return `<h2>${safe.slice(3)}</h2>`;
    if (/^# /.test(line)) return `<h2>${safe.slice(2)}</h2>`;
    if (/^- /.test(line)) return `<p>• ${safe.slice(2)}</p>`;
    return line.trim() ? `<p>${safe}</p>` : '';
  }).join('\n');
}

module.exports = async function handler(req, res) {
  if (!requireConfig(res)) return res.status(503).send('Insight is not configured.');
  const slug = String(req.query?.slug || new URL(req.url, 'https://local.invalid').searchParams.get('slug') || '').toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return res.status(404).send('Insight tidak ditemukan.');
  const response = await supabase(`/rest/v1/insights?select=slug,title,description,content_markdown,author_name,published_at&status=eq.published&slug=eq.${encodeURIComponent(slug)}&limit=1`);
  if (!response.ok) return res.status(503).send('Insight belum dapat dimuat.');
  const [post] = await response.json();
  if (!post) return res.status(404).send('Insight tidak ditemukan.');
  const canonical = `https://www.ookmufrohim.com/insight/${encodeURIComponent(post.slug)}`;
  const date = post.published_at ? `<time datetime="${esc(post.published_at)}">${esc(new Date(post.published_at).toLocaleDateString('id-ID'))}</time>` : '';
  const author = post.author_name ? `<p class="byline">${esc(post.author_name)}</p>` : '';
  const articleSchema = { '@context':'https://schema.org','@type':'Article',headline:post.title,description:post.description,publisher:{'@type':'Organization',name:'OOK MUFROHIM & PARTNERS'},mainEntityOfPage:canonical,...(post.published_at?{datePublished:post.published_at}:{}),...(post.author_name?{author:{'@type':'Person',name:post.author_name}}:{}) };
  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(post.title)} | OOK MUFROHIM &amp; PARTNERS</title><meta name="description" content="${esc(post.description)}"><link rel="canonical" href="${canonical}"><meta property="og:title" content="${esc(post.title)}"><meta property="og:description" content="${esc(post.description)}"><meta property="og:type" content="article"><meta property="og:url" content="${canonical}"><meta property="og:site_name" content="OOK MUFROHIM &amp; PARTNERS"><meta property="og:locale" content="id_ID"><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/insight.css"><script type="application/ld+json">${JSON.stringify(articleSchema)}</script></head><body><a class="skip" href="#main">Lewati ke konten</a><header class="header"><div class="container"><a class="brand" href="/index.html"><span class="mark">OMP</span>OOK MUFROHIM <em>&amp;</em> PARTNERS</a><nav class="nav"><a href="/index.html">Beranda</a><a href="/tentang.html">Tentang</a><a href="/layanan.html">Layanan</a><a class="active" href="/insight.html">Insight</a><a href="/artikel.html">Artikel</a><a class="nav-button" href="/konsultasi.html">Konsultasi</a></nav></div></header><main id="main"><section class="page-hero"><div class="container"><p class="eyebrow">INSIGHT HUKUM</p><h1>${esc(post.title)}</h1>${date}${author}</div></section><article class="section"><div class="container prose">${renderMarkdown(post.content_markdown)}<p class="form-note">Informasi umum, bukan nasihat hukum untuk keadaan tertentu.</p><a href="/insight.html">← Kembali ke Insight</a></div></article></main><footer class="footer"><div class="container"><div class="copyright">© 2026 OOK MUFROHIM &amp; PARTNERS.</div></div></footer></body></html>`;
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.setHeader('Cache-Control','public, s-maxage=60, stale-while-revalidate=300');
  return res.status(200).send(html);
};
