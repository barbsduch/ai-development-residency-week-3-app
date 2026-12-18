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
