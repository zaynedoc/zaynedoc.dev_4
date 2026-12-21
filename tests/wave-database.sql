-- Run after the Wave migrations on a test database. All writes roll back,
-- including the counters. The identity sequence may skip values.
do $check$
declare
  client text := repeat('a', 64);
  other_client text := repeat('b', 64);
  run text := repeat('1', 64);
  result json;
  browser text;
begin
  foreach browser in array array['anon', 'authenticated'] loop
    if has_schema_privilege(browser, 'wave_private', 'usage')
       or has_table_privilege(browser, 'wave_private.wave_scores', 'select, insert, update, delete')
       or has_table_privilege(browser, 'wave_private.wave_attempts', 'select, insert, update, delete')
       or has_function_privilege(browser, 'public.wave_top_scores()', 'execute')
       or has_function_privilege(browser, 'public.submit_wave_score(text,integer,text,text,text)', 'execute') then
      raise exception 'Unexpected browser grants for %', browser;
    end if;
  end loop;
  if to_regprocedure('public.submit_wave_score(text,integer,text)') is not null then
    raise exception 'Old submission function is still reachable';
  end if;
  if exists (select from pg_class where relnamespace = 'wave_private'::regnamespace
             and relkind = 'r' and not relrowsecurity) then
    raise exception 'Missing RLS';
  end if;

  set local role service_role;
  if exists (select from wave_private.wave_scores where initials in ('QXZ', 'QXY')) then
    raise exception 'Test initials in use';
  end if;
  begin
    result := public.submit_wave_score('QXZ',39,'easy',client,run);
    if (result->>'accepted')::boolean is not true then raise exception 'Valid score rejected'; end if;
    result := public.submit_wave_score('QXZ',39,'easy',client,run);
    if (result->>'accepted')::boolean is not true then raise exception 'Retry failed'; end if;
    result := public.submit_wave_score('QXY',39,'easy',client,run);
    if (result->>'duplicate')::boolean is not true then raise exception 'Duplicate accepted'; end if;
    result := public.submit_wave_score('QXZ',32,'hard',client,repeat('2',64));
    if (result->>'accepted')::boolean is not false then raise exception 'Lower score accepted'; end if;
    result := public.submit_wave_score('QXZ',8400,'hard',client,repeat('3',64));
    if (result->>'accepted')::boolean is not true then raise exception 'Upgrade failed'; end if;
    result := public.submit_wave_score('QXY',44,'easy',client,repeat('4',64));
    if coalesce((result->>'retryAfter')::int,0) not between 1 and 60 then raise exception 'No client limit'; end if;
    result := public.submit_wave_score('QXY',44,'easy',other_client,repeat('4',64));
    if (result->>'accepted')::boolean is not true then raise exception 'Independent client rejected'; end if;
    if not exists (select from wave_private.wave_scores where initials='QXZ' and score=8400 and mode='hard')
       or (result->'entries')::text like '%run_id%' then raise exception 'Invalid board'; end if;
    begin
      perform public.submit_wave_score('KKK',42,'easy',other_client,repeat('5',64));
      raise exception 'Blocked initials accepted';
    exception when check_violation then null;
    end;
    begin
      perform public.submit_wave_score('QXZ',250001,'easy',other_client,repeat('5',64));
      raise exception 'Out-of-bounds score accepted';
    exception when check_violation then null;
    end;
    if (select count(*) from wave_private.wave_scores) = 2 then
      insert into wave_private.wave_scores (initials,score,mode,run_id)
        select 'ZZ'||chr(65+i), i+100, 'easy', lpad(i::text,64,'0') from generate_series(1,11) i;
      result := public.wave_top_scores();
      if json_array_length(result) <> 10 or result->0->>'initials' <> 'QXZ' or result->9->>'score' <> '103' then
        raise exception 'Top ten out of order';
      end if;
    end if;
    insert into wave_private.wave_attempts(client_id,attempted_at)
      select repeat('d',64), clock_timestamp() - interval '2 minutes' from generate_series(1,5);
    result := public.submit_wave_score('QXY',45,'easy',repeat('d',64),repeat('6',64));
    if (result->>'accepted')::boolean is not true then raise exception 'Expired window still blocked'; end if;
    insert into wave_private.wave_attempts(client_id,attempted_at)
      select repeat('c',64), clock_timestamp() from generate_series(1,113);
    result := public.submit_wave_score('QXY',46,'easy',other_client,repeat('7',64));
    if coalesce((result->>'retryAfter')::int,0) not between 1 and 60 then raise exception 'No global limit'; end if;
    raise exception sqlstate 'Z0001' using message = 'Roll back successful tests';
  exception when sqlstate 'Z0001' then null;
  end;
  if exists (select from wave_private.wave_scores where initials in ('QXZ', 'QXY')) then
    raise exception 'Test rollback failed';
  end if;
end;
$check$;
