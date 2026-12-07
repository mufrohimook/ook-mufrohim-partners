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
