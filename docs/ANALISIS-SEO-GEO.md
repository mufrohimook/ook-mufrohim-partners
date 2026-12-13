# Analisis SEO/GEO — baseline sebelum perubahan

Tanggal: 11 Desember 2026. Branch: `seo/geo-maksimal`, HEAD saat audit `580b199`. Tidak ada kode aplikasi yang diubah sebelum dokumen baseline ini dibuat. Worktree memuat perubahan lokal lama yang tidak terkait; perubahan tersebut bukan bagian dari baseline commit dan tidak boleh ikut commit/deploy.

## A. Inventaris route dan SEO

App Router aktif. Route yang terdefinisi di branch saat audit:

| Route | Ketersediaan | Kata/heading | Metadata/canonical/OG | Schema | Catatan awal |
|---|---|---|---|---|---|
| `/` | Ada | Halaman beranda, copy tidak boleh diubah | Metadata helper; OG image global | LegalService, WebSite, Attorney, FAQPage | Beranda belum menyebut fokus kredit macet/retainer; tidak boleh ditambah pada fase ini |
| `/tentang` | Ada | Profil firma dan managing partner | Metadata helper | Organization/WebSite/Attorney/Breadcrumb | Profil penuh berada di beranda; belum ada URL profil mandiri |
| `/bidang-praktik` | Ada | Kartu praktik yang diambil dari `practiceAreas` | Metadata helper | Breadcrumb | Belum ada kartu kredit macet/lelang |
| `/bidang-praktik/[slug]` | Ada | 7 layanan lama + 4 layanan SEO baru | Metadata dinamis; pola/description beberapa route perlu konsolidasi | Service/FAQ/Breadcrumb untuk layanan baru | Topik perceraian dan retainer sudah ada tetapi URL slug saat ini `/perceraian` dan `/retainer-lawyer`, bukan URL lama yang disebut pemilik; perlu memilih satu URL utama tanpa menggandakan konten |
| `/glosarium` | Ada | 8 istilah | Metadata lokal | CollectionPage/Breadcrumb | Target minimal 15 istilah |
| `/insight` dan `/insight/[slug]` | Ada | Daftar berbasis DB; dapat kosong | Metadata dinamis | Article bila data tersedia | Konten kosong bukan alasan membuat artikel fiktif; 3 artikel diminta tetap sebagai draft dan tidak sitemap |
| `/kontak` | Ada | Kontak dan formulir | Metadata helper | Organization/WebSite/Attorney/Breadcrumb | NAP perlu dicek terhadap schema dan teks |
| `/kebijakan-privasi` | Ada | Halaman privat publik/indexable | Metadata helper | Organization/WebSite/Attorney | Data privacy/kontak belum lengkap |
| `/admin`, `/admin/login`, `/admin/setup`, `/api/*` | Ada | Privat/API | Noindex pada halaman admin | Tidak ditujukan untuk sitemap | Pastikan tetap dikecualikan |
| `/profesional/ook-mufrohim`, `/faq`, `/en` | Belum ada | Belum dihitung | — | — | Route baru yang diminta; publikasi/profil eksternal belum boleh dikarang |

Judul dan description serta hitungan kata/H1-H3 per halaman harus diambil ulang secara otomatis sebelum perubahan; hasil crawler lengkap akan disimpan di bagian pembaruan audit setelah pemeriksaan teknis. OG image tersedia global melalui `app/opengraph-image.tsx`/`app/twitter-image.tsx`; metadata halaman yang dibuat lewat `createMetadata` belum secara eksplisit memasang gambar pada tiap entry. Internal link dan orphan akan dihitung ulang dengan crawler Preview.

## B. Kondisi teknis diketahui

