-- Buyers may create inquiries only for active listings offered by registered traders.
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
    JOIN public.hf_account_roles AS seller_role
      ON seller_role.user_id = l.seller_id
     AND seller_role.account_type = 'trader'
    WHERE l.id = hf_inquiries.listing_id
      AND l.status = 'active'
  )
);
