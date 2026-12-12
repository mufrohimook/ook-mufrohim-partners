# Verifikasi visual halaman lama

Tanggal: 12 Desember 2026. Baseline diambil dari checkout lokal sebelum perubahan SEO/GEO sesi ini; sesudah diambil dari build produksi lokal setelah perubahan. Browser headless Playwright/Chromium, full-page, viewport 375 × 800, 768 × 900, dan 1440 × 1000. Artefak PNG dan DOM disimpan lokal di `%TEMP%\omp-seo-geo-visual-baseline` dan `%TEMP%\omp-seo-geo-final`; tidak dimasukkan ke repository.

## Route yang wajib tetap sama

| Route | Viewport | Teks DOM terlihat | Piksel sama persis | Piksel beda maksimal 2 tingkat RGB |
|---|---:|---|---:|---:|
| `/` | 375 / 768 / 1440 | Identik pada ketiganya | 99.7944% / 97.9113% / 98.0198% | 99.8942% / 99.9590% / 99.9780% |
| `/tentang` | 375 / 768 / 1440 | Identik pada ketiganya | 99.5513% / 99.8159% / 99.8383% | 99.7555% / 99.9172% / 99.9117% |
| `/bidang-praktik/employment` | 375 / 768 / 1440 | Identik pada ketiganya | 99.3098% / 99.5475% / 99.7338% | 99.6495% / 99.7530% / 99.8542% |
| `/bidang-praktik/intellectual-property` | 375 / 768 / 1440 | Identik pada ketiganya | 99.3301% / 99.5562% / 99.7396% | 99.6347% / 99.7577% / 99.8573% |
| `/insight` | 375 / 768 / 1440 | Identik pada ketiganya | 99.1446% / 99.4351% / 99.7255% | 99.5293% / 99.6905% / 99.8496% |
| `/kontak` | 375 / 768 / 1440 | Identik pada ketiganya | 99.3450% / 99.5592% / 99.7672% | 99.6455% / 99.7594% / 99.8729% |
| `/kebijakan-privasi` | 375 / 768 / 1440 | Identik pada ketiganya | 99.3330% / 99.5483% / 99.7563% | 99.6428% / 99.7773% / 99.8670% |

## Kesimpulan dan batas

Teks terlihat tidak berubah pada seluruh 21 pasangan perbandingan. Selisih piksel bukan nol: mayoritas hilang ketika toleransi dua tingkat RGB diterapkan, dengan persentase toleransi 99.53–99.98%. Ini konsisten dengan rasterisasi/anti-aliasing Chromium, tetapi tidak membuktikan nol perubahan layout. Karena itu hasil dicatat sebagai **hampir identik dengan noise render kecil**, bukan “identik sempurna”. Tidak ada perubahan konten/layout yang sengaja diterapkan pada route-route tersebut.

Halaman yang memang dikecualikan untuk penambahan konten—`/bidang-praktik`, litigasi, corporate, debt-recovery, corporate-retainer, dan perceraian-hukum-keluarga—tidak dituntut sama teksnya. Halaman layanan tersebut memakai komponen dan kelas gaya yang sama dengan detail layanan lama. Route baru adalah `/bidang-praktik/kredit-macet`, `/bidang-praktik/lelang`, `/glosarium`, `/faq`, dan `/profesional/ook-mufrohim`. Dua slug lama perceraian/retainer dialihkan permanen ke URL kanonik yang sudah ada.

## Keterbatasan verifikasi

- Screenshot berasal dari server lokal, bukan Preview Vercel yang dilindungi Deployment Protection.
- Perbandingan piksel sensitif terhadap versi Chromium, font yang termuat, dan timing animasi; kedua capture memakai viewport dan headless browser sama, tetapi waktu render berbeda.
- Perubahan di luar route pengecualian yang tidak terlihat secara teks tetap dinilai dari perbandingan piksel, namun tidak ada klaim bahwa semua perbedaan bernilai nol.
