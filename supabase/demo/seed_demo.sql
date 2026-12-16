-- Dance Tonight · DEMO data for the Week 3 presentation
-- Same 12 nights the app shows as dummy data (src/lib/nights/mockNights.ts), so the UI looks the same.
-- 10 demo organisers (the organiser names on those nights) + 3 demo dancers, all on demo.example.com.
-- Every demo row is marked: accounts with app metadata is_demo = true, nights with is_demo = true.
-- Safe to run again: it wipes the old demo data first, and dates are counted from today
-- (day 0 = tonight, UK time), so re-run it on the morning of the presentation.
-- Demo accounts are created WITHOUT a password (no one can log in yet).
-- Barbara sets one password for all of them herself: see set_demo_password.sql.
-- Images: image_url stays empty, so the app shows its placeholder.

-- 1. Wipe old demo data
delete from auth.users where coalesce((raw_app_meta_data ->> 'is_demo')::boolean, false);
delete from public.nights where is_demo;

-- 2. Helpers (temporary, gone after this run)
create function pg_temp.demo_user(p_email text, p_type text)
returns uuid language plpgsql as $$
declare v_id uuid := gen_random_uuid();
begin
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token
  ) values (
    '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', p_email,
    '', now(),
    '{"provider": "email", "providers": ["email"], "is_demo": true}',
    jsonb_build_object('account_type', p_type, 'confirmed_18_plus', true, 'privacy_version', '2026-12-v1'),
    now(), now(), '', '', '', ''
  );
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), v_id, v_id::text,
          jsonb_build_object('sub', v_id::text, 'email', p_email, 'email_verified', true),
          'email', now(), now(), now());
  return v_id;
end $$;

create function pg_temp.demo_organiser(p_email text, p_name text, p_roles public.organiser_role[],
                                       p_city public.city)
returns uuid language plpgsql as $$
declare v_id uuid;
begin
  v_id := pg_temp.demo_user(p_email, 'organiser');
  update public.organiser_profiles set public_name = p_name, roles = p_roles, city = p_city where user_id = v_id;
  update public.profiles set onboarding_status = 'done', onboarding_step = 4 where id = v_id;
  return v_id;
end $$;

-- UK local time, counted from today
create function pg_temp.uk(p_day int, p_time time)
returns timestamptz language sql as $$
  select (((now() at time zone 'Europe/London')::date + p_day) + p_time) at time zone 'Europe/London';
$$;

create function pg_temp.demo_night(
  p_org uuid, p_name text, p_day int, p_start time, p_end time,
  p_venue text, p_address text, p_city public.city, p_lat numeric, p_lng numeric,
  p_price int, p_price_note text, p_styles public.dance_style[], p_level public.dance_level,
  p_class text, p_description text, p_status public.night_status, p_status_note text,
  p_confirmed_hours_ago int, p_going int)
returns void language plpgsql as $$
begin
  insert into public.nights (
    organiser_id, name, starts_at, ends_at, venue_name, address, city, latitude, longitude,
    price_pence, price_note, styles, level, class_before, description, image_url,
    status, status_note, confirmed_at, source_url, going_count, is_demo)
  values (
    p_org, p_name, pg_temp.uk(p_day, p_start),
    case when p_end <= p_start then pg_temp.uk(p_day + 1, p_end) else pg_temp.uk(p_day, p_end) end,
    p_venue, p_address, p_city, p_lat, p_lng,
    p_price, p_price_note, p_styles, p_level, p_class, p_description, null,
    p_status, p_status_note,
    case when p_confirmed_hours_ago is null then null else now() - make_interval(hours => p_confirmed_hours_ago) end,
    null, p_going, true);
end $$;

-- 3. Demo people and nights
do $$
declare
  casa uuid; leith uuid; kollective uuid; ritmo uuid; gsc uuid; sabor uuid; rumba uuid; mln uuid; kizz uuid; chacha uuid;
  d1 uuid; d2 uuid; d3 uuid;
