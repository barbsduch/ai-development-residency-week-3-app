# ADR 0003: Real Supabase for accounts and nights; local test mode removed

Date: 14 Dec 2026 · Status: accepted (Barbara, via the manager session). Replaces decisions 1 and 2 of ADR 0002 and ADR 0001's local mock.

## Decisions
1. **No local test mode.** Sign-in always uses Supabase (`src/lib/auth/supabase.ts`). The mock backend, the test inbox and the `NEXT_PUBLIC_USE_SUPABASE` switch are gone.
2. **One Supabase connection** (`src/lib/supabase/client.ts`) shared by sign-in and data, so data requests carry the signed-in session.
3. **Nights come from the `night_feed` view** (published nights + organiser public name), read by anyone. Only `src/lib/nights/repository.ts` talks to it. Demo rows are marked `is_demo` and owned by the database session.
4. **Saved and "I'm going"** still live in the browser per account until their tables exist (next slice).

## Known limit
Supabase's built-in email sender only delivers to the project team's own addresses, and refuses made-up ones (`email_address_invalid`). Before real people can join, Barbara needs to connect an email service (custom SMTP) in Supabase. The join form shows a clear message for refused addresses.
