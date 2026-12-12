create or replace function public.hf_normalize_paid_ad_request()
returns trigger language plpgsql security invoker set search_path = public as $$
declare v_settings public.hf_ad_settings%rowtype;
begin
  if auth.uid() is null or new.user_id <> auth.uid() then raise exception 'You can submit an advertisement only for your own account' using errcode = '42501'; end if;
  select * into v_settings from public.hf_ad_settings where id = true;
  if not found then raise exception 'Advertising settings are not configured'; end if;
  if new.pricing_tier='launch' then
    if not v_settings.launch_offer_enabled then raise exception 'The launch offer is no longer available'; end if;
    new.daily_price:=v_settings.launch_daily_price;
  elsif new.pricing_tier='standard' then new.daily_price:=v_settings.base_daily_price;
  else raise exception 'Invalid advertising price tier'; end if;
  new.total_amount:=new.duration_days*new.daily_price;
  new.status:='payment_submitted'; new.ad_id:=null; new.paid_at:=null; new.published_at:=null;
  return new;
end; $$;
drop trigger if exists hf_normalize_paid_ad_request_before_insert on public.hf_paid_ad_requests;
create trigger hf_normalize_paid_ad_request_before_insert before insert on public.hf_paid_ad_requests for each row execute function public.hf_normalize_paid_ad_request();
revoke update, delete on public.hf_paid_ad_requests from authenticated;