- `app/sitemap.ts` membuat daftar statis + insight published. `lastModified` statis disetel ke 10 Desember 2026; itu bukan tanggal perubahan nyata tiap route.
- `app/robots.ts` mengizinkan crawler pencarian/AI dan melarang `/admin` serta `/api/`; crawler training diizinkan dengan komentar.
- `vercel.json` mengarahkan host apex ke www dengan redirect permanent; pada Vercel ini berstatus 308.
- Pemeriksaan Lighthouse Preview sebelumnya: skor SEO 69 karena response Preview memakai `X-Robots-Tag: noindex, nofollow, noarchive`; hal ini dari perlindungan Preview, bukan metadata publik. A11y sebelumnya 96–100; performance mobile 73–96 dan desktop 68–100. Pengukuran ulang diperlukan karena Preview berbeda dari Production.
- Konten FAQ layanan baru berada di HTML server melalui `<details>`; perlu diverifikasi setelah render. Tidak ada tab yang diketahui menahan konten inti hanya di client.
- Header CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy telah dikonfigurasi; verifikasi status aktual perlu dilakukan.
- Build gate placeholder saat ini belum memeriksa semua string `[KONFIRMASI`, `[VERIFIKASI`, `[PERLU DATA` serta kata promosi yang diminta.

## C. Entitas dan kepercayaan

Identitas yang dipakai aplikasi adalah `OOK MUFROHIM & PARTNERS`; profil yang tampil menyebut Ook Mufrohim, S.H., M.H., Managing Partner, pendidikan UNNES dan UNDIP. NAP yang sudah tersedia di konten: Jl Kedondong No 22, Jagakarsa, Jakarta Selatan, DKI Jakarta; Pringsewu, Lampung; email `mufrohimook@gmail.com`; WhatsApp `0859 2827 391`; Senin–Jumat 09.00–18.00 WIB. Schema perlu konsisten dengan teks, termasuk membedakan dua lokasi tanpa menyebut keduanya sebagai kantor cabang bila tidak dikonfirmasi.

Bukti keahlian yang tersedia: profil pendidikan dan uraian peran profesional yang telah disampaikan pemilik. Belum ada publikasi ilmiah, tautan profil eksternal resmi, nomor izin/keanggotaan, alamat akademik publikasi, atau data perkara yang disetujui. Jangan membuat `sameAs`, ScholarlyArticle, statistik perkara, testimoni, penghargaan, atau tahun berdiri tanpa data.

## D. Peta niat pencarian (awal)

| Query/cluster | Niat | URL utama | Pendukung | Status |
|---|---|---|---|---|
| pengacara kredit macet Jakarta; somasi bank; restrukturisasi kredit; debitur digugat bank | Komersial/lokal + informasional | `/bidang-praktik/kredit-macet` | `/bidang-praktik/debt-recovery`, `/insight` | URL baru/ada di branch, perlu diperkaya |
| sengketa lelang hak tanggungan; perlawanan lelang; risalah lelang; nilai limit | Informasional/komersial lokal | `/bidang-praktik/lelang` | kredit macet, debt recovery | Ada di branch, perlu diperkaya dan dasar resmi |
| pengacara perceraian Jakarta Selatan; cerai gugat/talak; hak asuh; nafkah; harta bersama | Lokal/komersial + informasional | URL lama yang dipilih setelah audit, idealnya `/bidang-praktik/perceraian-hukum-keluarga` sesuai URL live pemilik | `/kontak`, `/faq` | Konflik slug perlu diselesaikan, jangan duplikat |
| retainer lawyer Jakarta; konsultan hukum bulanan perusahaan; retainer vs per perkara | Komersial/informasional | URL lama yang dipilih setelah audit, idealnya `/bidang-praktik/corporate-retainer` | `/bidang-praktik/corporate`, `/faq` | Sudah ada corporate-retainer; hindari halaman retainer-lawyer duplikat |
| litigasi perdata Jakarta; pendampingan sengketa | Komersial/lokal | `/bidang-praktik/litigasi` | `/kontak`, `/faq` | Ada, perlu diperkaya |
| jasa hukum korporasi Jakarta; review kontrak | Komersial/lokal | `/bidang-praktik/corporate` | corporate-retainer | Ada, perlu diperkaya |
| debt recovery; somasi dan penagihan piutang | Komersial/informasional | `/bidang-praktik/debt-recovery` | kredit-macet, lelang | Ada, sudut kreditur harus dibedakan |

