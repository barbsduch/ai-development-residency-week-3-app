-- Dance Tonight · nights (one row = one evening)
-- Agreed with the app session on 14 Dec 2026. Field names match the app's `Night` type
-- (week-3-app/src/lib/nights/types.ts). Barbara OK'd it via the manager, 14 Dec 2026.

-- ─────────────────────────────────────────────────────────────
-- 1. Status list
-- ─────────────────────────────────────────────────────────────
create type public.night_status as enum ('on', 'changed', 'cancelled');

-- ─────────────────────────────────────────────────────────────
-- 2. Table
-- ─────────────────────────────────────────────────────────────
create table public.nights (
  id           uuid primary key default gen_random_uuid(),
  organiser_id uuid not null references public.organiser_profiles (user_id) on delete cascade,
  name         text not null check (char_length(btrim(name)) between 1 and 120),
  description  text check (description is null or char_length(description) <= 1000),
  starts_at    timestamptz not null,
  ends_at      timestamptz not null,
  venue_name   text not null check (char_length(btrim(venue_name)) between 1 and 120),
  address      text not null check (char_length(btrim(address)) between 1 and 200),
  city         public.city not null,
  latitude     numeric(9, 6) not null check (latitude between -90 and 90),
  longitude    numeric(9, 6) not null check (longitude between -180 and 180),
  price_pence  integer not null default 0 check (price_pence >= 0),             -- 0 = free
  price_note   text check (price_note is null or char_length(price_note) <= 120),
  styles       public.dance_style[] not null default '{}' check (cardinality(styles) <= 8),
  level        public.dance_level,                                               -- null = "Not listed"
  class_before text check (class_before is null or char_length(class_before) <= 120),
  image_url    text check (image_url is null or image_url ~* '^https://'),       -- null = app shows a placeholder
  source_url   text check (source_url is null or (char_length(source_url) <= 300 and source_url ~* '^https?://')),
  status       public.night_status not null default 'on',
  status_note  text check (status_note is null or char_length(status_note) <= 200),  -- what changed
  confirmed_at timestamptz,                                                      -- last "Yes, it's on"
  going_count  integer not null default 0 check (going_count >= 0),              -- stand-in until "I'm going" exists
  published    boolean not null default true,
  is_demo      boolean not null default false,                                   -- demo rows, wiped by cleanup_demo.sql
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint nights_end_after_start check (ends_at > starts_at)
);

create index nights_starts_at_idx    on public.nights (starts_at);
create index nights_organiser_id_idx on public.nights (organiser_id);

create trigger nights_set_updated_at before update on public.nights
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────
-- 3. Who can do what
-- ─────────────────────────────────────────────────────────────
alter table public.nights enable row level security;

-- Everyone (logged in or not) reads published nights. Organisers also see their own unpublished ones.
create policy "Anyone can read published nights" on public.nights
  for select to anon, authenticated
  using (published or organiser_id = (select auth.uid()));

-- Only the organiser who owns a night can add, change or delete it.
-- organiser_id must point to an organiser_profiles row, so dancers can't add nights.
create policy "Organisers add their own nights" on public.nights
  for insert to authenticated
  with check (organiser_id = (select auth.uid()));
create policy "Organisers change their own nights" on public.nights
  for update to authenticated
  using (organiser_id = (select auth.uid())) with check (organiser_id = (select auth.uid()));
create policy "Organisers delete their own nights" on public.nights
  for delete to authenticated
  using (organiser_id = (select auth.uid()));

-- Column permissions: nobody can set is_demo or going_count from the app.
revoke all on public.nights from anon, authenticated;
grant select on public.nights to anon, authenticated;
grant insert (organiser_id, name, description, starts_at, ends_at, venue_name, address, city,
              latitude, longitude, price_pence, price_note, styles, level, class_before,
              image_url, source_url, status, status_note, confirmed_at, published)
  on public.nights to authenticated;
grant update (name, description, starts_at, ends_at, venue_name, address, city,
              latitude, longitude, price_pence, price_note, styles, level, class_before,
              image_url, source_url, status, status_note, confirmed_at, published)
  on public.nights to authenticated;
grant delete on public.nights to authenticated;

-- ─────────────────────────────────────────────────────────────
-- 4. Organiser public name on night cards
-- Returns ONLY the public name, and only for organisers with a published night.
-- organiser_profiles stays private (owner-only) for everything else.
-- ─────────────────────────────────────────────────────────────
create function public.organiser_public_name(p_organiser_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select o.public_name
  from public.organiser_profiles o
  where o.user_id = p_organiser_id
    and exists (select 1 from public.nights n where n.organiser_id = o.user_id and n.published);
$$;

revoke execute on function public.organiser_public_name(uuid) from public;
grant  execute on function public.organiser_public_name(uuid) to anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- 5. night_feed: what the app reads. Same fields as the app's Night type.
-- security_invoker = the nights rules above still apply to whoever reads it.
-- ─────────────────────────────────────────────────────────────
create view public.night_feed
with (security_invoker = true)
as
select
  n.id,
  n.organiser_id,
  public.organiser_public_name(n.organiser_id) as organiser_name,
  n.name,
  n.starts_at,
  n.ends_at,
  n.venue_name,
  n.address,
  n.city,
  n.latitude,
  n.longitude,
  n.price_pence,
  n.price_note,
  n.styles,
  n.level,
  n.class_before,
  n.description,
  n.image_url,
  n.status,
  n.status_note,
  n.confirmed_at,
  n.source_url,
  n.going_count
from public.nights n
where n.published;

revoke all on public.night_feed from anon, authenticated;
grant select on public.night_feed to anon, authenticated;
