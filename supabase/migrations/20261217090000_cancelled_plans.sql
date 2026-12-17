-- Retain existing plans so dancers see cancellation notices. Block new plans
-- even if an old browser tab still shows the event as available.
create policy plans_require_active_night on public.night_plans
as restrictive for insert to authenticated with check (
  exists (select 1 from public.nights n where n.id = night_id and n.status <> 'cancelled')
);
