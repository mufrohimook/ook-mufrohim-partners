# SEO / GEO implementation report

## Kondisi Awal

Situs merupakan HTML statis murni, tanpa generator/build pipeline; hosting Vercel terdeteksi melalui `vercel.json`. Branch kerja: `seo-geo-optimization`. Pemeriksaan awal tidak menemukan pola kredensial/rahasia pada berkas konfigurasi yang diperiksa.

| Halaman | Kondisi awal | Catatan |
|---|---|---|
| `/` | Title dan description ada; canonical/og:url `example.com`; og:title berbeda; LegalService lama | 1 H1; lang id; tanpa gambar konten |
| `/tentang.html` | Title/description ada; canonical `example.com`; OG parsial | 1 H1; tanpa JSON-LD |
| `/layanan.html` | Title/description ada; canonical `example.com`; OG parsial | 1 H1; tanpa JSON-LD |
| `/artikel.html` | Title/description ada; canonical `example.com`; OG parsial; Blog JSON-LD lama | 1 H1; tautan artikel menuju satu template umum |
| `/konsultasi.html` | Title/description ada; canonical `example.com`; ContactPage JSON-LD lama | Form berlabel; formulir demo tidak mengirim data |
| `/litigasi.html` | Title/description ada; canonical `example.com`; OG parsial | 1 H1; tanpa JSON-LD |
| `/corporate.html` | Title/description ada; canonical `example.com`; OG parsial | 1 H1; tanpa JSON-LD |
| `/debt-recovery.html` | Title/description ada; canonical `example.com`; OG parsial | 1 H1; tanpa JSON-LD |
| `/management.html` | noindex; dashboard internal | Tidak masuk sitemap publik |
| `/invoice.html` | Dokumen invoice dinamis | Tidak masuk sitemap publik |

Semua halaman utama memakai `lang="id"`; halaman layanan/artikel/konsultasi tidak semuanya memiliki `main id="main"` atau skip-link. File publik memakai path `.html` yang dipertahankan. `robots.txt` dan sitemap awal menggunakan `example.com`. Tidak ditemukan berkas gambar raster; favicon SVG tersedia. Audit tautan lengkap, Core Web Vitals, redirect live dan indexing eksternal belum dilakukan.

## Ringkasan eksekutif

Fondasi situs statis dapat ditingkatkan tanpa perubahan arsitektur. Perbaikan mencakup metadata, canonical, schema yang bersumber dari konten tersedia, robots, sitemap, dan panduan operasional. Tidak ada alamat jalan, telepon, email, profil sosial, atau kredensial advokat yang ditambahkan dari asumsi. Tidak ada deploy/push.

## Tabel kondisi akhir

Lihat berkas HTML; metadata dan JSON-LD dihasilkan memakai `scripts/seo-apply.mjs`. Sitemap hanya memuat delapan halaman publik.

## Validasi

Jalankan `node scripts/seo-check.mjs`. Hasil terakhir dicatat di akhir laporan setelah eksekusi.

## Batasan

Tidak membuat og-image raster tanpa alat yang dapat menghasilkan aset beridentitas dengan aman; kebutuhan dicatat di TODO. `llms.txt` eksperimental, tidak menjamin visibilitas chatbot. Robots adalah arahan crawler, bukan kontrol akses. Metadata tidak menjamin indeks atau kutipan AI.

## Sesi metadata head (lanjutan)

- Skrip `scripts/seo-apply.mjs` membaca `seo.config.json`, menerapkan marker head ke 8 halaman yang terdaftar pada `pages`, dan menjaga sisa head (favicon, CSS, script, JSON-LD) tetap di luar marker.
- Hasil idempotensi nyata: hash `git diff` sebelum eksekusi terakhir `5eabcc66c6bf454c070f78e93c7f661f134b13a36224db062421059d20e206aa`; sesudah `5eabcc66c6bf454c070f78e93c7f661f134b13a36224db062421059d20e206aa`; sama (`True`). Skrip telah dijalankan berulang kali.
- Panjang description per halaman: index 140; tentang 148; layanan 144; artikel 142; konsultasi 148; litigasi 142; corporate 139; debt-recovery 143 karakter.
- Semua title tercatat dari config: 46, 45, 39, 39, 42, 47, 41, dan 39 karakter (urutan sesuai daftar di atas).
- Canonical yang dihasilkan: `https://www.ookmufrohim.com/` untuk index, dan domain yang sama diikuti nama file `.html` untuk tujuh halaman lain.
- Pemeriksaan `rg "example.com"` untuk HTML masih menemukan nilai di tiga blok JSON-LD lama (beranda, artikel, konsultasi). JSON-LD berada di luar lingkup sesi metadata yang diminta; tidak diubah. Karena itu syarat penghapusan seluruh kemunculan di HTML belum tercapai.
- OG image tidak ditambahkan karena `ogImagePath` kosong dan belum ada aset OG. OG type `website` untuk semua halaman, termasuk artikel.html yang merupakan daftar/template, bukan artikel individual.
- `node scripts/seo-apply.mjs` (dua kali): `Applied SEO head metadata to 8 configured pages.`
- `git diff --stat`: 9 files changed, 146 insertions(+), 8 deletions(-) sebelum laporan sesi ini diperbarui.
- Tidak ada perubahan tampilan; pemeriksaan diff menunjukkan hanya atribut `lang` dan isi `<head>` berubah pada delapan halaman. Tidak dilakukan screenshot/browser visual compare.

