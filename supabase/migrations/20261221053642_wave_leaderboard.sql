-- Only the Next.js server may read scores or submit a verified run.
create table public.wave_scores (
  initials text collate "C" primary key check (initials ~ '^[A-Z]{3}$'),
  score integer not null check (score > 0),
  mode text not null check (mode in ('easy', 'hard'))
);

create index wave_scores_ranking on public.wave_scores (score desc, initials) include (mode);

alter table public.wave_scores enable row level security;
revoke all on public.wave_scores from public, anon, authenticated, service_role;
grant select, insert, update on public.wave_scores to service_role;

create function public.wave_top_scores()
returns json
language sql stable security invoker
set search_path = ''
as $$
  select coalesce(json_agg(ranked order by score desc, initials), '[]'::json)
  from (
    select initials, score, mode
    from public.wave_scores
    order by score desc, initials
    limit 10
  ) as ranked;
$$;

-- Compare and replace in one statement, even for concurrent submissions.
create function public.submit_wave_score(p_initials text, p_score integer, p_mode text)
returns json
language plpgsql security invoker
set search_path = ''
as $$
begin
  insert into public.wave_scores as previous (initials, score, mode)
  values (p_initials, p_score, p_mode)
  on conflict (initials) do update
    set score = excluded.score, mode = excluded.mode
    where excluded.score > previous.score;

  return json_build_object('accepted', found, 'entries', public.wave_top_scores());
end;
$$;

revoke all on function public.wave_top_scores() from public, anon, authenticated;
revoke all on function public.submit_wave_score(text, integer, text) from public, anon, authenticated;
grant execute on function public.wave_top_scores() to service_role;
grant execute on function public.submit_wave_score(text, integer, text) to service_role;