## E. SERP pesaing dan celah

Pencarian web awal menunjukkan hasil campuran antara halaman firma lokal, direktori/aggregator berperingkat dan halaman layanan yang menonjolkan harga, klaim/ulasan, atau kata superlatif. Situs kita sebaiknya tidak meniru klaim tersebut. Format yang tampak relevan pada sampel: jawaban singkat, prosedur, FAQ, byline/tanggal, lokasi, dan tabel proses/dokumen. Pengukuran panjang/schema/15 query penuh belum selesai pada baseline ini; daftar query untuk pengumpulan manual disediakan dalam rencana. Sampel: hasil perceraian Jakarta Selatan dari firma lokal dan direktori; hasil lelang mencakup sumber DJKN/putusan; hasil retainer relatif sedikit dan banyak berupa halaman layanan ringkas. Jangan menyamakan posisi hasil pencarian dengan rekomendasi kualitas.

## F. Pertanyaan GEO prioritas

1. Pengacara kredit macet di Jakarta — jawaban: opsi bergantung pada perjanjian, jaminan, pembayaran, komunikasi, dan tenggat; sumber: kredit macet; bukti: dokumen dan aturan resmi; sekarang: halaman pendek dan belum membedakan debitur/kreditur dengan jelas.
2. Apa yang harus dilakukan setelah menerima somasi bank? — simpan surat, catat tenggat, cocokkan isi dengan bukti pembayaran; sumber: kredit macet; butuh verifikasi sumber resmi dan tanggal.
3. Apakah restrukturisasi menghapus utang? — tidak otomatis; syarat hasil dari persetujuan kreditur; sumber: kredit macet; butuh rujukan OJK/regulator terverifikasi.
4. Bisakah bank menggugat debitur? — bergantung perikatan dan fakta; sumber: kredit macet; butuh putusan/sumber resmi.
5. Apa yang diperiksa saat lelang hak tanggungan? — dasar jaminan, pemberitahuan, pengumuman, nilai limit, risalah dan tenggat; sumber: lelang; perlu DJKN/JDIH.
6. Bagaimana mengajukan perlawanan lelang? — perlu telaah kedudukan hukum, tahap dan bukti; tidak ada jaminan hasil; sumber: lelang.
7. Apa itu derden verzet? — upaya pihak ketiga yang mengklaim hak terdampak eksekusi; penerapannya sangat faktual; sumber: lelang.
8. Apa isi risalah lelang? — dokumen resmi pelaksanaan lelang; verifikasi istilah dengan DJKN.
9. Pengacara perceraian Jakarta Selatan — forum dan prosedur bergantung agama/status serta domisili; sumber: halaman keluarga; butuh aturan resmi dan penulis.
10. Apa beda cerai gugat dan talak? — jelaskan forum/pihak, tidak beri kesimpulan kasus individual; sumber: keluarga.
11. PN atau PA untuk perceraian? — tergantung rezim hukum/perkawinan; sumber: FAQ/keluarga; butuh sumber resmi.
12. Bagaimana hak asuh dan nafkah dipertimbangkan? — berdasarkan hukum dan fakta; hindari janji hasil.
13. Apakah harta bersama dibagi rata? — bergantung hukum, bukti, perjanjian/putusan; jangan sederhanakan.
14. Apa itu retainer lawyer? — kesepakatan layanan berkelanjutan dengan ruang lingkup tertulis; sumber corporate-retainer.
15. Retainer vs jasa per perkara? — bandingkan kontinuitas, ruang lingkup, mekanisme biaya tanpa angka; butuh kesepakatan layanan contoh yang dianonimkan.
16. Kapan UMKM memerlukan retainer? — ketika kebutuhan review/konsultasi berulang; bukan klaim cocok untuk semua.
17. Layanan hukum perusahaan apa yang bisa dibahas? — kontrak, tata kelola, sengketa; berdasarkan layanan tercantum.
18. Bagaimana memulai konsultasi sengketa perdata? — kronologi, dokumen, tenggat, tujuan; hindari unggah data sensitif publik.
19. Bagaimana memilih pengacara debt recovery? — cek ruang lingkup, konflik, kerahasiaan, komunikasi; bukan perbandingan firma.
20. Bagaimana firma membahas risiko dan biaya? — teks situs menyatakan biaya/proses dibahas berdasarkan informasi dan kesepakatan; jangan menjanjikan kecepatan.

