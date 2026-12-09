ALTER TABLE public.hf_profiles
  ADD COLUMN IF NOT EXISTS onboarding_complete boolean NOT NULL DEFAULT false;

-- Existing MADAR accounts are already established; do not force them through
-- the new Google first-login setup flow.
UPDATE public.hf_profiles
SET onboarding_complete = true
WHERE onboarding_complete = false;
