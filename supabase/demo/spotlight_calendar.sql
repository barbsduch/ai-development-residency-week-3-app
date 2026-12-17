-- Ten fictional winter listings. Uses existing demo hosts only. Re-running
-- skips already added events and leaves organiser edits and plans intact.
begin;
create temporary table dt_spotlight on commit drop as
with listings(host,city,title,venue,address,lat,lng,start_time,mins,pence,styles,level,lesson,blurb) as (values
('Bachata Leith','edinburgh','Café Bachata','Botanical Café','Great Junction Street',55.971,-3.177,
 timestamp '2026-12-17 16:30',120,0,'bachata','new_to_it','First steps at 4.30pm',
 'Start with a slow four-count, then try a whole song with a partner. Come solo or bring a friend. The first half hour is for complete beginners.'),
('Glasgow Salsa Collective','glasgow','Salsa by Starlight','West End Arcade','Ashton Lane',55.874,-4.292,
 '2026-12-17 17:30',165,650,'salsa,bachata','beginner','A first turn in pairs',
 'Follow the fairy lights to the upper hall. Learn one turn together, then practise it to a mix of salsa and bachata. Partner changes are optional.'),
('Manchester Latin Nights','manchester','Brass & Clave','Mill Yard','Redhill Street',53.483,-2.225,
 '2026-12-17 18:30',240,1400,'salsa,cha_cha','intermediate','Finding the breaks',
 'Listen for the trumpet cue in the warm-up. A live brass section takes over for two sets of salsa dura with a cha-cha break.'),
('Kizomba Kollective','edinburgh','Midnight Semba','Blue Room','Broughton Street',55.958,-3.188,
 '2026-12-18 21:30',225,1100,'kizomba,other','improver','Semba rhythm and connection',
 'Work on a relaxed walking step before the room opens for dancing. Expect slow kizomba early on and a lively semba set at midnight.'),
('Rumba Raíz','glasgow','Neon Rueda','Neon Works','Trongate',55.857,-4.246,
 '2026-12-18 18:45',135,800,'salsa,afro_cuban_rumba','advanced','Fast rueda calls',
 'Two circles, two callers and a final round together. You will need to know the basic Cuban salsa calls. Wear something bright.'),
('Cha Cha Club','manchester','First Steps Club','Bee Studio','Lever Street',53.482,-2.233,
 '2026-12-19 14:00',120,0,'cha_cha,merengue','new_to_it','Cha-cha from scratch',
 'Try the cha-cha rhythm on your own before pairing up. We finish with an easy merengue and time for questions. No partner needed.'),
('Casa Clave','edinburgh','Salsa on Vinyl','The Record Loft','Brougham Street',55.943,-3.201,
 '2026-12-19 16:00',195,900,'salsa,cha_cha','intermediate','Dancing to classic records',
 'Choose a record for the last set. The first hour pairs old-school salsa with a short lesson on listening for the congas.'),
('Sabor Glasgow','glasgow','Afro House Lab','Dock Studio','Stobcross Road',55.86,-4.28,
 '2026-12-20 15:00',120,1000,'other,reggaeton','advanced','Fast solo footwork',
 'Build a solo sequence from short footwork drills, then try it to a faster mix of Afro house and reggaeton. Bring trainers and water.'),
('Ritmo Edinburgh','edinburgh','Winter Lights','Market Courtyard','Grassmarket',55.947,-3.195,
 '2026-12-22 17:00',105,0,'bachata,salsa','beginner','Outdoor bachata warm-up',
 'Join a short outdoor dance under the market lights. Dress warmly and wear flat shoes. Check here for weather updates before setting off.'),
('Kizz MCR','manchester','Midnight Gold','The Glass Hall','Whitworth Street',53.475,-2.239,
 '2026-12-31 21:00',300,1800,'salsa,kizomba,bachata','improver','Salsa and kizomba refresher',
 'Ring in the new year with three styles on one floor. Start with a refresher, then request your favourite track for the countdown.')
)
select md5('dt-winter-26/'||l.title)::uuid as id, o.user_id as organiser_id, l.title as name,
 'Demo event · '||l.blurb as description, start_time at time zone 'Europe/London' as starts_at,
 (start_time at time zone 'Europe/London') + make_interval(mins=>mins) as ends_at,
 l.venue, l.address, l.city::public.city as city, lat, lng, pence,
 string_to_array(l.styles,',')::public.dance_style[] as styles, l.level::public.dance_level as level, lesson,
 case when start_time::date = (now() at time zone 'Europe/London')::date then now() end as confirmed_at, true as is_demo
from listings l join public.organiser_profiles o on o.public_name=l.host and o.city=l.city::public.city
join auth.users u on u.id=o.user_id and u.raw_app_meta_data->>'is_demo'='true';

do $$ begin
 if (select count(*) from dt_spotlight)<>10 or (select count(distinct id) from dt_spotlight)<>10
 then raise exception 'Expected ten distinct sample listings. No changes applied.'; end if;
end $$;
insert into public.nights(id,organiser_id,name,description,starts_at,ends_at,venue_name,address,city,latitude,longitude,
 price_pence,styles,level,class_before,confirmed_at,is_demo)
select * from dt_spotlight on conflict (id) do nothing;
select city,count(*) as events,count(*) filter(where price_pence=0) as free
from public.night_feed where is_demo and id in (select id from dt_spotlight) group by city;
commit;
