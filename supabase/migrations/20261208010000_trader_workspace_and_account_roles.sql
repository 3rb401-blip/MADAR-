-- MADAR: enforce the two supported account types and align trader permissions.
ALTER TABLE public.hf_account_roles
  DROP CONSTRAINT IF EXISTS hf_account_roles_type_chk;
ALTER TABLE public.hf_account_roles
  ADD CONSTRAINT hf_account_roles_type_chk
  CHECK (account_type IN ('buyer', 'trader'));

ALTER TABLE public.hf_business_profiles
  DROP CONSTRAINT IF EXISTS hf_business_profiles_type_chk;
ALTER TABLE public.hf_business_profiles
  ADD CONSTRAINT hf_business_profiles_type_chk
  CHECK (business_type = 'trader');

DROP POLICY IF EXISTS hf_listings_insert_pending ON public.hf_listings;
CREATE POLICY hf_listings_insert_pending ON public.hf_listings
  FOR INSERT TO authenticated
  WITH CHECK (
    seller_id = (SELECT auth.uid())
    AND status = 'pending'
    AND (SELECT public.hf_has_role('trader'))
  );

DROP POLICY IF EXISTS hf_services_insert ON public.hf_services;
CREATE POLICY hf_services_insert ON public.hf_services
  FOR INSERT TO authenticated
  WITH CHECK (
    owner_id = (SELECT auth.uid())
    AND status = 'active'
    AND (SELECT public.hf_has_role('trader'))
  );

DROP POLICY IF EXISTS hf_branches_write ON public.hf_branches;
CREATE POLICY hf_branches_write ON public.hf_branches
  FOR ALL TO authenticated
  USING (owner_id = (SELECT auth.uid()))
  WITH CHECK (
    owner_id = (SELECT auth.uid())
    AND (SELECT public.hf_has_role('trader'))
  );

CREATE OR REPLACE FUNCTION public.hf_create_user_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  selected_role TEXT;
  selected_activity TEXT;
BEGIN
  INSERT INTO public.hf_profiles (user_id, full_name, phone, whatsapp)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'phone',
    COALESCE(NEW.raw_user_meta_data ->> 'whatsapp', NEW.raw_user_meta_data ->> 'phone')
  )
  ON CONFLICT (user_id) DO NOTHING;

  IF jsonb_typeof(NEW.raw_user_meta_data -> 'account_types') = 'array' THEN
    FOR selected_role IN
      SELECT jsonb_array_elements_text(NEW.raw_user_meta_data -> 'account_types')
    LOOP
      IF selected_role IN ('buyer', 'trader') THEN
        INSERT INTO public.hf_account_roles (user_id, account_type)
        VALUES (NEW.id, selected_role)
        ON CONFLICT (user_id, account_type) DO NOTHING;

        IF jsonb_typeof(NEW.raw_user_meta_data -> 'activities' -> selected_role) = 'array' THEN
          FOR selected_activity IN
            SELECT jsonb_array_elements_text(NEW.raw_user_meta_data -> 'activities' -> selected_role)
          LOOP
            INSERT INTO public.hf_account_activities (user_id, account_type, activity_name)
            VALUES (NEW.id, selected_role, selected_activity)
            ON CONFLICT (user_id, account_type, activity_name) DO NOTHING;
          END LOOP;
        END IF;
      END IF;
    END LOOP;
  ELSE
    INSERT INTO public.hf_account_roles (user_id, account_type)
    VALUES (NEW.id, 'buyer')
    ON CONFLICT (user_id, account_type) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$function$;


-- Keep seller self-service status changes consistent across both existing guards.
CREATE OR REPLACE FUNCTION public.hf_protect_listing_status()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status
     AND auth.uid() IS NOT NULL
     AND NOT public.hf_is_admin()
     AND NOT (
       (OLD.status = 'active' AND NEW.status = 'paused')
       OR (OLD.status = 'paused' AND NEW.status = 'active')
     )
  THEN
    RAISE EXCEPTION 'Listing status can only be changed by an administrator or the listing owner for pause/resume.';
  END IF;
  RETURN NEW;
END;
$function$;
