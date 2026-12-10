begin;

create table if not exists public.companion_exchange_requests (
  owner_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  conversation_id uuid not null,
  user_message_id uuid not null references public.companion_messages(id) on delete cascade,
  assistant_message_id uuid not null references public.companion_messages(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (owner_id, request_id),
  foreign key (conversation_id, owner_id)
    references public.companion_conversations(id, user_id) on delete cascade
);

alter table public.companion_exchange_requests enable row level security;
drop policy if exists companion_exchange_requests_owner_all on public.companion_exchange_requests;
create policy companion_exchange_requests_owner_all on public.companion_exchange_requests
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
grant select, insert, update on public.companion_exchange_requests to authenticated;
revoke all on public.companion_exchange_requests from public, anon;

create or replace function public.companion_persist_exchange(
  p_request_id uuid,
  p_conversation_id uuid,
  p_title text,
  p_user_content text,
  p_assistant_content text,
  p_sent_at timestamptz,
  p_replied_at timestamptz
)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_owner uuid := auth.uid();
  v_conversation_id uuid;
  v_conversation_title text;
  v_user_message_id uuid;
  v_assistant_message_id uuid;
  v_existing_user_content text;
  v_reply text;
  v_assistant_count integer;
begin
  if v_owner is null then raise exception 'authentication required'; end if;
  if p_request_id is null or p_user_content is null or p_assistant_content is null
    or char_length(p_user_content) not between 1 and 20000
    or char_length(p_assistant_content) not between 1 and 20000 then
    raise exception 'invalid exchange payload' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(v_owner::text || ':' || p_request_id::text, 0));
  select conversation_id, user_message_id, assistant_message_id
    into v_conversation_id, v_user_message_id, v_assistant_message_id
    from public.companion_exchange_requests
    where owner_id = v_owner and request_id = p_request_id;
  if found then
    select content into v_existing_user_content from public.companion_messages where id = v_user_message_id;
    if v_existing_user_content is distinct from p_user_content then
      raise exception 'idempotency key was reused with different content' using errcode = '22023';
    end if;
    select content into v_reply from public.companion_messages where id = v_assistant_message_id;
    select title into v_conversation_title from public.companion_conversations where id = v_conversation_id;
    select count(*) into v_assistant_count from public.companion_messages
      where conversation_id = v_conversation_id and role = 'assistant';
    return jsonb_build_object('conversation_id', v_conversation_id, 'title', v_conversation_title,
      'user_message_id', v_user_message_id, 'assistant_message_id', v_assistant_message_id,
      'reply', v_reply, 'assistant_count', v_assistant_count, 'replayed', true);
  end if;

  if p_conversation_id is null then
    insert into public.companion_conversations (user_id, title)
      values (v_owner, coalesce(nullif(trim(p_title), ''), 'שיחה חדשה'))
      returning id into v_conversation_id;
  else
    select id into v_conversation_id from public.companion_conversations
      where id = p_conversation_id and user_id = v_owner;
    if v_conversation_id is null then raise exception 'conversation not found'; end if;
  end if;

  insert into public.companion_messages (conversation_id, user_id, role, content, created_at)
    values (v_conversation_id, v_owner, 'user', p_user_content, p_sent_at)
    returning id into v_user_message_id;
  insert into public.companion_messages (conversation_id, user_id, role, content, created_at)
    values (v_conversation_id, v_owner, 'assistant', p_assistant_content,
      greatest(p_replied_at, p_sent_at + interval '1 millisecond'))
    returning id, content into v_assistant_message_id, v_reply;
  update public.companion_conversations set updated_at = greatest(p_replied_at, p_sent_at + interval '1 millisecond')
    where id = v_conversation_id and user_id = v_owner;
  insert into public.companion_exchange_requests (
    owner_id, request_id, conversation_id, user_message_id, assistant_message_id
  ) values (v_owner, p_request_id, v_conversation_id, v_user_message_id, v_assistant_message_id);
  select count(*) into v_assistant_count from public.companion_messages
    where conversation_id = v_conversation_id and role = 'assistant';

  return jsonb_build_object('conversation_id', v_conversation_id,
    'user_message_id', v_user_message_id, 'assistant_message_id', v_assistant_message_id,
    'reply', v_reply, 'assistant_count', v_assistant_count, 'replayed', false);
end;
$$;

revoke all on function public.companion_persist_exchange(uuid, uuid, text, text, text, timestamptz, timestamptz)
  from public, anon;
grant execute on function public.companion_persist_exchange(uuid, uuid, text, text, text, timestamptz, timestamptz)
  to authenticated;

commit;
