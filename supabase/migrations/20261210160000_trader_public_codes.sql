-- Assign every trader a permanent, unique 12-digit public identifier.
ALTER TABLE public.hf_public_profiles
  ADD COLUMN IF NOT EXISTS trader_code text;

CREATE UNIQUE INDEX IF NOT EXISTS hf_public_profiles_trader_code_uidx
  ON public.hf_public_profiles (trader_code)
  WHERE trader_code IS NOT NULL;

ALTER TABLE public.hf_public_profiles
  DROP CONSTRAINT IF EXISTS hf_public_profiles_trader_code_format_check;
ALTER TABLE public.hf_public_profiles
  ADD CONSTRAINT hf_public_profiles_trader_code_format_check
  CHECK (trader_code IS NULL OR trader_code ~ '^[1-9][0-9]{11}$');

CREATE OR REPLACE FUNCTION private.hf_assign_trader_code()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  candidate text;
BEGIN
  IF NEW.account_type = 'trader' THEN
    IF NEW.trader_code IS NULL OR NEW.trader_code = '' THEN
      LOOP
        candidate := (floor(random() * 900000000000)::bigint + 100000000000)::text;
        EXIT WHEN NOT EXISTS (
          SELECT 1 FROM public.hf_public_profiles p
          WHERE p.trader_code = candidate
            AND p.user_id <> NEW.user_id
        );
      END LOOP;
      NEW.trader_code := candidate;
    END IF;
  ELSE
    NEW.trader_code := NULL;
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS hf_assign_trader_code ON public.hf_public_profiles;
CREATE TRIGGER hf_assign_trader_code
BEFORE INSERT OR UPDATE OF account_type, trader_code
ON public.hf_public_profiles
FOR EACH ROW
EXECUTE FUNCTION private.hf_assign_trader_code();

-- Backfill traders already present; the trigger guarantees uniqueness.
UPDATE public.hf_public_profiles
SET trader_code = NULL
WHERE account_type = 'trader' AND trader_code IS NULL;
