-- Survey asks: leader/follower balance and meeting people when going alone.
-- 1. A dancer's usual role (optional).
alter table public.dancer_preferences
  add column if not exists dance_role text check (dance_role in ('lead', 'follow', 'both'));
grant update (dance_role) on public.dancer_preferences to authenticated;

-- 2. "Going solo" on a going plan (optional, off by default).
alter table public.night_plans add column if not exists solo boolean not null default false;
grant insert (solo) on public.night_plans to authenticated;
grant update (solo) on public.night_plans to authenticated;
drop policy if exists plans_change_solo on public.night_plans;
create policy plans_change_solo on public.night_plans for update to authenticated
  using (user_id = (select auth.uid()) and kind = 'going')
  with check (user_id = (select auth.uid()) and kind = 'going');

-- 3. Counts only, never names. Small groups (under 3 going) return nothing,
--    so nobody can work out one person's role or that they're alone.
create or replace function public.night_crowd(event_id uuid)
returns table (leads integer, follows integer, both_roles integer, solo integer)
language sql stable security definer set search_path = '' as $$
  with g as (
    select p.solo, d.dance_role
    from public.night_plans p
    join public.nights n on n.id = p.night_id and n.published
    left join public.dancer_preferences d on d.user_id = p.user_id
    where p.night_id = event_id and p.kind = 'going'
  )
  select count(*) filter (where dance_role = 'lead')::integer,
         count(*) filter (where dance_role = 'follow')::integer,
         count(*) filter (where dance_role = 'both')::integer,
         count(*) filter (where solo)::integer
  from g
  having count(*) >= 3;
$$;
revoke all on function public.night_crowd(uuid) from public;
grant execute on function public.night_crowd(uuid) to anon, authenticated;