begin
  -- Organisers (names from the app's dummy nights; roles and cities are demo guesses)
  casa       := pg_temp.demo_organiser('casa.clave@demo.example.com',        'Casa Clave',               '{host,teacher}', 'edinburgh');
  leith      := pg_temp.demo_organiser('bachata.leith@demo.example.com',     'Bachata Leith',            '{host,teacher}', 'edinburgh');
  kollective := pg_temp.demo_organiser('kizomba.kollective@demo.example.com','Kizomba Kollective',       '{host,dj}',      'edinburgh');
  ritmo      := pg_temp.demo_organiser('ritmo.edinburgh@demo.example.com',   'Ritmo Edinburgh',          '{teacher}',      'edinburgh');
  gsc        := pg_temp.demo_organiser('glasgow.salsa@demo.example.com',     'Glasgow Salsa Collective', '{host,dj}',      'glasgow');
  sabor      := pg_temp.demo_organiser('sabor.glasgow@demo.example.com',     'Sabor Glasgow',            '{host,teacher}', 'glasgow');
  rumba      := pg_temp.demo_organiser('rumba.raiz@demo.example.com',        'Rumba Raíz',               '{teacher}',      'glasgow');
  mln        := pg_temp.demo_organiser('mcr.latin.nights@demo.example.com',  'Manchester Latin Nights',  '{promoter,dj}',  'manchester');
  kizz       := pg_temp.demo_organiser('kizz.mcr@demo.example.com',          'Kizz MCR',                 '{host}',         'manchester');
  chacha     := pg_temp.demo_organiser('cha.cha.club@demo.example.com',      'Cha Cha Club',             '{host}',         'manchester');

  -- Dancers
  d1 := pg_temp.demo_user('dancer.edinburgh@demo.example.com', 'dancer');
  update public.dancer_preferences set styles = '{salsa,bachata}', level = 'improver', city = 'edinburgh' where user_id = d1;
  update public.profiles set onboarding_status = 'done', onboarding_step = 3 where id = d1;

  d2 := pg_temp.demo_user('dancer.glasgow@demo.example.com', 'dancer');
  update public.dancer_preferences set styles = '{kizomba}', level = 'beginner', city = 'glasgow' where user_id = d2;
  update public.profiles set onboarding_status = 'done', onboarding_step = 3 where id = d2;

  d3 := pg_temp.demo_user('dancer.new@demo.example.com', 'dancer');   -- skipped onboarding
  update public.profiles set onboarding_status = 'skipped', onboarding_step = 0 where id = d3;

  -- Nights (same as mockNights.ts n01–n12)
  perform pg_temp.demo_night(casa, 'Salsa Social at The Lantern Rooms', 0, '21:00', '01:00',
    'The Lantern Rooms', '12 Cowgate, Edinburgh', 'edinburgh', 55.9489, -3.1876, 600, '£4 before 9:30pm',
    '{salsa,cha_cha}', 'improver', 'Beginner class 8pm',
    'Friendly weekly social with a short beginner class first. Mostly Cuban and LA salsa, some cha-cha.',
    'on', null, 3, 23);
  perform pg_temp.demo_night(leith, 'Bachata by the Shore', 0, '20:00', '23:30',
    'Harbour Hall', '4 Shore Place, Leith, Edinburgh', 'edinburgh', 55.9756, -3.1699, 500, null,
    '{bachata}', 'beginner', 'Footwork class 7:30pm',
    'Relaxed bachata night by the water. New dancers are welcome, no partner needed.',
    'changed', 'Starts later tonight: 8:30pm', 1, 14);
  perform pg_temp.demo_night(kollective, 'Kizomba Night', 1, '21:30', '01:30',
    'The Old Print Works', '88 Fountainbridge, Edinburgh', 'edinburgh', 55.9425, -3.2105, 800, null,
    '{kizomba}', 'intermediate', null,
    'Kizomba and urban kiz, dim lights, good floor.',
    'on', null, null, 9);
  perform pg_temp.demo_night(ritmo, 'Free Rueda in the Park', 3, '14:00', '16:00',
    'The Meadows bandstand', 'Melville Drive, Edinburgh', 'edinburgh', 55.9408, -3.1925, 0, null,
    '{salsa}', 'new_to_it', null,
    'Casino rueda outdoors, all welcome. Bring water.',
    'on', null, null, 31);
  perform pg_temp.demo_night(casa, 'Latin Mix Party', 4, '22:00', '02:00',
    'Cellar Nine', '9 Rose Street, Edinburgh', 'edinburgh', 55.9527, -3.1982, 1000, '£7 before 10:30pm',
    '{salsa,bachata,reggaeton,merengue}', null, null,
    null,
    'cancelled', 'Venue closed for repairs', 5, 0);
  perform pg_temp.demo_night(gsc, 'Merchant City Salsa Social', 0, '20:30', '00:30',
    'The Merchant Rooms', '41 Candleriggs, Glasgow', 'glasgow', 55.8590, -4.2440, 700, null,
    '{salsa}', 'improver', 'Improvers class 7:30pm',
    'Glasgow''s big salsa social. Two rooms: salsa and a small bachata room.',
    'on', null, 2, 40);
  perform pg_temp.demo_night(sabor, 'Bachata & Kizomba West End', 1, '20:00', '23:59',
    'West End Studio', '210 Byres Road, Glasgow', 'glasgow', 55.8745, -4.2930, 600, null,
    '{bachata,kizomba}', 'beginner', 'Beginner class 7pm',
    'Half bachata, half kizomba. Good first night out.',
    'on', null, null, 18);
  perform pg_temp.demo_night(rumba, 'Afro-Cuban Rumba Workshop & Social', 5, '18:00', '22:00',
    'Southside Community Hall', '15 Victoria Road, Glasgow', 'glasgow', 55.8418, -4.2580, 1200, 'Social only £5',
    '{afro_cuban_rumba,salsa}', 'intermediate', 'Rumba workshop 6pm',
    'Live percussion. Workshop first, then social dancing.',
    'on', null, null, 12);
  perform pg_temp.demo_night(mln, 'Salsa on the Quays', 0, '21:00', '01:00',
    'Dockside Ballroom', '3 Quay Street, Manchester', 'manchester', 53.4795, -2.2530, 800, null,
    '{salsa,bachata}', 'improver', 'Beginner class 8pm',
    'Big floor, two DJs. Salsa downstairs, bachata upstairs.',
    'on', null, 4, 55);
  perform pg_temp.demo_night(kizz, 'Kizomba Lounge', 2, '20:30', '00:00',
    'Ancoats Loft', '27 Blossom Street, Manchester', 'manchester', 53.4840, -2.2290, 700, null,
    '{kizomba}', 'beginner', 'Intro class 7:30pm',
    'Small, friendly kizomba night. Lots of beginners.',
    'on', null, null, 16);
  perform pg_temp.demo_night(mln, 'Reggaeton & Merengue Party', 4, '22:00', '03:00',
    'Northern Quarter Club', '60 Oldham Street, Manchester', 'manchester', 53.4838, -2.2350, 1000, null,
    '{reggaeton,merengue}', null, null,
    'Party night, no classes. Come dance.',
    'on', null, null, 72);
  perform pg_temp.demo_night(chacha, 'Cha-cha & Salsa Brunch', 6, '12:00', '15:00',
    'The Green Room Café', '8 Wilmslow Road, Manchester', 'manchester', 53.4560, -2.2265, 0, 'Free entry, buy a drink',
    '{cha_cha,salsa}', 'new_to_it', null,
    'Daytime social with food. Very relaxed.',
    'on', null, null, 20);
end $$;
