# ADR 0010: Structured data (schema.org JSON-LD)

Date: 19 Dec 2026 · Status: **proposed**: Barbara to confirm point 3 (demo nights)

## Context
- Structured data is a hidden label in the page, written in the shared schema.org vocabulary. It tells Google and AI bots exactly what a page is about: "this is a website", "this is who runs it", "this is a dance event on this date at this place for £8".
- JSON-LD is the format Google recommends: a small `<script type="application/ld+json">` block.
- Today, all 206 upcoming nights in the database are **demo** (made-up) listings.

## Decisions
1. **Every page:** `WebSite` and `Organization` (name, web address, logo, short description, UK). Added in `src/app/layout.tsx`.
2. **Every real night page:** a `DanceEvent` with name, start and end time, status (on, changed or cancelled), venue and address, map position, organiser, and price in GBP. Built by `nightEventSchema()` in `src/lib/seo/structuredData.ts` and unit tested.
3. **Demo nights get no event data, are marked `noindex`, and are left out of the sitemap** (proposed default). Labelling made-up events as real would mislead Google and AI answers, and Google's rules treat misleading structured data as spam. Demo night pages still show "(demo)" in their title.
4. The JSON-LD text is made safe so it can't break out of its script tag.

## Consequences
- As soon as organisers publish real nights, those nights become rich, machine-readable events with no more work.
- While the site only has demo data, Google will mainly list the home page and the information pages.
- Check any page with Google's Rich Results Test or the Schema Markup Validator (validator.schema.org).
