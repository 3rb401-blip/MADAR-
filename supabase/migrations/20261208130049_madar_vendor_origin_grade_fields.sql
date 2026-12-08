ALTER TABLE public.hf_listings
  ADD COLUMN IF NOT EXISTS origin text,
  ADD COLUMN IF NOT EXISTS grade text;