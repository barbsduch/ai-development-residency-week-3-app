# Week 9 build log: Implement an SEO / AEO Strategy

Plain-language notes, newest at the bottom.

## 19 Dec 2026 · Plan
- Read the Week 9 brief (Premium does the same as Standard): ADRs, a WAVE test and fixes, new CI checks for accessibility and SEO/AEO, structured data, Cloudflare for good and bad bots, Google Search Console and Analytics, a Summary of Changes and the submission template.
- Showed Barbara a plan table (what Claude does, what she does, time). **She said "Yes, start".**
- Flagged early: Cloudflare needs a domain she owns, and analytics needs cookie consent (UK GDPR).

## 19 Dec 2026 · Before scores
- PageSpeed Insights, home page: 99 / 100 / 100 / 100 (performance, accessibility, best practices, SEO) on phone and desktop. The PageSpeed API had used up its free daily limit, so the scores came from the website.
- WAVE on 8 pages: 6 clean, `/swipe` 2 contrast errors, a night page 2 errors and 2 alerts (WAVE's copy of the page crashed).
- Looked at what a bot receives: no robots.txt, sitemap or llms.txt; no structured data; night pages say "Loading night…" with the title "Night". All 206 upcoming nights are demo data.

## 19 Dec 2026 · Research
- AI bots from OpenAI, Anthropic and Perplexity don't run JavaScript. Each company has separate bots for search, user fetches and training. Vercel's own firewall has free bot rules. Notes and sources: `docs/week-9/research.md`.

## 19 Dec 2026 · Build
- Night pages now read the night on the server. Each public page has its own title, description and canonical address. `robots.txt`, `sitemap.xml` and `llms.txt` added. WebSite, Organization and DanceEvent structured data added.
- Proposed defaults (waiting for Barbara): training bots allowed; demo nights get no event data and stay out of Google.
- Found while testing: Next.js put titles and descriptions in the page body for normal visitors, so Lighthouse said "no description". Fixed with one setting.
- Cookie banner for Google Analytics and Clarity. It only appears once the IDs are set in Vercel. Tested locally with fake IDs: "Reject" loads nothing, "Accept" loads both, and "Cookie settings" in the footer opens it again.
- Fixes: swipe stamps (WAVE), search bar button names (axe found a WCAG 2.5.3 problem on every page).

## 19 Dec 2026 · CI checks
- 3 new jobs: SEO and AEO (our own script), Accessibility (axe-core, 48 page views), Lighthouse (accessibility and SEO at least 95).
- Local results: axe 0 violations; Lighthouse accessibility 100 and SEO 100 on 5 pages.
- First CI run: Accessibility and Lighthouse passed. The SEO job hung, because stopping `npx` didn't stop the server on Linux. Fixed: it now starts Next.js directly and exits. Added 15-minute time limits.
- The branch preview on Vercel needs a Vercel login, so WAVE can't test it. WAVE "after" runs on the live site after the merge. Previews send `noindex` (checked), so they never show in Google.

## 19 Dec 2026 · Bot protection choice
- Barbara chose option B, the free plan: Vercel Firewall on the current address. Cloudflare steps stay written down for later (ADR 0011).
- Claude's Vercel connection had no permission to change the firewall (403 forbidden). Barbara said "do this now", so Claude used her Vercel dashboard in Chrome: Bot Protection set to Challenge, AI Bots left on Allow, changes published.
- Checked: the live site opens in a real browser; curl gets 429 (challenged).

## 19 Dec 2026 · Defaults confirmed
- Barbara: "yes keep both". Training bots allowed (ADR 0009); demo nights get no event data and stay out of Google (ADR 0010).
- Note: all upcoming nights are demo today, so event data will first appear when a real night is added.

## 19 Dec 2026 · Google Analytics
- Barbara's Google Analytics account already had one property, for techfleet.org. Barbara said "do it", so Claude made a separate property in her Chrome: **Dance Tonight** (UK, GBP, Arts & entertainment, small), with a web stream for https://dance-tonight.vercel.app.
- Its Measurement ID (public) is saved in Vercel as `NEXT_PUBLIC_GA_ID` for Production. It starts working once PR #23 is merged and deployed, and only after a visitor presses "Accept".

## 19 Dec 2026 · Microsoft Clarity
- Barbara signed in to Clarity herself (optional Clarity cookies rejected). Claude created the project **Dance Tonight** (https://dance-tonight.vercel.app, Entertainment).
- Its project ID (public) is saved in Vercel as `NEXT_PUBLIC_CLARITY_ID` for Production. Like Analytics, it only loads after "Accept".

## 19 Dec 2026 · Google Search Console
- Claude added the property `https://dance-tonight.vercel.app/` (URL prefix: a Domain property needs DNS, and we don't own vercel.app).
- Chose the **HTML tag** method (not the Google Analytics method, because Analytics only loads after a visitor accepts cookies). The token is saved in Vercel as `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` for Production.
- Not verified yet: press **Verify** after PR #23 is merged and live. Then submit `sitemap.xml`.

## 19 Dec 2026 · Merged and live
- PR #23 merged after all 15 checks passed (Barbara: "Yes, merge it"). Live: robots.txt, sitemap.xml (7 pages), llms.txt, page descriptions, canonical addresses, WebSite + Organization data, Search Console tag.
- Search Console verify failed at first: the bot filter challenged Google's checker. Barbara OK'd a firewall rule letting Google's network (AS 15169) through. Verified; sitemap submitted ("Success", 7 pages).
- Cookie banner on the live site: nothing loads before "Accept"; after it, Analytics and Clarity load with the real IDs.
- PageSpeed after: phone 91/100/100/100, desktop 97/100/100/100.
- WAVE was blocked by the bot filter. Barbara OK'd switching it to Log for about 10 minutes; WAVE run on 8 pages; switched back to Challenge. All pages 0 errors, AIM 10. One contrast error left on night pages, plus a list problem axe found: fixed in a follow-up pull request.

## Waiting on Barbara
- Approve the follow-up pull request (night page fixes).
