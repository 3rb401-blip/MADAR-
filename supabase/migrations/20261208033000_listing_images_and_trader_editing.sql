-- MADAR listing image uploads and trader listing management.
-- Apply this migration in the Supabase project before using the new dashboard controls.

ALTER TABLE public.hf_listings
  ADD COLUMN IF NOT EXISTS image_urls text[] NOT NULL DEFAULT '{}';

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'listing-images',
  'listing-images',
  true,
  10485760,
  ARRAY['image/jpeg','image/png','image/webp','image/avif']
)
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = 10485760,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS hf_listings_trader_update_own ON public.hf_listings;
CREATE POLICY hf_listings_trader_update_own
ON public.hf_listings
FOR UPDATE
TO authenticated
USING (
  seller_id = (SELECT auth.uid())
  AND (SELECT public.hf_has_role('trader'))
)
WITH CHECK (
  seller_id = (SELECT auth.uid())
  AND (SELECT public.hf_has_role('trader'))
);

DROP POLICY IF EXISTS hf_listings_trader_delete_own ON public.hf_listings;
CREATE POLICY hf_listings_trader_delete_own
ON public.hf_listings
FOR DELETE
TO authenticated
USING (
  seller_id = (SELECT auth.uid())
  AND (SELECT public.hf_has_role('trader'))
);

DROP POLICY IF EXISTS madar_listing_images_public_read ON storage.objects;
CREATE POLICY madar_listing_images_public_read
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'listing-images');

DROP POLICY IF EXISTS madar_listing_images_trader_insert ON storage.objects;
CREATE POLICY madar_listing_images_trader_insert
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'listing-images'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  AND (SELECT public.hf_has_role('trader'))
);

DROP POLICY IF EXISTS madar_listing_images_trader_update ON storage.objects;
CREATE POLICY madar_listing_images_trader_update
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'listing-images'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  AND (SELECT public.hf_has_role('trader'))
)
WITH CHECK (
  bucket_id = 'listing-images'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  AND (SELECT public.hf_has_role('trader'))
);

DROP POLICY IF EXISTS madar_listing_images_trader_delete ON storage.objects;
CREATE POLICY madar_listing_images_trader_delete
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'listing-images'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  AND (SELECT public.hf_has_role('trader'))
);
