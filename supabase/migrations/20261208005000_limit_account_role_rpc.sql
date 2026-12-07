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
    INSERT INTO public.hf_account_roles(user_id, account_type)
    VALUES (auth.uid(), t)
    ON CONFLICT (user_id, account_type) DO NOTHING;
  END LOOP;
END;
$function$;
