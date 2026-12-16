create table public.night_plans (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  night_id uuid not null references public.nights(id) on delete cascade,
  kind text not null check (kind in ('saved','going')),
  created_at timestamptz not null default now(),
  primary key (user_id, night_id, kind)
);
create index night_plans_by_night on public.night_plans(night_id, kind);
alter table public.night_plans enable row level security;
revoke all on public.night_plans from public, anon, authenticated;
grant select, delete, insert(user_id, night_id, kind) on public.night_plans to authenticated;
create policy plans_read on public.night_plans for select to authenticated using (user_id = (select auth.uid()));
create policy plans_remove on public.night_plans for delete to authenticated using (user_id = (select auth.uid()));
create policy plans_add on public.night_plans for insert to authenticated with check (
  user_id = (select auth.uid()) and exists (
    select 1 from public.nights n where n.id = night_id and n.published and n.ends_at > now()
    and (kind = 'saved' or n.status <> 'cancelled')
  )
);
create function public.attendance_total(event_id uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select n.going_count + (select count(*)::integer from public.night_plans p where p.night_id = n.id and p.kind = 'going')
  from public.nights n where n.id = event_id and n.published;
$$;
revoke all on function public.attendance_total(uuid) from public;
grant execute on function public.attendance_total(uuid) to anon, authenticated;
