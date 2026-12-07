-- MADAR account model: only buyers and traders can publish marketplace content.
-- Keep legacy role rows intact; this migration only tightens new write eligibility.
DROP POLICY IF EXISTS hf_listings_insert_pending ON public.hf_listings;
CREATE POLICY hf_listings_insert_pending
ON public.hf_listings
FOR INSERT
TO authenticated
WITH CHECK (
  seller_id = (SELECT auth.uid())
  AND status = 'pending'
  AND (SELECT public.hf_has_role('trader'))
);

DROP POLICY IF EXISTS hf_services_insert ON public.hf_services;
CREATE POLICY hf_services_insert
ON public.hf_services
FOR INSERT
TO authenticated
WITH CHECK (
  owner_id = (SELECT auth.uid())
  AND status = 'active'
  AND (SELECT public.hf_has_role('trader'))
);

DROP POLICY IF EXISTS hf_supplier_quotes_seller_insert ON public.hf_supplier_quotes;
CREATE POLICY hf_supplier_quotes_seller_insert
ON public.hf_supplier_quotes
FOR INSERT
TO authenticated
WITH CHECK (
  seller_id = (SELECT auth.uid())
  AND (SELECT public.hf_has_role('trader'))
  AND EXISTS (
    SELECT 1
    FROM public.hf_inquiries AS i
    WHERE i.id = hf_supplier_quotes.inquiry_id
      AND i.buyer_id = hf_supplier_quotes.buyer_id
      AND i.seller_id = (SELECT auth.uid())
      AND i.status IN ('new', 'answered')
  )
);
