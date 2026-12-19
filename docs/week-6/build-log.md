# Week 6 build log: Security Test a Code Base

Plain-language notes, newest at the bottom.

## 18 Dec 2026: plan stage
- Read the Week 6 brief in the curriculum and the plan in `wk1_claude_skills/docs/week6-security-plan.md`.
- Read the course's PenTest Report Template (public Notion page). It asks: fill in everything except Findings and Recommendations **before** testing, audit the plan with Barbara, then audit the test table, then test.
- New branch: `feat/week6-security`. New folders: `security/`, `Week 6 Coding Challenge/`, `docs/week-6/`.
- Mapped the app by layer. Key fact: the browser talks straight to Supabase with the public key, so the database rules (RLS) are the real lock.
- Wrote the PenTest plan: `security/pentest-report.md`. 64 tests across 5 software layers and 3 network tiers. Nothing tested yet.
- Started the Security Research Report on the Database layer (Barbara's choice).
- Decided how to test logged-in rules without typing passwords: in SQL, "become" each demo account, try the attack, then undo everything. Same method as the tests already in `supabase/tests/`.
- **Waiting on Barbara:** audit the plan.
- Research report and slide outline drafted (`security/research-report-database-layer.md`, `security/research-report-slides.md`). About 2,300 words, 25 sources opened and cited.
- The research turned up 7 more things to test (base `nights` table readable by visitors, `night_crowd` before/after trick, exact small counts, photo location data, raw error text, GraphQL, live database vs migration files). Added them: now 64 tests.

## 18 December 2026 · Local checks and evidence review

- Ran the app tests, checked types and lint, built the app and checked four local pages using placeholder settings. All passed. Six additional offline feed tests bring the application total to 60.
- Applied 11 migrations in PGlite with simplified Auth and Storage tables. All three SQL scripts passed. No live data or credentials were used.
- Five Claude Code agents reviewed evidence summaries. They covered the limits of tests in the database, domain, data source, service and presentation layers.
- GitHub showed dependency alerts disabled. F-01 is open. The report records the setting and the proposed retest.
- Added the five-page research PDF, ten slides and speaker notes. Linked the existing Notion requirements card. Later local-only results supersede the earlier card totals.
- Kept the branch local at Barbara’s request. The email is a draft. Barbara writes the two reflection sections herself.

## 18 December 2026 · Follow-up local regression checks

The combined run passed 65 application tests. The database replay checked small-group privacy, duplicate attendance and event field limits. The photo helper tests used a simulated upload service. Seven audit rows now pass locally, one failed, 20 have partial evidence and 36 are untested. The local report is the current record while publishing is on hold.

## 18 December 2026 · Database permissions replay

The local catalog confirmed the direct permission requirements for DB-07 and DB-08. Configuration evidence narrowed DB-13 and ST-03 to partial checks and supported ST-04. The current audit covers 64 checks, with nine local passes, one failure, 20 partial results and 34 untested. The earlier Notion snapshot predates the local-only follow-up.

## 19 December 2026 · Dashboard review

Verified Supabase OAuth and read selected settings in Chrome for Dance Tonight on Supabase and Vercel. Updated five audit rows and refreshed the local package. No hosted settings were changed.

## 19 December 2026 · Account separation

Added a local fixture suite for account lists, preferences, organiser profiles, events, plans and signup constraints. Seven audit rows passed locally. One additional observation needs a product decision on exact small-group attendance totals. The 65 application tests passed again. No settings, public branches or messages changed.

## 19 December 2026 · Offline sign-in and rendering

Added seven simulated authentication checks and two flyer rendering checks. All 74 application tests and the local database replay passed. SV-03 and PR-01 now have partial evidence. Live authentication behaviour still requires separate verification.

## 19 December 2026 · Isolated staging

Built a separate local Next app and Supabase database with four synthetic accounts and a local inbox. Both hosted free slots were occupied. No production access or Vercel changes were needed for this run. The repeat photo test confirmed retained GPS data. Both images were removed. See [replay instructions](../../security/staging/README.md) and [results](../../security/local-test-summary.md).
