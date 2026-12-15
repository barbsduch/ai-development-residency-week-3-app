# ADR 0002: Feed built on dummy data, map with Leaflet + OpenStreetMap

Date: 14 Dec 2026 · Status: accepted (Barbara asked for dummy data first; map tool open to her review)

## Context
Barbara asked to build the home feed (nights list, map, filters, join popup) before connecting
the real Supabase database. The `.env.local` keys exist, but she wants them unused for now.

## Decisions
1. **Dummy data in one place.** `src/lib/nights/mockNights.ts` holds made-up nights. Screens only
   call `src/lib/nights/repository.ts` (`listNights`, `getNight`). To go live, replace those two
   functions with Supabase queries and delete the mock file. Field names match the `nights` table
   agreed with the database session.
2. **Supabase switched off by a flag.** The app uses Supabase only when
   `NEXT_PUBLIC_USE_SUPABASE=true` and the keys are present. Default: dummy data mode.
3. **Map: Leaflet + OpenStreetMap tiles** (`leaflet`, `react-leaflet`). Free, no account or key,
   works on phones. Alternatives (Google Maps, Mapbox) need an account and a key.
   OpenStreetMap's public tiles are fine for a demo, not heavy traffic; switch to a tile provider
   before a real launch.
4. **Location is never saved.** "Use my location" is only kept in memory to sort by distance.
   A chosen city is remembered in the browser.

## Consequences
- Saved and "I'm going" are kept in this browser per account until the database tables exist.
- The list is the accessible alternative to the map (WCAG 2.2 AA).
