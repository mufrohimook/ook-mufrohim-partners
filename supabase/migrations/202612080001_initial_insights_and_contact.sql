create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'editor' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create table if not exists public.insights (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 8 and 180),
  summary text not null check (char_length(summary) between 20 and 320),
  description text,
  content_markdown text not null check (char_length(content_markdown) between 40 and 50000),
  category text not null default 'Hukum',
  cover_image text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  author text,
  author_name text,
  published_at timestamptz,
  meta_title text,
  meta_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Additive compatibility for the earlier draft schema (description/author_name).
alter table public.insights add column if not exists summary text;
alter table public.insights add column if not exists description text;
alter table public.insights add column if not exists category text not null default 'Hukum';
alter table public.insights add column if not exists cover_image text;
alter table public.insights add column if not exists author text;
alter table public.insights add column if not exists author_name text;
alter table public.insights add column if not exists meta_title text;
alter table public.insights add column if not exists meta_description text;
update public.insights
  set summary = coalesce(nullif(summary, ''), nullif(description, ''), title)
  where summary is null or summary = '';
update public.insights
  set author = coalesce(nullif(author, ''), nullif(author_name, ''))
  where author is null or author = '';
alter table public.insights alter column summary set not null;
alter table public.insights alter column description drop not null;

create or replace function public.sync_insight_legacy_fields()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.summary = coalesce(nullif(new.summary, ''), nullif(new.description, ''), new.title);
  new.description = coalesce(nullif(new.description, ''), new.summary);
  new.author = coalesce(nullif(new.author, ''), nullif(new.author_name, ''));
  new.author_name = coalesce(nullif(new.author_name, ''), new.author);
  return new;
end;
$$;
drop trigger if exists insights_sync_legacy_fields on public.insights;
create trigger insights_sync_legacy_fields
before insert or update on public.insights
for each row execute function public.sync_insight_legacy_fields();

create index if not exists insights_publication_idx
  on public.insights (published_at desc)
  where status = 'published';

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists insights_set_updated_at on public.insights;
create trigger insights_set_updated_at
before update on public.insights
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.insights enable row level security;

drop policy if exists "profile owner can read own role" on public.profiles;
create policy "profile owner can read own role" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

drop policy if exists "public reads published insights" on public.insights;
drop policy if exists "Public reads published insights" on public.insights;
create policy "public reads published insights" on public.insights
  for select to anon, authenticated
  using (status = 'published' and published_at is not null and published_at <= now());

drop policy if exists "admins manage insights" on public.insights;
create policy "admins manage insights" on public.insights
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select on public.insights to anon, authenticated;
grant insert, update, delete on public.insights to authenticated;
grant select on public.profiles to authenticated;

create table if not exists public.site_stats (
  id uuid primary key default gen_random_uuid(),
  label text not null check (char_length(label) between 2 and 80),
  value text not null check (char_length(value) between 1 and 30),
  sort_order integer not null default 0 check (sort_order between 0 and 999),
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists site_stats_set_updated_at on public.site_stats;
create trigger site_stats_set_updated_at
before update on public.site_stats
for each row execute function public.set_updated_at();

alter table public.site_stats enable row level security;
drop policy if exists "public reads selected stats" on public.site_stats;
create policy "public reads selected stats" on public.site_stats
  for select to anon, authenticated using (is_public = true);
drop policy if exists "admins manage stats" on public.site_stats;
create policy "admins manage stats" on public.site_stats
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.site_stats to anon, authenticated;
grant insert, update, delete on public.site_stats to authenticated;

create table if not exists public.consultation_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) <= 254),
  phone text check (phone is null or char_length(phone) <= 30),
  practice_area text not null check (char_length(practice_area) between 2 and 100),
  message text not null check (char_length(message) between 20 and 1500),
  created_at timestamptz not null default now()
);
alter table public.consultation_requests enable row level security;
drop policy if exists "admins read consultation requests" on public.consultation_requests;
create policy "admins read consultation requests" on public.consultation_requests
  for select to authenticated using (public.is_admin());
grant select on public.consultation_requests to authenticated;
-- No anon insert policy: the server validates consent and Turnstile, then inserts with the server-only service key.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('insight-covers', 'insight-covers', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "public reads insight covers" on storage.objects;
create policy "public reads insight covers" on storage.objects
  for select to anon, authenticated using (bucket_id = 'insight-covers');
drop policy if exists "admins upload insight covers" on storage.objects;
create policy "admins upload insight covers" on storage.objects
  for insert to authenticated with check (bucket_id = 'insight-covers' and public.is_admin());
drop policy if exists "admins update insight covers" on storage.objects;
create policy "admins update insight covers" on storage.objects
  for update to authenticated using (bucket_id = 'insight-covers' and public.is_admin())
  with check (bucket_id = 'insight-covers' and public.is_admin());
drop policy if exists "admins delete insight covers" on storage.objects;
create policy "admins delete insight covers" on storage.objects
  for delete to authenticated using (bucket_id = 'insight-covers' and public.is_admin());
