-- MADAR per-device Web Push subscriptions and notification dispatch.
-- VAPID credentials and the internal hook token are stored separately in Supabase Vault.
create extension if not exists pg_net;

create table if not exists public.hf_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists hf_push_subscriptions_user_id_idx on public.hf_push_subscriptions(user_id);
alter table public.hf_push_subscriptions enable row level security;
create policy "Users manage own push subscriptions" on public.hf_push_subscriptions
for all to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.hf_push_subscriptions to authenticated;
grant select, delete on public.hf_push_subscriptions to service_role;
grant select on public.hf_notifications to service_role;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function public.madar_get_push_config()
returns jsonb language sql security definer set search_path = ''
as $$
  select coalesce(jsonb_object_agg(name, decrypted_secret), '{}'::jsonb)
  from vault.decrypted_secrets
  where name in ('madar_vapid_public_key','madar_vapid_private_key','madar_push_hook_secret');
$$;
revoke all on function public.madar_get_push_config() from public, anon, authenticated;
grant execute on function public.madar_get_push_config() to service_role;

create or replace function private.madar_dispatch_push_notification()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare hook_secret text;
begin
  select decrypted_secret into hook_secret
  from vault.decrypted_secrets where name = 'madar_push_hook_secret';
  if hook_secret is null then return new; end if;
  perform net.http_post(
    url := 'https://fzlwdujhsnlqsedhnmqt.supabase.co/functions/v1/madar-push',
    headers := jsonb_build_object('Content-Type','application/json','x-madar-push-hook',hook_secret),
    body := jsonb_build_object('notification_id',new.id)
  );
  return new;
end;
$$;
revoke all on function private.madar_dispatch_push_notification() from public, anon, authenticated;

drop trigger if exists trg_madar_dispatch_push_notification on public.hf_notifications;
create trigger trg_madar_dispatch_push_notification
after insert on public.hf_notifications
for each row execute function private.madar_dispatch_push_notification();
