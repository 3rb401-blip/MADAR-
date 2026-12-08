-- MADAR marketplace policy hardening and seller status transitions.
-- Remove legacy owner-only policies that bypass the trader role check.
DROP POLICY IF EXISTS hf_listings_update_own ON public.hf_listings;
DROP POLICY IF EXISTS hf_listings_delete_own ON public.hf_listings;

-- The older trigger blocked every client-side status change, including the
-- seller transitions already validated by hf_listings_guard().
DROP TRIGGER IF EXISTS hf_listing_status_guard ON public.hf_listings;

-- Only traders may manage their own storefront profile.
DROP POLICY IF EXISTS hf_business_profiles_insert_own ON public.hf_business_profiles;
CREATE POLICY hf_business_profiles_insert_own
ON public.hf_business_profiles
FOR INSERT TO authenticated
WITH CHECK (
  user_id = (SELECT auth.uid())
  AND (SELECT public.hf_has_role('trader'))
);

DROP POLICY IF EXISTS hf_business_profiles_update_own ON public.hf_business_profiles;
CREATE POLICY hf_business_profiles_update_own
ON public.hf_business_profiles
FOR UPDATE TO authenticated
USING (
  user_id = (SELECT auth.uid())
  AND (SELECT public.hf_has_role('trader'))
)
WITH CHECK (
  user_id = (SELECT auth.uid())
  AND (SELECT public.hf_has_role('trader'))
);

DROP POLICY IF EXISTS hf_business_profiles_delete_own ON public.hf_business_profiles;
CREATE POLICY hf_business_profiles_delete_own
ON public.hf_business_profiles
FOR DELETE TO authenticated
USING (
  user_id = (SELECT auth.uid())
  AND (SELECT public.hf_has_role('trader'))
);

-- Services are also trader-owned marketplace content.
DROP POLICY IF EXISTS hf_services_delete ON public.hf_services;
CREATE POLICY hf_services_delete
ON public.hf_services
FOR DELETE TO authenticated
USING (
  owner_id = (SELECT auth.uid())
  AND (SELECT public.hf_has_role('trader'))
);

DROP POLICY IF EXISTS hf_services_update ON public.hf_services;
CREATE POLICY hf_services_update
ON public.hf_services
FOR UPDATE TO authenticated
USING (
  (owner_id = (SELECT auth.uid()) AND (SELECT public.hf_has_role('trader')))
  OR (SELECT public.hf_is_admin())
)
WITH CHECK (
  (owner_id = (SELECT auth.uid()) AND (SELECT public.hf_has_role('trader')))
  OR (SELECT public.hf_is_admin())
);
