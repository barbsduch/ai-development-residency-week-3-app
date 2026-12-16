-- Dance Tonight · slice 1 · accounts, onboarding data, security rules
-- Source: prd/prd-v1-slice1.md (v1) + docs/data/schema-slice1.md (steps 1–3, decisions S1–S4, A1–A2)
-- A "migration" is one file of database changes, run once, in order.

-- ─────────────────────────────────────────────────────────────
-- 1. Fixed lists (enums): the database accepts only these values
-- ─────────────────────────────────────────────────────────────
create type public.account_type      as enum ('dancer', 'organiser');                              -- PRD 8, D16
create type public.onboarding_status as enum ('not_started', 'in_progress', 'done', 'skipped');    -- PRD 7
create type public.city              as enum ('edinburgh', 'glasgow', 'manchester', 'other');      -- D2, S3
create type public.dance_style       as enum ('salsa', 'bachata', 'kizomba', 'merengue', 'cha_cha',
                                              'reggaeton', 'afro_cuban_rumba', 'other');           -- D3, S3
create type public.dance_level       as enum ('new_to_it', 'beginner', 'improver', 'intermediate',
                                              'advanced');                                         -- PRD 5.2
create type public.organiser_role    as enum ('host', 'teacher', 'dj', 'promoter');                -- PRD 5.3

-- ─────────────────────────────────────────────────────────────
-- 2. Tables
-- ─────────────────────────────────────────────────────────────

-- profiles: one row per account. Which type it is and what they agreed to.
create table public.profiles (
  id                   uuid primary key references auth.users (id) on delete cascade,
  account_type         public.account_type      not null,
  confirmed_18_plus_at timestamptz              not null,                                       -- D6
  privacy_accepted_at  timestamptz              not null,
  privacy_version      text                     not null check (char_length(privacy_version) between 1 and 40),
  onboarding_status    public.onboarding_status not null default 'not_started',
  onboarding_step      smallint                 not null default 0,
  created_at           timestamptz              not null default now(),
  updated_at           timestamptz              not null default now(),
  -- dancers have 3 onboarding steps, organisers 4
  constraint onboarding_step_in_range check (
    onboarding_step >= 0
    and onboarding_step <= case account_type when 'dancer' then 3 else 4 end
  ),
  -- organisers can't skip onboarding (D4)
  constraint organisers_cannot_skip check (
    not (account_type = 'organiser' and onboarding_status = 'skipped')
  ),
  -- lets the two tables below check the account type
  unique (id, account_type)
);

-- dancer_preferences: a dancer's styles, level and city. All optional (PRD 5.2).
create table public.dancer_preferences (
  user_id      uuid primary key,
  account_type public.account_type   not null default 'dancer' check (account_type = 'dancer'),
  styles       public.dance_style[]  not null default '{}' check (cardinality(styles) <= 8),  -- S1
  level        public.dance_level,
  city         public.city,
  updated_at   timestamptz           not null default now(),
  -- only a dancer's profile can have this row (D16)
  foreign key (user_id, account_type) references public.profiles (id, account_type) on delete cascade
);

-- organiser_profiles: an organiser's public name, what they do, city and link (PRD 5.3).
-- Name, roles and city may be empty during onboarding (S2); see the "done" check in section 3.
create table public.organiser_profiles (
  user_id      uuid primary key,
  account_type public.account_type     not null default 'organiser' check (account_type = 'organiser'),
  public_name  text check (public_name is null or char_length(btrim(public_name)) between 1 and 80),
  roles        public.organiser_role[] not null default '{}' check (cardinality(roles) <= 4),   -- S1
  city         public.city,
  public_link  text check (
    public_link is null
    or (char_length(public_link) <= 300
        and public_link ~* '^(https?://)?([a-z0-9-]+\.)+[a-z]{2,}(/\S*)?$')                   -- FR-9 criterion 3
  ),
  updated_at   timestamptz             not null default now(),
  -- only an organiser's profile can have this row (D16)
  foreign key (user_id, account_type) references public.profiles (id, account_type) on delete cascade
);

-- ─────────────────────────────────────────────────────────────
-- 3. Automatic rules (triggers)
-- ─────────────────────────────────────────────────────────────

-- 3a. Keep updated_at current
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_set_updated_at           before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger dancer_preferences_set_updated_at before update on public.dancer_preferences
  for each row execute function public.set_updated_at();
create trigger organiser_profiles_set_updated_at before update on public.organiser_profiles
  for each row execute function public.set_updated_at();