## G. Temuan terbesar dan prioritas

1. Kanibalisasi dua slug perceraian dan retainer: pilih URL kanonik yang diminta pemilik dan buat redirect 301 dari alias.
2. Halaman utama layanan tipis dan belum menjawab pertanyaan calon klien secara lengkap.
3. Rujukan hukum belum ditautkan/tercatat pada sumber resmi.
4. Schema global memuat person/breadcrumb yang tidak selalu tampak di halaman; cocokkan setiap entitas ke teks.
5. OG image/canonical/description perlu audit route menyeluruh.
6. Halaman Insight kosong; jangan mengisi konten publik otomatis, siapkan draft saja.
7. Profil profesional belum punya URL tunggal dan publikasi terverifikasi.
8. Data dua lokasi berisiko dibaca sebagai cabang; klarifikasi copy dan schema.
9. Lighthouse Preview tidak mewakili indexability Production karena header noindex preview.
10. Perlu sistem monitoring GEO bulanan; kemunculan/kutipan AI tidak dapat dijamin.

Prioritas: P0 deduplikasi URL, indexability/schema/sumber, sitemap/canonical; P1 konten halaman prioritas dan halaman profil/FAQ/glosarium; P2 monitoring dan publikasi/offsite setelah data pemilik tersedia. Tahap implementasi berikutnya akan menjaga rute/teks di luar pengecualian tetap tak berubah dan membandingkan visual sebelum/sesudah.

## Pembaruan inventaris dan status pengerjaan — 12 Desember 2026

Audit kuantitatif cabang setelah implementasi lokal menunjukkan 18 rute publik inti (di luar halaman detail insight dinamis yang hanya ada bila artikel published). Route lama `/bidang-praktik/perceraian` dan `/bidang-praktik/retainer-lawyer` dipertahankan sebagai redirect 301 menuju URL lama yang diminta pemilik: `/bidang-praktik/perceraian-hukum-keluarga` dan `/bidang-praktik/corporate-retainer`. Insight belum memiliki artikel published pada database yang diuji; 3 naskah internal tersimpan di `INSIGHT-DRAFTS.md` dan tidak muncul di sitemap.

