-- Use the public trader storefront profile as the seller eligibility source.
-- This avoids querying the private account-role table from a buyer's RLS context.
DROP POLICY IF EXISTS hf_inq_insert ON public.hf_inquiries;
CREATE POLICY hf_inq_insert
ON public.hf_inquiries
FOR INSERT
TO authenticated
WITH CHECK (
  buyer_id = (SELECT auth.uid())
  AND (SELECT public.hf_has_role('buyer'))
  AND EXISTS (
    SELECT 1
    FROM public.hf_listings AS l
    JOIN public.hf_business_profiles AS bp
      ON bp.user_id = l.seller_id
     AND bp.business_type = 'trader'
    WHERE l.id = hf_inquiries.listing_id
      AND l.status = 'active'
  )
);
