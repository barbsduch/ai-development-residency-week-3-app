-- Week 8 "Find my night": daily limit per person (ADR 0006).
-- Only a count per user per UK day is stored. Never the question.
create table if not exists public.ask_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  count integer not null default 0 check (count >= 0),
  primary key (user_id, day)
);
alter table public.ask_usage enable row level security;
-- No policies and no grants: nobody can read or change the table directly.
revoke all on public.ask_usage from public, anon, authenticated;

-- Adds one ask for the signed-in person and returns today's total.
-- The /api/ask route refuses the ask when the total is over the limit.
create or replace function public.ask_take()
returns integer
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  used integer;
begin
  if uid is null then
    raise exception 'Log in to ask' using errcode = '42501';
  end if;
  insert into public.ask_usage as u (user_id, day, count)
  values (uid, (now() at time zone 'Europe/London')::date, 1)
  on conflict (user_id, day) do update set count = u.count + 1
  returning u.count into used;
  return used;
end;
$$;
revoke all on function public.ask_take() from public, anon;
grant execute on function public.ask_take() to authenticated;
