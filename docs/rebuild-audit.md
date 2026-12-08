# Audit sebelum rebuild Next.js

## Repo dan deployment

- Stack lokal sebelum rebuild: HTML/CSS/JavaScript statis, `vercel.json`, tanpa Next.js atau App Router.
- Branch lokal sebelum rebuild: `seo-geo-optimization`; perubahan lokal untuk logo, SEO, Insight, login dan Supabase masih belum di-commit. Branch baru `codex/nextjs-rebuild` dibuat tanpa membuang perubahan tersebut.
- Produksi diverifikasi pada `https://www.ookmufrohim.com/`: halaman tampil dengan headline `Counsel You Can Trust.`. Deployment Vercel produksi saat audit adalah commit `67a5f1e` pada repo `mufrohimook/ook-mufrohim-partner`, branch `main`.
- Draft Supabase/Auth/Insight berada di repo lokal, belum ada URL/kunci Supabase dan belum terhubung ke backend yang aktif. Logo `assets/omp-mark.svg` juga masih aset draft lokal saat audit. Tidak ditemukan nilai service-role key di repo.

## URL sumber lama

| Sumber | URL lama | SEO saat audit | JSON-LD | Rencana URL Next |
| --- | --- | --- | ---: | --- |
| Beranda | `/index.html` | title 41 karakter; description 144 karakter; canonical `/index.html`; OG/Twitter | 2 blok | `/` (301) |
| Tentang | `/tentang.html` | title 45; description 152; canonical; OG/Twitter | 5 blok | `/tentang` (301) |
| Layanan | `/layanan.html` | title 39; description 148; canonical; OG/Twitter | 3 blok | `/bidang-praktik` (301) |
| Artikel | `/artikel.html` | title 39; description 142; canonical; OG/Twitter | 3 blok | `/insight` (301) |
| Konsultasi | `/konsultasi.html` | title 42; description 152; canonical; OG/Twitter | 3 blok | `/kontak` (301) |
| Litigasi | `/litigasi.html` | title 47; description 142; canonical; OG/Twitter | 4 blok | `/bidang-praktik/litigasi` (301) |
| Corporate | `/corporate.html` | title 41; description 139; canonical; OG/Twitter | 4 blok | `/bidang-praktik/corporate` (301) |
| Debt recovery | `/debt-recovery.html` | title 39; description 143; canonical; OG/Twitter | 4 blok | `/bidang-praktik/debt-recovery` (301) |
| Draft Insight | `/insight.html` | title 42; description 146; canonical; OG/Twitter | 3 blok | `/insight` (301) |

Sitemap statis sebelum rebuild memuat sembilan URL di atas. `robots.txt`, `sitemap.xml`, `llms.txt` sudah ada. Root `index.html` versi lokal memakai metadata dan structured data yang dibuat generator SEO. Dokumen admin dan invoice ber-noindex dan tidak masuk sitemap.

## Catatan kebijakan data

- Tidak ada data alamat jalan, telepon, WhatsApp, email, statistik perkara, testimoni, kredensial atau tahun praktik yang ditambahkan tanpa sumber.
- Akun Supabase belum tersedia. Admin harus tetap nonaktif pada preview tanpa environment variables. Form konsultasi membutuhkan Turnstile, Supabase, review kebijakan privasi, dan persetujuan pengelola sebelum dapat menerima data.
- Belum ada artikel insight yang diketahui telah ditinjau dan disetujui advokat; halaman Insight perlu memperlihatkan empty state, bukan artikel contoh.
