# Week 8 Summary of Changes: "Find my night"

What changed in Dance Tonight for the Week 8 Coding Challenge (Integrate Apps Together), with every decision and who made it.
Barbara writes "What I did" and "What I learned" herself. This page is only the change record.

## The feature
Logged-in dancers tap a quick pick (Tonight, Beginner friendly, Under £10, Bachata) or type one sentence. The app shows up to 3 real nights, each with ✅ / ⚠️ reasons and "Add to calendar". Visitors see the helper, and tapping it asks them to log in or join. Their question runs when they're back.

## Decisions
| # | Decision | Who / when | Record |
|---|---|---|---|
| 1 | Integrate **OpenRouter** for an AI "Find my night" helper (option 1 of 5) | Barbara, 19 Dec | `docs/week-8/README.md` |
| 2 | **Free models only**. No free GPT-OSS exists, so 6 free models are tried in order | Barbara, 19 Dec | ADR 0004 |
| 3 | **Logged-in only**, and use the helper to nudge visitors to log in | Barbara, 19 Dec | ADR 0006 |
| 4 | The AI only picks filters; our code picks real nights; max 3 searches; short refs checked | Proposed in the plan, built at Barbara's request | ADR 0005 |
| 5 | 10 asks per person a day (one constant, easy to change) | Proposed default, not yet confirmed by Barbara | ADR 0006 |
| 6 | Time budget 25 s (8 s was too short for free models, measured 6–17 s) | Build finding | ADR 0004 |
| 7 | Stop at once when the account's free daily limit is reached | Build finding | ADR 0004 |
| 8 | Fix Week 6 **F-03**: security headers, framing blocked, full CSP in report-only mode first | Barbara, 19 Dec | ADR 0007, PR #21 |
| 9 | Week 6 F-01 (GitHub dependency alerts) not done: it's a GitHub setting only Barbara can switch on | Waiting for Barbara | Notion fix specs |

## Files
| Area | Files |
|---|---|
| Server | `src/app/api/ask/route.ts`, `src/lib/ai/ask.ts` (auth, limit, feed), `agent.ts`, `search.ts`, `openrouter.ts`, `models.ts` |
| Screen | `src/components/feed/FindMyNight.tsx`, `src/views/Feed.tsx`, `src/components/feed/JoinDialog.tsx` ("ask" reason), `src/lib/spanish.ts` (Spanish text) |
| Privacy | `src/views/Privacy.tsx`: new "Find my night helper" section |
| Database | `supabase/migrations/20261219120000_ask_usage.sql` (applied live 19 Dec), `supabase/tests/ask_usage_test.sql` |
| Tests and CI | `tests/ask.test.mjs` (17 tests), `scripts/check-api-rules.mjs`, 2 new CI jobs in `.github/workflows/ci.yml`, `scripts/run-evals.mjs` (manual) |
| Security headers | `next.config.ts`, `src/lib/securityHeaders.ts`, header check in `scripts/smoke-pages.mjs` (gate G8) |
| Docs | ADR 0004–0007, `docs/api-standards.md`, `docs/week-8/*`, PenTest addendum in `security/pentest-report.md` |

## Test results (19 Dec 2026)
- Unit tests: all pass (17 new; 56 in `npm test` in total). Type check, lint and production build pass. Smoke test of 4 key pages passes.
- API rules check (G1, G2, G9, G10): pass.
- SQL test on the live database: pass.
- Local server, real Supabase: 401 / 400 / 405 cases pass. Logged in, the real path (auth → limit → feed → OpenRouter) ran end-to-end.
- Evals (all 10 run, 19–20 Dec): 9 read correctly, 1 partly (case 9 ignored "cheap"). 0 made-up nights. Prompt-injection test (case 8): passed, no data leaked.
- Phone width (375 px): no sideways scrolling.

## Shipped
- 19 Dec 2026: PR #20 (Find my night) and PR #21 (security headers) merged with Barbara's OK. Checked on https://dance-tonight.vercel.app: pages load, `/api/ask` refuses requests without a login, and all security headers are present.

## Known limits
- Free models are sometimes slow: 2 of 7 tries on 20 Dec hit the 25-second limit and showed "busy, try again". A retry worked.
- "Cheap" is not always turned into a price limit (eval case 9). Saying a number ("under £10") works.
- 50 free AI answers a day for the whole OpenRouter account, shared with the Week 7 chatbot.
- `OPENROUTER_API_KEY` is in Vercel Production only, so preview links show "not available".
- Free models 1–2 were busy all day on 19 Dec, and model 3 did the work.
