drop policy if exists hf_reviews_admin_delete on public.hf_reviews;
create policy hf_reviews_admin_delete on public.hf_reviews
for delete to authenticated
using ((select public.hf_is_admin()));
