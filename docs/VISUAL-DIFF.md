# Visual diff sebelum Production

Status gate: **BELUM LULUS**. Perubahan SEO tidak mengubah teks DOM rute lama, tetapi pemeriksaan piksel menemukan perbedaan render pada sebagian kombinasi viewport. Tidak ada perubahan CSS/layout dilakukan untuk menyamarkan perbedaan tersebut.

## Metode

- Baseline: worktree pada commit `0d8571e` (commit sebelum branch SEO), dibangun dengan Turbopack.
- Hasil: branch `seo/geo-maksimal`, commit `f77192a`, dibangun dengan Turbopack.
- Preview: `https://ook-mufrohim-partner-k9z2dnxvz-mufrohimook.vercel.app` (deployment `dpl_GSEGYbhvQwxDbZfvoXtQ2X1UgGfc`, Ready).
- Playwright 1.65.2, full-page screenshot pada lebar 375, 768, dan 1440 px.
- Rute lama yang dibandingkan: `/`, `/tentang`, `/bidang-praktik`, semua rute bidang praktik lama, `/insight`, `/kontak`, dan `/kebijakan-privasi` (12 rute × 3 lebar = 36 pasangan).
- Artefak screenshot sementara berada di `%TEMP%\omp-visual-verify-fast` dan tidak di-commit.

## Hasil DOM dan piksel

- Teks `body` yang terlihat: **36/36 identik** antara baseline dan Preview.
- Piksel identik: **29/36** pasangan.
- Pasangan dengan perbedaan piksel: **7/36**. Perbedaan terlokalisasi pada area hero/section dan garis bawah halaman; tidak ada perubahan teks DOM atau rute yang hilang.
- Pemeriksaan ini tidak membuktikan “selisih nol”; karena itu syarat visual utama belum dapat dinyatakan lulus. Perbedaan dapat berasal dari rendering font/gambar/anti-aliasing antara proses build dan sesi browser, namun perlu pemeriksaan manual pemilik sebelum Production.

| Rute | Lebar | Baseline vs current | Baseline vs Preview |
|---|---:|---:|---:|
| `/` | 375 | 6.900 | 4.910 |
| `/bidang-praktik` | 375 | 25.779 | 28.256 |
| `/` | 768 | 3.823 | 13.664 |
| `/tentang` | 768 | 11.810 | 12.921 |
| `/bidang-praktik` | 768 | 53.096 | 60.752 |
| `/` | 1440 | 5.911 | 7.812 |
| `/bidang-praktik` | 1440 | 78.617 | 103.582 |

Rute/viewport lain menghasilkan 0 piksel berbeda. Audit visual final harus diulang setelah font dan cache pada mesin pemilik sama dengan baseline; jangan promosikan ke Production sebelum pasangan yang berbeda diperiksa.

## Audit responsif lanjutan

Setelah perbaikan breakpoint tablet, Playwright memeriksa 10 rute publik pada lebar 375, 768, dan 1440 px. `document.documentElement.scrollWidth` sama dengan `innerWidth` pada seluruh 30 pemeriksaan. Overflow yang ditemukan sebelumnya pada kredensial profil di 768 px sudah hilang; ornamen hero dan marquee tetap berada dalam container ber-`overflow:hidden` sebagai dekorasi yang disengaja.
