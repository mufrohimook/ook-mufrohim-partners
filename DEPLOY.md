# Setup dan deploy

## Prasyarat

- Supabase project yang dimiliki kantor.
- Akses ke repository GitHub dan project Vercel `ook-mufrohim-partner`.
- Kunci disimpan langsung di Vercel atau `.env.local` lokal. Jangan kirim lewat chat atau commit.

## 1. Supabase

1. Buat project Supabase di akun kantor.
2. Jalankan file `supabase/migrations/202612080001_initial_insights_and_contact.sql` di SQL Editor atau dengan Supabase CLI.
3. Nonaktifkan pendaftaran publik dan kirim undangan melalui Authentication → Users ke alamat email kantor.
4. Sebelum penerima membuka undangan, salin UUID pengguna dan jalankan SQL berikut untuk memberinya role admin melalui tabel `profiles` yang dilindungi RLS:

   ```sql
   insert into public.profiles (id, role)
   values ('UUID_PENGGUNA_ADMIN', 'admin')
   on conflict (id) do update set role = 'admin';
   ```

5. Di Authentication → Email Templates → Invite User, gunakan isi `supabase/templates/invite.html`. URL `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}` membuka halaman konfirmasi; token ditukar lewat POST `verifyOtp` dan sesi disimpan dalam cookie server.
6. Pastikan tabel `insights`, `profiles`, `site_stats`, `consultation_requests` dan bucket `insight-covers` tersedia. Jangan unggah dokumen perkara/klien ke bucket publik.

## 2. Environment variables di Vercel

Di Project → Settings → Environment Variables, tambahkan ke Preview terlebih dahulu:

| Nama | Kegunaan |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://www.ookmufrohim.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL dari Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable/anon key Supabase; dibatasi oleh RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Hanya server untuk menyimpan permintaan setelah verifikasi; rahasia |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Site key Turnstile |
| `TURNSTILE_SECRET_KEY` | Secret Turnstile; hanya server |
| `CONTACT_FORM_ENABLED` | Biarkan `false` sampai kebijakan privasi dan pemrosesan data disetujui; lalu isi `true` |

`SUPABASE_SERVICE_ROLE_KEY` tidak boleh menggunakan awalan `NEXT_PUBLIC_`. Buat ulang deployment Preview setelah mengubah variabel. Halaman admin dan API menolak akses jika konfigurasi Supabase tidak tersedia. Setup undangan memanggil `auth.getUser()` dan memeriksa role `admin` dari tabel `profiles`; halaman login tetap publik.

## 3. Uji lokal

```powershell
pnpm install --frozen-lockfile
pnpm dev
pnpm typecheck
pnpm lint
pnpm build
```

Untuk Preview yang menguji login/CRUD, isi `.env.local` dari Secret Manager kantor, bukan dari chat. `.env*` sudah masuk `.gitignore`.

## 4. Preview dan pemeriksaan

Push branch kerja ke repository GitHub yang terhubung ke Vercel. Vercel membuat Preview untuk branch non-produksi. Uji responsive 375 px, tablet, desktop, canonical, schema, URL redirect, form, dan RLS. Dengan environment Supabase kosong, halaman publik tetap dibangun, formulir tidak aktif, `/admin` dialihkan ke login publik tanpa form, dan API admin menolak permintaan.

Jangan mempromosikan Preview ke Production sampai pengelola mengonfirmasi bahwa kunci sudah diisi langsung di Vercel dan seluruh pemeriksaan Preview lulus. Untuk Production, isi environment Production secara terpisah, deploy ulang branch produksi, lalu uji lagi URL lama, sitemap, robots, login, CRUD, upload, dan pengiriman form.

## Keamanan operasional

- Supabase Auth mengelola sesi cookie `HttpOnly`, `Secure` di production, `SameSite=Lax`; route handlers selalu memeriksa role admin dan RLS tetap aktif.
- Login/form mempunyai pembatas percobaan per-instance dan Turnstile untuk form. Tambahkan rate limit persisten pada Vercel Firewall dan atur rate limits Supabase Auth sebelum mengaktifkan Production.
- Formulir tetap nonaktif sampai pengelola mengesahkan kebijakan privasi, masa simpan, pengelola data, serta proses permintaan hak subjek data.
- Artikel hukum hanya boleh dipublikasikan setelah ditinjau advokat. Hindari nama klien, detail perkara rahasia, testimoni tanpa persetujuan, janji hasil, atau dasar hukum yang belum diverifikasi.