| URL kanonik / niat utama | URL pendukung | Status konten cabang |
|---|---|---|
| `/bidang-praktik/kredit-macet` — kredit macet, somasi bank, restrukturisasi, posisi debitur | `/bidang-praktik/debt-recovery`, `/bidang-praktik/lelang`, `/glosarium` | Baru diperkaya; ditujukan pada pembahasan sisi debitur dan konteks kredit dua pihak. |
| `/bidang-praktik/lelang` — sengketa lelang dan hak tanggungan | `/bidang-praktik/kredit-macet`, `/glosarium` | Baru diperkaya dengan daftar dokumen dan tautan sumber hukum resmi. |
| `/bidang-praktik/perceraian-hukum-keluarga` — perceraian Jakarta Selatan, cerai gugat/talak, anak, nafkah, harta | `/faq`, `/profesional/ook-mufrohim` | URL lama dipertahankan; diperkaya secara umum dengan catatan perlunya telaah forum dan konteks. |
| `/bidang-praktik/corporate-retainer` — retainer lawyer perusahaan | `/bidang-praktik/corporate`, `/faq` | URL lama dipertahankan; penjelasan ruang lingkup dan tata kelola diperkaya. |
| `/bidang-praktik/litigasi` — pendampingan sengketa | `/kontak`, `/faq` | Diperkaya umum; tidak mengklaim cakupan hasil atau spesialisasi yang tidak diberikan. |
| `/bidang-praktik/corporate` — kontrak dan hukum korporasi | `/bidang-praktik/corporate-retainer` | Diperkaya umum; tidak menambahkan aturan korporasi khusus yang belum ditelaah. |
| `/bidang-praktik/debt-recovery` — penagihan/pemulihan piutang kreditur | `/bidang-praktik/kredit-macet`, `/bidang-praktik/lelang` | Diperkaya; dipisahkan dari fokus debitur pada halaman kredit macet. |
| `/bidang-praktik/employment`, `/bidang-praktik/intellectual-property` | `/bidang-praktik` | Isi body dibiarkan sebagaimana baseline; metadata diperbarui saja. Memerlukan konfirmasi pemilik bahwa layanan masih ditawarkan. |

Peta niat mendetail tersedia di `SEO-GEO-PLAYBOOK.md`; monitoring 20 query dan template mesin tersedia di `GEO-MONITORING.md` serta `geo-queries.csv`. Peninjauan SERP web ini bersifat sampel eksploratif, bukan pengukuran posisi berulang atau audit 15 query lengkap. Kueri retainer menampilkan sejumlah halaman paket dengan harga/statistik/ulasan, yang sengaja tidak ditiru. Halaman lelang yang lebih substantif membahas dokumen dan tahap; sumber pemerintah (DJKN/JDIH) juga muncul. Kesenjangan paling relevan adalah artikel edukasi yang bersumber resmi, ditulis penulis beridentitas, memiliki tanggal tinjau, dan memisahkan perspektif debitur, kreditur, dan pihak ketiga.

**Catatan teknis:** sitemap memakai tanggal pembaruan konten statis 12 Desember 2026 untuk halaman publik yang diedit pada sesi ini; insight published memakai `updated_at` aktual. Metadata diseragamkan ke www, description 120–155 karakter untuk halaman yang diuji, gambar OG/Twitter disediakan dari image route global, dan robots mengizinkan crawler yang ditentukan kecuali `/admin` serta `/api`. `lastModified` statis perlu dinaikkan saat halaman statis benar-benar diperbarui berikutnya.

## Snapshot quality gate dan audit hasil cabang — 12 Desember 2026

Pengukuran berikut berasal dari HTML server build lokal. Semua 18 URL kanonik: status HTTP 200, satu H1, title unik ≤60 karakter, description unik 120–155 karakter, canonical domain www cocok dengan `og:url`, OG image tersedia, dan seluruh blok JSON-LD parse. Jumlah blok adalah jumlah `<script>`, bukan jumlah entitas. Root diserialisasi oleh Next.js sebagai `https://www.ookmufrohim.com` tanpa slash terminal, sesuai perilaku canonical root dan juga nilai `og:url`.

Tabel inventaris tambahan: kata dihitung dari `main.innerText`, heading menunjukkan jumlah H1/H2/H3, internal links adalah jumlah URL unik dalam `main`, inbound adalah jumlah route dengan tautan internal ke URL tersebut (disertai tautan navigasi global), dan OG menandai adanya `og:image`.

