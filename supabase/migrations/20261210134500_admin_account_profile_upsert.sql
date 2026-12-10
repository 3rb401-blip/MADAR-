create or replace function public.hf_admin_update_account(
  p_user_id uuid, p_full_name text, p_phone text, p_governorate text, p_city text,
  p_bio text, p_website text, p_business_name text, p_business_description text,
  p_business_type text, p_factory_name text, p_country text
)
returns boolean language plpgsql security definer set search_path = ''
as $function$
begin
  if not coalesce(public.hf_is_admin(), false) then raise exception 'admin access required' using errcode = '42501'; end if;
  if p_user_id is null then raise exception 'user id is required' using errcode = '22023'; end if;
  if exists (select 1 from public.hf_admins a where a.user_id = p_user_id) then
    raise exception 'cannot edit an administrator account from this screen' using errcode = '42501';
  end if;
  if not exists (select 1 from auth.users u where u.id = p_user_id) then raise exception 'account not found' using errcode = 'P0002'; end if;
  if length(coalesce(p_full_name,''))>100 or length(coalesce(p_phone,''))>40
    or length(coalesce(p_governorate,''))>80 or length(coalesce(p_city,''))>80
    or length(coalesce(p_bio,''))>1200 or length(coalesce(p_website,''))>240
    or length(coalesce(p_business_name,''))>160 or length(coalesce(p_business_description,''))>2000
    or length(coalesce(p_business_type,''))>100 or length(coalesce(p_factory_name,''))>160
    or length(coalesce(p_country,''))>80 then
    raise exception 'one or more fields exceed the allowed length' using errcode = '22023';
  end if;

  insert into public.hf_profiles(user_id,full_name,phone,governorate,city,bio,website)
  values(p_user_id,nullif(btrim(p_full_name),''),nullif(btrim(p_phone),''),nullif(btrim(p_governorate),''),nullif(btrim(p_city),''),nullif(btrim(p_bio),''),nullif(btrim(p_website),''))
  on conflict(user_id) do update set full_name=excluded.full_name,phone=excluded.phone,
    governorate=excluded.governorate,city=excluded.city,bio=excluded.bio,website=excluded.website,updated_at=now();

  insert into public.hf_public_profiles(user_id,full_name,governorate,city,bio,website,business_name,business_description)
  values(p_user_id,nullif(btrim(p_full_name),''),nullif(btrim(p_governorate),''),nullif(btrim(p_city),''),nullif(btrim(p_bio),''),nullif(btrim(p_website),''),nullif(btrim(p_business_name),''),nullif(btrim(p_business_description),''))
  on conflict(user_id) do update set full_name=excluded.full_name,governorate=excluded.governorate,
    city=excluded.city,bio=excluded.bio,website=excluded.website,business_name=excluded.business_name,
    business_description=excluded.business_description,updated_at=now();

  update public.hf_business_profiles set
    business_name=coalesce(nullif(btrim(p_business_name),''),business_name),
    business_type=coalesce(nullif(btrim(p_business_type),''),business_type),
    description=nullif(btrim(p_business_description),''),city=nullif(btrim(p_city),''),
    governorate=nullif(btrim(p_governorate),''),country=nullif(btrim(p_country),''),
    factory_name=nullif(btrim(p_factory_name),''),updated_at=now()
  where user_id=p_user_id;
  return true;
end;
$function$;
revoke all on function public.hf_admin_update_account(uuid,text,text,text,text,text,text,text,text,text,text,text) from public;
grant execute on function public.hf_admin_update_account(uuid,text,text,text,text,text,text,text,text,text,text,text) to authenticated;
