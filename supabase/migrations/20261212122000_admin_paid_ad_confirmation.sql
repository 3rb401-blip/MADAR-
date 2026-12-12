grant update on public.hf_paid_ad_requests to authenticated;
drop policy if exists hf_paid_ad_requests_admin_update on public.hf_paid_ad_requests;
create policy hf_paid_ad_requests_admin_update on public.hf_paid_ad_requests for update to authenticated using (public.hf_is_admin()) with check (public.hf_is_admin());
