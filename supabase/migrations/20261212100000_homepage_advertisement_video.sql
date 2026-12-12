-- Add optional short video creatives to the homepage advertising space.
alter table public.hf_advertisements
  add column if not exists video_url text;

-- Keep the existing image formats and allow short MP4/WebM ad videos.
update storage.buckets
set
  allowed_mime_types = case
    when allowed_mime_types is null then null
    else array(
      select distinct mime
      from unnest(allowed_mime_types || array['video/mp4', 'video/webm']::text[]) as mime
    )
  end,
  file_size_limit = greatest(coalesce(file_size_limit, 0), 20 * 1024 * 1024)
where id = 'listing-images';
