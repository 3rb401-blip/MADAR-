create or replace function private.hf_notify_market_activity() returns trigger
language plpgsql security definer
set search_path = pg_catalog, public
as $$
begin
  if tg_table_name = 'hf_listings' then
    if new.status = 'active' and (tg_op = 'INSERT' or old.status is distinct from 'active') then
      insert into public.hf_notifications(user_id, type, title, ref_id, is_read)
      select p.user_id, 'listing', 'منتج جديد في السوق: ' || coalesce(new.title, 'منتج جديد'), new.id, false
      from public.hf_public_profiles p where p.user_id <> new.seller_id;
    end if;
  elsif tg_table_name = 'hf_supplier_quotes' then
    if new.status = 'sent' then
      insert into public.hf_notifications(user_id, type, title, ref_id, is_read)
      values (new.buyer_id, 'offer', 'وصلك عرض سعر جديد', new.inquiry_id, false);
    end if;
  elsif tg_table_name = 'hf_reviews' then
    if new.status = 'published' then
      insert into public.hf_notifications(user_id, type, title, ref_id, is_read)
      values (new.seller_id, 'review', 'تقييم جديد على ملفك التجاري', new.id, false);
    end if;
  elsif tg_table_name = 'offers' then
    insert into public.hf_notifications(user_id, type, title, is_read)
    select p.user_id, 'offer', 'عرض جديد متاح على مدار', false
    from public.hf_public_profiles p where p.user_id <> new.merchant_id;
  end if;
  return new;
end;
$$;
revoke all on function private.hf_notify_market_activity() from public, anon, authenticated;
drop trigger if exists hf_listings_market_activity_notification on public.hf_listings;
create trigger hf_listings_market_activity_notification after insert or update of status on public.hf_listings for each row execute function private.hf_notify_market_activity();
drop trigger if exists hf_supplier_quotes_activity_notification on public.hf_supplier_quotes;
create trigger hf_supplier_quotes_activity_notification after insert on public.hf_supplier_quotes for each row execute function private.hf_notify_market_activity();
drop trigger if exists hf_reviews_activity_notification on public.hf_reviews;
create trigger hf_reviews_activity_notification after insert on public.hf_reviews for each row execute function private.hf_notify_market_activity();
drop trigger if exists hf_offers_activity_notification on public.offers;
create trigger hf_offers_activity_notification after insert on public.offers for each row execute function private.hf_notify_market_activity();