## Sesi JSON-LD, tautan, semantik (2026-12-07)

Data JSON-LD lama: tiga blok berisi hanya `Blog`/`ContactPage`/`LegalService`, nama firm dan URL placeholder `example.com`; tidak ada telepon atau email. Di halaman Tentang, nama Ook Mufrohim dan jabatan Managing Partner telah tersedia di konten/config dan dipakai untuk Person. Blok lama dihapus, dikelola dalam marker `seo:jsonld` oleh skrip. Artikel individual tidak ada, sehingga Article tidak dibuat.

Output pemeriksaan yang dijalankan:

```text
Applied SEO head metadata to 8 configured pages.
Applied SEO head metadata to 8 configured pages.
repeat hash equal: True
index.html: 2 blocks
tentang.html: 5 blocks
layanan.html: 3 blocks
artikel.html: 3 blocks
konsultasi.html: 3 blocks
litigasi.html: 4 blocks
corporate.html: 4 blocks
debt-recovery.html: 4 blocks
artikel.html h1=1 images_missing_alt=0 main_id=True
corporate.html h1=1 images_missing_alt=0 main_id=True
debt-recovery.html h1=1 images_missing_alt=0 main_id=True
index.html h1=1 images_missing_alt=0 main_id=True
konsultasi.html h1=1 images_missing_alt=0 main_id=True
layanan.html h1=1 images_missing_alt=0 main_id=True
litigasi.html h1=1 images_missing_alt=0 main_id=True
tentang.html h1=1 images_missing_alt=0 main_id=True
```

`example.com` search returned no matches in the eight public HTML files. `href="index.html"` likewise returned no matches there; the `index.html` filename remains in the sitemap/config and out-of-scope internal pages, intentionally. No broken local HTML links were identified in the eight public pages during this focused pass. ImageMagick and Pillow were unavailable, and no raster OG image exists; no image was fabricated or referenced. There are no content images needing alt text. Main landmarks are present; `main` receives `id="main"` when absent. Existing skip links are preserved. The consultation form labels and names were already associated; the name field uses browser-default text type and autocomplete. No form flow or sensitive fields were changed. Heading audit found one H1 per page, but article-list H3 headings follow the H1 without an H2; left unchanged to avoid possible visual changes.

Only head/schema markers, public root links, and missing main IDs were modified; no CSS/design/copy changes or deploy occurred.

## Sesi akhir: URL, crawl, operasional, validasi

**Temuan Vercel:** `vercel.json` berisi rewrite `/` → `/management.html` dan tidak berisi `cleanUrls`, `trailingSlash`, redirect, atau header. Karena root akan menyajikan dashboard noindex, saya tidak mengubah `vercel.json`; URL beranda SEO diselaraskan ke `/index.html`. Perlu keputusan manual pemilik untuk memperbaiki route root. File sitemap/robots/llms tidak tertimpa rewrite spesifik `/`.

**Berkas tahap akhir:** dibuat `scripts/sitemap.mjs`, `scripts/indexnow.mjs`, `scripts/seo-check.mjs`, `docs/redirects.md`, `llms.txt`, `package.json`, dan key file IndexNow; diperbarui robots, sitemap, `scripts/seo-apply.mjs`, halaman publik, serta TODO. Tidak ada paket tambahan.

**Output pemeriksaan aktual:**

```text
Applied SEO head metadata to 8 configured pages.
Generated sitemap.xml with 8 URLs.
Applied SEO head metadata to 8 configured pages.
Generated sitemap.xml with 8 URLs.
idempotent=True
SEO check passed: 8 pages, 8 sitemap URLs, metadata/JSON-LD/links checked.
```

`npm run seo:check` tidak dapat dijalankan karena executable `npm` tidak tersedia di PATH (Node tersedia); `node scripts/seo-check.mjs` yang menjadi target script npm berhasil. Command line yang dicoba:

```text
npm: The term 'npm' is not recognized as a name of a cmdlet, function, script file, or executable program.
```

**Performa:** tidak ada host font eksternal atau elemen gambar pada delapan halaman; tidak menambahkan preconnect, width/height, lazy loading. Script `script.js` diubah ke `defer`, yang tidak mengubah gaya. Tidak tersedia alat screenshot; tidak ada visual compare.

**Belum diverifikasi:** redirect empat varian URL live dan apakah versi www benar-benar primary di Vercel; contoh panduan tidak diterapkan. IndexNow hanya dry-run default dan tidak dikirim. Tidak ada jaminan indeks, ranking, atau kutipan chatbot. `llms.txt` bukan standar wajib yang dikonfirmasi penyedia besar. Halaman Artikel masih template contoh. WAF/CDN dan kinerja lapangan memerlukan akses log/alat setelah deploy.

**Commits sesi:**
- `seo: add robots, sitemap, llms.txt`
- `seo: add indexnow script`
- `docs: vercel redirect guide`
- `perf: safe non-visual optimizations`
- `seo: add seo-check validation`
- `docs: final seo report`
