begin;

create or replace function public.companion_memory_data_valid(p_data jsonb)
returns boolean
language plpgsql
immutable
set search_path = public
as $$
declare
  v_collection text;
  v_entry jsonb;
begin
  if jsonb_typeof(p_data) <> 'object' then return false; end if;
  foreach v_collection in array array['decisions', 'preferences', 'dated_ratings', 'agreements', 'practices', 'journal']
  loop
    if jsonb_typeof(p_data->v_collection) is distinct from 'array' then return false; end if;
    for v_entry in select value from jsonb_array_elements(p_data->v_collection)
    loop
      if jsonb_typeof(v_entry) <> 'object'
        or coalesce(nullif(v_entry->>'id', ''), '') = ''
        or coalesce(nullif(v_entry->>'updated_at', ''), '') = '' then
        return false;
      end if;
    end loop;
  end loop;
  return true;
end;
$$;

create table if not exists public.companion_memory (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  memory_data jsonb not null default jsonb_build_object(
    'decisions', '[]'::jsonb, 'preferences', '[]'::jsonb, 'dated_ratings', '[]'::jsonb,
    'agreements', '[]'::jsonb, 'practices', '[]'::jsonb, 'journal', '[]'::jsonb
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint companion_memory_data_shape check (public.companion_memory_data_valid(memory_data))
);

alter table public.companion_memory enable row level security;
drop policy if exists companion_memory_owner_all on public.companion_memory;
create policy companion_memory_owner_all on public.companion_memory
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
grant select, insert, update, delete on public.companion_memory to authenticated;
revoke all on public.companion_memory from public, anon;
create index if not exists companion_messages_history_search_idx
  on public.companion_messages using gin(to_tsvector('simple', content));

create or replace function public.companion_merge_memory_data(p_existing jsonb, p_patch jsonb)
returns jsonb
language plpgsql
stable
set search_path = public
as $$
declare
  v_result jsonb := coalesce(p_existing, jsonb_build_object(
    'decisions', '[]'::jsonb, 'preferences', '[]'::jsonb, 'dated_ratings', '[]'::jsonb,
    'agreements', '[]'::jsonb, 'practices', '[]'::jsonb, 'journal', '[]'::jsonb
  ));
  v_collection text;
  v_entry jsonb;
  v_prior jsonb;
  v_merged jsonb;
  v_entries jsonb;
  v_id text;
  v_new_time timestamptz;
  v_prior_time timestamptz;
begin
  if jsonb_typeof(p_patch) <> 'object' then
    raise exception 'memory patch must be an object';
  end if;

  for v_collection in select key from jsonb_each(p_patch)
  loop
    if v_collection not in ('decisions', 'preferences', 'dated_ratings', 'agreements', 'practices', 'journal') then
      raise exception 'unknown memory collection';
    end if;
    if jsonb_typeof(p_patch->v_collection) <> 'array' then
      raise exception 'memory collection must be an array';
    end if;
    v_entries := coalesce(v_result->v_collection, '[]'::jsonb);
    for v_entry in select value from jsonb_array_elements(p_patch->v_collection)
    loop
      if jsonb_typeof(v_entry) <> 'object' then
        raise exception 'memory entries must be objects';
      end if;
      v_id := nullif(v_entry->>'id', '');
      if v_id is null or nullif(v_entry->>'updated_at', '') is null then
        raise exception 'memory entries need id and updated_at';
      end if;
      v_new_time := (v_entry->>'updated_at')::timestamptz;
      select value into v_prior
        from jsonb_array_elements(v_entries)
        where value->>'id' = v_id
        limit 1;
      if v_prior is null then
        v_entries := v_entries || jsonb_build_array(v_entry);
      else
        v_prior_time := coalesce(nullif(v_prior->>'updated_at', '')::timestamptz, '-infinity'::timestamptz);
        if v_new_time >= v_prior_time then
          v_merged := v_prior || v_entry;
          select coalesce(jsonb_agg(case when value->>'id' = v_id then v_merged else value end), '[]'::jsonb)
            into v_entries from jsonb_array_elements(v_entries);
        end if;
      end if;
      v_prior := null;
    end loop;
    v_result := jsonb_set(v_result, array[v_collection], v_entries, true);
  end loop;

  if p_patch ? 'journal' then
    v_result := jsonb_set(v_result, '{journal}', (
      select coalesce(jsonb_agg(value order by value->>'date' desc), '[]'::jsonb)
      from jsonb_array_elements(v_result->'journal')
      where coalesce(value->>'date', '') >= to_char(current_date - 119, 'YYYY-MM-DD')
    ), true);
  end if;
  return v_result;
end;
$$;

create or replace function public.companion_merge_memory(p_patch jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_owner uuid := auth.uid();
  v_data jsonb;
begin
  if v_owner is null then raise exception 'authentication required'; end if;
  insert into public.companion_memory (owner_id, memory_data)
    values (v_owner, public.companion_merge_memory_data(
      jsonb_build_object('decisions', '[]'::jsonb, 'preferences', '[]'::jsonb,
        'dated_ratings', '[]'::jsonb, 'agreements', '[]'::jsonb, 'practices', '[]'::jsonb, 'journal', '[]'::jsonb),
      p_patch))
  on conflict (owner_id) do update
    set memory_data = public.companion_merge_memory_data(public.companion_memory.memory_data, excluded.memory_data),
        updated_at = now()
  returning memory_data into v_data;
  return v_data;
end;
$$;

create or replace function public.companion_delete_memory_entry(p_collection text, p_entry_id text)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'authentication required'; end if;
  if p_collection not in ('decisions', 'preferences', 'dated_ratings', 'agreements', 'practices', 'journal') then
    raise exception 'unknown memory collection';
  end if;
  update public.companion_memory
    set memory_data = jsonb_set(memory_data, array[p_collection], (
      select coalesce(jsonb_agg(value), '[]'::jsonb)
      from jsonb_array_elements(memory_data->p_collection)
      where value->>'id' <> p_entry_id
    ), true), updated_at = now()
  where owner_id = auth.uid();
end;
$$;

create or replace function public.companion_clear_memory()
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'authentication required'; end if;
  delete from public.companion_memory where owner_id = auth.uid();
end;
$$;

create or replace function public.companion_search_history(p_query text, p_limit integer default 3)
returns table (conversation_id uuid, title text, role text, excerpt text, created_at timestamptz, relevance real)
language sql
stable
security invoker
set search_path = public
as $$
  with query as (
    select plainto_tsquery('simple', left(coalesce(p_query, ''), 500)) as terms
  )
  select m.conversation_id, c.title, m.role, left(m.content, 400) as excerpt, m.created_at,
    ts_rank(to_tsvector('simple', m.content), query.terms) as relevance
  from public.companion_messages m
  join public.companion_conversations c on c.id = m.conversation_id
  cross join query
  where auth.uid() is not null
    and char_length(trim(coalesce(p_query, ''))) > 0
    and to_tsvector('simple', m.content) @@ query.terms
  order by relevance desc, m.created_at desc
  limit least(greatest(coalesce(p_limit, 3), 1), 3)
$$;

revoke all on function public.companion_merge_memory_data(jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.companion_memory_data_valid(jsonb) from public, anon;
revoke all on function public.companion_merge_memory(jsonb) from public, anon;
revoke all on function public.companion_delete_memory_entry(text, text) from public, anon;
revoke all on function public.companion_clear_memory() from public, anon;
revoke all on function public.companion_search_history(text, integer) from public, anon;
grant execute on function public.companion_merge_memory(jsonb) to authenticated;
grant execute on function public.companion_memory_data_valid(jsonb) to authenticated;
grant execute on function public.companion_merge_memory_data(jsonb, jsonb) to authenticated;
grant execute on function public.companion_delete_memory_entry(text, text) to authenticated;
grant execute on function public.companion_clear_memory() to authenticated;
grant execute on function public.companion_search_history(text, integer) to authenticated;

commit;
