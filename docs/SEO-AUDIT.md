# Audit SEO/GEO

Tanggal audit: 10 Desember 2026. Branch: `seo/geo-maksimal`.

## Kondisi awal

- Aplikasi menggunakan Next.js App Router dengan metadata, JSON-LD, sitemap, dan robots route yang sudah tersedia.
- Route publik utama: `/`, `/tentang`, `/bidang-praktik`, `/insight`, `/kontak`, serta detail praktik lama.
- Halaman admin berada di luar sitemap dan dilindungi middleware/login.
- Data NAP yang tersedia: Jl Kedondong No 22, Jagakarsa, Jakarta Selatan, DKI Jakarta; Pringsewu, Lampung; email `mufrohimook@gmail.com`; WhatsApp `0859 2827 391`; Senin–Jumat 09.00–18.00 WIB.
- Nilai kode pos dan koordinat belum tersedia dan tidak ditambahkan.

## Perbaikan

Metadata canonical dan JSON-LD dipertahankan pada route lama. Empat halaman layanan baru dan `/glosarium` ditambahkan ke sitemap, dengan FAQ terlihat dan schema yang sesuai. `/admin` dan `/api` tetap dikecualikan dari crawling.

## Verifikasi yang belum dapat dijalankan otomatis

Lighthouse mobile dan perbandingan screenshot Playwright memerlukan browser runner yang tidak tersedia di lingkungan sesi ini. Dokumen visual baseline dan prosedur verifikasi disediakan di `docs/VISUAL-DIFF.md`; jalankan `npx playwright` di mesin pengembangan untuk menghasilkan screenshot.

## Quality gate sesi ini

- `pnpm typecheck`: lulus.
- `pnpm lint`: lulus tanpa error.
- `pnpm build`: lulus; route baru `/glosarium` dan empat route layanan terbangun.
- `BASE_URL=http://127.0.0.1:3000 node scripts/smoke.mjs`: lulus; route publik, robots, sitemap, aset, canonical, H1, JSON-LD, dan placeholder diperiksa.
- Visual diff dan Lighthouse: belum terverifikasi karena browser runner tidak tersedia; tidak ada klaim skor.
