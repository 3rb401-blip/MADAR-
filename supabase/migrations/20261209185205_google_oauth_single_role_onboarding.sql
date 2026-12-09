-- Google OAuth onboarding must be able to replace the trigger's default buyer role
-- with the single account type selected by the user during first-login setup.
CREATE OR REPLACE FUNCTION public.hf_set_accounts(p_types text[])
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  t text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not authenticated';
  END IF;
  IF p_types IS NULL OR cardinality(p_types) = 0 THEN
    RAISE EXCEPTION 'choose at least one account type';
  END IF;
  FOREACH t IN ARRAY p_types LOOP
    IF t NOT IN ('buyer', 'trader') THEN
      RAISE EXCEPTION 'invalid account type: %', t;
    END IF;
  END LOOP;

  DELETE FROM public.hf_account_roles
  WHERE user_id = auth.uid()
    AND NOT (account_type = ANY(p_types));

  FOREACH t IN ARRAY p_types LOOP
    INSERT INTO public.hf_account_roles(user_id, account_type)
    VALUES (auth.uid(), t)
    ON CONFLICT (user_id, account_type) DO NOTHING;
  END LOOP;
END;
$function$;
