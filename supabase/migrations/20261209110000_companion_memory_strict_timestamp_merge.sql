begin;

-- Equal timestamps are replays, not authority to replace an existing value. This keeps an imported
-- record from overwriting an Event Manager edit when both share the same source timestamp.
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
        if v_new_time > v_prior_time then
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

commit;
