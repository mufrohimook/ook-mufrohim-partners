# Investigasi `vercel.json` dan halaman internal

## Ringkasan risiko

| Temuan | Risiko | Dampak |
|---|---|---|
| Rewrite `/` → `/management.html` | Tinggi | URL publik utama dapat menyajikan dashboard internal alih-alih situs firma; canonical beranda saat ini `/index.html` sengaja menghindari konflik. |
| `management.html` adalah UI dashboard operasional statis | Tinggi | Memuat jenis data operasional yang ditulis langsung di HTML/JS. Tidak ditemukan autentikasi maupun pemanggilan API/database aktif dalam implementasi yang diperiksa. |
| Tidak ada login/password/auth gate | Tinggi | Halaman/berkas statis yang ada di folder deploy dapat diakses langsung; noindex bukan kontrol akses. |
| Meta robots `noindex,nofollow` tersedia di management | Rendah untuk indeksasi; tidak mengamankan data | Arahan crawler dapat mengurangi pengindeksan, tetapi browser tetap dapat membuka URL. |
| Tidak ada `X-Robots-Tag` di konfigurasi aktif | Sedang | Header crawler tambahan tidak dipasang. Header noindex pun tetap tidak memberi autentikasi. |
| Berkas internal lain pada folder yang dipublikasikan | Tinggi bila berisi data sungguhan | Nama berkas yang terindikasi internal: `management.html`, `management.js`, `management.css`, `invoice.html`, `invoice.js`, `invoice.css`. Tidak ditemukan nama berkas `.env`, backup, atau dump dalam inventory. Isi privat tidak disalin ke laporan. |
| Tautan/sitemap untuk management | Rendah | Tidak ditemukan tautan ke halaman management dalam halaman publik, robots, sitemap, atau llms.txt; management tidak tercantum di sitemap/llms. |

## Isi `vercel.json` aktif

Satu-satunya aturan adalah:

```json
{ "source": "/", "destination": "/management.html" }
```

Ini adalah rewrite internal: alamat browser tetap `/`, tetapi Vercel menyajikan file `management.html`. Tidak ada `redirects`, `headers`, `cleanUrls`, atau `trailingSlash` yang dikonfigurasi. Karena itu repo tidak menetapkan perilaku lain untuk ekstensi `.html` atau slash selain rewrite root tersebut.

## Fungsi dan kontrol `management.html`

Halaman ini merupakan antarmuka manajemen/dashboard internal untuk operasional kantor. Pemeriksaan hanya mencatat kategori data, bukan nilainya: berkas memuat data operasional hard-coded, bukan data yang diambil melalui API/database aktif. Pencarian menemukan kata database dalam konten kode, tetapi tidak menemukan fetch/API aktif.

Tidak ditemukan form login, input password, atau pemeriksaan sesi/token di HTML maupun JavaScript terkait. Dengan demikian, ini bukan sistem autentikasi. Meta `robots` menyatakan `noindex,nofollow`; konfigurasi Vercel aktif tidak memasang `X-Robots-Tag`. Nama klien/nomor perkara dan nilai internal sengaja tidak direproduksi di dokumen ini.

## Proposal konfigurasi — belum diterapkan

Usulan tersimpan terpisah di [`vercel.proposed.json`](vercel.proposed.json). File proposal mengubah root agar menyajikan situs publik `index.html`, dan menambahkan `X-Robots-Tag: noindex, nofollow` untuk halaman management dan invoice. Ini hanya pengurangan paparan indeksasi, **bukan** pengamanan data.

**Rekomendasi utama:** pindahkan dashboard dan invoice beserta berkas JavaScript/CSS/data terkait ke luar root publik, atau bangun perlindungan autentikasi/otorisasi sisi server sebelum berkas atau data dikirim. Jangan mengandalkan `noindex`, `robots.txt`, atau header crawler untuk kerahasiaan. Jika data dalam berkas statis sungguhan, hapus dari deployment publik dan tinjau dampak paparan secara internal.

## Jika homepage nanti dipilih di `/`

Perubahan konkret yang perlu diterapkan bersama keputusan root routing:

1. Di `scripts/seo-apply.mjs`, ubah `urlFor('index.html')` dari `/index.html` menjadi `/`.
2. Dalam builder JSON-LD, ubah `LegalService.url` dan `WebSite.url` menjadi origin dengan slash (`https://www.ookmufrohim.com/`) dan breadcrumb Beranda ke URL yang sama.
3. Ubah normalisasi tautan `index.html` agar menghasilkan `/`, bukan `/index.html`.
4. Di `scripts/sitemap.mjs`, buat URL index menjadi origin root, bukan `/index.html`; sitemap hasil regenerasi harus konsisten.
5. Ubah beranda di `llms.txt` ke URL root dan jalankan ulang apply/sitemap serta SEO checker.

Perubahan tersebut tidak dilakukan di sesi investigasi ini. Canonical, sitemap, tautan internal, dan schema saat ini memakai `/index.html` agar tidak bertentangan dengan rewrite aktif.

## Pengujian setelah proposal disetujui dan diterapkan

Gunakan `curl -I` untuk memeriksa status/Location dan header. URL domain non-utama seharusnya redirect permanen ke pilihan utama; halaman root seharusnya menyajikan situs publik, dan halaman internal mendapat header noindex. Ulangi untuk kedua host:

```sh
curl -I http://ookmufrohim.com/
curl -I https://ookmufrohim.com/
curl -I http://www.ookmufrohim.com/
curl -I https://www.ookmufrohim.com/
curl -I https://www.ookmufrohim.com/index.html
curl -I https://www.ookmufrohim.com/management.html
```

Pastikan root berisi situs publik (bukan dashboard), versi host sekunder mengarah satu kali ke primary, `/index.html` konsisten dengan URL kanonis yang dipilih, dan `management.html` tetap tidak terindeks. Jangan anggap status noindex sebagai kontrol keamanan.
