# ADR 0007: Security headers on every page (Week 6 fix F-03)

Date: 19 Dec 2026 · Status: **accepted** (Barbara asked for the F-03 fix on 19 Dec 2026)

## Context
The Week 6 PenTest found no security headers (PR-04) and that any site could frame Dance Tonight (PR-05, clickjacking). The Notion fix spec for F-03 asks for 5 headers, a CSP allowing only our own services, and "start in report-only mode, then switch on".

## Decisions
1. **Set in code:** `week-3-app/next.config.ts` → `src/lib/securityHeaders.ts`, on every path, including API routes.
2. **Enforced now:** `X-Frame-Options: DENY`, and a CSP with `frame-ancestors 'none'; object-src 'none'; base-uri 'self'`. Plus `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, microphone, payment and USB off; location on only for our own site, for "Near me"), and HSTS (secure connections only, 2 years).
3. **Report-only first:** the full allow-list (our site, Supabase, OpenFreeMap tiles, Nominatim, GTranslate and Google Translate) is sent as `Content-Security-Policy-Report-Only`. The browser only warns. After a week with no warnings on the live site, move it to the enforced header.
4. Scripts and styles need `'unsafe-inline'` for now (Next.js and MUI inline code). Removing it needs nonces, which is a later job.
5. **CI gate G8:** `scripts/smoke-pages.mjs` fails the build if any of these headers is missing on the 4 key pages.

## Consequences
- Clickjacking is blocked now. Script control (XSS protection from the CSP) only starts when the report-only list is switched on.
- Checked locally on 19 Dec with a production build: the feed, map, night page, "Post a night" (pin map), swipe, privacy and the translate widget raised 0 CSP warnings. A test image from an unlisted site was reported, which shows the watch works.
