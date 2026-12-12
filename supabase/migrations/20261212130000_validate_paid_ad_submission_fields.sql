create or replace function public.hf_normalize_paid_ad_request()
returns trigger language plpgsql security invoker set search_path = public as $$
declare v_settings public.hf_ad_settings%rowtype;
begin
  if auth.uid() is null or new.user_id <> auth.uid() then
    raise exception 'You can submit an advertisement only for your own account' using errcode = '42501';
  end if;
  if btrim(coalesce(new.advertiser_name,'')) = '' or btrim(coalesce(new.title,'')) = '' then
    raise exception 'Advertiser and ad title are required';
  end if;
  if new.target_url !~ '^https://' or new.image_url !~ '^https://' then
    raise exception 'Advertisement destination and image must use HTTPS';
  end if;
  if new.video_url is not null and new.video_url !~ '^https://' then
    raise exception 'Advertisement video must use HTTPS';
  end if;
  if new.payment_proof_path is null or new.payment_proof_path not like auth.uid()::text || '/paid-ad-requests/proof-%' then
    raise exception 'A private payment receipt is required';
  end if;
  if btrim(coalesce(new.sender_phone,'')) = '' or btrim(coalesce(new.transaction_reference,'')) = '' or btrim(coalesce(new.payment_destination,'')) = '' then
    raise exception 'Payment details are required';
  end if;
  select * into v_settings from public.hf_ad_settings where id = true;
  if not found then raise exception 'Advertising settings are not configured'; end if;
  if new.pricing_tier='launch' then
    if not v_settings.launch_offer_enabled or now() >= v_settings.launch_offer_ends_at then
      raise exception 'The launch offer is no longer available';
    end if;
    new.daily_price:=v_settings.launch_daily_price;
  elsif new.pricing_tier='standard' then
    new.daily_price:=v_settings.base_daily_price;
  else
    raise exception 'Invalid advertising price tier';
  end if;
  new.total_amount:=new.duration_days*new.daily_price;
  new.status:='payment_submitted'; new.ad_id:=null; new.paid_at:=null; new.published_at:=null;
  return new;
end; $$;
