-- Optional link where dancers buy a ticket (the organiser's own ticket page).
-- Dance Tonight never sells tickets itself. Same rules as the post link.
alter table public.nights
  add column if not exists ticket_url text
  check (ticket_url is null or (char_length(ticket_url) <= 300 and ticket_url ~* '^https?://'));

-- Add the column at the end of the public view. Keep RLS, the published-only
-- filter, column order and grants for existing clients.
create or replace view public.night_feed with (security_invoker = true) as
select n.id, n.organiser_id, public.organiser_public_name(n.organiser_id) as organiser_name,
       n.name, n.starts_at, n.ends_at, n.venue_name, n.address, n.city, n.latitude,
       n.longitude, n.price_pence, n.price_note, n.styles, n.level, n.class_before,
       n.description, n.image_url, n.status, n.status_note, n.confirmed_at, n.source_url,
       n.going_count, n.is_demo, n.ticket_url
from public.nights n
where n.published;

-- Organisers can set the link on their own nights (row rules still apply).
grant insert (ticket_url) on public.nights to authenticated;
grant update (ticket_url) on public.nights to authenticated;
