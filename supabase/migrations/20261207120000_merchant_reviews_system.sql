
-- MADAR: Merchant reviews, buyer opinions, merchant replies and reports.
-- Additive migration. Off-platform sales are NOT represented as verified purchases.

alter table public.hf_reviews alter column inquiry_id drop not null;

alter table public.hf_reviews
  add column if not exists phrases text[] not null default '{}',
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists merchant_reply text,
  add column if not exists merchant_replied_at timestamptz,
  add column if not exists reply_status text not null default 'published',
  add column if not exists interaction_verified boolean not null default false,
  add column if not exists moderated_by uuid references auth.users(id) on delete set null,
  add column if not exists moderated_at timestamptz;

comment on column public.hf_reviews.phrases is
  'Preset phrase keys (pos_* / neg_*), not display text.';
comment on column public.hf_reviews.interaction_verified is
  'Indicates an answered MADAR inquiry; does not prove a purchase.';

alter table public.hf_reviews drop constraint if exists hf_reviews_phrases_valid;
alter table public.hf_reviews add constraint hf_reviews_phrases_valid check (
  cardinality(phrases) <= 6 and phrases <@ array[
    'pos_quality','pos_respect','pos_matches','pos_punctual','pos_recommend',
    'pos_credible','pos_value','pos_communication','neg_not_matching',
    'neg_quality','neg_slow_reply','neg_no_commitment','neg_inaccurate_info',
    'neg_unsatisfied','neg_differs','neg_below_expectation'
  ]::text[]
);

alter table public.hf_reviews drop constraint if exists hf_reviews_reply_len;
alter table public.hf_reviews add constraint hf_reviews_reply_len check (
  merchant_reply is null or char_length(merchant_reply) between 1 and 1000
);

alter table public.hf_reviews drop constraint if exists hf_reviews_reply_status_check;
alter table public.hf_reviews add constraint hf_reviews_reply_status_check
  check (reply_status in ('published','hidden'));

alter table public.hf_reviews drop constraint if exists hf_reviews_not_self;
alter table public.hf_reviews add constraint hf_reviews_not_self check (reviewer_id <> seller_id);

create unique index if not exists hf_reviews_reviewer_seller_key
  on public.hf_reviews (reviewer_id, seller_id);
create index if not exists hf_reviews_seller_created_idx
  on public.hf_reviews (seller_id, created_at desc) where status = 'published';

