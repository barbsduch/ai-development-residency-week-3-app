# Security Research Report: The Database Layer of Dance Tonight

**Author:** Barbara Duchnowska (with Claude Code)
**Date:** 18 December 2026
**Layer:** Database

---

## 1. Introduction

Dance Tonight helps people find Latin dance nights in UK cities. Dancers save nights, mark "I'm going", and can share their usual dance role (lead, follow or both) and whether they are going alone. Organisers publish nights with a venue address, photos and a public name. All of this lives in one database.

Database security means making sure only the right person can read or change each piece of data, that the data stays correct, and that it stays available. For Dance Tonight this matters for three reasons:

- **Personal data.** The database holds email-based accounts, age confirmation (18 or over), dance preferences and plans to attend. "Going alone" and "follower" together say something about a real person's evening.
- **Trust.** Organisers depend on their nights not being changed or deleted by someone else.
- **Direct API access.** The browser talks straight to the database service. If the database rules are wrong, nothing else catches the mistake.

OWASP (the Open Worldwide Application Security Project, a non-profit that publishes security guidance) ranks broken access control as the top web risk of 2021 [1]. Most of this report is about that risk at the database level.

This research describes the intended controls in the project files. The separate PenTest report records the local evidence and identifies outstanding checks. Hosted settings remain unverified.

## 2. Layer

### What happens at this layer

Dance Tonight uses Supabase, a hosted service built around PostgreSQL (Postgres: an open-source database). Supabase adds four parts in front of it:

- **PostgREST / Data API**: turns every table, view and function the app exposes into a web address the browser can call.
- **Supabase Auth**: signs people in and gives them a JWT (JSON Web Token: a signed digital pass that says "this is user X").
- **Supabase Storage**: holds organisers' night photos in a "bucket" (a folder area) called `night-images`.
- **API gateway**: the front door that checks the API key and passes requests on.

```
 Browser (dancer / organiser / visitor)
   |  HTTPS, carries: anon key + (if logged in) user JWT
   v
 Supabase API gateway ──> Auth (issues JWTs)
   |                 ──> Storage (night-images bucket)
   v
 PostgREST (Data API) ──> Postgres
                           - tables + RLS policies
                           - column grants
                           - SECURITY DEFINER functions

 Vercel server route /api/nights
   |  HTTPS, carries: anon key only (no cookies, no user JWT)
   v
 PostgREST ──> night_feed view (public nights only)
```

### Who holds which key

| Who | Key | What it can do |
|---|---|---|
| Every browser | Public "anon" (publishable) key, in `src/lib/supabase/client.ts` | Acts as the `anon` role, or as `authenticated` once the person signs in. Limited by RLS. |
| Vercel route `/api/nights` | Same public key | Reads the public feed only. It never forwards cookies or user filters. |
| Barbara (dashboard, SQL editor) | Owner access and the secret `service_role` key | Bypasses all row rules [14]. |

The repository code does not use the `service_role` key anywhere. That is good. It means RLS (Row Level Security: rules inside the database that decide who can see or change each row) and column GRANTs (permissions on single columns) are the real security boundary [13][15].

### What the database holds

