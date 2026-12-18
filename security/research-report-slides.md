# Slide deck outline: Securing Dance Tonight's Database Layer

Barbara Duchnowska (with Claude Code) · 18 December 2026 · Layer: Database

---

## Slide 1. Why the database matters

- Dance Tonight stores accounts, dance preferences and plans to attend
- "Going alone" and "follower" describe a real person's evening
- Organisers need their nights safe from other people's edits
- The browser talks straight to the database, so its rules are the last line

**Speaker note:** If the database rules are wrong, nothing else in the app catches it.

---

## Slide 2. How the layer works

- Browser → HTTPS → Supabase gateway → Data API (PostgREST) → Postgres
- Supabase Auth gives each signed-in person a signed pass (JWT)
- Storage holds night photos in the `night-images` bucket
- One Vercel route reads the public feed with the public key only

**Speaker note:** Show the text diagram from section 2 of the report.

---

## Slide 3. Who holds which key

- Public (anon) key: in every browser, safe only because of row rules
- Secret `service_role` key: skips every rule, never in the app code
- Row Level Security (RLS) and column permissions are the real gate
- The repository does not use the secret key anywhere

**Speaker note:** The public key is meant to be public; the secret key is the crown jewel.

---

## Slide 4. Main risks: who can see and change what

- Missing or wrong row rules expose other people's data
- Changing an ID in a request to reach someone else's night (IDOR)
- Owner-rights functions and views that skip the rules
- Writing columns the form never showed (mass assignment)

**Speaker note:** Broken access control is OWASP's top web risk of 2021.

---

## Slide 5. Other risks at this layer

- Injection and Data API filter tricks
- Public photo bucket, fake file types, large uploads
- Counts that reveal one person (role, going alone)
- Key leaks, open database port, slow queries, missing logs, drift

**Speaker note:** Most of these are "what to check" items, not proven problems.

---

## Slide 6. What Dance Tonight already does well

- RLS on all five tables and on photo storage
- `night_feed` view follows the reader's rules (`security_invoker`)
- Owner-rights functions fix their search path and limit who can call them
- Column permissions lock `is_demo`, `going_count` and account type
- `night_crowd` returns nothing when fewer than 3 people are going

**Speaker note:** A strong base, built in from the first migration.

---

## Slide 7. Open questions to test in the PenTest

- Can a "before and after" comparison reveal a friend's role?
- `attendance_total` shows exact counts, even 1
- Does Storage check real file contents or only the declared type?
- Are SSL enforcement and network limits on for the database port?
- Do raw database errors reach the screen?

**Speaker note:** The PenTest has not run yet; these are the first things to try.

---

## Slide 8. Why this is hard

- Rules live in SQL, invisible from the app screens
- Defaults are risky: functions open to all, views run as owner
- Live database can drift from the migration files
- Testing needs several real accounts and roles
- AI-written SQL can look right and still miss a case

**Speaker note:** The hardest part is seeing the rules at all.

---

## Slide 9. How to fix: the checklist

- New table: RLS on, revoke all, grant only needed columns
- New view: `security_invoker`; new function: invoker unless needed
- Test as visitor, two dancers and two organisers
- Run Supabase Security Advisor and fix each warning
- Turn on SSL enforcement, network limits, CAPTCHA and secret scanning

**Speaker note:** Same steps every time, written down, so nobody relies on memory.

---

## Slide 10. Next steps

- Run the PenTest with the open questions from slide 7
- Decide product questions: small counts, old photos, error wording
- Keep every database change as a migration file
- Record each decision as an ADR (Architecture Decision Record)

**Speaker note:** Some fixes need Barbara's product decisions before any code changes.
