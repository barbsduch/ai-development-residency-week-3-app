# Week 9 Summary of Changes: SEO and AEO for Dance Tonight

What changed in Dance Tonight for the Week 9 Coding Challenge (Implement an SEO / AEO Strategy), with every decision and who made it.
Barbara writes "What I did" and "What I learned" herself. This page is only the change record.

## In one line
Search engines and AI chatbots can now read, understand and quote Dance Tonight. Accessibility problems found by WAVE and axe are fixed, and 3 new CI checks stop future code from undoing this.

## Changes
| Area | Change | Files |
|---|---|---|
| Content for bots | Night pages read on the server: bots see the night, not "Loading night…" | `src/app/nights/[id]/page.tsx`, `src/lib/nights/server.ts`, `src/views/NightDetails.tsx` |
| Page tags | Unique title, description, canonical address and share preview on every public page. Tags always in `<head>` | `src/app/*/page.tsx`, `src/app/layout.tsx`, `next.config.ts` |
| Bot rules | `robots.txt` (good bots and AI bots allowed, private pages blocked), `noindex` header on private pages | `src/app/robots.ts`, `src/lib/site.ts`, `next.config.ts` |
| Page list | `sitemap.xml` (public pages and real upcoming nights) | `src/app/sitemap.ts` |
| AI summary | `llms.txt` with one answer-first sentence | `public/llms.txt` |
| Structured data | WebSite and Organization on every page. DanceEvent on real nights | `src/lib/seo/structuredData.ts` |
| Analytics | Google Analytics and Microsoft Clarity behind a consent banner, "Cookie settings" link, privacy notice section | `src/components/Analytics.tsx`, `src/views/Privacy.tsx` |
| Search Console | Verification tag from a Vercel setting | `src/app/layout.tsx`, `.env.example` |
| Accessibility | Swipe stamps hidden when still (WAVE). Search bar buttons named by their visible words (WCAG 2.5.3) | `src/views/Swipe.tsx`, `src/components/NavSearch.tsx` |
| CI/CD | 3 new jobs: SEO and AEO, Accessibility (axe, WCAG 2.2 AA), Lighthouse. Plus 8 unit tests | `.github/workflows/ci.yml`, `scripts/check-seo.mjs`, `scripts/check-a11y.mjs`, `lighthouserc.json`, `tests/seo.test.mjs` |

## Decisions
| # | Decision | Who / when | Record |
|---|---|---|---|
| 1 | Week 9 plan: Claude builds, Barbara creates the Google, Microsoft and (if any) Cloudflare accounts | Barbara, 19 Dec ("Yes, start") | build log |
| 2 | Bots get real content in the first HTML; tags always in `<head>` | In the approved plan | ADR 0008 |
| 3 | All good bots allowed on public pages; private pages blocked and `noindex` | In the approved plan | ADR 0009 |
| 4 | AI **training** bots allowed too | Proposed default, **waiting for Barbara** | ADR 0009 |
| 5 | WebSite, Organization and DanceEvent structured data | In the approved plan | ADR 0010 |
| 6 | Demo nights: no event data, `noindex`, not in sitemap | Proposed default, **waiting for Barbara** | ADR 0010 |
| 7 | Bot protection: option B, Vercel Firewall (free) now, Cloudflare plan written down | Barbara, 19 Dec ("free plan") | ADR 0011 |
| 8 | Analytics only after "Accept"; equal "Reject"; IDs in Vercel settings | In the approved plan | ADR 0012 |
| 9 | CI: own SEO/AEO script, axe-core for WCAG 2.2 AA, Lighthouse at least 95 for accessibility and SEO | In the approved plan | ADR 0013 |
| 10 | WAVE stays a manual check (no free CI version); axe-core does that job in CI | Build finding | ADR 0013 |

## Results
See `docs/week-9/wave-and-scores.md`. Before: PageSpeed 99/100/100/100, WAVE errors on 2 of 8 pages. After (local build and CI): axe 0 violations on 48 page views, Lighthouse accessibility and SEO 100. Live "after" scores are added after the merge.

## Not done yet
- Google Analytics, Clarity and Search Console accounts (Barbara, steps in `docs/week-9/setup-google-and-clarity.md`).
- Vercel Firewall switches: Bot Protection on Challenge, AI Bots on Log (Barbara, in the Vercel dashboard).
- Live WAVE and PageSpeed "after" scores (after the merge).
