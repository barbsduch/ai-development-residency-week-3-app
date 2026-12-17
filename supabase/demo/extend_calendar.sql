-- Append two weeks of sample listings for a course demo. Run after seed_demo.sql.
-- Re-run to extend the horizon. Dates and IDs are stable across overlapping runs.
-- Only the fictitious hosts from the demo seed can receive listings.
begin;
create temporary table dt_calendar on commit drop as
with locations(city, hosts, venues) as (values
('edinburgh',array['Casa Clave','Bachata Leith','Ritmo Edinburgh','Kizomba Kollective'],
 '[["Shore Loft","The Shore, Leith",55.976,-3.169],["Meadows Studio","Melville Drive",55.939,-3.191],["Stockbridge Hall","Raeburn Place",55.958,-3.209],["Portobello Pavilion","The Promenade",55.953,-3.112],["West End Rooms","Haymarket Terrace",55.945,-3.22],["Newington Social","Clerk Street",55.94,-3.181],["Calton Assembly","London Road",55.96,-3.172],["Fountainbridge Club","Dundee Street",55.939,-3.215],["Morningside Loft","Morningside Road",55.926,-3.21],["Old Town Vault","Cowgate",55.948,-3.186]]'::jsonb),
('glasgow',array['Glasgow Salsa Collective','Sabor Glasgow','Rumba Raíz'],
 '[["Kelvin Studio","Byres Road",55.875,-4.293],["Merchant Rooms","Candleriggs",55.858,-4.244],["Shawlands Social","Kilmarnock Road",55.829,-4.282],["Clyde Pavilion","Pacific Quay",55.858,-4.293],["East End Loft","Gallowgate",55.855,-4.231],["Central Ballroom","Hope Street",55.863,-4.258],["Southside Hall","Pollokshaws Road",55.839,-4.268],["Finnieston Floor","Argyle Street",55.865,-4.282],["Dennistoun Club","Duke Street",55.86,-4.213],["Woodlands Studio","Woodlands Road",55.87,-4.272]]'::jsonb),
('manchester',array['Manchester Latin Nights','Kizz MCR','Cha Cha Club'],
 '[["Ancoats Assembly","Great Ancoats Street",53.484,-2.229],["Northern Loft","Oldham Street",53.483,-2.235],["Castlefield Social","Liverpool Road",53.475,-2.256],["Quays Pavilion","The Quays",53.471,-2.295],["Oxford Rooms","Oxford Road",53.466,-2.233],["Deansgate Studio","Deansgate",53.48,-2.25],["Hulme Hall","Stretford Road",53.462,-2.25],["Chorlton Club","Wilbraham Road",53.442,-2.28],["Piccadilly Floor","Ducie Street",53.48,-2.229],["Green Quarter Loft","Cheetham Hill Road",53.492,-2.242]]'::jsonb)
), days as (
 select (now() at time zone 'Europe/London')::date + i as day from generate_series(0,13) i
), slots as (
 select city,hosts,venues,day,slot,
  (day-date '2020-01-01') + case city when 'edinburgh' then 0 when 'glasgow' then 2 else 4 end as rotation
 from locations cross join days cross join generate_series(0,4) slot
), series as (
 select *, (rotation+slot)%5 as theme, (rotation/5+slot)%5 as difficulty,
   venues->((rotation+slot*3)%10) as venue,
   (array['salsa,bachata','kizomba,other','cha_cha,merengue','reggaeton,afro_cuban_rumba','bachata,salsa'])[1+(rotation+slot)%5] as dances
 from slots
), programme as (
 select city,day,hosts[1+(rotation+slot)%cardinality(hosts)] as host,venue,
 (array[
   'Salsa & Bachata Club','Clave After Hours','Salsa con Sabor','Bachata y Son','Salsa en Vivo',
   'Kizomba & Semba','Lisbon Lounge','Kizomba Flow','Semba Sessions','Kizomba Connection',
   'Cha-cha & Merengue','Tropical Tempo','Cha-cha Club','Merengue Fiesta','Caribbean Swing',
   'Rumba to Reggaeton','Barrio Beats','Ritmo Urbano','Rumba Roots','Havana Bass',
   'Bachata Nights','Salsa & Soul','Bachata Lab','Salsa Libre','Bachata Sunset'
  ])[1+theme*5+rotation%5] as title,
  (array[time '18:00','19:15','20:00','21:00','22:00'])[slot+1] as start_time,
  (array[150,180,195,210,240])[slot+1] as minutes,
  dances, difficulty, (array[0,600,850,1000,1200])[1+(slot+rotation/3)%5] as pence,
  (array[
   'Try both styles in short sets, then pick a partner for the open floor.',
   'A mellow kizomba set with a faster semba round between sets.',
   'Practise the cha-cha rhythm, then switch to merengue with a new partner.',
   'Explore rumba footwork and reggaeton in two solo dance sets.',
   'Bachata favourites with a salsa break every third track.'
  ])[theme+1] as description
 from series
 union all
 select city, special_day, hosts[1], case when occasion=3 and city='edinburgh'
   then '["The Meadows","Middle Meadow Walk",55.941,-3.192]'::jsonb
   when occasion in (2,3) and city='glasgow' then '["Kelvingrove Park","Kelvin Way",55.869,-4.285]'::jsonb
   when occasion in (2,3) and city='manchester' then '["Alexandra Park","Claremont Road",53.45,-2.249]'::jsonb
   when occasion=2 then '["Inverleith Park","Arboretum Place",55.965,-3.213]'::jsonb
   when occasion=4 then venues->5 else venues->3 end,
   case occasion when 1 then 'Christmas Community Social' when 2 then 'Easter Dance Picnic'
   when 3 then 'Summer Solstice in the Park' else 'Dance for a Cause' end,
   case occasion when 3 then time '18:30' when 4 then time '19:30' else time '13:00' end,
   180,'salsa,bachata,merengue',0,case when occasion=4 then 1200 else 0 end,
   case occasion when 1 then 'A festive open floor with a free introductory class and a Christmas salsa playlist.'
    when 2 then 'Bring a picnic and meet other dancers for an Easter afternoon social.'
    when 3 then 'Celebrate the longest day with open-air dancing and a sunset rueda. Bring water and flat shoes.'
    else 'An evening of social dancing to raise funds for community dance classes.' end
 from locations cross join (values (1,date '2026-12-24'),(2,date '2027-03-28'),(3,date '2027-06-21'),(4,date '2026-12-20')) special(occasion,special_day)
 where special_day >= (now() at time zone 'Europe/London')::date
)
select md5('dt-course-v1/'||p.city||'/'||to_char(day,'YYYYMMDD')||'/'||title)::uuid as id,
 o.user_id as organiser_id, p.title as name, 'Demo event · '||description as description,
 (day+start_time) at time zone 'Europe/London' as starts_at,
 ((day+start_time) at time zone 'Europe/London') + make_interval(mins=>minutes) as ends_at,
 venue->>0 as venue_name,venue->>1 as address,p.city::public.city as city,
 (venue->>2)::numeric as latitude,(venue->>3)::numeric as longitude,pence as price_pence,
 case when title='Dance for a Cause' then 'Fundraiser ticket' end as price_note,
 string_to_array(dances,',')::public.dance_style[] as styles,
 (array['new_to_it','beginner','improver','intermediate','advanced'])[difficulty+1]::public.dance_level as level,
 (array['First steps, no partner needed','Beginner warm-up','Partnerwork practice','Musicality workshop','Advanced footwork lab'])[difficulty+1] as class_before,
 case when day=(now() at time zone 'Europe/London')::date then now() end as confirmed_at,
 true as is_demo
from programme p join public.organiser_profiles o on o.public_name=p.host and o.city=p.city::public.city
join auth.users u on u.id=o.user_id and u.raw_app_meta_data->>'is_demo'='true';

do $$ begin
 if (select count(*) from dt_calendar)<210 then raise exception 'Missing sample hosts. No changes applied.'; end if;
end $$;
insert into public.nights(id,organiser_id,name,description,starts_at,ends_at,venue_name,address,city,latitude,longitude,
 price_pence,price_note,styles,level,class_before,confirmed_at,is_demo)
select * from dt_calendar on conflict (id) do nothing;
select city,count(*) as demo_events,count(distinct level) as levels,count(*) filter(where price_pence=0) as free
from dt_calendar group by city;
commit;
