# Week 8 CI gate plan: checks that enforce the API decisions

Status: **built 19 Dec 2026**: G1, G2, G9, G10 in `scripts/check-api-rules.mjs` (job "Week 8: API rules"), and G3–G7 in `tests/ask.test.mjs` (job "Week 8: Find my night"). G7's SQL part is `supabase/tests/ask_usage_test.sql`, run on the live database (it rolls back). G8 is waiting for Barbara's F-03 decision. Originally planned to be added to `.github/workflows/ci.yml` next to the 10 Week 5 checks. Each one blocks a merge if it fails.

| Gate | What it checks | How | Enforces |
|---|---|---|---|
| G1 · Key stays on the server | `OPENROUTER_API_KEY` appears only in server files (`src/app/api/**`, `src/lib/ai/**`). No `NEXT_PUBLIC_OPENROUTER` anywhere | Small Node script that searches the files (`scripts/check-api-rules.mjs`) | ADR 0004 · S3, S4 |
| G2 · One door to OpenRouter | The text `openrouter.ai` appears only in `src/lib/ai/openrouter.ts` | Same script | ADR 0004 · S2 |
| G3 · Free models only | Every model ID in `src/lib/ai/models.ts` ends in `:free`, and there are exactly the 6 listed in ADR 0004, in that order | Unit test | ADR 0004 · S17 |
| G4 · Logged-in only | `/api/ask` with no token, or a bad one, returns 401 and never calls OpenRouter | Unit test with fake `fetch` | ADR 0006 · S7 |
| G5 · AI output is checked | A fake model reply with an unknown night ID, an extra field, HTML, or a wrong style → dropped or cleaned. The prompt sent out holds no email or user ID | Unit tests | ADR 0005 · S10–S12 |
| G6 · Input, errors and caching | Empty or over-300-character text → 400. Provider timeout → 503 with our message only. Every reply has `Cache-Control: no-store` | Unit tests | S9, S13, S15, S18 |
| G7 · Daily limit | Request 11 in a day → 429. The SQL test proves users can't read or change `ask_usage` directly | Unit test + `supabase/tests/ask_usage_test.sql` (same method as Week 6) | ADR 0006 · S8 |
| G8 · Security headers *(only if Barbara picks the Week 6 F-03 fix)* | The built app sends CSP with `frame-ancestors 'none'`, `X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy` | Extend the "Build and open key pages" job | Week 6 F-03 |
| G9 · No secrets in the repo | No text that looks like an OpenRouter key (`sk-or-`) in tracked files | Same script | S5, S6 |
| G10 · No real network in CI | CI has no `OPENROUTER_API_KEY`. Tests fail if they try a real call | Tests replace `fetch`. The workflow sets no key | S19 |

## Proving the gates work (same as Week 5)
For G1, G3 and G4: on a throwaway branch, break the rule on purpose (for example, a paid model ID). Show the red check on GitHub, link the run in the build log, then delete the branch.

## Manual evals (not in CI)
Real AI calls use up the free 50-a-day limit, so they stay out of CI. We'll write 10 example sentences with the filters we expect (`docs/week-8/evals.md`, written at build time) and run them by hand once before merge. The pass mark is 8 of 10, with **0 made-up nights**.
