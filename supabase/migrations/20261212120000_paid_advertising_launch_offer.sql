-- Self-service paid advertising, launch offer, and manual InstaPay / wallet confirmation.
create table if not exists public.hf_ad_settings (
  id boolean primary key default true check (id),
  base_daily_price integer not null default 30 check (base_daily_price > 0),
  launch_daily_price integer not null default 15 check (launch_daily_price > 0),
  launch_offer_enabled boolean not null default true,
  instapay_handle text,
  wallet_numbers jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);
insert into public.hf_ad_settings (id) values (true) on conflict (id) do nothing;
create table if not exists public.hf_paid_ad_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  advertiser_name text not null,
  title text not null,
  image_url text not null,
  video_url text,
  target_url text not null,
  duration_days integer not null check (duration_days between 1 and 90),
  daily_price integer not null check (daily_price > 0),
  total_amount integer not null check (total_amount = duration_days * daily_price),
  pricing_tier text not null check (pricing_tier in ('launch','standard')),
  payment_method text not null check (payment_method in ('instapay','wallet')),
  sender_phone text not null,
  transaction_reference text not null,
  payment_proof_url text not null,
  status text not null default 'payment_submitted' check (status in ('payment_submitted','published','rejected','expired')),
  ad_id uuid references public.hf_advertisements(id) on delete set null,
  paid_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists hf_paid_ad_requests_user_created_idx on public.hf_paid_ad_requests(user_id, created_at desc);
create index if not exists hf_paid_ad_requests_status_created_idx on public.hf_paid_ad_requests(status, created_at desc);
alter table public.hf_ad_settings enable row level security;
alter table public.hf_paid_ad_requests enable row level security;
grant select on public.hf_ad_settings to anon, authenticated;
grant update on public.hf_ad_settings to authenticated;
grant select, insert on public.hf_paid_ad_requests to authenticated;
drop policy if exists hf_ad_settings_public_read on public.hf_ad_settings;
create policy hf_ad_settings_public_read on public.hf_ad_settings for select to anon, authenticated using (true);
drop policy if exists hf_ad_settings_admin_update on public.hf_ad_settings;
create policy hf_ad_settings_admin_update on public.hf_ad_settings for update to authenticated using (public.hf_is_admin()) with check (public.hf_is_admin());
drop policy if exists hf_paid_ad_requests_owner_insert on public.hf_paid_ad_requests;
create policy hf_paid_ad_requests_owner_insert on public.hf_paid_ad_requests for insert to authenticated with check (auth.uid() = user_id and status = 'payment_submitted' and ad_id is null and paid_at is null and published_at is null);
drop policy if exists hf_paid_ad_requests_owner_read on public.hf_paid_ad_requests;
create policy hf_paid_ad_requests_owner_read on public.hf_paid_ad_requests for select to authenticated using (auth.uid() = user_id or public.hf_is_admin());
revoke all on public.hf_paid_ad_requests from anon;
create or replace function public.hf_admin_confirm_paid_ad_request(p_request_id uuid)
returns uuid language plpgsql security invoker set search_path = public as $$
declare v_request public.hf_paid_ad_requests%rowtype; v_ad_id uuid; v_now timestamptz := now();
begin
  if not public.hf_is_admin() then raise exception 'Administrator access required' using errcode = '42501'; end if;
  select * into v_request from public.hf_paid_ad_requests where id = p_request_id for update;
  if not found then raise exception 'Advertisement request not found' using errcode = 'P0002'; end if;
  if v_request.status <> 'payment_submitted' then raise exception 'This request is not awaiting payment confirmation' using errcode = '22023'; end if;
  insert into public.hf_advertisements(title,image_url,video_url,target_url,placement,starts_at,ends_at,is_active,created_by,source_type,trader_id,listing_ids)
  values(v_request.title,v_request.image_url,v_request.video_url,v_request.target_url,'home_featured',v_now,v_now + make_interval(days => v_request.duration_days),true,v_request.user_id,'external',null,'{}'::bigint[]) returning id into v_ad_id;
  update public.hf_paid_ad_requests set status='published',ad_id=v_ad_id,paid_at=v_now,published_at=v_now,updated_at=v_now where id=p_request_id;
  return v_ad_id;
end; $$;
revoke all on function public.hf_admin_confirm_paid_ad_request(uuid) from public, anon;
grant execute on function public.hf_admin_confirm_paid_ad_request(uuid) to authenticated;
drop policy if exists madar_paid_ad_request_media_insert on storage.objects;
create policy madar_paid_ad_request_media_insert on storage.objects for insert to authenticated with check (bucket_id='listing-images' and (storage.foldername(name))[1]=(select auth.uid())::text and (storage.foldername(name))[2]='paid-ad-requests');