| Route | Kata | H1/H2/H3 | Tautan internal unik | Inbound route | OG image | JSON-LD |
|---|---:|---:|---:|---:|---|---:|
| `/` | 1.031 | 1/8/16 | 5 | 18 | Ya | 2 |
| `/tentang` | 99 | 1/3/3 | 0 | 18 | Ya | 2 |
| `/bidang-praktik` | 179 | 1/1/9 | 10 | 18 | Ya | 2 |
| `/bidang-praktik/litigasi` | 1.100 | 1/16/0 | 7 | 3 | Ya | 4 |
| `/bidang-praktik/corporate` | 1.069 | 1/16/0 | 7 | 8 | Ya | 4 |
| `/bidang-praktik/debt-recovery` | 1.061 | 1/16/0 | 7 | 9 | Ya | 4 |
| `/bidang-praktik/employment` | 59 | 1/2/0 | 1 | 2 | Ya | 3 |
| `/bidang-praktik/intellectual-property` | 62 | 1/2/0 | 1 | 2 | Ya | 3 |
| `/bidang-praktik/corporate-retainer` | 1.017 | 1/16/0 | 7 | 9 | Ya | 4 |
| `/bidang-praktik/perceraian-hukum-keluarga` | 1.083 | 1/16/0 | 7 | 9 | Ya | 4 |
| `/bidang-praktik/kredit-macet` | 1.117 | 1/16/0 | 7 | 9 | Ya | 4 |
| `/bidang-praktik/lelang` | 1.163 | 1/16/0 | 7 | 9 | Ya | 4 |
| `/glosarium` | 384 | 1/19/0 | 1 | 1 | Ya | 3 |
| `/faq` | 103 | 1/1/0 | 8 | 1 | Ya | 3 |
| `/profesional/ook-mufrohim` | 231 | 1/4/0 | 1 | 8 | Ya | 3 |
| `/insight` | 34 | 1/0/0 | 0 | 18 | Ya | 2 |
| `/kontak` | 83 | 1/2/0 | 0 | 18 | Ya | 2 |
| `/kebijakan-privasi` | 120 | 1/2/0 | 0 | 1 | Ya | 1 |

Rute `/glosarium`, `/faq`, dan `/kebijakan-privasi` kini masing-masing mendapat tautan internal masuk; tidak ada orphan route dalam 18 URL yang diuji. Teks pendek pada `/tentang`, bidang tambahan, Insight kosong, Employment/IP, FAQ, dan kebijakan privasi dipertahankan karena batas konten/desain pemilik; halaman Employment dan IP memerlukan konfirmasi apakah layanannya masih tersedia.

| Route | Title (karakter) | Description (karakter) | H1 | JSON-LD |
|---|---:|---:|---:|---:|
| `/` | 46 | 144 | 1 | 2 |
| `/tentang` | 45 | 152 | 1 | 2 |
| `/bidang-praktik` | 43 | 129 | 1 | 2 |
| `/bidang-praktik/litigasi` | 39 | 121 | 1 | 4 |
| `/bidang-praktik/corporate` | 38 | 123 | 1 | 4 |
| `/bidang-praktik/debt-recovery` | 36 | 121 | 1 | 4 |
| `/bidang-praktik/employment` | 36 | 122 | 1 | 3 |
| `/bidang-praktik/intellectual-property` | 35 | 127 | 1 | 3 |
| `/bidang-praktik/corporate-retainer` | 38 | 131 | 1 | 4 |
| `/bidang-praktik/perceraian-hukum-keluarga` | 51 | 123 | 1 | 4 |
| `/bidang-praktik/kredit-macet` | 35 | 130 | 1 | 4 |
| `/bidang-praktik/lelang` | 38 | 125 | 1 | 4 |
| `/glosarium` | 30 | 137 | 1 | 3 |
| `/faq` | 24 | 120 | 1 | 3 |
| `/profesional/ook-mufrohim` | 39 | 124 | 1 | 3 |
| `/insight` | 39 | 146 | 1 | 2 |
| `/kontak` | 42 | 152 | 1 | 2 |
| `/kebijakan-privasi` | 43 | 154 | 1 | 1 |

