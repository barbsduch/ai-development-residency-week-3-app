# Week 8 build log: Integrate Apps Together

Plain-language notes, newest at the bottom.

## 19 Dec 2026 · Choosing the API
- Read the Week 8 brief (Premium track): pick an API that meets an unmet need, keep it usable for people with ADHD, and deliver ADRs, a PenTest, CI checks and a Summary of Changes.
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
