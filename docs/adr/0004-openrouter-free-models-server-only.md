# ADR 0004: OpenRouter, free models only, called from our server only

Date: 19 Dec 2026 · Status: **accepted**. Barbara chose OpenRouter, free models only and the 6 models on 19 Dec 2026, then asked for the build.

## Context
Week 8 asks us to integrate an outside API that meets an unmet need, and suggests OpenRouter to "make your application agentic". Barbara chose OpenRouter for a "Find my night" helper (option 1 of 5 in `docs/week-8/README.md`).
Her OpenRouter account has bought no credits. On 19 Dec an earlier project sent paid calls (`gpt-oss-120b` without `:free`), which left a balance of −$0.07.

What OpenRouter's limits page says (read 19 Dec 2026, https://openrouter.ai/docs/api/reference/limits):
- Free models (IDs ending in `:free`): 20 requests a minute. **50 a day** if under 10 credits have ever been bought, 1,000 a day after that.
- A **negative balance can block free models too** (error 402).
- Each API key can have its own spending cap.

## Decisions
1. **Free models only.** Every model ID the app may use ends in `:free`. The allowed list lives in one file, `week-3-app/src/lib/ai/models.ts`. A CI check fails the build if any ID there does not end in `:free`.
2. **Six free models, tried in order** (Barbara's decision, 19 Dec 2026). All six supported tool calling in OpenRouter's live model list on 19 Dec (1–4 also support structured output):
   1. `google/gemma-4-31b-it:free` (main)
   2. `z-ai/glm-5.3:free`
   3. `nvidia/nemotron-3.5-super-vl:free`
   4. `google/gemma-4-26b-a4b-it:free`
   5. `nvidia/nemotron-3-ultra-550b-a55b:free` (back-up, added 19 Dec)
   6. `nvidia/nemotron-3.5-lightning:free` (back-up, added 19 Dec)

   If one is busy, over its limit or down, the app tries the next one, all within one 25-second limit for the whole ask. There's no free GPT-OSS on OpenRouter (checked 19 Dec): `openai/gpt-oss-120b` and `-20b` are paid only. The free list changes often, so we re-check it at build time and update this list if a model has gone.
3. **The key never reaches the browser.** `OPENROUTER_API_KEY` is read only on the server, in one route (`/api/ask`). It is never a `NEXT_PUBLIC_` variable. Barbara stores it in `.env.local` and in Vercel (Production and Preview, marked Sensitive).
4. **One file talks to OpenRouter:** `week-3-app/src/lib/ai/openrouter.ts`. No other file may contain `openrouter.ai`. A CI check enforces this.
5. **No new package for the first build.** OpenRouter accepts plain `fetch` with OpenAI-style `tools`. This keeps the supply chain small. We can add one later if a review shows a clear gain.

## Build notes (19 Dec 2026)
- In use: `src/lib/ai/models.ts`, `src/lib/ai/openrouter.ts`. `OPENROUTER_API_KEY` is in Vercel **Production only**. Preview deployments have no key, so the helper there shows "not available".
- Measured: answers took 6–17 seconds on free models, so the time budget is **25 seconds** (not 8). The route's `maxDuration` is 30.
- On 19 Dec the whole account hit OpenRouter's "free-models-per-day" limit (50) after the planning test calls, the evals and the Week 7 session's use. The app now spots this and says "used today's free answers" straight away, without trying all 6 models.

## Consequences
- 💷 $0 running cost, but a hard limit of 50 AI answers a day across all users. Barbara can raise it by buying 10 credits (her decision).
- ✅ Tested 19 Dec with the balance at −$0.07: a free model answered (HTTP 200, cost $0). So the negative balance does **not** block free models today. Paying it off stays Barbara's choice.
- The same test showed models 1 and 2 "temporarily rate-limited upstream" (429, shared free pool) and model 3 answering. Trying the models in order is needed.
- Free models can be slow, busy or removed. The app must fall back to the normal filters (see ADR 0005).
- Free providers may keep or train on prompts. We send no personal data (see ADR 0006), and the privacy page must say that a third party processes the typed sentence.
