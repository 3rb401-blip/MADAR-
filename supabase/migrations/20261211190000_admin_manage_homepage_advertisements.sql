-- Allow administrators to create, update and delete homepage advertisements.
grant select on public.hf_advertisements to anon, authenticated;
grant insert, update, delete on public.hf_advertisements to authenticated;

drop policy if exists hf_ads_admin_manage on public.hf_advertisements;
create policy hf_ads_admin_manage
on public.hf_advertisements
for all
to authenticated
using (public.hf_is_admin())
with check (public.hf_is_admin());
