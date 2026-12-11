-- Allow only authenticated MADAR administrators to upload campaign images
-- into their own advertisement folder inside the public listing-images bucket.
drop policy if exists madar_listing_images_admin_advertisement_insert on storage.objects;

create policy madar_listing_images_admin_advertisement_insert
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'listing-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (select public.hf_is_admin())
);
