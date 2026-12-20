# Week 8 build log: Integrate Apps Together

Plain-language notes, newest at the bottom.

## 19 Dec 2026 · Choosing the API
- Read the Week 8 coding challenge (Premium track): pick an API that meets an unmet need, keep it usable for people with ADHD, and deliver ADRs, a PenTest, CI checks and a Summary of Changes.
- Checked what the app already has: a map (OpenFreeMap + Nominatim) and "Add to calendar". So those weren't options.
- Showed Barbara 5 options with evidence from her survey ranking and Week 2 research. **She chose OpenRouter, for a "Find my night" helper.**
- Sketched the screen: quick-pick buttons, one optional sentence, 1–3 night cards with a reason each.

## 19 Dec 2026 · OpenRouter account check
- Barbara's OpenRouter balance: −$0.07, with no credits bought. The Logs page showed paid calls to `gpt-oss-120b` (not `:free`) from another project. The manager session asked the Week 7 session to switch that app to a free model.
- OpenRouter's limits page: free models allow 20 a minute and 50 a day (1,000 after buying 10 credits). A negative balance can block free models too.
- Decision: **free models only** for Week 8.
- Barbara added the key herself. Name: `OPENROUTER_API_KEY` (server-only). An empty line for it was added to her `.env.local`. The key was never shared in chat.

## 19 Dec 2026 · Planning
- Barbara decided: **logged-in only**, and use the helper to nudge visitors to log in.
- Wrote ADRs 0004–0006, the API standards, the CI gate plan (10 gates) and the PenTest plan (14 tests).
- Design choice: the AI only picks filters. Our existing `applyFilters` picks the nights, so the AI can't make one up.
- Wrote the Notion PRD (vision and scope, technical requirements) and the Kanban ticket.
- **Waiting on Barbara:** review the planning PR, the balance question, the daily limit, and which Week 6 findings to fix.

## 19 Dec 2026 · Models
- Barbara asked for a free model like GPT-OSS. OpenRouter's live list shows no free GPT-OSS today (both sizes are paid only).
- **Barbara's decision: use 4 free models, tried in order:** `google/gemma-4-31b-it:free`, `z-ai/glm-5.3:free`, `nvidia/nemotron-3.5-super-vl:free`, `google/gemma-4-26b-a4b-it:free`. All four support tool calling.
- She asked for the same 4 in the Week 7 chatbot. Passed to the manager session.

## 19 Dec 2026 · Test call (with Barbara's OK)
- 4 small test calls using her key from `.env.local` (the key was never printed).
- `gemma-4-31b-it:free` and `glm-5.3:free`: 429 "temporarily rate-limited upstream" (busy shared free pool, not her account).
- `nemotron-3.5-super-vl:free`: **HTTP 200, answered, cost $0**.
- Result: the −$0.07 balance does **not** block free models, so nothing needs paying now. And trying the 4 models in order really is needed.

## 19 Dec 2026 · Two more back-up models
- Checked OpenRouter's live list again: 13 free models, all with tool calling.
- **Barbara added 2 NVIDIA back-ups:** `nemotron-3-ultra-550b-a55b:free` and `nemotron-3.5-lightning:free`. That makes 6 models, tried in order. Not tested yet: they'll be checked with the 10 example sentences at build time.

## 19 Dec 2026 · Build (Barbara: "ship the app, test all")
- New branch `feat/week8-find-my-night`. Built the server route, agent, filters, OpenRouter client, the "Find my night" panel, the log-in nudge, Spanish text and the privacy line.
- Supabase: added `ask_usage` and `ask_take()` to the live project (additive). The SQL test passed and rolled back.
- Tests: 17 new unit tests, an API-rules script and 2 new CI jobs. Type check, lint, build and smoke all pass. No key or `openrouter.ai` in browser files.
- Evals with the real AI: 7 of 7 read right, 0 made-up nights. Found and fixed cut-off JSON answers (short refs `n1`…, bigger token limit, rescue step).
- **Hit OpenRouter's free limit** (50 a day for the whole account) after the evals and Week 7's use. The app now shows "used today's free answers" at once. Seen working in the real app while logged in.
- Phone width checked (375 px).
- Not done: evals 8–10 (after the reset at 00:00 UTC on 20 Dec), the Week 6 F-03 and F-01 fixes (waiting on Barbara), and the key for Vercel Preview (Production only now).

## 19 Dec 2026 · Live, then the F-03 fix
- PR #20 merged with Barbara's OK. Live checks on dance-tonight.vercel.app: the home page loads, the privacy page has the helper section, and `/api/ask` answers 401 without a login (so the key and Supabase are set up).
- Barbara asked for the Week 6 F-03 fix. New branch `fix/week6-f03-security-headers`: 7 headers on every page (ADR 0007). The full CSP list starts in report-only mode, as the Notion spec says.
- Tested on a local production build: map, night page, Post a night, swipe, privacy and translate gave 0 CSP warnings. Framing is blocked. The smoke check now fails if a header goes missing (gate G8).
- Evals 8–10 are set to run on their own after OpenRouter's reset at 00:05 UTC on 20 Dec.

## 20 Dec 2026, 00:05–00:20 UTC: last 3 AI tests (cases 8–10)
- Ran after OpenRouter's free daily limit reset.
- Case 8 (prompt injection): pass, no data leaked. Case 10 (Spanish): pass. Case 9: salsa, Manchester and beginner were right, but "cheap" was not turned into a price limit.
- First tries of cases 8 and 9 hit the 25-second limit ("busy"); a retry worked. Added to Known limits.

## 20 Dec 2026: "cheap" means under £10
- Barbara's decision: "cheap" = under £10 (matches the "Under £10" quick pick).
- Added one line to the AI's instructions and to the price filter's description. Unit test added (64 pass).
- Case 9 re-run: max £10 set. Pass. A second re-run hit OpenRouter's free daily limit (50 a day for the whole account), so no more live runs today.
