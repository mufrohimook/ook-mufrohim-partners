# SEO_TODO

## Data untuk seo.config.json
- [ ] Konfirmasi alamat kantor lengkap, telepon, WhatsApp, email, tahun berdiri, logo resmi/OG image, dan tautan media sosial.
- [ ] Lengkapi kredensial dan profil advokat (organisasi profesi/alumni) hanya setelah diverifikasi pemilik.
- [ ] Setelah config diperbarui, jalankan `node scripts/seo-apply.mjs` lalu `node scripts/sitemap.mjs`.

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

## GEO dan pemantauan
- [ ] Uji ChatGPT, Claude, Gemini, Perplexity, dan Copilot untuk kueri merek, layanan, dan lokal; ulangi bulanan.
- [ ] Pantau log/WAF agar bot pencarian resmi tidak tertahan; robots.txt bukan kontrol keamanan.
- [ ] Audit performa dan Core Web Vitals lewat PageSpeed Insights/Search Console.
