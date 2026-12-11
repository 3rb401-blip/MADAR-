alter table public.hf_advertisements
  add column if not exists listing_ids bigint[] not null default '{}';

comment on column public.hf_advertisements.listing_ids is
  'MADAR listing IDs featured by trader-sourced homepage advertisements.';
