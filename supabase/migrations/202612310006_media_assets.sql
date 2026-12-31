create table if not exists public.media_assets (
  path text primary key,
  display_name text not null,
  alt_text text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.media_assets enable row level security;
create policy "admins manage media assets" on public.media_assets for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.media_assets to authenticated;
create trigger media_assets_set_updated_at before update on public.media_assets for each row execute function public.set_updated_at();
