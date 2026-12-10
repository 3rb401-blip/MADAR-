-- Admin-only product listing moderation for MADAR.
-- Removing a listing from public display is a reversible moderation state (rejected),
-- not a destructive delete; inquiry history and seller records remain intact.
create or replace function public.hf_admin_moderate_listing(
  p_listing_id bigint,
  p_action text,
  p_title text default null,
  p_price numeric default null,
  p_currency text default null,
  p_unit text default null
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if not coalesce(public.hf_is_admin(), false) then
    raise exception 'admin access required' using errcode = '42501';
  end if;

  if p_listing_id is null or p_action is null then
    raise exception 'invalid input' using errcode = '22023';
  end if;

  if not exists (select 1 from public.hf_listings l where l.id = p_listing_id) then
    raise exception 'listing not found' using errcode = 'P0002';
  end if;

  case p_action
    when 'approve' then
      update public.hf_listings set status = 'active' where id = p_listing_id;
    when 'pause' then
      update public.hf_listings set status = 'paused' where id = p_listing_id;
    when 'resume' then
      update public.hf_listings set status = 'active' where id = p_listing_id;
    when 'remove' then
      update public.hf_listings set status = 'rejected' where id = p_listing_id;
    when 'sold' then
      update public.hf_listings set status = 'sold' where id = p_listing_id;
    when 'edit' then
      if p_title is null or char_length(btrim(p_title)) not between 1 and 160 then
        raise exception 'invalid listing title' using errcode = '22023';
      end if;
      if p_price is not null and p_price < 0 then
        raise exception 'invalid listing price' using errcode = '22023';
      end if;
      update public.hf_listings
         set title = btrim(p_title),
             price = p_price,
             currency = coalesce(nullif(btrim(p_currency), ''), currency),
             unit = coalesce(nullif(btrim(p_unit), ''), unit)
       where id = p_listing_id;
    else
      raise exception 'unknown listing action' using errcode = '22023';
  end case;

  return true;
end;
$function$;

revoke all on function public.hf_admin_moderate_listing(bigint,text,text,numeric,text,text) from public;
grant execute on function public.hf_admin_moderate_listing(bigint,text,text,numeric,text,text) to authenticated;
