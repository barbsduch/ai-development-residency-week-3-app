-- Dance Tonight · DEMO nights for Liverpool and London (fictional listings).
-- Needs migration 20261217160000_more_cities.sql first.
-- Safe to run again: re-running replaces these hosts' demo nights; other demo data is untouched.
-- Hosts are demo accounts WITHOUT a password (no one can log in as them).
begin;

create function pg_temp.host(p_email text, p_name text, p_roles public.organiser_role[], p_city public.city)
returns uuid language plpgsql as $$
declare v_id uuid;
begin
  select id into v_id from auth.users where email = p_email;
  if v_id is null then
    v_id := gen_random_uuid();
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token)
    values ('00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', p_email, '', now(),
      '{"provider": "email", "providers": ["email"], "is_demo": true}',
      jsonb_build_object('account_type', 'organiser', 'confirmed_18_plus', true, 'privacy_version', '2026-12-v1'),
      now(), now(), '', '', '', '');
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), v_id, v_id::text,
      jsonb_build_object('sub', v_id::text, 'email', p_email, 'email_verified', true), 'email', now(), now(), now());
  end if;
  update public.organiser_profiles set public_name = p_name, roles = p_roles, city = p_city where user_id = v_id;
  update public.profiles set onboarding_status = 'done', onboarding_step = 4 where id = v_id;
  return v_id;
end $$;

create function pg_temp.uk(p_day int, p_time time) returns timestamptz language sql as $$
  select (((now() at time zone 'Europe/London')::date + p_day) + p_time) at time zone 'Europe/London';
$$;

create temporary table hosts on commit drop as
select pg_temp.host('merseyside.salsa@demo.example.com', 'Merseyside Salsa', '{host,teacher}', 'liverpool') as id, 'mer' as key
union all select pg_temp.host('kiz.liverpool@demo.example.com', 'Kiz Liverpool', '{host,dj}', 'liverpool'), 'kiz'
union all select pg_temp.host('salsa.london@demo.example.com', 'Salsa London Social', '{host,dj}', 'london'), 'sls'
union all select pg_temp.host('bachata.london@demo.example.com', 'Bachata Sensual London', '{teacher}', 'london'), 'bsl'
union all select pg_temp.host('rueda.london@demo.example.com', 'Rueda Club London', '{teacher,host}', 'london'), 'rcl';

delete from public.nights where is_demo and organiser_id in (select id from hosts);

insert into public.nights (organiser_id, name, starts_at, ends_at, venue_name, address, city, latitude, longitude,
  price_pence, price_note, styles, level, class_before, description, confirmed_at, going_count, details, is_demo)
select h.id, l.name, pg_temp.uk(l.day, l.st),
  case when l.en <= l.st then pg_temp.uk(l.day + 1, l.en) else pg_temp.uk(l.day, l.en) end,
  l.venue, l.address, l.city::public.city, l.lat, l.lng, l.pence, l.note,
  string_to_array(l.styles, ',')::public.dance_style[], l.level::public.dance_level, l.lesson,
  'Demo event · ' || l.blurb,
  case when l.day = 0 then now() - interval '2 hours' end, l.going, l.details::jsonb, true
from (values
 ('mer','Salsa on the Docks',0,time '20:00',time '23:30','Dock Hall','Wapping Quay, Liverpool','liverpool',53.4005,-2.9905,700,null,'salsa,bachata','beginner','Beginner class 7pm','Big friendly social by the Albert Dock. Salsa first, bachata after 10pm.',34,'{"music":"Salsa and bachata","dress":"Smart casual","parking":"Pay and display at the docks","partner_needed":false}'),
 ('kiz','Kizomba Sundays',2,'19:30','23:00','Ropewalks Studio','Bold Street, Liverpool','liverpool',53.4022,-2.9810,600,null,'kizomba','improver','Connection class 7:30pm','Slow kizomba and urban kiz in a warm studio. Soft-soled shoes please.',17,'{"music":"Kizomba and urban kiz","lgbtq_friendly":true,"switch_friendly":true}'),
 ('mer','Baltic Bachata Night',4,'20:30','00:30','Baltic Warehouse','Jamaica Street, Liverpool','liverpool',53.3955,-2.9800,800,'£6 before 9pm','bachata','improver','Footwork class 8pm','Bachata in a converted warehouse. Two rooms, good floor.',26,'{"music":"Bachata, some sensual","payment":"Card or cash"}'),
 ('kiz','Free Latin Taster',6,'13:00','15:00','Central Library Hall','William Brown Street, Liverpool','liverpool',53.4096,-2.9806,0,null,'salsa,merengue','new_to_it','Taster lesson 1pm','Try salsa and merengue for free. Come alone, no partner needed.',41,'{"partner_needed":false,"accessibility":"Step-free entrance and lift"}'),
 ('sls','Soho Salsa Social',0,'20:30','01:00','The Lantern Club','Dean Street, London','london',51.5134,-0.1320,1200,'£8 before 9pm','salsa,cha_cha','improver','Improvers class 7:30pm','Central London''s busiest midweek salsa night. Two DJs, big floor.',88,'{"music":"Salsa, cha-cha, some timba","dress":"Smart casual","payment":"Card only"}'),
 ('bsl','Bachata Sensual Shoreditch',1,'20:00','23:59','Arch 12','Rivington Street, London','london',51.5265,-0.0800,1000,null,'bachata','intermediate','Body movement class 8pm','Sensual bachata under the railway arches. Intermediate class first.',52,'{"music":"Bachata sensual and moderna","lgbtq_friendly":true,"switch_friendly":true}'),
 ('rcl','Rueda in the Park',3,'14:00','16:00','Bandstand','Clapham Common, London','london',51.4600,-0.1480,0,null,'salsa','new_to_it',null,'Free casino rueda in the open air. Learn the first calls together.',29,'{"partner_needed":false}'),
 ('sls','Latin Brunch Party',5,'12:00','16:00','Riverside Café','Southbank, London','london',51.5070,-0.1160,1500,'Includes brunch','salsa,bachata,merengue','beginner','Beginner class 12pm','Brunch, a beginner class and a relaxed daytime social by the river.',47,'{"music":"Salsa, bachata, merengue","accessibility":"Step-free"}'),
 ('bsl','Kizomba & Semba Camden',6,'21:00','01:30','Lock Rooms','Camden High Street, London','london',51.5390,-0.1430,1100,null,'kizomba','improver','Semba class 8pm','Kizomba with a lively semba hour after midnight.',36,'{"music":"Kizomba, semba, tarraxinha"}'),
 ('rcl','Cuban Salsa Brixton',8,'19:30','23:30','Market Hall','Atlantic Road, London','london',51.4620,-0.1140,900,null,'salsa,afro_cuban_rumba','beginner','Son and casino class 7:30pm','Cuban salsa with a live percussion set at 10pm.',31,'{"music":"Cuban salsa, rumba"}')
) as l(key,name,day,st,en,venue,address,city,lat,lng,pence,note,styles,level,lesson,blurb,going,details)
join hosts h on h.key = l.key;

select city, count(*) from public.nights where is_demo and organiser_id in (select id from hosts) group by city;
commit;
