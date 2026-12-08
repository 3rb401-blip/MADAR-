-- MADAR vendor-first showroom media and free-form product details.
-- Keep legacy stone reference tables for historical listing compatibility; new listings no longer depend on them.
ALTER TABLE public.hf_listings
  ALTER COLUMN stone_type_id DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS material_name text,
  ADD COLUMN IF NOT EXISTS material_type text,
  ADD COLUMN IF NOT EXISTS color text,
  ADD COLUMN IF NOT EXISTS pattern text,
  ADD COLUMN IF NOT EXISTS video_urls text[] NOT NULL DEFAULT '{}';

ALTER TABLE public.hf_listings
  DROP CONSTRAINT IF EXISTS hf_listings_image_urls_limit,
  DROP CONSTRAINT IF EXISTS hf_listings_video_urls_limit,
  ADD CONSTRAINT hf_listings_image_urls_limit CHECK (cardinality(image_urls) <= 12),
  ADD CONSTRAINT hf_listings_video_urls_limit CHECK (cardinality(video_urls) <= 3);

UPDATE storage.buckets
SET file_size_limit = 4194304,
    allowed_mime_types = ARRAY['image/jpeg','image/png','image/webp','image/avif']
WHERE id = 'listing-images';

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('listing-videos','listing-videos',true,26214400,ARRAY['video/mp4','video/webm','video/quicktime'])
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = 26214400,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS madar_listing_videos_public_read ON storage.objects;
CREATE POLICY madar_listing_videos_public_read
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'listing-videos');

DROP POLICY IF EXISTS madar_listing_videos_trader_insert ON storage.objects;
CREATE POLICY madar_listing_videos_trader_insert
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'listing-videos' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text AND (SELECT public.hf_has_role('trader')));

DROP POLICY IF EXISTS madar_listing_videos_trader_update ON storage.objects;
CREATE POLICY madar_listing_videos_trader_update
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'listing-videos' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text AND (SELECT public.hf_has_role('trader')))
WITH CHECK (bucket_id = 'listing-videos' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text AND (SELECT public.hf_has_role('trader')));

DROP POLICY IF EXISTS madar_listing_videos_trader_delete ON storage.objects;
CREATE POLICY madar_listing_videos_trader_delete
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'listing-videos' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text AND (SELECT public.hf_has_role('trader')));
