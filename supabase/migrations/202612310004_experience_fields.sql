alter table public.experience_items add column if not exists legal_area text not null default 'Hukum';
alter table public.experience_items add column if not exists year integer;
alter table public.experience_items add column if not exists description text not null default '';
update public.experience_items set description = concat_ws(E'\n\n', nullif(situation,''), nullif(approach,'')) where description = '';
alter table public.experience_items drop constraint if exists experience_items_year_check;
alter table public.experience_items add constraint experience_items_year_check check (year is null or year between 1900 and 2200);