do $$
declare c record;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public.hf_reports'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%target_type%'
  loop
    execute format('alter table public.hf_reports drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.hf_reports add constraint hf_reports_target_type_check
  check (target_type in ('review','review_reply','listing','business','service'));
create unique index if not exists hf_reports_one_per_target
  on public.hf_reports (reporter_id, target_type, target_id);

-- INSERT validation
create or replace function public.hf_reviews_check()
returns trigger language plpgsql security definer set search_path = '' as $fn$
declare v_inq bigint;
begin
  if auth.uid() is not null and new.reviewer_id is distinct from auth.uid() then
    raise exception 'reviewer must be the signed-in user';
  end if;
  if new.reviewer_id = new.seller_id then raise exception 'cannot review yourself'; end if;

  if not exists (select 1 from public.hf_business_profiles b where b.user_id = new.seller_id)
     and not exists (select 1 from public.hf_account_roles r
                     where r.user_id = new.seller_id
                       and r.account_type in ('trader','company','workshop')) then
    raise exception 'the reviewed account is not a merchant';
  end if;

  select i.id into v_inq from public.hf_inquiries i
   where i.buyer_id = new.reviewer_id and i.seller_id = new.seller_id
     and i.status in ('answered','closed')
   order by i.created_at desc limit 1;

  new.inquiry_id := v_inq;
  new.interaction_verified := (v_inq is not null);
  if auth.uid() is not null then new.status := 'published'; end if;
  new.merchant_reply := null;
  new.merchant_replied_at := null;
  new.reply_status := 'published';
  new.moderated_by := null;
  new.moderated_at := null;
  new.comment := nullif(btrim(new.comment), '');
  new.phrases := coalesce((
    select array_agg(p order by first_ord)
    from (select p, min(o) first_ord from unnest(new.phrases) with ordinality t(p,o)
          group by p) s
  ), '{}');
  new.created_at := now();
  new.updated_at := now();
  return new;
end $fn$;

drop trigger if exists hf_reviews_check on public.hf_reviews;
create trigger hf_reviews_check before insert on public.hf_reviews
  for each row execute function public.hf_reviews_check();

-- UPDATE protection
create or replace function public.hf_reviews_guard_update()
returns trigger language plpgsql security definer set search_path = '' as $fn$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then new.updated_at := now(); return new; end if;

  new.id := old.id;
  new.reviewer_id := old.reviewer_id;
  new.seller_id := old.seller_id;
  new.inquiry_id := old.inquiry_id;
  new.interaction_verified := old.interaction_verified;
  new.created_at := old.created_at;

  if public.hf_is_admin() then
    new.rating := old.rating;
    new.comment := old.comment;
    new.phrases := old.phrases;
    new.merchant_reply := old.merchant_reply;
    new.merchant_replied_at := old.merchant_replied_at;
    new.updated_at := old.updated_at;
    if new.status is distinct from old.status or new.reply_status is distinct from old.reply_status then
      new.moderated_by := v_uid;
      new.moderated_at := now();
    else
      new.moderated_by := old.moderated_by;
      new.moderated_at := old.moderated_at;
    end if;
    return new;
  end if;

  new.status := old.status;
  new.reply_status := old.reply_status;
  new.moderated_by := old.moderated_by;
  new.moderated_at := old.moderated_at;

  if v_uid = old.reviewer_id then
    if old.status <> 'published' then raise exception 'this review is hidden and cannot be edited'; end if;
    new.merchant_reply := old.merchant_reply;
    new.merchant_replied_at := old.merchant_replied_at;
    new.comment := nullif(btrim(new.comment), '');
    new.phrases := coalesce((
      select array_agg(p order by first_ord)
      from (select p, min(o) first_ord from unnest(new.phrases) with ordinality t(p,o)
            group by p) s
    ), '{}');
    if (new.rating, new.comment, new.phrases) is distinct from
       (old.rating, old.comment, old.phrases) then
      new.updated_at := now();
    else
      new.updated_at := old.updated_at;
    end if;
    return new;
  elsif v_uid = old.seller_id then
    if old.status <> 'published' then raise exception 'this review is hidden'; end if;
    new.rating := old.rating;
    new.comment := old.comment;
    new.phrases := old.phrases;
    new.updated_at := old.updated_at;
    new.merchant_reply := nullif(btrim(new.merchant_reply), '');
    if new.merchant_reply is distinct from old.merchant_reply then
      if old.reply_status = 'hidden' then
        raise exception 'your reply was removed by moderation and cannot be edited';
      end if;
      new.merchant_replied_at := case when new.merchant_reply is null then null else now() end;
    else
      new.merchant_replied_at := old.merchant_replied_at;
    end if;
    return new;
  end if;

  raise exception 'not allowed to modify this review';
end $fn$;

drop trigger if exists hf_reviews_guard_update on public.hf_reviews;
create trigger hf_reviews_guard_update before update on public.hf_reviews
  for each row execute function public.hf_reviews_guard_update();

-- Report validation
create or replace function public.hf_reports_check()
returns trigger language plpgsql security definer set search_path = '' as $fn$
declare r record;
begin
  new.reason := btrim(new.reason);
  if auth.uid() is not null then
    if new.reporter_id is distinct from auth.uid() then
      raise exception 'reporter must be the signed-in user';
    end if;
    new.status := 'open';
    if (select count(*) from public.hf_reports
         where reporter_id = auth.uid() and created_at > now() - interval '1 hour') >= 20 then
      raise exception 'too many reports, try again later';
    end if;
  end if;

  if new.target_type in ('review','review_reply') then
    select rv.reviewer_id, rv.seller_id, rv.status, rv.merchant_reply, rv.reply_status into r
      from public.hf_reviews rv where rv.id = new.target_id;
    if not found or r.status <> 'published' then raise exception 'review not found'; end if;
    if new.target_type = 'review' and new.reporter_id = r.reviewer_id then
      raise exception 'cannot report your own review';
    end if;
    if new.target_type = 'review_reply' then
      if r.merchant_reply is null or r.reply_status <> 'published' then raise exception 'reply not found'; end if;
      if new.reporter_id = r.seller_id then raise exception 'cannot report your own reply'; end if;
    end if;
  end if;
  return new;
end $fn$;

drop trigger if exists hf_reports_check on public.hf_reports;
create trigger hf_reports_check before insert on public.hf_reports
  for each row execute function public.hf_reports_check();

-- RLS policies
drop policy if exists hf_reviews_update_reviewer on public.hf_reviews;
create policy hf_reviews_update_reviewer on public.hf_reviews for update to authenticated
  using (reviewer_id = (select auth.uid()) and status = 'published')
  with check (reviewer_id = (select auth.uid()));

drop policy if exists hf_reviews_update_seller_reply on public.hf_reviews;
create policy hf_reviews_update_seller_reply on public.hf_reviews for update to authenticated
  using (seller_id = (select auth.uid()) and status = 'published')
  with check (seller_id = (select auth.uid()));

drop policy if exists hf_reviews_delete_own on public.hf_reviews;
create policy hf_reviews_delete_own on public.hf_reviews for delete to authenticated
  using (reviewer_id = (select auth.uid()) and status = 'published');

-- Column privileges
revoke all on table public.hf_reviews from anon, authenticated;
grant select (id, seller_id, rating, comment, phrases, status, created_at, updated_at,
              merchant_reply, merchant_replied_at, reply_status, interaction_verified)
  on public.hf_reviews to anon, authenticated;
grant insert (reviewer_id, seller_id, rating, comment, phrases)
  on public.hf_reviews to authenticated;
grant update (rating, comment, phrases, status, merchant_reply, reply_status)
  on public.hf_reviews to authenticated;
grant delete on public.hf_reviews to authenticated;

revoke all on table public.hf_reports from anon, authenticated;
grant select (id, reporter_id, target_type, target_id, reason, status, created_at)
  on public.hf_reports to authenticated;
grant insert (reporter_id, target_type, target_id, reason)
  on public.hf_reports to authenticated;
grant update (status) on public.hf_reports to authenticated;

-- Rating summary
create or replace function public.hf_seller_rating_summary(p_seller uuid)
returns table(avg_rating numeric, review_count integer, c1 integer, c2 integer, c3 integer, c4 integer, c5 integer)
language sql stable security definer set search_path = '' as $fn$
  select coalesce(round(avg(rating), 2), 0)::numeric, count(*)::integer,
         (count(*) filter (where rating = 1))::integer,
         (count(*) filter (where rating = 2))::integer,
         (count(*) filter (where rating = 3))::integer,
         (count(*) filter (where rating = 4))::integer,
         (count(*) filter (where rating = 5))::integer
    from public.hf_reviews where seller_id = p_seller and status = 'published'
$fn$;

-- Public review list
create or replace function public.hf_list_seller_reviews(
  p_seller uuid, p_limit integer default 20, p_offset integer default 0
)
returns table(id bigint, rating integer, comment text, phrases text[], created_at timestamptz,
              updated_at timestamptz, merchant_reply text, merchant_replied_at timestamptz,
              reviewer_name text, is_mine boolean)
language sql stable security definer set search_path = '' as $fn$
  select rv.id, rv.rating, rv.comment, rv.phrases, rv.created_at, rv.updated_at,
         case when rv.reply_status = 'published' then rv.merchant_reply end,
         case when rv.reply_status = 'published' then rv.merchant_replied_at end,
         nullif(trim(split_part(coalesce(p.full_name, ''), ' ', 1) || ' ' ||
           coalesce(left(nullif(split_part(coalesce(p.full_name, ''), ' ', 2), ''), 1) || '.', '')), ''),
         (rv.reviewer_id = auth.uid())
    from public.hf_reviews rv
    left join public.hf_profiles p on p.user_id = rv.reviewer_id
   where rv.seller_id = p_seller and rv.status = 'published'
   order by rv.created_at desc
   limit greatest(1, least(coalesce(p_limit, 20), 50))
   offset greatest(coalesce(p_offset, 0), 0)
$fn$;

-- Current buyer's review
create or replace function public.hf_get_my_review(p_seller uuid)
returns table(id bigint, rating integer, comment text, phrases text[], status text,
              created_at timestamptz, updated_at timestamptz)
language sql stable security definer set search_path = '' as $fn$
  select rv.id, rv.rating, rv.comment, rv.phrases, rv.status, rv.created_at, rv.updated_at
    from public.hf_reviews rv
   where rv.seller_id = p_seller and rv.reviewer_id = auth.uid()
$fn$;

-- Admin report list
create or replace function public.hf_admin_list_review_reports(p_status text default 'open')
returns table(report_id bigint, target_type text, reason text, report_status text, reported_at timestamptz,
              review_id bigint, review_status text, reply_status text, rating integer, comment text,
              merchant_reply text, seller_id uuid, seller_name text)
language plpgsql stable security definer set search_path = '' as $fn$
begin
  if not public.hf_is_admin() then raise exception 'admin only'; end if;
  return query
  select rp.id, rp.target_type, rp.reason, rp.status, rp.created_at,
         rv.id, rv.status, rv.reply_status, rv.rating, rv.comment, rv.merchant_reply, rv.seller_id,
         (select b.business_name from public.hf_business_profiles b
           where b.user_id = rv.seller_id limit 1)
    from public.hf_reports rp
    join public.hf_reviews rv on rv.id = rp.target_id
   where rp.target_type in ('review','review_reply')
     and rp.status = coalesce(p_status, 'open')
   order by rp.created_at desc limit 100;
end $fn$;

-- Admin moderation
create or replace function public.hf_admin_moderate_review(
  p_review_id bigint, p_action text, p_report_id bigint default null
)
returns void language plpgsql security definer set search_path = '' as $fn$
begin
  if not public.hf_is_admin() then raise exception 'admin only'; end if;
  case p_action
    when 'hide_review' then update public.hf_reviews set status = 'hidden' where id = p_review_id;
    when 'restore_review' then update public.hf_reviews set status = 'published' where id = p_review_id;
    when 'hide_reply' then update public.hf_reviews set reply_status = 'hidden' where id = p_review_id;
    when 'restore_reply' then update public.hf_reviews set reply_status = 'published' where id = p_review_id;
    when 'dismiss_report' then null;
    else raise exception 'unknown action %', p_action;
  end case;
  if p_report_id is not null then
    update public.hf_reports
       set status = case when p_action = 'dismiss_report' then 'dismissed' else 'resolved' end
     where id = p_report_id and target_type in ('review','review_reply');
  end if;
end $fn$;

revoke all on function public.hf_seller_rating_summary(uuid),
  public.hf_list_seller_reviews(uuid,integer,integer), public.hf_get_my_review(uuid),
  public.hf_admin_list_review_reports(text), public.hf_admin_moderate_review(bigint,text,bigint)
  from public;

grant execute on function public.hf_seller_rating_summary(uuid),
  public.hf_list_seller_reviews(uuid,integer,integer) to anon, authenticated;

grant execute on function public.hf_get_my_review(uuid),
  public.hf_admin_list_review_reports(text),
  public.hf_admin_moderate_review(bigint,text,bigint) to authenticated;