-- 3b. At sign-up: create the profile + the empty row for the account type.
-- The sign-up form sends these in "user metadata":
--   { "account_type": "dancer" | "organiser", "confirmed_18_plus": true, "privacy_version": "2026-12-v1" }
-- Anything missing or wrong → the sign-up is refused.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta   jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_type public.account_type;
begin
  if coalesce(meta ->> 'account_type', '') not in ('dancer', 'organiser') then
    raise exception 'Sign-up needs account_type "dancer" or "organiser"';
  end if;
  if coalesce(meta ->> 'confirmed_18_plus', '') <> 'true' then
    raise exception 'Sign-up needs the 18 or over box ticked';
  end if;
  if coalesce(btrim(meta ->> 'privacy_version'), '') = '' then
    raise exception 'Sign-up needs the privacy notice version';
  end if;

  v_type := (meta ->> 'account_type')::public.account_type;

  insert into public.profiles (id, account_type, confirmed_18_plus_at, privacy_accepted_at, privacy_version)
  values (new.id, v_type, now(), now(), btrim(meta ->> 'privacy_version'));

  if v_type = 'dancer' then
    insert into public.dancer_preferences (user_id) values (new.id);
  else
    insert into public.organiser_profiles (user_id) values (new.id);
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3c. An organiser can't mark onboarding "done" until name, at least 1 role and city are filled in (S2, D4)
create function public.check_organiser_onboarding_done()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.account_type = 'organiser'
     and new.onboarding_status = 'done'
     and old.onboarding_status is distinct from 'done'
     and not exists (
       select 1 from public.organiser_profiles o
       where o.user_id = new.id
         and o.public_name is not null
         and cardinality(o.roles) >= 1
         and o.city is not null
     ) then
    raise exception 'Organiser onboarding needs name, at least one role and city before it is done';
  end if;
  return new;
end;
$$;

create trigger profiles_check_organiser_done
  before update on public.profiles
  for each row execute function public.check_organiser_onboarding_done();

-- 3d. After onboarding is done, an organiser can't empty name, roles or city when editing their profile
create function public.keep_organiser_required_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (new.public_name is null or cardinality(new.roles) = 0 or new.city is null)
     and exists (
       select 1 from public.profiles p
       where p.id = new.user_id and p.onboarding_status = 'done'
     ) then
    raise exception 'Name, at least one role and city are required';
  end if;
  return new;
end;
$$;

create trigger organiser_profiles_keep_required
  before update on public.organiser_profiles
  for each row execute function public.keep_organiser_required_fields();

-- ─────────────────────────────────────────────────────────────
-- 4. Delete my account (D8): deletes only the person calling it.
-- Deleting from auth.users also deletes their profile and preferences (on delete cascade).
-- ─────────────────────────────────────────────────────────────
create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Log in to delete your account';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

-- ─────────────────────────────────────────────────────────────
-- 5. Who can do what
-- ─────────────────────────────────────────────────────────────

-- 5a. Row Level Security on: nobody sees anything until a policy allows it
alter table public.profiles           enable row level security;
alter table public.dancer_preferences enable row level security;
alter table public.organiser_profiles enable row level security;

-- 5b. Policies: each person reads and changes only their own row
create policy "Read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "Update own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Read own dancer preferences" on public.dancer_preferences
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Update own dancer preferences" on public.dancer_preferences
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Read own organiser profile" on public.organiser_profiles
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Update own organiser profile" on public.organiser_profiles
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- No insert or delete policies on purpose: the sign-up trigger and delete_my_account do those jobs.

-- 5c. Column permissions: lock what was set at sign-up; allow only the fields people edit
revoke all on public.profiles, public.dancer_preferences, public.organiser_profiles from anon, authenticated;

grant select on public.profiles, public.dancer_preferences, public.organiser_profiles to authenticated;
grant update (onboarding_status, onboarding_step)            on public.profiles           to authenticated;
grant update (styles, level, city)                           on public.dancer_preferences to authenticated;
grant update (public_name, roles, city, public_link)         on public.organiser_profiles to authenticated;

-- 5d. Functions: only logged-in people may call delete_my_account; nobody calls the trigger functions directly
revoke execute on function public.delete_my_account()               from public, anon;
grant  execute on function public.delete_my_account()               to authenticated;
revoke execute on function public.handle_new_user()                 from public, anon, authenticated;
revoke execute on function public.check_organiser_onboarding_done() from public, anon, authenticated;
revoke execute on function public.keep_organiser_required_fields()  from public, anon, authenticated;
revoke execute on function public.set_updated_at()                  from public, anon, authenticated;
