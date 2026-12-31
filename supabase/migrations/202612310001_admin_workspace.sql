-- Additive CMS tables for the existing admin. Public reads are limited to published rows.
create table if not exists public.professionals (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  full_name text not null check (char_length(full_name) between 2 and 160),
  title text not null default '',
  bio text not null default '',
  education text not null default '',
  image_url text,
  status text not null default 'draft' check (status in ('draft','published')),
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create table if not exists public.experience_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 3 and 180),
  situation text not null default '',
  approach text not null default '',
  status text not null default 'draft' check (status in ('draft','published')),
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create table if not exists public.seo_settings (
  page_key text primary key check (page_key in ('home','about','practices','insight','contact')),
  title text not null check (char_length(title) between 10 and 70),
  description text not null check (char_length(description) between 50 and 160),
  canonical_path text not null default '/',
  og_image text,
  updated_at timestamptz not null default now()
);
create table if not exists public.site_settings (
  setting_key text primary key,
  setting_value text not null,
  updated_at timestamptz not null default now()
);

alter table public.consultation_requests add column if not exists status text not null default 'new';
alter table public.consultation_requests add column if not exists internal_note text not null default '';
alter table public.consultation_requests add column if not exists updated_at timestamptz not null default now();
alter table public.consultation_requests drop constraint if exists consultation_requests_status_check;
alter table public.consultation_requests add constraint consultation_requests_status_check check (status in ('new','in_progress','closed'));

do $$ declare t text; begin
  foreach t in array array['professionals','experience_items','seo_settings','site_settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "public reads published %1$s" on public.%1$I', t);
    if t in ('professionals','experience_items') then
      execute format('create policy "public reads published %1$s" on public.%1$I for select to anon, authenticated using (status = ''published'')', t);
    elsif t = 'seo_settings' then
      execute format('create policy "public reads published %1$s" on public.%1$I for select to anon, authenticated using (true)', t);
    else
      execute format('create policy "public reads published %1$s" on public.%1$I for select to anon, authenticated using (setting_key in (''name'',''tagline'',''email'',''whatsapp'',''whatsapp_href'',''address_primary'',''address_secondary'',''city'',''hours''))', t);
    end if;
    execute format('drop policy if exists "admins manage %1$s" on public.%1$I', t);
    execute format('create policy "admins manage %1$s" on public.%1$I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;
drop policy if exists "admins update consultation requests" on public.consultation_requests;
drop policy if exists "admins delete consultation requests" on public.consultation_requests;
create policy "admins update consultation requests" on public.consultation_requests for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admins delete consultation requests" on public.consultation_requests for delete to authenticated using (public.is_admin());
grant update, delete on public.consultation_requests to authenticated;

create trigger professionals_set_updated_at before update on public.professionals for each row execute function public.set_updated_at();
create trigger experience_items_set_updated_at before update on public.experience_items for each row execute function public.set_updated_at();
create trigger seo_settings_set_updated_at before update on public.seo_settings for each row execute function public.set_updated_at();
create trigger site_settings_set_updated_at before update on public.site_settings for each row execute function public.set_updated_at();
create trigger consultation_requests_set_updated_at before update on public.consultation_requests for each row execute function public.set_updated_at();

insert into public.seo_settings(page_key,title,description,canonical_path) values
('home','Kantor Hukum Jakarta | OOK MUFROHIM & PARTNERS','OOK MUFROHIM & PARTNERS memberikan solusi hukum untuk individu dan perusahaan di Indonesia. Kenali layanan firma dan mulai konsultasi hukum.','/'),
('about','Tentang Firma Hukum | OOK MUFROHIM & PARTNERS','Kenali OOK MUFROHIM & PARTNERS, firma hukum yang melayani individu dan perusahaan dengan pendekatan profesional dan strategis. Pelajari profil kami.','/tentang'),
('practices','Bidang Praktik Hukum Jakarta | OOK MUFROHIM','Kenali cakupan litigasi, hukum korporasi, kredit macet, lelang, keluarga, ketenagakerjaan, dan kekayaan intelektual yang dapat dibahas bersama firma.','/bidang-praktik'),
('insight','Insight Hukum | OOK MUFROHIM & PARTNERS','Baca insight hukum umum dari OOK MUFROHIM & PARTNERS tentang layanan dan isu hukum yang relevan. Temukan pembahasan dan mulai konsultasi awal.','/insight'),
('contact','Konsultasi Hukum | OOK MUFROHIM & PARTNERS','Sampaikan kebutuhan hukum Anda kepada OOK MUFROHIM & PARTNERS di Jakarta melalui formulir konsultasi awal. Pelajari langkah untuk menghubungi firma.','/kontak')
on conflict (page_key) do nothing;
insert into public.site_settings(setting_key,setting_value) values
('name','OOK MUFROHIM & PARTNERS'),('tagline','Counsel You Can Trust'),('email','mufrohimook@gmail.com'),('whatsapp','0859 2827 391'),('whatsapp_href','628592827391'),('address_primary','Jl Kedondong No 22, Jagakarsa, Jakarta Selatan, DKI Jakarta'),('address_secondary','Pringsewu, Lampung'),('city','Jakarta, Indonesia'),('hours','Senin–Jumat · 09.00–18.00 WIB')
on conflict (setting_key) do nothing;

insert into public.experience_items(slug,title,situation,approach,status,sort_order) values
('sengketa-lelang-hak-tanggungan','Sengketa lelang hak tanggungan','Pemilik agunan mempertanyakan pemberitahuan, proses, atau nilai limit lelang.','Menelaah urutan dokumen kredit, surat peringatan, pengumuman, dan risalah lelang untuk memetakan opsi yang dapat dibahas.','published',1),
('eksekusi-dan-hak-pihak-ketiga','Eksekusi dan hak pihak ketiga','Pihak yang tidak terlibat dalam perkara menghadapi eksekusi atas aset yang diklaim sebagai miliknya.','Memeriksa dasar hak dan dokumen terkait sebelum menentukan langkah yang dapat ditempuh.','published',2),
('wanprestasi-transaksi-properti','Wanprestasi dalam transaksi properti','Para pihak berbeda pendapat mengenai kewajiban pembayaran atau kelanjutan proses jual beli.','Menguraikan kewajiban dalam perjanjian, kronologi, bukti pembayaran, dan opsi penyelesaian.','published',3)
on conflict (slug) do nothing;
insert into public.professionals(slug,full_name,title,bio,education,image_url,status,sort_order) values
('ook-mufrohim','Ook Mufrohim, S.H., M.H.','Managing Partner','Ook Mufrohim, S.H., M.H. adalah Managing Partner OOK MUFROHIM & PARTNERS. Ia berpengalaman selama enam tahun di bidang hukum, termasuk sebagai legal corporate dan lawyer yang menangani kebutuhan hukum perusahaan dan sengketa. Ia menempuh pendidikan Sarjana Hukum di Universitas Negeri Semarang dan Magister Hukum di Universitas Diponegoro.','Magister Hukum (M.H.), Universitas Diponegoro; Sarjana Hukum (S.H.), Universitas Negeri Semarang','/images/ook-mufrohim.png','published',1)
on conflict (slug) do nothing;

