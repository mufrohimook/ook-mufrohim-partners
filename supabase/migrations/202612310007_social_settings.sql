drop policy if exists "public reads published site_settings" on public.site_settings;
create policy "public reads published site_settings" on public.site_settings for select to anon, authenticated using (setting_key in ('name','tagline','email','whatsapp','whatsapp_href','address_primary','address_secondary','city','hours','instagram','linkedin','facebook'));
insert into public.site_settings(setting_key,setting_value) values ('instagram',''),('linkedin',''),('facebook','') on conflict (setting_key) do nothing;
