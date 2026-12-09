# Palet visual OOK MUFROHIM & PARTNERS

## Sumber dan keputusan

- Sumber: `assets/brand/logo-om-original.png`, salinan dari `Logo-OM.png` yang diberikan pemilik.
- PNG sumber berukuran 1535 × 1024 dan tidak memiliki kanal alpha; pola kotak-kotak tercetak pada gambar. `pnpm prepare:logo` menghapus pola netral dan menghasilkan varian transparan tanpa mengubah geometri logo.
- Untuk penggunaan di atas latar gelap, skrip yang sama membuat `public/logo-om-mark-light.png` dan `public/logo-om-full-light.png`: piksel navy diremap ke `--fg` yang terang, sedangkan piksel emas dan bentuk logo dipertahankan.
- Sampel piksel berwarna didominasi navy. Emas dipakai sebagai aksen brand sesuai kasus 3.6a pada brief; navy menjadi warna dasar gelap dan warna sekunder.
- Nuansa netral hangat pada teks dipilih agar kontras dan selaras dengan navy/emas; ini adalah token antarmuka, bukan warna baru pada logo.

## Ekstraksi warna

Skrip `pnpm palette` membaca raster PNG tanpa dependensi gambar eksternal, mengabaikan piksel netral latar, mengelompokkan warna, lalu menghitung nilai OKLCH. Sampel berwarna teratas pada hasil yang diverifikasi:

| Sampel | Area sampel berwarna | OKLCH | Peran |
| --- | ---: | --- | --- |
| `#001B45` | 50.56% | `oklch(23.3% 0.097 259.4°)` | Navy dominan; dasar gelap/sekunder |
| `#02193D` | 3.82% | `oklch(22.1% 0.086 259.6°)` | Variasi navy |
| `#011D49` | 3.61% | `oklch(24.2% 0.100 259.9°)` | Variasi navy |
| `#01163B` | 2.59% | `oklch(21.1% 0.087 260.2°)` | Variasi navy |
| `#021534` | 2.06% | `oklch(20.2% 0.076 259.5°)` | Variasi navy |
| `#DD9B02` | 1.15% | `oklch(73.5% 0.114 73.9°)` | Emas aksen brand |
| `#F3B403` | 1.12% | `oklch(80.7% 0.122 80.5°)` | Highlight emas |
| `#ECAB03` | 1.04% | `oklch(78.2% 0.119 77.8°)` | Highlight emas |

Persentase dihitung dari sampel piksel kromatik yang tersisa setelah warna abu-abu latar diabaikan; angka bukan persentase seluruh file.

## Token akhir

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--brand` | `#DD9B02` | Aksen emas utama |
| `--brand-light` | `#E7B749` | Sorotan dan fokus |
| `--brand-deep` | `#C28802` | Bayangan/ujung gradien yang tetap lolos kontras untuk teks tombol |
| `--brand-2` | `#001B45` | Navy sekunder dari logo |
| `--bg` | `#000F27` | Latar utama navy gelap |
| `--bg-2` | `#001330` | Latar section selang-seling |
| `--surface` | `#1F365B` | Kartu |
| `--surface-2` | `#304668` | Kartu hover |
| `--fg` | `#F4EFE4` | Teks utama |
| `--muted` | `#B9B6AD` | Teks sekunder |
| `--on-brand` | `#10151E` | Teks di atas emas |
| `--danger` | `#E17E72` | Status kesalahan |

## Kontras WCAG 2.1

Rasio dihitung dengan rumus luminansi relatif sRGB:

| Pasangan | Rasio | Ambang | Hasil |
| --- | ---: | ---: | --- |
| `--fg` / `--bg` | 16.68:1 | 12:1 | Lulus |
| `--muted` / `--bg` | 9.44:1 | 4.5:1 | Lulus |
| `--brand` / `--bg` | 7.98:1 | 4.5:1 | Lulus |
| `--on-brand` / `--brand` | 7.63:1 | 4.5:1 | Lulus |
| `--on-brand` / `--brand-light` | 9.81:1 | 4.5:1 | Lulus |
| `--on-brand` / `--brand-deep` | 5.94:1 | 4.5:1 | Lulus |
| `--brand-deep` / `--bg` | 6.21:1 | 3:1 | Lulus |

## Mengganti palet

Ganti `assets/brand/logo-om-original.png` dengan PNG logo terbaru berformat RGB/RGBA 8-bit non-interlaced, lalu jalankan `pnpm palette`. Skrip hanya mengganti blok `palette:generated` di `src/styles/tokens.css`; token manual di luar blok tersebut tidak ditimpa. Tinjau warna dan rasio kontras ini sebelum menerbitkan perubahan.
