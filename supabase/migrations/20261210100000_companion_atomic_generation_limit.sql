begin;

-- Keep one row per admitted provider attempt. The ledger survives failed streams because those may
-- already incur provider cost; completed exchange replays are returned before this RPC is called.
-- Clients have no direct table privileges; the narrowly scoped RPC uses only auth.uid() as owner.
create table if not exists public.companion_generation_attempts (
  owner_id uuid not null references auth.users(id) on delete cascade,
  attempt_id uuid not null,
  request_id uuid not null,
  attempted_at timestamptz not null default now(),
  primary key (owner_id, attempt_id)
);

create index if not exists companion_generation_attempts_owner_time_idx
  on public.companion_generation_attempts (owner_id, attempted_at);

alter table public.companion_generation_attempts enable row level security;
drop policy if exists companion_generation_attempts_owner_all
  on public.companion_generation_attempts;
create policy companion_generation_attempts_owner_all
  on public.companion_generation_attempts
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

revoke all on public.companion_generation_attempts from public, anon, authenticated;

create or replace function public.companion_claim_generation_attempt(
  p_attempt_id uuid,
  p_request_id uuid,
  p_daily_limit integer
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_owner uuid := auth.uid();
  v_cutoff timestamptz := now() - interval '24 hours';
  v_attempts bigint;
  v_legacy_messages bigint;
begin
  if v_owner is null then raise exception 'authentication required'; end if;
  if p_attempt_id is null or p_request_id is null or p_daily_limit is null
    or p_daily_limit not between 1 and 5000 then
    raise exception 'invalid generation attempt';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('companion-generation:' || v_owner::text, 0));

  delete from public.companion_generation_attempts
    where owner_id = v_owner and attempted_at < v_cutoff;

  if exists (
    select 1 from public.companion_generation_attempts
    where owner_id = v_owner and attempt_id = p_attempt_id and request_id = p_request_id
  ) then
    return true;
  end if;

  select count(*) into v_attempts
    from public.companion_generation_attempts
    where owner_id = v_owner and attempted_at >= v_cutoff;
  select count(*) into v_legacy_messages
    from public.companion_messages m
    where m.user_id = v_owner and m.role = 'user' and m.created_at >= v_cutoff
      and not exists (
        select 1
          from public.companion_exchange_requests e
          join public.companion_generation_attempts a
            on a.owner_id = e.owner_id and a.request_id = e.request_id
          where e.owner_id = v_owner and e.user_message_id = m.id
      );

  if v_attempts + v_legacy_messages >= p_daily_limit then return false; end if;

  insert into public.companion_generation_attempts (owner_id, attempt_id, request_id)
    values (v_owner, p_attempt_id, p_request_id);
  return true;
end;
$$;

revoke all on function public.companion_claim_generation_attempt(uuid, uuid, integer) from public, anon;
grant execute on function public.companion_claim_generation_attempt(uuid, uuid, integer) to authenticated;

commit;
