create or replace function private.hf_notify_paid_ad_review()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  insert into public.hf_notifications (user_id, type, title, ref_id, is_read)
  select a.user_id,
         'paid_ad_request',
         'إعلان جديد يحتاج مراجعة وتجهيز: ' || coalesce(new.title, 'إعلان جديد') || ' — ' || coalesce(new.advertiser_name, 'معلن'),
         null,
         false
  from public.hf_admins a
  where a.user_id is distinct from new.user_id;
  return new;
end;
$$;
revoke all on function private.hf_notify_paid_ad_review() from public, anon, authenticated;
drop trigger if exists hf_paid_ad_request_admin_notification on public.hf_paid_ad_requests;
create trigger hf_paid_ad_request_admin_notification
after insert on public.hf_paid_ad_requests
for each row
when (new.status = 'payment_submitted')
execute function private.hf_notify_paid_ad_review();
