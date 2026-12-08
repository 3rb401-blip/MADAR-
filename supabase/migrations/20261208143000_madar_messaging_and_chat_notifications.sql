create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists public.hf_conversations (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references auth.users(id) on delete cascade,
  trader_id uuid not null references auth.users(id) on delete cascade,
  listing_id bigint references public.hf_listings(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  constraint hf_conversations_no_self_chat check (buyer_id <> trader_id)
);
create unique index if not exists hf_conversations_unique_thread on public.hf_conversations (buyer_id, trader_id, listing_id) nulls not distinct;
create index if not exists hf_conversations_buyer_recent on public.hf_conversations (buyer_id, last_message_at desc);
create index if not exists hf_conversations_trader_recent on public.hf_conversations (trader_id, last_message_at desc);

create table if not exists public.hf_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.hf_conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null default '',
  attachment_path text,
  attachment_name text,
  attachment_type text,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  constraint hf_messages_content_present check (length(trim(body)) > 0 or attachment_path is not null),
  constraint hf_messages_body_length check (length(body) <= 10000)
);
create index if not exists hf_messages_conversation_created on public.hf_messages (conversation_id, created_at desc);
create index if not exists hf_messages_unread on public.hf_messages (conversation_id, read_at) where read_at is null;

alter table public.hf_notifications add column if not exists conversation_id uuid references public.hf_conversations(id) on delete cascade, add column if not exists message_id uuid references public.hf_messages(id) on delete cascade;
alter table public.hf_conversations enable row level security;
alter table public.hf_messages enable row level security;

drop policy if exists hf_conversations_participant_read on public.hf_conversations;
create policy hf_conversations_participant_read on public.hf_conversations for select to authenticated using ((select auth.uid()) = buyer_id or (select auth.uid()) = trader_id);
drop policy if exists hf_conversations_buyer_create on public.hf_conversations;
create policy hf_conversations_buyer_create on public.hf_conversations for insert to authenticated with check (buyer_id = (select auth.uid()) and buyer_id <> trader_id and public.hf_has_role('buyer') and exists (select 1 from public.hf_public_profiles p where p.user_id = trader_id and p.account_type = 'trader') and (listing_id is null or exists (select 1 from public.hf_listings l where l.id = listing_id and l.seller_id = trader_id and l.status = 'active')));
drop policy if exists hf_conversations_participant_update on public.hf_conversations;
create policy hf_conversations_participant_update on public.hf_conversations for update to authenticated using ((select auth.uid()) = buyer_id or (select auth.uid()) = trader_id) with check ((select auth.uid()) = buyer_id or (select auth.uid()) = trader_id);
drop policy if exists hf_messages_participant_read on public.hf_messages;
create policy hf_messages_participant_read on public.hf_messages for select to authenticated using (exists (select 1 from public.hf_conversations c where c.id = conversation_id and ((select auth.uid()) = c.buyer_id or (select auth.uid()) = c.trader_id)));
drop policy if exists hf_messages_participant_send on public.hf_messages;
create policy hf_messages_participant_send on public.hf_messages for insert to authenticated with check (sender_id = (select auth.uid()) and exists (select 1 from public.hf_conversations c where c.id = conversation_id and ((select auth.uid()) = c.buyer_id or (select auth.uid()) = c.trader_id)));
drop policy if exists hf_messages_recipient_mark_read on public.hf_messages;
create policy hf_messages_recipient_mark_read on public.hf_messages for update to authenticated using (sender_id <> (select auth.uid()) and exists (select 1 from public.hf_conversations c where c.id = conversation_id and ((select auth.uid()) = c.buyer_id or (select auth.uid()) = c.trader_id))) with check (sender_id <> (select auth.uid()) and exists (select 1 from public.hf_conversations c where c.id = conversation_id and ((select auth.uid()) = c.buyer_id or (select auth.uid()) = c.trader_id)));
grant select, insert, update on public.hf_conversations to authenticated;
grant select, insert on public.hf_messages to authenticated;
grant update (read_at) on public.hf_messages to authenticated;
grant select, update on public.hf_notifications to authenticated;

create or replace function private.hf_after_message_insert() returns trigger language plpgsql security definer set search_path = pg_catalog, public as $$ declare v_recipient uuid; begin update public.hf_conversations set last_message_at = new.created_at, updated_at = now() where id = new.conversation_id returning case when buyer_id = new.sender_id then trader_id else buyer_id end into v_recipient; if v_recipient is not null then insert into public.hf_notifications(user_id,type,title,is_read,conversation_id,message_id) values (v_recipient,'message','new_message',false,new.conversation_id,new.id); end if; return new; end; $$;
revoke all on function private.hf_after_message_insert() from public, anon, authenticated;
drop trigger if exists hf_messages_after_insert on public.hf_messages;
create trigger hf_messages_after_insert after insert on public.hf_messages for each row execute function private.hf_after_message_insert();

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('madar-chat-media','madar-chat-media',false,10485760,array['image/jpeg','image/png','image/webp','image/gif']) on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists madar_chat_media_upload on storage.objects;
create policy madar_chat_media_upload on storage.objects for insert to authenticated with check (bucket_id='madar-chat-media' and (storage.foldername(name))[2]=(select auth.uid())::text and exists(select 1 from public.hf_conversations c where c.id::text=(storage.foldername(name))[1] and ((select auth.uid())=c.buyer_id or (select auth.uid())=c.trader_id)));
drop policy if exists madar_chat_media_read on storage.objects;
create policy madar_chat_media_read on storage.objects for select to authenticated using (bucket_id='madar-chat-media' and exists(select 1 from public.hf_conversations c where c.id::text=(storage.foldername(name))[1] and ((select auth.uid())=c.buyer_id or (select auth.uid())=c.trader_id)));
do $$ begin if exists(select 1 from pg_publication where pubname='supabase_realtime') then if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='hf_messages') then alter publication supabase_realtime add table public.hf_messages; end if; if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='hf_notifications') then alter publication supabase_realtime add table public.hf_notifications; end if; end if; end $$;
