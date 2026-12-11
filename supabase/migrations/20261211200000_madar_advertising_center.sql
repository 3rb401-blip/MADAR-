-- MADAR managed advertising slot. Admins manage campaigns without code changes.
create table if not exists public.hf_advertisements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  image_url text not null check (image_url ~ '^https://'),
  target_url text not null check (target_url ~ '^https://'),
  placement text not null default 'home_featured' check (placement = 'home_featured'),
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default false,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (starts_at is null or ends_at is null or ends_at > starts_at)
);

create index if not exists hf_advertisements_public_slot_idx
  on public.hf_advertisements (placement, is_active, starts_at, ends_at);

alter table public.hf_advertisements enable row level security;
revoke all on public.hf_advertisements from anon, authenticated;
grant select on public.hf_advertisements to anon, authenticated;

drop policy if exists hf_ads_public_active_read on public.hf_advertisements;
create policy hf_ads_public_active_read on public.hf_advertisements
  for select to anon, authenticated
  using (
    (
      is_active = true
      and (starts_at is null or starts_at <= now())
      and (ends_at is null or ends_at > now())
    )
    or public.hf_is_admin()
  );

create or replace function public.hf_admin_save_advertisement(
  p_id uuid,
  p_title text,
  p_image_url text,
  p_target_url text,
  p_starts_at timestamptz default null,
  p_ends_at timestamptz default null,
  p_is_active boolean default true
) returns uuid
language plpgsql security definer set search_path = ''
as $function$
declare v_id uuid;
begin
  if not coalesce(public.hf_is_admin(), false) then
    raise exception 'admin access required' using errcode = '42501';
  end if;
  if p_title is null or char_length(btrim(p_title)) not between 1 and 160 then
    raise exception 'invalid advertisement title' using errcode = '22023';
  end if;
  if p_image_url is null or p_image_url !~ '^https://' or length(p_image_url) > 2048 then
    raise exception 'invalid advertisement image URL' using errcode = '22023';
  end if;
  if p_target_url is null or p_target_url !~ '^https://' or length(p_target_url) > 2048 then
    raise exception 'invalid advertisement destination URL' using errcode = '22023';
  end if;
  if p_starts_at is not null and p_ends_at is not null and p_ends_at <= p_starts_at then
    raise exception 'end date must be after start date' using errcode = '22023';
  end if;

  if coalesce(p_is_active, false) then
    update public.hf_advertisements set is_active = false, updated_at = now()
      where placement = 'home_featured' and is_active = true and (p_id is null or id <> p_id);
  end if;

  if p_id is null then
    insert into public.hf_advertisements(title,image_url,target_url,starts_at,ends_at,is_active,created_by)
    values (btrim(p_title),p_image_url,p_target_url,p_starts_at,p_ends_at,coalesce(p_is_active,false),auth.uid())
    returning id into v_id;
  else
    update public.hf_advertisements
      set title=btrim(p_title), image_url=p_image_url, target_url=p_target_url,
          starts_at=p_starts_at, ends_at=p_ends_at, is_active=coalesce(p_is_active,false),
          updated_at=now()
      where id=p_id returning id into v_id;
    if v_id is null then raise exception 'advertisement not found' using errcode = 'P0002'; end if;
  end if;
  return v_id;
end;
$function$;

create or replace function public.hf_admin_delete_advertisement(p_id uuid)
returns boolean language plpgsql security definer set search_path = ''
as $function$
begin
  if not coalesce(public.hf_is_admin(), false) then
    raise exception 'admin access required' using errcode = '42501';
  end if;
  delete from public.hf_advertisements where id=p_id;
  return found;
end;
$function$;

revoke all on function public.hf_admin_save_advertisement(uuid,text,text,text,timestamptz,timestamptz,boolean) from public;
revoke all on function public.hf_admin_delete_advertisement(uuid) from public;
grant execute on function public.hf_admin_save_advertisement(uuid,text,text,text,timestamptz,timestamptz,boolean) to authenticated;
grant execute on function public.hf_admin_delete_advertisement(uuid) to authenticated;
