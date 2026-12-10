drop function if exists public.hf_admin_list_accounts();

create or replace function public.hf_admin_list_accounts()
returns table(
  user_id uuid, email text, full_name text, phone text, governorate text,
  business_name text, is_verified boolean, created_at timestamptz, roles text[],
  city text, bio text, website text, business_description text,
  business_type text, factory_name text, country text
)
language plpgsql security definer set search_path = ''
as $function$
begin
  if not coalesce(public.hf_is_admin(), false) then raise exception 'admin access required' using errcode = '42501'; end if;
  return query
  select u.id, u.email::text, p.full_name, p.phone, p.governorate,
    pp.business_name, coalesce(pp.is_verified, false), u.created_at,
    coalesce(array_agg(distinct r.account_type) filter (where r.account_type is not null), array[]::text[]),
    coalesce(p.city, pp.city), p.bio, coalesce(p.website, pp.website),
    pp.business_description, bp.business_type, bp.factory_name, bp.country
  from auth.users u
  left join public.hf_profiles p on p.user_id = u.id
  left join public.hf_public_profiles pp on pp.user_id = u.id
  left join public.hf_business_profiles bp on bp.user_id = u.id
  left join public.hf_account_roles r on r.user_id = u.id
  group by u.id, u.email, p.full_name, p.phone, p.governorate, pp.business_name,
    pp.is_verified, u.created_at, p.city, pp.city, p.bio, p.website, pp.website,
    pp.business_description, bp.business_type, bp.factory_name, bp.country
  order by u.created_at desc;
end;
$function$;
revoke all on function public.hf_admin_list_accounts() from public;
grant execute on function public.hf_admin_list_accounts() to authenticated;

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
  update public.hf_profiles set full_name=nullif(btrim(p_full_name),''), phone=nullif(btrim(p_phone),''),
    governorate=nullif(btrim(p_governorate),''), city=nullif(btrim(p_city),''),
    bio=nullif(btrim(p_bio),''), website=nullif(btrim(p_website),''), updated_at=now()
  where user_id=p_user_id;
  update public.hf_public_profiles set full_name=nullif(btrim(p_full_name),''),
    governorate=nullif(btrim(p_governorate),''), city=nullif(btrim(p_city),''),
    bio=nullif(btrim(p_bio),''), website=nullif(btrim(p_website),''),
    business_name=nullif(btrim(p_business_name),''), business_description=nullif(btrim(p_business_description),''),
    updated_at=now() where user_id=p_user_id;
  update public.hf_business_profiles set
    business_name=coalesce(nullif(btrim(p_business_name),''),business_name),
    business_type=coalesce(nullif(btrim(p_business_type),''),business_type),
    description=nullif(btrim(p_business_description),''), city=nullif(btrim(p_city),''),
    governorate=nullif(btrim(p_governorate),''), country=nullif(btrim(p_country),''),
    factory_name=nullif(btrim(p_factory_name),''), updated_at=now()
  where user_id=p_user_id;
  return true;
end;
$function$;
revoke all on function public.hf_admin_update_account(uuid,text,text,text,text,text,text,text,text,text,text,text) from public;
grant execute on function public.hf_admin_update_account(uuid,text,text,text,text,text,text,text,text,text,text,text) to authenticated;
