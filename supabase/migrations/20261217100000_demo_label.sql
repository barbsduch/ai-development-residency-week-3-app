-- Add the existing read-only flag at the end of the view. Preserve RLS,
-- the published-only filter, column order and grants for existing clients.
create or replace view public.night_feed with (security_invoker = true) as
select n.id, n.organiser_id, public.organiser_public_name(n.organiser_id) as organiser_name,
       n.name, n.starts_at, n.ends_at, n.venue_name, n.address, n.city, n.latitude,
       n.longitude, n.price_pence, n.price_note, n.styles, n.level, n.class_before,
       n.description, n.image_url, n.status, n.status_note, n.confirmed_at, n.source_url,
       n.going_count, n.is_demo
from public.nights n
where n.published;
