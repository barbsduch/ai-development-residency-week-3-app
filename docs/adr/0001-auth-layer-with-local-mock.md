# 0001 · Sign-in layer with a local mock until Supabase exists

Date: 9 Dec 2026 · Status: proposed (Barbara to review in the slice 1 pull request)

## Context
Slice 1 needs sign up, email confirmation, log in, password reset and delete account (PRD v1.1, sections 5, 6, 8). Barbara wants to click through the app on localhost today, but there is no Supabase project yet, so there are no keys and no database.

## Decision
- All screens talk to one interface, `AuthBackend` (`Week 3 Coding Challenge/src/lib/auth/types.ts`). Field names match `docs/data` (schema-slice1.md) in the skills repo.
- Two implementations:
  - `mock.ts`: runs when there are **no** Supabase keys. Saves accounts in the browser's local storage, sends "emails" to an on-screen test inbox, follows the same rules as the database (one row type per account, organisers can't skip, 1-hour links, 5 failed log-ins).
  - `supabase.ts`: runs automatically when `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are in `Week 3 Coding Challenge/.env.local`. Uses Supabase Auth and the slice 1 tables. Not tested yet.
- A "Local test mode" box in the footer shows only with the mock. It can make the next save fail, so error states can be seen.

## Consequences
- The full flow works on localhost now, with no accounts or keys.
- Mock data is in one browser only and is not secure. It must never be used in production: the Vercel deploy must have the Supabase keys set.
- Page guards run in the browser. The real protection is Supabase row level security (database rules). Server-side checks (middleware) can be added once Supabase is live.
- When the keys are added, the Supabase path needs a test pass: sign up, confirm link, reset link, delete account.
