-- Index the nullable moderator foreign key for efficient user cleanup and joins.
CREATE INDEX IF NOT EXISTS hf_reviews_moderated_by_idx
  ON public.hf_reviews (moderated_by);
