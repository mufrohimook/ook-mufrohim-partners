# Visual diff

Aturan: route lama tidak boleh berubah secara visual.

Baseline dan hasil perlu diambil pada lebar 375, 768, dan 1440 px untuk `/`, `/tentang`, `/bidang-praktik`, `/insight`, `/kontak`, `/kebijakan-privasi`, `/admin`, `/admin/login`, dan `/admin/setup`.

Perintah verifikasi lokal:

```powershell
npx playwright screenshot --device="Desktop Chrome" http://localhost:3000/ docs/visual-after/home-1440.png
```

Bandingkan folder baseline dan after dengan alat image diff. Percobaan menjalankan Playwright pada sesi ini gagal karena browser runner tidak tersedia, sehingga screenshot baseline/after belum berhasil dibuat dan hasil visual diff berstatus **belum terverifikasi**. CSS tambahan dibatasi pada namespace halaman baru; tidak ada komponen route lama yang diubah untuk menambahkan halaman SEO baru.
