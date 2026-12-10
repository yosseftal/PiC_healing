-- Companion conversations belong to the authenticated Event Manager. All application data calls
-- use that person's JWT; service-role access is reserved for private knowledge bundle retrieval.
begin;
create table if not exists public.companion_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table if not exists public.companion_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) between 1 and 20000),
  created_at timestamptz not null default now(),
  constraint companion_messages_conversation_user_fk
    foreign key (conversation_id, user_id)
    references public.companion_conversations(id, user_id) on delete cascade
);

create index if not exists companion_conversations_owner_updated_idx
  on public.companion_conversations(user_id, updated_at desc);
create index if not exists companion_messages_owner_conversation_created_idx
  on public.companion_messages(user_id, conversation_id, created_at, id);

alter table public.companion_conversations enable row level security;
alter table public.companion_messages enable row level security;

drop policy if exists companion_conversations_owner_all on public.companion_conversations;
create policy companion_conversations_owner_all on public.companion_conversations
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists companion_messages_owner_all on public.companion_messages;
create policy companion_messages_owner_all on public.companion_messages
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.companion_conversations c
      where c.id = conversation_id and c.user_id = (select auth.uid())
    )
  );

grant select, insert, update, delete on public.companion_conversations to authenticated;
grant select, insert, update, delete on public.companion_messages to authenticated;
revoke all on public.companion_conversations, public.companion_messages from anon;

commit;
