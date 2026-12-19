# ADR 0006: "Find my night" is for logged-in users, with a daily limit per person

Date: 19 Dec 2026 · Status: **accepted**. The logged-in rule and the log-in nudge are Barbara's decisions (19 Dec 2026). The limit of 10 is the proposed default, built as one constant (`DAILY_LIMIT` in `src/lib/ai/ask.ts`) so it's easy to change.

## Context
The free plan allows 50 AI answers a day across the whole app (ADR 0004). If anyone on the internet could call it, a bot could use them all up in minutes. Barbara decided: **logged-in only**, and use the helper to encourage people to log in or join.

## Decisions
1. **Visitors see the helper but can't run it.** The quick-pick buttons and the text box are visible. Tapping one opens "Log in or join free to ask". Whatever they typed is kept in the browser tab (sessionStorage, no personal data) and runs once they're back after logging in.
2. **The server checks the session on every call.** The browser sends the Supabase access token in the `Authorization: Bearer` header. `/api/ask` checks it with Supabase (`auth.getUser`). With no valid user, it returns **401** before any call to OpenRouter.
3. **A daily limit per person.** Proposed: **10 asks per user per day**, counted in a new Supabase table `ask_usage (user_id, day, count)`. RLS (row-level security) is on with no direct access. A single `security definer` function adds one and returns the new count, and the route returns **429** when the count is over the limit.
4. **Only what's needed is sent to OpenRouter:** the sentence (max 300 characters), today's date and the list of cities. No name, email, user ID or onboarding answers.
5. **Nothing about the question is stored.** We keep only the daily count. The sentence is not logged.

## Build notes (19 Dec 2026)
- Migration `supabase/migrations/20261219120000_ask_usage.sql` was applied to the live Supabase project on 19 Dec 2026. It's additive: one new table and one function.
- `supabase/tests/ask_usage_test.sql` passed on the live database (it rolls back): signed-in users can't read, insert or reset the table. `ask_take()` counts up. Visitors can't call it.
- Supabase's security advisor lists `ask_take` as "signed-in users can execute a SECURITY DEFINER function" and `ask_usage` as "RLS on, no policy". Both are on purpose: the function only touches the caller's own row, and the table has no direct access at all.

## Consequences
- 50 a day ÷ 10 per person = about 5 active users a day before the shared limit. That's enough for a course demo, but too few for a launch.
- Deleting an account must also delete its `ask_usage` rows (cascade on `user_id`).
- The privacy page needs one new line about the AI helper and the third party (OpenRouter and the model provider).
