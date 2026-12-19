# Week 9: accessibility (WAVE) and PageSpeed results, before and after

## Before (live site, 19 Dec 2026, before any Week 9 change)

### PageSpeed Insights (home page)
| | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Phone | 99 | 100 | 100 | 100 |
| Desktop | 99 | 100 | 100 | 100 |

Report: https://pagespeed.web.dev/analysis/https-dance-tonight-vercel-app/z9beuug09ndmwjemtjodi5

Lighthouse's SEO score was already 100, but it only checks basics. It doesn't check that bots can read the content, structured data, a sitemap, or AI bot rules. Those were the real gaps (see "What WAVE and PageSpeed don't show" below).

### WAVE (wave.webaim.org)
| Page | Errors | Contrast errors | Alerts | AIM score |
|---|---|---|---|---|
| `/` home | 0 | 0 | 0 | 10 |
| `/organisers` | 0 | 0 | 0 | 10 |
| `/privacy` | 0 | 0 | 0 | 10 |
| `/login` | 0 | 0 | 0 | 10 |
| `/signup` | 0 | 0 | 0 | 10 |
| `/quiz` | 0 | 0 | 0 | 10 |
| `/swipe` | 0 | **2** | 0 | 9.4 |
| `/nights/…` (a night page) | **2** | 0 | **2** | 7.9 |

### What needed fixing
| # | Found by | Problem | Why it matters | Fix |
|---|---|---|---|---|
| W1 | WAVE | `/swipe`: 2 "very low contrast" errors on the SAVE and SKIP stamps | The stamps were see-through (opacity 0) while not dragging, so checkers read them as invisible text | Hidden fully (`visibility: hidden`) until you drag (`src/views/Swipe.tsx`) |
| W2 | WAVE | Night page: "missing page title", "language missing", "no page regions", "missing h1". WAVE's copy of the page crashed with "Application error". | The night only appeared after JavaScript ran, so without JavaScript (like AI bots) the page was empty. Why WAVE's copy crashed is not confirmed: in a normal browser the page shows no errors. | Night read on the server: title, h1 and details are in the first HTML (ADR 0008). Re-test after merge. |
| A1 | axe-core (new CI check) | Search bar buttons (every page): "visible text is not part of the accessible name" (WCAG 2.5.3 Label in Name, level A) | A voice-control user who says "click Where" may not reach the button, because its hidden name was different | Names now come from the visible words, with "Change" added for screen readers (`src/components/NavSearch.tsx`) |
| A2 | Lighthouse (local) | "Document does not have a meta description" on 5 pages | Next.js streamed the tags into the body, and checkers and bots read the head | Tags always in the head (`htmlLimitedBots`), and every page has its own description |

### What WAVE and PageSpeed don't show (SEO/AEO gaps found by reading what bots receive)
- No `robots.txt`, no `sitemap.xml`, no `llms.txt` (all 404).
- No structured data (schema.org) on any page.
- Night pages: title "Night" and text "Loading night…" for bots.
- All pages shared one description. No canonical addresses, no share previews.

## After
- **Local production build, 19 Dec:** axe-core 0 violations on 48 page views (12 pages × phone and desktop × light and dark). Lighthouse: Accessibility 100 and SEO 100 on all 5 key pages; Best practices 100; Performance 83 to 99 (local computer).
- **GitHub Actions (CI), 19 Dec:** the Accessibility and Lighthouse checks passed on the first push.
- **Live site after merge (19 Dec, 20:50 to 21:00):**

### PageSpeed Insights (home page), after
| | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Phone | 91 (was 99) | 100 | 100 | 100 |
| Desktop | 97 (was 99) | 100 | 100 | 100 |

Report: https://pagespeed.web.dev/analysis/https-dance-tonight-vercel-app/yhd8yd0n7orejneic3q5ox. Performance is one run and changes run to run; phone LCP (largest content shown) was 3.4 s. Still in the "good" band (90+).

### WAVE, after
The new bot filter (Vercel Bot Protection) showed WAVE a "Vercel Security Checkpoint" page, so WAVE was blocked. With Barbara's OK, Bot Protection was set to **Log for about 10 minutes**, WAVE was run, then it was set back to **Challenge**.

| Page | Errors | Contrast errors | Alerts | AIM score | Before |
|---|---|---|---|---|---|
| `/` home | 0 | 0 | 1 | 10 | 0 / 0 / 0 / 10 |
| `/organisers` | 0 | 0 | 1 | 10 | 0 / 0 / 0 / 10 |
| `/privacy` | 0 | 0 | 1 | 10 | 0 / 0 / 0 / 10 |
| `/login` | 0 | 0 | 1 | 10 | 0 / 0 / 0 / 10 |
| `/signup` | 0 | 0 | 1 | 10 | 0 / 0 / 0 / 10 |
| `/quiz` | 0 | 0 | 1 | 10 | 0 / 0 / 0 / 10 |
| `/swipe` | 0 | **0** (was 2) | 1 | **10** (was 9.4) | fixed W1 |
| `/nights/…` | **0** (was 2) | 1 | 1 | **10** (was 7.9) | fixed W2 |

- The 1 alert on each page is "Redundant link" (two links next to each other go to the same place). An alert is a "please look" note, not a failure.
- New finding on the night page, fixed in a follow-up pull request (checked with axe on a real night: 0 violations, phone and desktop, light and dark):
  - W3: the "+9" bubble next to "dancers are going" had contrast 4.15:1 (needs 4.5:1). Now white on dark.
  - W4 (found by axe): the night details list (`<dl>`) had divider lines (`<hr>`) inside it, which a `<dl>` may not hold. Lines are now borders.
- Why CI missed W3 and W4: the CI accessibility check opens a *missing* night (no database in CI), not a real one.
