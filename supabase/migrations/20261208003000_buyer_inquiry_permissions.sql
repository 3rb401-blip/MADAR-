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
    WHERE l.id = hf_inquiries.listing_id
      AND l.status = 'active'
      AND (SELECT public.hf_has_role('trader')) = true
  )
);
