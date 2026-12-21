-- The game uses two RPCs. Keep storage out of the Data API's exposed schemas.
set local lock_timeout = '5s';

-- The event trigger continues to run as its owner on installations that have it.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated, service_role;
  end if;
end;
$$;

-- Make Data API access opt-in for future migrations by the project owner.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated, service_role;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated, service_role;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated, service_role;
alter default privileges for role postgres revoke execute on functions from public;

create schema wave_private;
revoke all on schema wave_private from public, anon, authenticated;
grant usage on schema wave_private to service_role;

alter table public.wave_scores set schema wave_private;
alter table wave_private.wave_scores
  add column run_id text unique check (run_id ~ '^[0-9a-f]{64}$'),
  add constraint wave_score_bounds check (score <= case mode when 'easy' then 250000 else 1000000 end),
  add constraint wave_allowed_initials check (initials not in (
    'ASS', 'CUM', 'DIC', 'DIK', 'FAG', 'FCK', 'FGT', 'FUK', 'GYP', 'JAP',
    'KKK', 'KYS', 'NGA', 'NGG', 'NGR', 'NIG', 'PIS', 'SEX', 'SHT', 'TIT', 'EDP', 'XXX'
  ));
-- Old rows can lack fingerprints. All new submissions must include one.
alter table wave_private.wave_scores add constraint wave_run_required check (run_id is not null) not valid;
alter table wave_private.wave_scores enable row level security;
revoke all on wave_private.wave_scores from public, anon, authenticated, service_role;
grant select, insert, update on wave_private.wave_scores to service_role;

-- At most 120 rows, pruned on every submission. Never store addresses or replays.
create table wave_private.wave_attempts (
  client_id text not null check (client_id ~ '^[0-9a-f]{64}$'),
  attempted_at timestamptz not null
);
alter table wave_private.wave_attempts enable row level security;
revoke all on wave_private.wave_attempts from public, anon, authenticated, service_role;
grant select, insert, delete on wave_private.wave_attempts to service_role;

create or replace function public.wave_top_scores()
returns json
language sql stable security invoker
set search_path = ''
as $$
  select coalesce(json_agg(ranked order by score desc, initials), '[]'::json)
  from (
    select initials, score, mode
    from wave_private.wave_scores
    order by score desc, initials
    limit 10
  ) as ranked;
$$;

-- Remove the old unrestricted overload. Only the server supplies the two hashes.
drop function public.submit_wave_score(text, integer, text);
create function public.submit_wave_score(
  p_initials text, p_score integer, p_mode text, p_client_id text, p_run_id text
)
returns json
language plpgsql security invoker
set search_path = ''
as $$
declare
  ts timestamptz;
  client_count integer;
  total_count integer;
  first_client timestamptz;
  first_global timestamptz;
  retry_at timestamptz;
  existing text;
  accepted boolean;
begin
  -- Serialize this small board's writes across all server instances, including
  -- the count, replay check and insert. Reads don't take the lock.
  perform pg_advisory_xact_lock(927561, 1);
  ts := clock_timestamp();
  delete from wave_private.wave_attempts where attempted_at <= ts - interval '1 minute';
  select count(*), min(attempted_at),
         count(*) filter (where client_id = p_client_id),
         min(attempted_at) filter (where client_id = p_client_id)
    into total_count, first_global, client_count, first_client
    from wave_private.wave_attempts;

  if total_count >= 120 or client_count >= 5 then
    retry_at := greatest(case when total_count >= 120 then first_global end,
                         case when client_count >= 5 then first_client end) + interval '1 minute';
    return json_build_object('retryAfter', greatest(1, ceil(extract(epoch from retry_at - ts))::integer));
  end if;
  insert into wave_private.wave_attempts (client_id, attempted_at) values (p_client_id, ts);

  select initials into existing from wave_private.wave_scores where run_id = p_run_id;
  if found then
    -- Retrying a successful submission after a lost response is safe.
    if existing <> p_initials then
      return json_build_object('duplicate', true);
    end if;
    accepted := true;
  else
    insert into wave_private.wave_scores as previous (initials, score, mode, run_id)
    values (p_initials, p_score, p_mode, p_run_id)
    on conflict (initials) do update
      set score = excluded.score, mode = excluded.mode, run_id = excluded.run_id
      where excluded.score > previous.score;
    accepted := found;
  end if;

  return json_build_object('accepted', accepted, 'entries', public.wave_top_scores());
end;
$$;

revoke all on function public.wave_top_scores() from public, anon, authenticated;
revoke all on function public.submit_wave_score(text, integer, text, text, text) from public, anon, authenticated;
grant execute on function public.wave_top_scores() to service_role;
grant execute on function public.submit_wave_score(text, integer, text, text, text) to service_role;
notify pgrst, 'reload schema';
