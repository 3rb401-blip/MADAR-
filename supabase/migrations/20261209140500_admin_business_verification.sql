create or replace function public.hf_admin_set_business_verification(
  p_user_id uuid,
  p_verified boolean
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

  if p_user_id is null or p_verified is null then
    raise exception 'invalid input' using errcode = '22023';
  end if;

  if exists (select 1 from public.hf_admins a where a.user_id = p_user_id) then
    raise exception 'cannot change verification for an administrator account' using errcode = '42501';
  end if;

  if not exists (select 1 from public.hf_business_profiles b where b.user_id = p_user_id) then
    raise exception 'business profile not found' using errcode = 'P0002';
  end if;

  update public.hf_business_profiles
  set is_verified = p_verified, updated_at = now()
  where user_id = p_user_id;

  update public.hf_public_profiles
  set is_verified = p_verified, updated_at = now()
  where user_id = p_user_id;

  return true;
end;
$function$;

revoke all on function public.hf_admin_set_business_verification(uuid, boolean) from public;
grant execute on function public.hf_admin_set_business_verification(uuid, boolean) to authenticated;
