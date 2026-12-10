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

## Verifikasi Preview

Preview yang diuji: `https://ook-mufrohim-partner-jc0dsn1gd-mufrohimook.vercel.app` (deployment `dpl_b692BJJzZURVxoEq8ZEbbQRAvoFQ`, Ready, Preview). Semua 17 rute publik yang diuji berstatus HTTP 200, memiliki satu H1, canonical dan `og:url` ke domain www, serta title/description unik. Panjang title 35–60 karakter dan description 111–152 karakter pada hasil HTML.

`robots.txt` mengizinkan crawler dan mencantumkan `Sitemap: https://www.ookmufrohim.com/sitemap.xml`, serta melarang `/admin` dan `/api/`. `sitemap.xml` berisi 17 URL https://www.ookmufrohim.com tanpa `/admin`, `/api`, atau draf. `llms.txt` dapat dibaca dan berisi ringkasan serta tautan halaman utama. `/admin` mengirim meta `noindex, nofollow` dan tidak masuk sitemap. Header `X-Robots-Tag: noindex, nofollow, noarchive` pada Preview berasal dari perlindungan Preview Vercel; ini harus dipastikan tidak diterapkan pada domain Production.

Ekstraksi JSON-LD pada semua rute menghasilkan JSON valid. Jumlah blok: beranda 4; Tentang/Bidang Praktik/Insight/Kontak 4; halaman praktik lama 5; empat layanan baru 6; Glosarium 5; Kebijakan Privasi 3. Catatan semantik: data organisasi (alamat, email, WhatsApp, jam kerja) juga tampil di footer; format telepon internasional dan jam `Mo-Fr` adalah normalisasi schema dari teks footer. `Attorney` dan breadcrumb dihasilkan global/terstruktur sementara nama orang atau breadcrumb tidak selalu tampil di setiap rute; ini dicatat sebagai review schema, bukan klaim bahwa validator visual telah lulus.

Redirect apex terverifikasi dengan `curl -I https://ookmufrohim.com/`: `308 Permanent Redirect` satu lompatan ke `https://www.ookmufrohim.com/`. Pemeriksaan tautan internal menghasilkan 0 tautan rusak.

## Quality gate sesi ini

- `pnpm typecheck`: lulus.
- `pnpm lint`: lulus tanpa error.
- `pnpm build`: lulus; route baru `/glosarium` dan empat route layanan terbangun.
- `BASE_URL=http://127.0.0.1:3000 node scripts/smoke.mjs`: lulus; route publik, robots, sitemap, aset, canonical, H1, JSON-LD, dan placeholder diperiksa.
- Visual diff: lihat `docs/VISUAL-DIFF.md`. Teks DOM 36/36 pasangan identik; 29/36 pasangan piksel identik dan 7/36 berbeda, sehingga gate visual masih **belum lulus**.
- Lighthouse Preview 34 run (17 rute × mobile/desktop): Accessibility minimum 96 (semua memenuhi ≥95); SEO 69 pada seluruh run karena header noindex Preview Vercel; Best Practices desktop 92 dan mobile 96–100; Performance mobile 73–96, desktop 68–100. LCP 360–2528 ms; INP tidak tersedia pada mode navigasi; CLS 0 pada hampir semua rute, tetapi beranda desktop tercatat 0,398 pada run tersebut. Target SEO ≥95 tidak dapat dinilai di Preview selama header noindex bawaan tetap aktif; target Performance belum konsisten.

## Metadata dan heading Preview

| Rute | Title (karakter) | Description (karakter) | Canonical/OG | H1 |
|---|---:|---:|---|---:|
| `/` | 50 | 144 | www / sama | 1 |
| `/tentang` | 49 | 152 | www / sama | 1 |
| `/bidang-praktik` | 43 | 148 | www / sama | 1 |
| `/bidang-praktik/litigasi` | 53 | 122 | www / sama | 1 |
| `/bidang-praktik/corporate` | 58 | 121 | www / sama | 1 |
| `/bidang-praktik/debt-recovery` | 60 | 119 | www / sama | 1 |
| `/bidang-praktik/employment` | 44 | 118 | www / sama | 1 |
| `/bidang-praktik/intellectual-property` | 51 | 112 | www / sama | 1 |
| `/bidang-praktik/corporate-retainer` | 54 | 111 | www / sama | 1 |
| `/bidang-praktik/kredit-macet` | 35 | 143 | www / sama | 1 |
| `/bidang-praktik/lelang` | 38 | 121 | www / sama | 1 |
| `/bidang-praktik/perceraian` | 41 | 130 | www / sama | 1 |
| `/bidang-praktik/retainer-lawyer` | 38 | 127 | www / sama | 1 |
| `/glosarium` | 45 | 112 | www / sama | 1 |
| `/insight` | 43 | 146 | www / sama | 1 |
| `/kontak` | 46 | 152 | www / sama | 1 |
| `/kebijakan-privasi` | 47 | 118 | www / sama | 1 |

Tidak ada title/description ganda atau yang melewati batas pada hasil ini.
