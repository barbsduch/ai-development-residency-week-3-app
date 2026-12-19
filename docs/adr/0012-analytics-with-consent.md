# ADR 0012: Google Analytics and Microsoft Clarity, only with consent

Date: 19 Dec 2026 · Status: **accepted** (Week 9 plan, approved by Barbara on 19 Dec 2026)

## Context
- The brief asks for Google Search Console and Google Analytics. Microsoft Clarity (heatmaps and session replays) and PageSpeed Insights are listed tools.
- UK GDPR and PECR (the UK rules on cookies): analytics cookies are not "strictly necessary", so the site must ask first, make "Reject" as easy as "Accept", and let people change their mind.

## Decisions
1. **Nothing loads until the visitor presses "Accept analytics"** (`src/components/Analytics.tsx`). "Reject analytics" is the same size and style.
2. **"Cookie settings" in the footer** opens the choice again. Rejecting after accepting deletes the analytics cookies and reloads the page.
3. **IDs come from Vercel settings**, not from the code: `NEXT_PUBLIC_GA_ID` and `NEXT_PUBLIC_CLARITY_ID`. If neither is set, there is no banner and no tracking. IDs must look like short codes (letters, numbers, dashes), so a bad setting can't add code to the page.
4. **Google Search Console** is verified with a meta tag from `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`. It sets no cookies, so it needs no consent.
5. Google advertising signals are turned off (`ad_storage`, `ad_user_data` and `ad_personalization` denied).
6. The privacy notice has a new "Analytics cookies" section (English and Spanish). The CSP allow-list includes the Google and Clarity addresses.
7. The choice is stored in the browser only (`localStorage`), not in the database.

## Consequences
- Visitors who say no are not counted, so numbers will be lower than "real" traffic.
- Clarity records clicks and scrolling. It hides typed text by default. Barbara should keep Clarity's "masking" setting on "Balanced" or "Strict".
- The privacy notice version stays `2026-12-v2`: existing accounts are not asked to agree again, because analytics needs its own consent anyway.
