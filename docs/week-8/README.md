# Week 8: Integrate Apps Together, planning pack

**Chosen API:** OpenRouter, with 6 free models tried in order (Gemma 4 31B, GLM 5.3, Nemotron 3.5 Super, Gemma 4 26B, then Nemotron 3 Ultra and Nemotron 3.5 Lightning as back-ups), for a **"Find my night"** helper: a dancer taps a quick-pick button or types one sentence, and gets 1–3 real nights, each with a reason. Logged-in users only. Visitors are nudged to log in.
Chosen by Barbara on 19 Dec 2026. **Built 19 Dec 2026**: see [Summary of Changes](summary-of-changes.md) and [evals](evals.md).

| File | What it is |
|---|---|
| [Notion PRD](https://app.notion.com/p/43b2851d587281e097bed38c1404ac45) | Vision and scope, technical requirements |
| [Kanban ticket](https://app.notion.com/p/43b2851d5872817aab4be746c6da585e) | Status: Requirements |
| [ADR 0004](../adr/0004-openrouter-free-models-server-only.md) | OpenRouter, free models only, key on the server only |
| [ADR 0005](../adr/0005-find-my-night-agent-design.md) | The AI picks filters, our code picks nights |
| [ADR 0006](../adr/0006-logged-in-only-daily-limit.md) | Logged-in only, with a daily limit per person |
| [API standards](../api-standards.md) | 20 rules for every API route and outside call |
| [CI gate plan](ci-gate-plan.md) | 10 GitHub checks that enforce the ADRs |
| [PenTest plan](pentest-plan.md) | 14 tests, using the Week 6 method |
| [Build log](build-log.md) | Plain-language notes |

## The 5 options Barbara compared (19 Dec 2026)
| # | Option | Evidence in her files | Result |
|---|---|---|---|
| 1 | OpenRouter "Ask Dance Tonight" | Plain-words search ~3 (survey ranking, 17 Dec), "Is it for me?" 29/104, "Free night" 10/104 (Week 2) | ✅ **Chosen** |
| 2 | OpenRouter "Post helper" for organisers | Promotion is the hardest part 3/13, 6/8 post on Instagram and WhatsApp, 5/8 want no new tool | Later (it can reuse the same key) |
| 3 | Open-Meteo weather | None found | No |
| 4 | Public transport or route home | Only partly ("plan getting there", 21/104) | No |
| 5 | Music or playlist API | Weak ("music mix" ~6 is about each night's own mix) | No |
Already in the app, so not options: the map (OpenFreeMap + Nominatim) and "Add to calendar" (an `.ics` file).

## Open questions for Barbara (one at a time)
1. ~~OpenRouter balance~~ **Tested 19 Dec:** free models still work at −$0.07 (HTTP 200, cost $0). Nothing to pay now. Buying 10 credits would raise the free limit from 50 to 1,000 a day (optional).
2. ~~Which free models~~ **Decided 19 Dec:** the 6 above. There's no free GPT-OSS.
3. **Daily limit per person:** 10 asks a day is proposed (ADR 0006).
4. **Week 6 findings to fix during the build** (from `security/pentest-report.md`):

| Finding | Fits Week 8? | Suggestion |
|---|---|---|
| F-03 No security headers / CSP (clickjacking) · Medium | ✅ Yes: a CSP also protects the new AI answer area | **Fix in Week 8** (adds gate G8 and test AI-14) |
| F-01 GitHub dependency alerts off · Low | ✅ Yes: a 1-minute switch in GitHub settings that only Barbara can flip | **Fix in Week 8** |
| F-02 Photos keep GPS location · Medium | ❌ Not related to the API | Its own ticket |
| F-04 Crowd breakdown can reveal one person · Low | ❌ Needs a product decision | Its own ticket |
| F-05 Translate widget can read the page · note | ⚠️ Related to CSP | Decide together with F-03 |
| F-06 Photos stay after delete · note | ❌ Not related | Its own ticket |

## Course deliverables map
| The coding challenge asks for | Where |
|---|---|
| Vision and scope + technical requirements in Notion (Week 2 templates) | Notion PRD page under the Week 8 Kanban ticket |
| Kanban ticket in the right status | "Tasks Go Here" board, status Requirements → Development → Testing → Done |
| API architecture standards in the repo | `docs/api-standards.md` |
| ADRs | `docs/adr/0004`–`0006` |
| CI/CD gate checks that enforce the decisions | `docs/week-8/ci-gate-plan.md` (built later) |
| PenTest report | `docs/week-8/pentest-plan.md` → results in `security/pentest-report.md` |
| Summary of Changes report | Written at the end of the build |
| "What I did" / "What I learned" | **Barbara writes these herself. No AI.** |
