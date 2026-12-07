# Domain utama dan redirect Vercel

Saat ini `vercel.json` memiliki rewrite `/` ke `/management.html`. Itu membuat root beranda berpotensi menampilkan dashboard noindex. Jangan tambahkan redirect tambahan sampai pemilik mengonfirmasi domain utama di dashboard.

1. Buka Project → Settings → Domains di Vercel.
2. Tetapkan `www.ookmufrohim.com` sebagai Primary Domain bila versi www yang dipilih, atau domain apex bila memilih non-www.
3. Tambahkan kedua hostname dan gunakan fitur redirect domain bawaan Vercel untuk mengarahkan hostname sekunder ke Primary Domain.
4. Pastikan domain produksi terverifikasi, SSL aktif, dan pengaturan DNS sesuai panduan Vercel.
5. Periksa keempat varian:

```sh
curl -I http://ookmufrohim.com/
curl -I https://ookmufrohim.com/
curl -I http://www.ookmufrohim.com/
curl -I https://www.ookmufrohim.com/
```

Setiap URL non-kanonis seharusnya memberi redirect permanen ke URL final; URL final merespons 200 tanpa loop.

Contoh opsional saja (jangan terapkan sebelum pemilik memilih domain utama):

```json
{
  "redirects": [
    { "source": "/:path*", "has": [{ "type": "host", "value": "ookmufrohim.com" }], "destination": "https://www.ookmufrohim.com/:path*", "permanent": true }
  ]
}
```

Aturan di atas contoh untuk apex → www; root rewrite yang saat ini ada harus ditinjau terpisah agar tidak mengambil alih rute situs.
