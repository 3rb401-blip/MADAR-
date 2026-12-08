-- A trader's showroom profile is optional. An active listing owned by a trader
-- is sufficient for a buyer to send an inquiry; do not require a business-profile row.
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
    JOIN public.hf_account_roles AS trader_role
      ON trader_role.user_id = l.seller_id
     AND trader_role.account_type = 'trader'
    WHERE l.id = hf_inquiries.listing_id
      AND l.status = 'active'
      AND l.seller_id = hf_inquiries.seller_id
      AND l.seller_id <> (SELECT auth.uid())
  )
);