Five tables: `profiles`, `dancer_preferences`, `organiser_profiles`, `nights`, `night_plans`. One view (`night_feed`, a saved query the app reads like a table). Five SECURITY DEFINER functions (functions that run with the owner's full rights): `handle_new_user`, `delete_my_account`, `organiser_public_name`, `attendance_total`, `night_crowd`. Fixed lists (enums) limit values such as city and dance style, and check constraints limit text lengths and link formats.

## 3. Vulnerabilities

### 3.1 Authentication (tokens and keys)

**How attackers get in.** Steal a user's JWT (for example through cross-site scripting in the browser), replay an old token, or sign up many fake accounts. OWASP lists token tampering and weak token expiry under broken access control [1].

**Consequences.** The attacker acts as that dancer or organiser until the token expires.

**Dance Tonight.** The anon key is public by design [14]. The sign-up trigger `handle_new_user` reads `account_type` from user metadata, which the user controls. Supabase warns never to base authorisation on user metadata [13]. Here it is read once at sign-up and copied into a locked column, so later edits to metadata change nothing.
**What to check:** JWT expiry time, whether email confirmation is on, CAPTCHA on sign-up [21], and that anyone can choose "organiser" at sign-up (by design, but worth noting).

### 3.2 Authorisation

This is the biggest area. Authorisation means "what is this signed-in person allowed to do?"

| Vulnerability | How it happens | Consequence | Dance Tonight status |
|---|---|---|---|
| Missing RLS | A table is exposed with RLS off | A role with table privileges may see or edit unrelated rows [20] | Local checks confirmed RLS on five public tables. Verify hosted Storage separately |
| Wrong RLS | Policy checks the wrong column or uses `true` | Users see others' rows | Policies compare `auth.uid()` to the owner column. **Check** each with two real accounts |
| IDOR (Insecure Direct Object Reference: changing an ID in a request to reach someone else's data) [8] | Send another user's `id` in an update | Change another organiser's night | Update and delete policies require `organiser_id = auth.uid()` |
| Privilege escalation through SECURITY DEFINER | A definer function returns or changes more than intended [17] | RLS bypassed | All five set `search_path = ''`; execute rights are revoked from `public` and granted only where needed |
| Views bypassing RLS | Views run with the creator's rights by default [24] | Hidden rows leak | `night_feed` uses `security_invoker = true` |
| Column over-grant | Table-wide grant lets a user write any column [25] | User sets `is_demo` or `going_count` | Table rights revoked, then only named columns granted. `is_demo`, `going_count` and `account_type` cannot be written by users |
| Mass assignment (sending extra fields the form never showed) | Extra fields in a request body | Same as over-grant | Blocked by the column grants above |

**What to check:** the `nights` table itself (not just the view) is readable by `anon` for published rows, including `organiser_id`, `created_at` and `is_demo`. That is probably fine, but confirm it is intended. Also confirm that an organiser cannot point `organiser_id` at another organiser on insert (the policy says no) and that a dancer cannot insert a night (the foreign key to `organiser_profiles` says no).

### 3.3 Injection

**SQL injection** means sneaking database commands into input [2][5][6]. PostgREST builds queries with bound parameters, and the app's own SQL functions use fixed queries with no dynamic SQL. Risk is low.

**PostgREST filter abuse.** Anyone can call the Data API directly and add their own filters, column lists and "embedded" joins. The protection is grants plus RLS, not the app's screens. **What to check:** that embedding from `nights` into `organiser_profiles` or `night_plans` returns nothing for `anon`.

**search_path hijack.** If a definer function does not fix its search path, an attacker can create a look-alike object that the function uses instead [23]. Every function in the migrations sets `search_path = ''` and names schemas in full.

### 3.4 Files and storage

| Risk | Dance Tonight status |
|---|---|
| Public bucket: anyone with a link can download [16] | `night-images` is public on purpose, because the feed shows photos to visitors. Only night photos should go there. |
| Listing other people's files [20] | The only select policy is "own folder", so visitors cannot list files |
| Uploading into someone else's folder | Insert, update and delete policies check that the first folder equals the user's ID. Insert also requires an organiser profile |
| Path traversal (using `../` to escape a folder) | File names are random UUIDs made in the browser code |
| MIME spoofing (lying about the file type) [9] | Bucket allows only JPEG, PNG and WebP. **Check** whether Storage checks real file bytes or only the declared type |
| Oversized uploads | Bucket limit 5 MB, also checked in the browser |

**What to check:** photo metadata (EXIF: hidden data such as GPS location in photos) is not removed. Photos may stay reachable after an organiser deletes their account.

### 3.5 Data exposure

- **Over-broad selects.** `anon` can read all columns of published nights. Exact addresses are shown on purpose (venues, not homes).
- **Inference and aggregation** (working out facts about one person from counts). `night_crowd` returns nothing when fewer than 3 people are going. This is a good start. **What to check:** (a) a "differencing" attack: call it before and after a known friend marks "going", and the change in the lead/follow/solo counts reveals that friend's answers; (b) if all 3 people share one role, everyone's role is known; (c) `attendance_total` gives exact counts to anyone, even 1.
- **Error messages.** Some app code passes the database error text to the screen (`organiser.ts`). Detailed errors can reveal table and column names [3]. The trigger errors are written in plain words, which helps.
- **Integrity checks.** Postgres notes that unique and foreign key checks ignore RLS, which can leak whether a hidden row exists [22].

### 3.6 Secrets and keys

The worst single event would be a leak of the `service_role` key: it bypasses every rule [14]. `.env*` files are in `.gitignore` and CI uses placeholder values. **What to check:** secret scanning on the GitHub repository [10], and whether the app uses the legacy anon key, since Supabase plans to retire legacy keys in early 2027 [14].

### 3.7 Transport and network

The Supabase APIs accept only HTTPS with TLS 1.2 or 1.3 [18]. The direct Postgres port is different: by default it allows connections without SSL, and it is open to the internet unless network restrictions are set [18]. Anyone with the connection string (the database address plus password) can connect directly. **What to check:** SSL enforcement, network restrictions, and a strong database password.

### 3.8 Availability

Attackers can send many requests or ask for large, slow queries, or create many fake plans. `organiser_public_name` runs once per feed row. The Vercel route caches the feed for 15 seconds, which takes load off the database. Text and JSON size limits stop very large rows. Supabase shares rate limiting with the customer [19][15]. **What to check:** maximum rows per request, statement timeouts and Auth rate limits.

### 3.9 Backups, logging and auditing

Supabase runs backups, but free-plan backups cannot be downloaded and PITR (Point-in-Time Recovery: restoring to any moment) is a paid extra [21]. There is no app-level audit log of who changed a night. OWASP recommends logging access-control failures and alerting on repeats [1][11]. **What to check:** which plan the project is on and how long logs are kept.

### 3.10 Supply chain and configuration drift

Drift means the live database no longer matches the migration files. One sign already exists: the `rls_auto_enable` helper was created from the dashboard and later tidied up by migration `20261209175636`. Demo scripts in `supabase/demo/` run by hand. The SQL rule tests are also run by hand; the CI (Continuous Integration: automatic checks on every push) pipeline does not touch the database. Libraries `@supabase/supabase-js` and `@supabase/ssr` use `^` ranges, held in place by the lock file.

## 4. Challenges of Securing This Layer

- **RLS default-deny surprises.** Once RLS is on, a table with no policy returns nothing [22]. Developers then "fix" it with a wide policy. Supabase's advisor flags `USING (true)` policies for this reason [20].
- **Rules are invisible in the app code.** Reading the React screens tells you nothing about who can read `night_plans`. The real rules sit in SQL files.
- **SECURITY DEFINER traps.** Functions are callable by everyone by default [23][17]. A helper written to count people can accidentally return names.
- **Views default to owner rights.** Forgetting `security_invoker` silently turns off RLS for that view [24].
- **Grants and policies are two layers.** A table-wide grant cannot be narrowed by revoking one column [25]. Getting both layers right is easy to miss.
- **Drift between environments.** Dashboard edits, hand-run scripts and migrations can disagree. OWASP calls for repeatable hardening across environments [3].
- **Testing needs real roles.** Each rule must be tested as visitor, dancer, organiser and "another organiser" [7][8]. That needs seeded accounts and careful roll-back.
- **AI-generated SQL.** Much of this schema was written with an AI assistant. It can look right and still miss a role or a column. Human review and tests are still needed.
- **Performance against privacy.** Counting per night is fast and useful but can identify people. Thresholds like "under 3" cost features.
- **Shared responsibility.** Supabase runs the servers, encryption and backups. The customer owns RLS, keys and Security Advisor fixes [19]. The split is easy to misunderstand.

## 5. How to Fix The Vulnerabilities

### Key security areas and how they work (OWASP secure coding principles)

1. **Least privilege and deny by default** [7][4]. Start with no access, then grant each role only what it needs. Dance Tonight already revokes all table rights and grants single columns.
2. **Row Level Security on every exposed table** [13]. Each policy names a role (`to authenticated`) and compares the owner column to `(select auth.uid())`.
3. **Safe definer functions** [23][17]. Fixed `search_path = ''`, full schema names, revoke from `public` and `anon`, grant only to roles that need it, and check ownership inside the function.
4. **Invoker views** [24]. Every view in `public` uses `security_invoker = true`.
5. **Privacy-safe counts.** Keep the "under 3" rule. Consider rounding or hiding single-role counts, and applying a threshold to `attendance_total`.
6. **Key hygiene** [10][14]. `service_role` only on trusted servers, never in the browser, rotated if exposed.
7. **Network hardening** [18]. SSL enforcement and network restrictions on the Postgres port.
8. **Storage controls** [9][16]. Type and size limits, random file names, own-folder rules; consider removing photo metadata.
9. **Logging and monitoring** [11]. Watch Auth logs and API errors for repeated failures.

### Checklist for developers and product teams

**Before each change**
- [ ] New table: RLS on, `revoke all` from `anon` and `authenticated`, then column grants.
- [ ] New view: `security_invoker = true`.
- [ ] New function: invoker by default; if definer, `set search_path = ''` and revoke from `public` and `anon`.
- [ ] New column holding personal data: decide who can read it, in writing.
- [ ] All changes as migration files, never only in the dashboard.

**Testing** (the OWASP Web Security Testing Guide gives test steps for each area [12])
- [ ] Run the SQL rule tests in `supabase/tests/` against a test copy after each migration.
- [ ] Test every table as visitor, dancer A, dancer B, organiser A and organiser B [8].
- [ ] Try direct Data API calls with extra filters, columns and embeds.
- [ ] Try the differencing attack on `night_crowd`.
- [ ] Upload a non-image renamed as `.jpg`.

**Platform settings**
- [ ] Run Security Advisor and fix or explain every warning [20].
- [ ] SSL enforcement and network restrictions on.
- [ ] Email confirmation, CAPTCHA and custom SMTP set up before real users [21].
- [ ] Check JWT expiry and Auth rate limits.
- [ ] Confirm backup plan and PITR need.
- [ ] Turn on GitHub secret scanning.

**Product decisions**
- [ ] Is exact "going" count for 1 or 2 people acceptable?
- [ ] Should deleted organisers' photos be removed from Storage?
- [ ] Should error messages shown to users be generic?

---

## References

[1] OWASP. *A01:2021 – Broken Access Control.* OWASP Top 10:2021. https://top10.owasp.org/2021/A01_2021-Broken_Access_Control

[2] OWASP. *A03:2021 – Injection.* OWASP Top 10:2021. https://top10.owasp.org/2021/A03_2021-Injection

[3] OWASP. *A05:2021 – Security Misconfiguration.* OWASP Top 10:2021. https://top10.owasp.org/2021/A05_2021-Security_Misconfiguration

[4] OWASP Cheat Sheet Series. *Database Security Cheat Sheet.* https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html

[5] OWASP Cheat Sheet Series. *SQL Injection Prevention Cheat Sheet.* https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html

[6] OWASP Cheat Sheet Series. *Query Parameterization Cheat Sheet.* https://cheatsheetseries.owasp.org/cheatsheets/Query_Parameterization_Cheat_Sheet.html

[7] OWASP Cheat Sheet Series. *Authorization Cheat Sheet.* https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html

[8] OWASP Cheat Sheet Series. *Insecure Direct Object Reference Prevention Cheat Sheet.* https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html

[9] OWASP Cheat Sheet Series. *File Upload Cheat Sheet.* https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html

[10] OWASP Cheat Sheet Series. *Secrets Management Cheat Sheet.* https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html

[11] OWASP Cheat Sheet Series. *Logging Cheat Sheet.* https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html

[12] OWASP. *Web Security Testing Guide (WSTG) project.* https://owasp.org/www-project-web-security-testing-guide/

[13] Supabase Docs. *Row Level Security.* https://supabase.com/docs/guides/database/postgres/row-level-security

[14] Supabase Docs. *Understanding API keys.* https://supabase.com/docs/guides/api/api-keys

[15] Supabase Docs. *Securing your API.* https://supabase.com/docs/guides/api/securing-your-api

[16] Supabase Docs. *Storage Access Control.* https://supabase.com/docs/guides/storage/security/access-control

[17] Supabase Docs. *Database Functions.* https://supabase.com/docs/guides/database/functions

[18] Supabase Docs. *Platform Security.* https://supabase.com/docs/guides/security/platform-security

[19] Supabase Docs. *Shared Responsibility Model.* https://supabase.com/docs/guides/deployment/shared-responsibility-model

[20] Supabase Docs. *Database Advisors (Security Advisor).* https://supabase.com/docs/guides/database/database-advisors

[21] Supabase Docs. *Production Checklist.* https://supabase.com/docs/guides/deployment/going-into-prod

[22] PostgreSQL Documentation. *Row Security Policies.* https://www.postgresql.org/docs/current/ddl-rowsecurity.html

[23] PostgreSQL Documentation. *CREATE FUNCTION (Writing SECURITY DEFINER Functions Safely).* https://www.postgresql.org/docs/current/sql-createfunction.html

[24] PostgreSQL Documentation. *CREATE VIEW.* https://www.postgresql.org/docs/current/sql-createview.html

[25] PostgreSQL Documentation. *GRANT.* https://www.postgresql.org/docs/current/sql-grant.html

All sources accessed 18 December 2026.
