-- "Good to know" details asked for in the dancer survey: music mix, partner needed,
-- what to wear, payment, accessibility, parking, LGBTQ+ friendly, role switching.
-- One small JSON object so new details need no new columns.
alter table public.nights
  add column if not exists details jsonb not null default '{}'::jsonb
  check (jsonb_typeof(details) = 'object' and pg_column_size(details) <= 4000);

create or replace view public.night_feed with (security_invoker = true) as
select n.id, n.organiser_id, public.organiser_public_name(n.organiser_id) as organiser_name,
       n.name, n.starts_at, n.ends_at, n.venue_name, n.address, n.city, n.latitude,
       n.longitude, n.price_pence, n.price_note, n.styles, n.level, n.class_before,
       n.description, n.image_url, n.status, n.status_note, n.confirmed_at, n.source_url,
       n.going_count, n.is_demo, n.ticket_url, n.details
from public.nights n
where n.published;

grant insert (details) on public.nights to authenticated;
grant update (details) on public.nights to authenticated;
