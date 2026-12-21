-- Keep browser roles blocked even if a future migration adds permissive policies.
create policy wave_no_browser_scores on wave_private.wave_scores
  as restrictive for all to anon, authenticated using (false) with check (false);
create policy wave_no_browser_attempts on wave_private.wave_attempts
  as restrictive for all to anon, authenticated using (false) with check (false);

alter table wave_private.wave_attempts
  add column id bigint generated always as identity primary key;
