alter table public.hf_paid_ad_requests add column if not exists payment_proof_path text;
alter table public.hf_paid_ad_requests alter column payment_proof_url drop not null;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('paid-ad-proofs','paid-ad-proofs',false,4194304,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=4194304,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists madar_paid_ad_proof_insert on storage.objects;
create policy madar_paid_ad_proof_insert on storage.objects for insert to authenticated
with check (bucket_id='paid-ad-proofs' and (storage.foldername(name))[1]=(select auth.uid())::text and (storage.foldername(name))[2]='paid-ad-requests');
drop policy if exists madar_paid_ad_proof_read on storage.objects;
create policy madar_paid_ad_proof_read on storage.objects for select to authenticated
using (bucket_id='paid-ad-proofs' and ((storage.foldername(name))[1]=(select auth.uid())::text or (select public.hf_is_admin())));
