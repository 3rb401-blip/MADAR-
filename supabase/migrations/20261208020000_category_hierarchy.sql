ALTER TABLE public.hf_categories
  ADD COLUMN IF NOT EXISTS parent_id bigint
  REFERENCES public.hf_categories(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS hf_categories_parent_id_idx
  ON public.hf_categories(parent_id);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'hf_categories_parent_not_self'
      AND conrelid = 'public.hf_categories'::regclass
  ) THEN
    ALTER TABLE public.hf_categories
      ADD CONSTRAINT hf_categories_parent_not_self
      CHECK (parent_id IS NULL OR parent_id <> id);
  END IF;
END $$;
