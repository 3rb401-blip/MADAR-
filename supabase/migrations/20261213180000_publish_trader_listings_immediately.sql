-- MADAR: trader listings go live immediately after publishing.
-- Keep ownership and trader-role checks; only change the required initial status.
DROP POLICY IF EXISTS hf_listings_insert_pending ON public.hf_listings;
DROP POLICY IF EXISTS hf_listings_insert_active ON public.hf_listings;
CREATE POLICY hf_listings_insert_active
ON public.hf_listings
FOR INSERT
TO authenticated
WITH CHECK (
  seller_id = (SELECT auth.uid())
  AND status = 'active'
  AND (SELECT public.hf_has_role('trader'))
);
