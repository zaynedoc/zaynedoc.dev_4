-- Both leaderboard reads and score submissions use this ranking.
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
    limit 20
  ) as ranked;
$$;
