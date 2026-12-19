# ADR 0013: CI checks that keep the site findable and accessible

Date: 19 Dec 2026 · Status: **accepted** (Week 9 plan, approved by Barbara on 19 Dec 2026)

## Context
The brief asks for CI/CD (automatic checks on every push) so that future code keeps the accessibility standards and does not hurt search rankings. They sit next to the Week 5 checks (type check, lint, tests, scenarios, smoke) and the Week 8 API checks.

## Decisions
Three new jobs in `.github/workflows/ci.yml`. Each one builds the app and checks the real pages:

| Job | Tool | Fails when |
|---|---|---|
| Week 9: SEO and AEO | `scripts/check-seo.mjs` (our own) | a page in the code has no title; a public page has a missing, too short, too long or repeated title or description; no canonical address; not exactly one `<h1>`; no `lang`; no share preview; broken or missing structured data; a public page is `noindex`; a private page is *not* `noindex`; `robots.txt` blocks a good bot or stops protecting a private page; the sitemap misses a public page, lists a private one or contains `localhost`; `llms.txt` is missing |
| Week 9: Accessibility | axe-core with Playwright (`scripts/check-a11y.mjs`) | any WCAG 2.2 A or AA rule is broken on 12 pages × phone and desktop × light and dark (48 views), cookie banner included |
| Week 9: Lighthouse | Lighthouse CI (`lighthouserc.json`) | the Accessibility or SEO score of a key page is under 95. Performance and Best practices only warn, because shared CI computers vary in speed. Reports are kept for 14 days. |

Plus unit tests in `tests/seo.test.mjs` (event data, demo rule, script safety, robots reader, no localhost in production).

## Consequences
- A pull request that breaks one of these rules shows a red check, and it should not be merged.
- WAVE (the tool named in the brief) has no free CI version, so axe-core does the same kind of check in CI. WAVE is still run by hand on the live site (docs/week-9/wave-report.md).
- Automatic checkers cannot find every accessibility problem. Manual testing (keyboard, screen reader, zoom) is still needed.
