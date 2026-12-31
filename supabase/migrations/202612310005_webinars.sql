create table if not exists public.webinars (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 5 and 180),
  starts_at timestamptz not null,
  speaker text not null check (char_length(speaker) between 2 and 160),
  poster_url text,
  registration_url text,
  status text not null default 'draft' check (status in ('draft','published')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.webinars enable row level security;
create policy "public reads published webinars" on public.webinars for select to anon, authenticated using (status = 'published');
create policy "admins manage webinars" on public.webinars for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.webinars to anon, authenticated;
grant insert, update, delete on public.webinars to authenticated;
create trigger webinars_set_updated_at before update on public.webinars for each row execute function public.set_updated_at();
