# ADR 0004: OpenRouter, free models only, called from our server only

Date: 19 Dec 2026 · Status: **proposed** (API choice approved by Barbara on 19 Dec 2026; the details below wait for her review of the planning PR)

## Context
Week 8 asks us to integrate an outside API that meets an unmet need, and suggests OpenRouter to "make your application agentic". Barbara chose OpenRouter for a "Find my night" helper (option 1 of 5 in `docs/week-8/README.md`).
Her OpenRouter account has bought no credits. On 19 Dec an earlier project sent paid calls (`gpt-oss-120b` without `:free`), which left a balance of −$0.07.

What OpenRouter's limits page says (read 19 Dec 2026, https://openrouter.ai/docs/api/reference/limits):
- Free models (IDs ending in `:free`): 20 requests a minute. **50 a day** if under 10 credits have ever been bought, 1,000 a day after that.
- A **negative balance can block free models too** (error 402).
- Each API key can have its own spending cap.

## Decisions
1. **Free models only.** Every model ID the app may use ends in `:free`. The allowed list lives in one file, `week-3-app/src/lib/ai/models.ts`. A CI check fails the build if any ID there does not end in `:free`.
2. **A primary model and a back-up model.** Both must support tool calling. The OpenRouter models list on 19 Dec showed 13 free models, all with tool calling (for example `google/gemma-4-31b-it:free` and `z-ai/glm-5.3:free`). We pick the final two at build time and record them in this ADR, because the free list changes often.
3. **The key never reaches the browser.** `OPENROUTER_API_KEY` is read only on the server, in one route (`/api/ask`). It is never a `NEXT_PUBLIC_` variable. Barbara stores it in `.env.local` and in Vercel (Production and Preview, marked Sensitive).
4. **One file talks to OpenRouter:** `week-3-app/src/lib/ai/openrouter.ts`. No other file may contain `openrouter.ai`. A CI check enforces this.
5. **No new package for the first build.** OpenRouter accepts plain `fetch` with OpenAI-style `tools`. This keeps the supply chain small. We can add one later if a review shows a clear gain.

## Consequences
- 💷 $0 running cost, but a hard limit of 50 AI answers a day across all users. Barbara can raise it by buying 10 credits (her decision).
- ⚠️ Before the build, the balance must be at $0 or above, or every call fails with 402. Barbara decides how.
- Free models can be slow, busy or removed. The app must fall back to the normal filters (see ADR 0005).
- Free providers may keep or train on prompts. We send no personal data (see ADR 0006), and the privacy page must say that a third party processes the typed sentence.
