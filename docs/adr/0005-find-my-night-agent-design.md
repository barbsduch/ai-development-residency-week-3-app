# ADR 0005: "Find my night" agent: the AI picks filters, our code picks nights

Date: 19 Dec 2026 · Status: **accepted** (built 19 Dec 2026 at Barbara's request)

## Context
Dancers want to ask in plain words ("Tuesday social, bachata heavy, under £10"). The survey ranking (`docs/research/survey-feature-ranking.md`) counted about 3 such requests. The biggest need in Week 2 was "Is it for me?" (29/104).
The app already has a feed of real nights (`/api/nights`) and a tested filter function (`applyFilters` in `src/lib/nights/format.ts`). A language model can be wrong, can make things up, and can be tricked by the text it reads (prompt injection).

## Decisions
1. **The AI's only power is to choose filters.** It has one tool, `search_nights`. Its inputs are a fixed schema: day (`tonight`, `tomorrow`, `weekend`, `week`, `any`), dance styles (the app's 7 plus "other"), level, city, free only, top price in pounds, latest end time, and up to 3 search words.
2. **Our server runs the search, not the AI.** The server checks the tool input against the schema, then runs the existing `applyFilters` over the live feed.
3. **The agent loop is short.** The model may call `search_nights` at most **3 times**. For example, if nothing matches it may loosen one filter and say which one. After that it must stop.
4. **The answer is checked.** Each search result gets a short ref (`n1`, `n2`…). The model replies with a short summary (no more than 200 characters) and up to 3 refs. The server **drops any ref it didn't hand out**, so the model can never invent a night. A cut-off JSON answer is rescued and never shown raw. Short refs were added after the first eval: long IDs made one free model run out of tokens mid-answer.
5. **Reasons come from our code, not the AI.** The "✅ why it fits / ⚠️ what might not" lines on each card are built from the night's data (level, price, end time, styles). They are never generated text.
6. **The model never sees organiser-written text.** Descriptions and "Good to know" notes are not sent to the model. Only the dancer's sentence and our system prompt are. This closes the path for indirect prompt injection through a night listing.
7. **There is always a way out.** On a timeout (25 seconds), an error, the daily limit or an empty result, the dancer sees the normal filters pre-filled where possible, with a plain message.
8. **The screen design follows the sketch Barbara approved on 19 Dec.** Quick-pick buttons come first and typing is optional. You get 1–3 night cards, each with "Add to calendar" and "Open night". AI text is shown as plain text, never as HTML.

## Consequences
- The AI can only narrow or widen a search over public nights. It cannot read accounts, write data or call other APIs (OWASP LLM06, Excessive Agency, is kept small).
- Quality depends on the model reading the sentence correctly. We keep a set of 10 example sentences with expected filters (manual evals, `docs/week-8/ci-gate-plan.md`).
- The same tool could later serve the "Post helper" for organisers. That is out of scope for Week 8.