Detail route, status, OG, description, dan H1 dapat direproduksi dengan `pnpm smoke` pada build. Dua alias lama `/bidang-praktik/perceraian` dan `/bidang-praktik/retainer-lawyer` mengembalikan 301 ke URL kanonik. Keduanya tidak ada di sitemap. Tidak ada artikel Insight published pada data yang diuji; draft internal dan 12 ide cluster berada di `INSIGHT-DRAFTS.md`, di luar sitemap.

### SERP dan pesaing — snapshot eksploratif, 12 Desember 2026

Hasil pencarian memperlihatkan campuran halaman firma, direktori, dan sumber institusi. Hasil tidak cukup untuk menghitung jumlah kata atau schema tanpa membuka dan mengaudit masing-masing halaman; jangan menganggap snippet sebagai bukti bahwa schema tertentu dipakai.

- Kredit macet/somasi: hasil memuat materi layanan informasi hukum pemerintah dan halaman penagihan berorientasi kreditur, dengan bentuk tahapan umum dan FAQ. Sampel: [Halo JPN — penyelamatan kredit bermasalah](https://halojpn.kejaksaan.go.id/detail/2026-1346), [Jordan Legal — penagihan utang dan somasi](https://jordanlegal.id/id/layanan/penagihan-utang-somasi/), [Ridwan Saleh — kredit macet/perbankan](https://ridwansaleh.com/bidang-praktik/perbankan-fintech/).
- Lelang: hasil berisi aturan dan materi DJKN serta tulisan firma dengan checklist/FAQ; perlu menjaga perbedaan sumber resmi dan opini editorial. Sampel: [PMK 122/2023 — JDIH Kemenkeu](https://jdih.kemenkeu.go.id/dok/pmk-122-tahun-2023/summary), [PMK 86/2024 tentang Risalah Lelang](https://jdih.kemenkeu.go.id/dok/pmk-86-tahun-2024), [artikel DJKN tentang nilai limit](https://www.djkn.kemenkeu.go.id/artikel/baca/16820/Penetapan-Nilai-Limit-Dalam-Lelang-Eksekusi-Hak-Tanggungan-Mungkinkah-Dibawa-ke-Ranah-Pidana.html).
- Perceraian Jakarta Selatan: hasil mencampur halaman layanan berisi cakupan, langkah, dan FAQ dengan direktori berperingkat/ulasan. Sampel: [IHW Lawyer](https://imamhw.com/pengacara-perceraian-jakarta-selatan/) dan [Jasha directory](https://jashalegal.com/pengacara/spesialis/pengacara-perceraian/jakarta-selatan). Klaim, harga, nama perkara, rating, dan testimoni pesaing tidak dipindahkan.
- Retainer: hasil layanan umumnya menonjolkan paket, ruang lingkup, harga, atau CTA. Sampel: [Law Industry](https://lawindustry.id/corporate-services/legal-retainer/index.html), [One Law](https://onelaw.id/id/retainer), [Koto Azhar Partners](https://kaplawoffice.id/retainer/). Naskah situs kita tidak menggunakan angka harga atau klaim penghematan.

Lima belas pencarian eksploratif yang dijalankan (12 Desember 2026): “pengacara kredit macet Jakarta”; “somasi bank debitur kredit macet restrukturisasi pengacara”; “sengketa lelang hak tanggungan perlawanan lelang advokat Jakarta”; “risalah lelang nilai limit lelang hak tanggungan panduan”; “pengacara kredit macet Jakarta somasi bank restrukturisasi”; “pengacara sengketa lelang hak tanggungan Jakarta perlawanan lelang”; “pengacara perceraian Jakarta Selatan cerai hak asuh harta bersama”; “retainer lawyer Jakarta perusahaan konsultan hukum bulanan”; “pengacara debt recovery Jakarta penagihan piutang kreditur”; “pengacara litigasi perdata Jakarta sengketa perdata”; “jasa hukum korporasi Jakarta review kontrak”; “retainer lawyer vs jasa per perkara konsultan hukum bulanan perusahaan”; “perceraian Pengadilan Agama vs Pengadilan Negeri”; “hak asuh anak nafkah harta bersama perceraian Jakarta”; dan pencarian kredit macet/somasi yang dipersempit ke sumber hukum pemerintah.

Ini snapshot discovery, bukan audit metrik penuh 15 SERP: hasil/format yang terlihat dirangkum per cluster di atas, tetapi jumlah kata, schema masing-masing pesaing, dan konsistensi ranking tiap query **tidak diukur**. Query uji bulanan ada di `GEO-MONITORING.md`/`geo-queries.csv`; untuk mendapat data panjang/schema setiap query, inspeksi halaman 10 hasil teratas secara manual dan catat tanggal serta lokasi.

### Hasil indexability, render dan validasi schema

`pnpm smoke` lokal memverifikasi 18 route publik, metadata unik, OG/Twitter image, satu H1, JSON-LD valid, sitemap seluruhnya 200 dan memakai origin www, route publik lengkap, tidak ada `/admin`, `/api`, alias atau draft di sitemap, robots/llms.txt dapat diambil, link internal valid, dan redirect 301 alias. FAQ accordion ada di server HTML karena konten `<details>` berada di output SSR. Build gate memeriksa marker `[PERLU DATA`, `[VERIFIKASI`, `[KONFIRMASI` dan istilah promosi/hasil perkara.

Markup saat ini terdiri atas beberapa script JSON-LD per halaman (graph Organization/WebSite, Breadcrumb, Service/FAQ atau Person). ID saling mengacu dan parse lokal, tetapi permintaan “satu @graph” untuk setiap halaman belum terpenuhi. Validasi eksternal Schema.org/Rich Results Test belum dilakukan; jangan klaim lulus validator eksternal.

### SERP/CWV dan hal yang belum terverifikasi

- Pengukuran Lighthouse terakhir yang dijalankan ulang pada localhost: beranda mobile Performance 78, SEO 100, Accessibility 96, Best Practices 100 (LCP 1.43 s, CLS 0, TBT 924 ms); beranda desktop 95/100/96/100 (LCP 0.48 s, CLS 0, TBT 178 ms); lelang mobile 86/100/100/100 (LCP 1.14 s, CLS 0, TBT 563 ms); corporate-retainer mobile 84/100/100/100 (LCP 1.06 s, CLS 0, TBT 643 ms). Pengukuran kredit macet sebelumnya 92/100/100/100 (LCP 1.1 s, CLS 0); tidak dijalankan ulang pada putaran terakhir. INP tidak tersedia dari run lab ini. Angka bersifat snapshot build lokal, bukan Preview atau CrUX; route lain belum seluruhnya diuji. Target Performance 90 belum tercapai pada beranda mobile, lelang, dan retainer. Temuan lab utama tetap JavaScript tak terpakai dan blocking time; optimasi kode tidak dilakukan karena ruang lingkup ini melindungi tampilan visual.
- Production diterbitkan setelah izin eksplisit pada 13 Desember 2026: commit `a321488`, deployment `dpl_9bgk1q6adKfdAWCfMsFdrzivtHAJ`. Smoke test domain publik lulus untuk 18 rute; `www` merespons 200, apex dialihkan satu lompatan ke `https://www.ookmufrohim.com/` dan berakhir 200. `robots.txt`, `sitemap.xml`, `llms.txt`, serta dua redirect slug lama diperiksa langsung. Header Production memuat kebijakan preview/snippet normal, bukan `noindex`. Preview dilindungi Vercel Authentication; Production tetap publik pada domain resmi.
- NAP Pringsewu adalah lokasi yang diinformasikan, bukan klaim kantor/cabang. Belum ada konfirmasi status kunjungan.
- Verifikasi Search Console/Bing memerlukan token milik pemilik. `/en` opsional tidak dibuat. IndexNow tidak dikirim.
