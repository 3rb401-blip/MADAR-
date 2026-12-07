-- Keep merchant review eligibility aligned with MADAR's two account types.
-- Services and workshops are trader activities, not separate account roles.
create or replace function public.hf_reviews_check()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_inq bigint;
begin
  if auth.uid() is not null and new.reviewer_id is distinct from auth.uid() then
    raise exception 'reviewer must be the signed-in user';
  end if;

  if new.reviewer_id = new.seller_id then
    raise exception 'cannot review yourself';
  end if;

  if not exists (
    select 1
    from public.hf_account_roles r
    where r.user_id = new.reviewer_id
      and r.account_type = 'buyer'
  ) then
    raise exception 'only buyer accounts can submit reviews';
  end if;

  if not exists (
    select 1
    from public.hf_account_roles r
    where r.user_id = new.seller_id
      and r.account_type = 'trader'
  ) then
    raise exception 'the reviewed account is not a trader';
  end if;

  select i.id
    into v_inq
    from public.hf_inquiries i
   where i.buyer_id = new.reviewer_id
     and i.seller_id = new.seller_id
     and i.status in ('answered', 'closed')
   order by i.created_at desc
   limit 1;

  new.inquiry_id := v_inq;
  new.interaction_verified := (v_inq is not null);

  if auth.uid() is not null then
    new.status := 'published';
  end if;

  new.merchant_reply := null;
  new.merchant_replied_at := null;
  new.reply_status := 'published';
  new.moderated_by := null;
  new.moderated_at := null;
  new.comment := nullif(btrim(new.comment), '');

  new.phrases := coalesce((
    select array_agg(p order by first_ord)
    from (
      select p, min(o) as first_ord
      from unnest(new.phrases) with ordinality as t(p, o)
      group by p
    ) as normalized
  ), '{}'::text[]);

  new.created_at := now();
  new.updated_at := now();
  return new;
end
$fn$;
