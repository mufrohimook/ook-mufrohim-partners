# SEO_TODO

## Data untuk seo.config.json
- [ ] Konfirmasi alamat kantor lengkap, telepon, WhatsApp, email, tahun berdiri, logo resmi/OG image, dan tautan media sosial.
- [ ] Lengkapi kredensial dan profil advokat (organisasi profesi/alumni) hanya setelah diverifikasi pemilik.
- [ ] Setelah config diperbarui, jalankan `node scripts/seo-apply.mjs` lalu `node scripts/sitemap.mjs`.
- [ ] Buat/berikan aset Open Graph final 1200×630 (`assets/og-default.png`) dengan identitas visual yang disetujui; saat ini tidak ada alat raster yang tersedia (ImageMagick/Pillow tidak ditemukan), sehingga metadata tidak merujuk gambar yang belum ada.

## Setelah deploy
- [ ] Verifikasi domain dan kirim sitemap di Google Search Console dan Bing Webmaster Tools.
- [ ] Uji Rich Results Test dan Schema Markup Validator; cek redirect www/non-www dan http/https.
- [ ] Lengkapi Google Business Profile dan Bing Places dengan NAP yang konsisten.
- [ ] Pasang GA4 dan konversi klik konsultasi/formulir/telepon/WhatsApp.
- [ ] Jalankan IndexNow secara manual setelah deploy dengan `node scripts/indexnow.mjs`.

## Konten dan kepatuhan
- [ ] Advokat menulis/meninjau FAQ area praktik dan artikel dengan dasar hukum diverifikasi, tanggal publikasi/pembaruan dan penulis.
- [ ] Pemilik menyediakan kebijakan privasi dan menyetujui redaksi disclaimer; jangan menambah placeholder di situs publik.
- [ ] Verifikasi promosi terhadap Kode Etik Advokat Indonesia dan UU Advokat yang berlaku sebelum publikasi.
- [ ] Halaman `artikel.html` saat ini berupa daftar/template tanpa artikel individual, tanggal publikasi, atau penulis yang nyata; schema Article belum dibuat.
- [ ] Tinjau ulang hierarki heading pada daftar artikel: ada heading H3 setelah H1 tanpa H2. Tidak diganti karena perubahan elemen dapat mengubah tampilan default.

## GEO dan pemantauan
- [ ] Uji ChatGPT, Claude, Gemini, Perplexity, dan Copilot untuk kueri merek, layanan, dan lokal; ulangi bulanan.
- [ ] Pantau log/WAF agar bot pencarian resmi tidak tertahan; robots.txt bukan kontrol keamanan.
- [ ] Audit performa dan Core Web Vitals lewat PageSpeed Insights/Search Console.
- [ ] Putuskan domain utama di Vercel dan hilangkan/ubah rewrite `/` ke `/management.html`; sekarang canonical beranda memakai `/index.html` agar tidak menunjuk dashboard. Jangan tambahkan redirect sebelum pilihan domain terkonfirmasi.
- [ ] Halaman Artikel berisi daftar/template contoh; ganti dengan artikel nyata yang ditinjau advokat sebelum mendorong visibilitas pencarian.
