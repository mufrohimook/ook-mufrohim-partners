# SEO/GEO playbook

**Prinsip:** halaman yang jelas, berguna, dapat diperiksa, dan selaras dengan sumber resmi. Tidak ada teknik yang dapat menjamin peringkat, kutipan AI, atau AI Overview.

## URL dan maksud pencarian

| Topik utama | URL kanonik | Pendukung |
|---|---|---|
| Kredit macet (posisi debitur dan kreditur) | `/bidang-praktik/kredit-macet` | `/bidang-praktik/debt-recovery`, `/bidang-praktik/lelang`, `/glosarium` |
| Sengketa lelang/hak tanggungan | `/bidang-praktik/lelang` | `/bidang-praktik/kredit-macet`, `/glosarium` |
| Perceraian dan keluarga | `/bidang-praktik/perceraian-hukum-keluarga` | `/faq`, `/profesional/ook-mufrohim` |
| Retainer lawyer | `/bidang-praktik/corporate-retainer` | `/bidang-praktik/corporate`, `/faq` |
| Litigasi | `/bidang-praktik/litigasi` | `/kontak` |
| Hukum korporasi | `/bidang-praktik/corporate` | `/bidang-praktik/corporate-retainer` |
| Debt recovery (perspektif kreditur) | `/bidang-praktik/debt-recovery` | `/bidang-praktik/kredit-macet`, `/bidang-praktik/lelang` |

Slug `/bidang-praktik/perceraian` dan `/bidang-praktik/retainer-lawyer` adalah alias redirect 301, bukan URL konten atau sitemap.

## Editorial dan pembaruan

- Artikel hukum memerlukan penulis yang disetujui, sumber primer tertaut, tanggal publikasi/pembaruan, batas konteks, dan pemeriksaan advokat sebelum status terbit.
- Tinjau konten/sumber setiap enam bulan dan lebih cepat jika peraturan berubah.
- Insight tidak diisi otomatis: tiga rancangan artikel dan 12 ide cluster hanya ada di `INSIGHT-DRAFTS.md`, bukan halaman publik/sitemap.
- Gunakan tautan deskriptif antarhalaman terkait. Jangan membuat halaman kota massal atau menyalin isi.
- Gunakan `GEO-MONITORING.md` dan `geo-queries.csv` untuk pengujian bulanan, bukan sebagai jaminan penyebutan.

## Teknis dan pengukuran

- Metadata route memiliki canonical www, deskripsi unik, OG/Twitter, dan gambar OG yang dihasilkan situs.
- `app/sitemap.ts` berisi URL kanonik dan hanya artikel Insight yang sudah terbit; `/admin` dan `/api` dikecualikan.
- `app/robots.ts` mengizinkan crawler pencarian yang diminta dan mengecualikan `/admin` serta `/api/`. Robots bukan kontrol akses.
- Build/smoke menolak marker data yang belum dilengkapi dan istilah promosi yang diminta untuk dilarang.
- Lighthouse lokal, pengukuran ulang terakhir: beranda mobile Performance 78, SEO 100, Accessibility 96, Best Practices 100 (LCP 1.43 s, CLS 0, TBT 924 ms); kredit macet sebelumnya 92/100/100/100 (LCP 1.1 s, CLS 0); lelang mobile 86/100/100/100 (LCP 1.14 s, CLS 0, TBT 563 ms); corporate-retainer mobile 84/100/100/100 (LCP 1.06 s, CLS 0, TBT 643 ms); beranda desktop 95/100/96/100 (LCP 0.48 s, CLS 0, TBT 178 ms). INP tidak terukur. Ini snapshot localhost, bukan Preview/CrUX, dan rute lainnya belum seluruhnya di-Lighthouse.
- Target Performance mobile 90 belum tercapai di beranda, lelang, dan retainer. Temuan performa lab meliputi JavaScript tak terpakai dan blocking time. Lighthouse Accessibility memberi skor 96 di beranda; label-name/touch-target perlu audit manual. Tidak dilakukan optimasi JS tambahan pada sesi ini karena perlu evaluasi risiko visual dan ruang lingkup.
- Production diterbitkan setelah izin eksplisit pada 13 Desember 2026 (commit `a321488`, deployment `dpl_9bgk1q6adKfdAWCfMsFdrzivtHAJ`). Smoke test 18 rute dan canonical/sitemap/robots/llms lulus; apex menuju www dalam satu redirect. Header Production tidak memuat `noindex`. Preview tetap berada di balik Vercel Authentication.
- Jalankan `node scripts/indexnow.mjs` hanya setelah halaman/kunci dan sitemap tersedia pada origin publik yang benar. Skrip tidak dijalankan saat build dan belum mengirim URL.
