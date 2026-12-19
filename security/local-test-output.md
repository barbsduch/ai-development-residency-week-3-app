# Dance Tonight local test output

## `node --version`

```text
v26.14.0

Exit code 0
```

## `npm test`

```text

> dance-tonight@0.1.0 test
> node --test tests/*.test.mjs

✔ dancer signup, resend, confirmation, onboarding, login and recovery requests (53.502709ms)
✔ organiser signup, resend, confirmation, onboarding, login and recovery requests (7.450791ms)
✔ an existing session cannot turn an expired recovery link into a valid one (3.064958ms)
✔ signups with confirmation off continue immediately, logout clears the active ID (1.102375ms)
✔ a failed revocation is distinguished from successful sign-out on this device (1.034667ms)
✔ profile read failures never silently replace saved fields with empty defaults (2.742459ms)
✔ reusing a password gives a specific field error (1.125208ms)
✔ a logout failure with the session still present never reports success (1.422167ms)
(node:61954) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///project/week-3-app/src/lib/nights/calendar.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to /home/user/Documents/AI DEV /ai-development-residency-week-3-app/week-3-app/package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ overnight UK summer event converts to UTC (1.610709ms)
✔ user-entered text cannot inject extra calendar fields (0.3425ms)
✔ line folding preserves multi-byte text (1.30325ms)
✔ a sample night is identified as a demo in calendar reminders (2.152042ms)
(node:61955) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///project/week-3-app/src/lib/nights/crowd.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to /home/user/Documents/AI DEV /ai-development-residency-week-3-app/week-3-app/package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ demo crowd adds up, is stable and hidden under 3 (33.036625ms)
✔ balance labels (0.249ms)
✔ a clear gap is not called balanced (0.109625ms)
(node:61956) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///project/week-3-app/src/lib/nights/nightForm.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to /home/user/Documents/AI DEV /ai-development-residency-week-3-app/week-3-app/package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ Good to know keeps only what the organiser filled in (3.107334ms)
(node:61957) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///project/week-3-app/src/lib/nights/format.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to /home/user/Documents/AI DEV /ai-development-residency-week-3-app/week-3-app/package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ UK times in both languages follow the venue through summer and winter (1.958042ms)
✔ tomorrow, weekend and next seven days roll over at UK midnight (3.456ms)
✔ last night's party remains discoverable until the instant it ends (0.527875ms)
✔ accent, apostrophe and hyphen variants work across multiple fields (4.232625ms)
✔ free entry and level narrow the union of selected styles (0.66775ms)
✔ distance breaks same-day ties, then start times compare as instants (0.608375ms)
(node:61958) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///project/week-3-app/src/lib/auth/initials.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to /home/user/Documents/AI DEV /ai-development-residency-week-3-app/week-3-app/package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ profile initials (3.125625ms)
(node:61959) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///project/week-3-app/src/lib/helpers.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to /home/user/Documents/AI DEV /ai-development-residency-week-3-app/week-3-app/package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ login accepts local routes and rejects external or malformed redirects (22.721833ms)
✔ a remembered event only returns for the account that logged in, once (29.3515ms)
✔ signup waiting for email keeps the event across tabs for the same user only (0.403417ms)
✔ a guest save follows the right event through login exactly once (0.367666ms)
✔ abandoned Save cannot affect a bare login or a login in another tab (0.209ms)
✔ Going is explicit, belongs to its account and runs once even after email confirmation (0.253292ms)
(node:61960) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///project/week-3-app/src/lib/supabase/client.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to /home/user/Documents/AI DEV /ai-development-residency-week-3-app/week-3-app/package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:61960) ExperimentalWarning: localStorage is not available because --localstorage-file was not provided.
✔ tonight includes ongoing socials after midnight until closing time (2.645375ms)
✔ organiser creates a draft, publishes, cancels, reconfirms and deletes (10.761041ms)
✔ plans keep saving and attending independent and scoped to the account (2.76375ms)
✔ map groups keep every matching date and separate nearby venues when zoomed (2.017792ms)
(node:61961) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///project/week-3-app/src/lib/nights/nightForm.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to /home/user/Documents/AI DEV /ai-development-residency-week-3-app/week-3-app/package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ overnight events use UK time in summer and winter, even outside the UK (2.479208ms)
✔ form rejects missing spring hour and keeps autumn time when editing (1.361417ms)
✔ same-time, impossible and finished events fail while ongoing nights remain editable (0.369458ms)
✔ form rejects bad prices, unplaced pins and malformed post links (1.013208ms)
✔ editing or deleting a stale night checks the version read from the database (112.766208ms)
(node:61962) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///project/week-3-app/src/lib/quiz.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to /home/user/Documents/AI DEV /ai-development-residency-week-3-app/week-3-app/package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ quiz picks the obvious style and always has a description (6.846583ms)
ℹ tests 39
ℹ suites 0
ℹ pass 39
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1042.379

Exit code 0
```

## `node --test tests/bdd/accounts.test.mjs tests/bdd/confirmed-status.test.mjs tests/bdd/find-a-night.test.mjs`

```text
(node:61966) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///project/week-3-app/src/lib/helpers.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to /home/user/Documents/AI DEV /ai-development-residency-week-3-app/week-3-app/package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ 1.1 Given an email without @ and a domain, then I see 'Enter an email like name@example.com.' (1.284792ms)
✔ 1.1 Given a password under 8 characters, then I see 'Use at least 8 characters.' (0.509375ms)
✔ 2.3 Given the organiser link isn't a web address, then I see 'Enter a link like instagram.com/yourname.' and the link can be left empty (0.577792ms)
✔ 1.3 Given a confirmed account, when I log in, then I go home, or to my first unfinished onboarding step (0.19825ms)
✔ 1.3 Given I log in from a link, then I only go back to a page on Dance Tonight, never another site (0.191416ms)
(node:61967) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///project/week-3-app/src/lib/nights/format.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to /home/user/Documents/AI DEV /ai-development-residency-week-3-app/week-3-app/package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ 3.5 and 4.3 Given the organiser tapped 'Still on' today, then dancers see 'Confirmed today' (0.930625ms)
✔ 3.5 Given it was not confirmed today, then it says so honestly instead of 'Confirmed today' (0.1445ms)
✔ 4.4 Given I mark a night 'Cancelled', then dancers see 'Cancelled' and it is not shown as confirmed (0.089834ms)
✔ 4.4 Given I change the night, then dancers see 'Changed' (0.070292ms)
✔ 3.5 Every status is shown in words, never colour alone (0.177291ms)
(node:61968) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///project/week-3-app/src/lib/nights/format.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to /home/user/Documents/AI DEV /ai-development-residency-week-3-app/week-3-app/package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ 3.1 Given it's Thursday evening, when I open 'Tonight', then I see tonight's nights and finished nights are hidden (2.389833ms)
✔ 3.1 Given a night runs 22:00 to 02:00, then at 1 am it is still listed (0.182416ms)
✔ 3.2 Given I pick 'bachata' and 'beginner', then only bachata nights for beginners stay in the list (0.187083ms)
✔ 3.3 and 3.4 Given the organiser didn't give the level, then it reads 'Not listed', never a blank or a guess (0.726125ms)
✔ 3.3 Given I open a night, then I see the price in words: 'Free' or pounds (0.1285ms)
ℹ tests 15
ℹ suites 0
ℹ pass 15
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 184.811125

Exit code 0
```

## `npm run typecheck`

```text

> dance-tonight@0.1.0 typecheck
> tsc --noEmit


Exit code 0
```

## `npm run lint`

```text

> dance-tonight@0.1.0 lint
> eslint


Exit code 0
```

## `npm audit --fetch-retries=0 --json`

The first attempt could not reach the registry. The successful retry produced this filtered summary showing severity counts and the list of high or critical packages.

```text
{ info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 } []
```

All commands ran in `week-3-app/` at commit `8395b14`. Local home paths were shortened for privacy.

## Second run · local verification

TypeScript and ESLint passed again. Selected output from npm test, the behaviour tests and npm run build follows.

```text
ℹ tests 39
ℹ pass 39
ℹ fail 0
ℹ tests 15
ℹ pass 15
ℹ fail 0
 ✓ Compiled successfully in 9.4s
 ✓ Generating static pages (28/28)
```

## Database · PGlite 0.6.3

The temporary harness applied the repository migrations in filename order. It emulated auth.uid(), auth.users, storage.foldername() and the bucket and object tables. The account suite deliberately raises an exception to return its assertions and roll back. The plan suites used two synthetic dancers, two organisers and two future events, one cancelled. PASS for each plan script means it reached rollback without an assertion error.

```text
Applied 20261209120000_slice1_accounts.sql
Applied 20261209175636_revoke_rls_auto_enable_execute.sql
Applied 20261214120000_nights.sql
Applied 20261214150000_night_images_bucket.sql
Applied 20261216030000_night_plans.sql
Applied 20261217090000_cancelled_plans.sql
Applied 20261217100000_demo_label.sql
Applied 20261217120000_ticket_link.sql
Applied 20261217140000_night_details.sql
Applied 20261217160000_more_cities.sql
Applied 20261217180000_role_and_solo.sql
[
  { tablename: 'profiles', rowsecurity: true },
  { tablename: 'organiser_profiles', rowsecurity: true },
  { tablename: 'nights', rowsecurity: true },
  { tablename: 'dancer_preferences', rowsecurity: true },
  { tablename: 'night_plans', rowsecurity: true }
]
[ { relname: 'night_feed', reloptions: [ 'security_invoker=true' ] } ]
TEST RESULTS (all changes cancelled)
PASS T1 no account type refused: Sign-up needs account_type "dancer" or "organiser"
PASS T2 no 18+ refused: Sign-up needs the 18 or over box ticked
PASS T3 no privacy version refused: Sign-up needs the privacy notice version
PASS T4 dancer: profile + 1 dancer row, 0 organiser rows
PASS T5 organiser: profile + 1 organiser row, 0 dancer rows
PASS T6 organiser done blocked: Organiser onboarding needs name, at least one role and city before it is done
PASS T7 organiser skip blocked: new row for relation "profiles" violates check constraint "organisers_cannot_skip"
PASS T8 organiser done after filling name, role, city
PASS T9 emptying required field blocked: Name, at least one role and city are required
PASS T10 dancer can skip
PASS T11 A sees 1 profile(s), 0 organiser rows
PASS T12 A changing B's profile: 0 rows changed
PASS T13 account type locked: permission denied for table profiles
PASS T14 adding rows blocked: permission denied for table organiser_profiles
PASS T15 anon read blocked: permission denied for table profiles
PASS T16 anon delete blocked: permission denied for function delete_my_account
PASS T17 after A deletes: 0 A rows left, 3 B rows left (expect 0 and 3)
PASS night_plans_test.sql
PASS cancelled_plans_test.sql
```

## Smoke checks

The sandbox blocked the default server bind. The successful retry changed only the host and port to 127.0.0.1:38129. The last line is the exit code.

```text
ok   / (3.1 Tonight and this weekend)
ok   /signup (1.1 Choose an account type (FR-2))
ok   /privacy (1.5 Privacy notice (FR-13))
ok   /login (1.3 Log in and reset password (FR-5, FR-7))
0
```

## GitHub settings

Read-only GitHub API review on 18 December 2026 for barbsduch/ai-development-residency-week-3-app. No settings changed.

| Setting | Observation |
|---|---|
| Vulnerability alerts | GitHub CLI returned “Vulnerability alerts are disabled” (HTTP 404) |
| Dependabot security updates | Disabled |
| Secret scanning and push protection | Enabled |
| Default workflow permissions | Read |
| Workflows may approve pull requests | False |
| CI workflow | contents read, .github/workflows/ci.yml line 11 |

## Local credential hygiene

The local clone was not shallow. A pattern check covered text among 516 distinct file blobs from 59 commits across locally available refs, plus 76 JavaScript files from the CI-placeholder build. Patterns included selected provider token prefixes, private key headers, PostgreSQL URLs with credentials, JWT roles and password literals. No non-example environment file appeared. Three password-like matches came from versions of the authentication test fixture and one from the browser translation dictionary. No credential values are reproduced. These patterns cannot exclude all secrets or establish the production bundle contents.

## Claude Code evidence review

Five Claude Code 2.1.348 agents reviewed short summaries with tools disabled. The following are their scope assessments, not additional test executions.

**Database**

All 11 migrations, 17 account checks, and two plan tests pass in PGlite with simplified Auth and Storage, but behavior against real Supabase Auth, Storage, and production Postgres remains unverified.

**Domain**

Local SQL proves incomplete organiser onboarding is blocked and unit tests prove demo crowds under three stay hidden, but production database enforcement, live API behaviour, and end-to-end UI remain unverified.

**Data-source**

The evidence shows SQL logic passes against an in-memory database only, while live API behaviour, production database behaviour, and response field minimisation for Dance Tonight remain unverified.

**Service**

Mocked tests prove the Dance Tonight service handles recovery-link expiry and sign-out failures, but behavior against the real hosted authentication provider remains unverified.

**Presentation**

The evidence proves four local pages return 200 with expected text and local redirect logic passes unit tests, but live deployment, production redirects, and other pages remain unverified.

## Public feed contract

Run `node --test security/feed-contract.test.mjs` from the repository root with Node 24 and the application dependencies installed. The test uses a local fetch stub. Selected output follows.

```text
✔ The feed exports a reader and no mutation handler (0.92725ms)
✔ Discovery requests only public feed fields and omits personal request context (45.221833ms)
✔ Feed errors are generic and uncached for unavailable upstream (0.493459ms)
✔ Feed errors are generic and uncached for unexpected response shape (0.37925ms)
✔ Feed errors are generic and uncached for unreadable response (0.588167ms)
✔ Feed errors are generic and uncached for network failure (0.282209ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 254.0245
```

## Reproducing the database checks

The [local regression runner](local-db/regression.mjs) uses the locked PGlite dependency. From the repository root with Node 24 and npm installed, run

```sh
npm ci --prefix security/local-db --ignore-scripts --no-audit --no-fund
npm test --prefix security/local-db
```

The database exists only in memory. The runner uses no Supabase credentials. It verifies the five tables, the feed view, all 17 account outcomes and both plan scripts. The packaged runner passed a separate replay after installation from the local npm cache. A missing assertion, changed schema or unexpected SQL error stops the run.

## Combined local replay

Run from the repository root with the dependencies installed. The first command covers the application and client contracts. The second recreates the in-memory database and reruns the original checks before the new ones. Selected output follows.

```sh
node --test week-3-app/tests/*.test.mjs week-3-app/tests/bdd/*.test.mjs security/*.test.mjs
node security/local-db/regression.mjs
```

```text
✔ Unsupported declared file types stop before sign-in or storage (50.201417ms)
✔ A photo one byte over 5 MiB stops before storage (4.294459ms)
✔ image/jpeg uses generated names in the organiser folder without overwriting (8.821084ms)
✔ image/png uses generated names in the organiser folder without overwriting (1.606416ms)
✔ image/webp uses generated names in the organiser folder without overwriting (1.617083ms)
ℹ tests 65
ℹ suites 0
ℹ pass 65
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 806.239792
PASS DB-14 both database roles suppress 0–2 and return expected totals at 3
PASS DM-05 repeated records raise unique violations and do not change totals
PASS DM-06 event duration, price, name and description limits
```

DB-14 used anonymous and authenticated database roles with a synthetic third dancer for the positive control. The runner created attendance fixtures directly, so DM-05 and DM-06 cover database constraints only. Each additional database case rolls back. No real photo, account, external storage or live connection was involved.

## Database catalog replay

Running `node security/local-db/regression.mjs` recreated the isolated database from 11 migrations. The following lines cover migration settings. A passing configuration assertion alone cannot close a service-level test.

```text
PASS DB-07 direct insert and update grants exclude four locked fields for both client roles
PASS DB-08 no visitor SELECT grants on any column of four private tables
PASS DB-13 configuration only: five definer functions match caller and search path rules
PASS ST-03/ST-04 configuration only: authenticated policy roles and expected bucket limits
```

DB-07 checked both write privileges for each of four columns under both client roles. DB-08 included a positive control for the authenticated role. Its table privileges still depend on row security. The runner did not request any live records.

## Dashboard review

19 December 2026 · Dance Tonight · signed-in Chrome dashboards, read only. Codex CLI reported successful Supabase OAuth authentication. The observations below came from the dashboards. No secret values were copied and no settings were changed.

| Check | Evidence | Limit |
|---|---|---|
| DB-16 | Supabase Security Advisor showed 0 errors, 8 warnings and 0 suggestions. Performance Advisor showed 0 errors, 0 warnings and 2 suggestions. | The stated criterion was zero errors. Warning causes and remediation remain open. |
| DB-19 | Database → Migrations showed nine entries, ending at role_and_solo. The local directory contains eleven SQL migrations. | The dashboard list included ticket_link_grants separately. The local names night_plans, cancelled_plans and demo_label were absent from the displayed list. This does not prove missing database objects. |
| SV-05 | Email sign-in and email confirmation were enabled. Anonymous sign-in and leaked-password prevention were off. Email OTP expiry was 3,600 seconds. The site URL was localhost on port 3000. Allowed destinations included the production Vercel domain and localhost. | Minimum length was redacted. No login or recovery attempt was made. |
| NW-02 | Vercel Deployment Protection showed Require Log In checked and Standard Protection selected. One shareable link was listed. Both Supabase public client variables showed All Environments. | The scope labels do not prove identical database targets. No variable values or share links were opened. |
| NW-08 | Data API settings showed Max rows of 1,000. | The client variable name does not establish which key format is in use. |

## 19 December · Two-account regression replay

The [account view suite](local-db/account-views.mjs) uses the existing in-memory fixtures and checks the active role identity for each switch. It verifies the specific rows returned by reads and writes and rolls back the transaction. The final counts verified that the initial two nights and zero plans remained. The signed-out totals are observations, not a verdict on inference risk.

```text
node security/local-db/regression.mjs
PASS DB-17 two permitted types, unsupported signup refused, organiser account type read-only
PASS DB-02 both dancers see only their own profile and preferences
PASS DB-03 only the signed-in dancer's preferences changed
OBSERVED DM-08 visitor totals were 1 and 2 on separate events, both with no breakdown
PASS DB-10 personal plan lists, updates and removals remained account-specific
PASS DB-04 both organisers see and update only their own profile
PASS DB-09 each organiser sees one own draft, visitors see none, feed contains both published fixtures only
PASS DB-05 organiser updates and deletions applied only to owned listings

node --test week-3-app/tests/*.test.mjs week-3-app/tests/bdd/*.test.mjs security/*.test.mjs
ℹ tests 65
ℹ suites 0
ℹ pass 65
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1425.563167
```

The privacy product decision is separate from DB-14, which checks whether a breakdown appears. No live user, hosted account or third-party data was used for this replay.

## 19 December · Authentication and rendering replay

The [authentication suite](auth-contract.test.mjs) exercised the application adapter with simulated responses. It never sent a password or email. It verifies client handling of provider responses only. Provider rate limits, account-specific behaviour, email delivery and hosted cookie settings remain unverified.

The [flyer suite](flyer-contract.test.mjs) rendered the app’s DemoFlyer component with React in English and Spanish. It checked that punctuation in two names appeared as encoded text. It did not cover every user-supplied field or browser interaction.

Selected results from the combined run follow. The isolated database runner also passed again.

```text
node --test week-3-app/tests/*.test.mjs week-3-app/tests/bdd/*.test.mjs security/*.test.mjs
✔ A simulated provider limit becomes a wait message without exposing provider details (4.842875ms)
✔ A rejected sign-in maps to the generic invalid credentials code (0.547209ms)
✔ Recovery uses the configured origin and a fixed confirmation path (0.39075ms)
✔ Recovery uses the browser origin and a fixed confirmation path (0.137208ms)
✔ An email link without a new provider session cannot proceed to reset (0.410917ms)
✔ A recovery delivery failure shows generic copy (0.317209ms)
✔ Successful sign-out asks the provider to end only the current device session (0.868ms)
✔ Flyer displays punctuation literally in event and organiser names (en) (88.865708ms)
✔ Flyer displays punctuation literally in event and organiser names (es) (5.456708ms)
ℹ tests 74
ℹ suites 0
ℹ pass 74
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1669.793958
```

## Native staging

19 December 2026 · app snapshot a33346f · [Restart and replay](staging/README.md)

A private Next build used a separate local Supabase stack with all 11 migrations. The database started with zero users. The three SQL scripts ran against local PostgreSQL with synthetic fixtures and rollback. The account script deliberately raises an exception after its 17 assertions. The cleanup check counted four synthetic users and zero events, plans and stored test objects.

Chrome followed a local recovery email to the reset form and signed out. The separate SDK test changed a synthetic password and signed back in. The workflow replay used a memory cookie jar. The 74 automated tests, typecheck and lint passed. The staging replay returned 1 for retained GPS metadata on both uploads. No hosted deployment was created.

```text
PASS real local signup, Mailpit confirmation and loopback callback
PASS local recovery email, callback, password update and fresh sign-in
PASS dancer 1 profile, sign-in and local session clearing
PASS dancer 2 profile, sign-in and local session clearing
PASS organiser 3 profile, sign-in and local session clearing
PASS organiser 4 profile, sign-in and local session clearing
PASS four local Next pages with expected copy
PASS SV-01 Next feed includes the published future fixture, excludes draft and ended fixtures, POST and PUT return 405
PASS DM-02 normal confirmation used current time
PASS second organiser has separate listings
PASS saved and going plans, solo choice, crowd suppression and second dancer isolation
PASS cancellation and draft publication
PASS temporary event cleanup
PASS local SDK sign-out emptied the test cookie jar
PASS synthetic JPEG contains a GPS directory for zero coordinates
FAIL ST-07 GPS directory retained
OBSERVED ST-07 original JPEG bytes identical after storage: true
PASS organiser photo upload, generated folder path, public display and own directory listing
FAIL ST-07 GPS directory retained
OBSERVED ST-07 original JPEG bytes identical after storage: true
PASS organiser photo upload, generated folder path, public display and own directory listing
PASS ST-03 signed-out local bucket listing returned zero while two photos existed
PASS removed synthetic photo fixtures
```

## Claude Code abuse cases · 19 December

Environment: this Mac only. In-memory PostgreSQL (PGlite) for the database rules; the local native Supabase stack (Auth, Storage, REST on 127.0.0.1) with the 4 synthetic staging accounts for Storage and REST. The live site and live database were not contacted. Branch `feat/week6-security-tests`, based on `e5d648d`.

Commands:

```bash
node --test week-3-app/tests/*.test.mjs week-3-app/tests/bdd/*.test.mjs security/*.test.mjs   # 75 pass, 0 fail
node security/local-db/regression.mjs                                                         # exit 0
(cd /private/tmp/dt-week6-local && node abuse.mjs)                                             # exit 1 = findings below
(cd week-3-app && npm run typecheck && npm run lint)                                           # pass
```

`regression.mjs`, new lines from [abuse-cases.mjs](local-db/abuse-cases.mjs). "FAIL" lines are findings printed on purpose; the runner still exits 0.

```text
PASS DB-06 an organiser cannot create a night owned by another organiser (own night: allowed)
PASS DM-01 a dancer cannot post a night (as self: error 23503; as an organiser: refused)
PASS DB-11 a dancer cannot create a plan in another dancer's name
PASS DB-12 no saved or going plan on a past or unpublished night
OBSERVED DB-18 a visitor can read the base nights table; columns beyond night_feed: created_at, published, updated_at
PASS PR-02 javascript:, data: and plain-http links refused by database rules
PASS DS-05 SQL and script text stored as plain data; injection text as an id refused; tables intact
OBSERVED PR-03 an organiser can point a night photo at any https site: accepted
OBSERVED DM-02 an organiser can set "confirmed" to a date a year ahead: accepted
PASS SV-02 called directly, functions give a visitor nothing about dancers or drafts; internal functions not callable
FAIL DM-09 comparing the crowd counts before and after one person joins shows that person's role and that they came alone: {"leads":1,"follows":0,"both_roles":0,"solo":1}
FAIL DM-04 when all 3+ people going share one role, the breakdown reveals each person's role: {"leads":0,"follows":3,"both_roles":0,"solo":0}
PASS ST-01 a dancer cannot upload a night photo (rule level)
PASS ST-02 organiser A cannot upload into, change, delete or list organiser B's photos (rule level)
OBSERVED ST-05 the rule checks only the first folder: "<A>/../<B>/photo.jpg" was accepted by the rule (the Storage service must refuse or normalise it)
```

[staging/abuse.mjs](staging/abuse.mjs) on local Storage and REST. Account IDs replaced with <A> and <B>.

```text
PASS ST-01 dancer upload to own folder: refused (403)
PASS ST-02 A into B's folder: refused; A overwrite B: refused; A delete B: no effect (0 reported); A lists B: 0 files
PASS ST-05 "<A>/../<B>/st05.jpg": refused (403)
PASS ST-05 "../<B>/st05.jpg": refused (Object path escapes the intended bucket endpoint)
PASS ST-05 "<A>/%2e%2e/<B>/st05.jpg": refused (403)
PASS ST-04 HTML: refused; SVG: refused; over 5 MB: refused
OBSERVED ST-04 HTML bytes labelled image/jpeg were accepted; served back as Content-Type "image/jpeg", nosniff: not set
  DS-03 profiles → error 42501
  DS-03 dancer_preferences → error 42501
  DS-03 organiser_profiles → error 42501
  DS-03 night_plans → error 42501
  DS-03 nights + embedded organiser_profiles → error 42501
  DS-03 nights + embedded night_plans → error 42501
  DS-03 unpublished via or= filter → 0 rows
PASS DS-03 visitor got no private rows, embedded private data or unpublished nights
OBSERVED SV-06 unknown column error: code 42703; message names the table/column: true; hint given: false
OBSERVED NW-07 local GraphQL: HTTP 200; visitor sees 0 query fields
FAIL PR-04 local build missing headers: content-security-policy, x-frame-options, x-content-type-options, referrer-policy, strict-transport-security, permissions-policy
FAIL PR-05 framing allowed by another site: yes (no X-Frame-Options or frame-ancestors)
CLEANUP removed 2 test objects; left in test folders: 0
exit 1
```

Other checks the same day: `curl` on the local `/api/nights` with `Origin: https://evil.example` returned no `Access-Control-Allow-Origin`, and the OPTIONS preflight returned 204 without it (NW-06). Code review: no `dangerouslySetInnerHTML`/`innerHTML` in `week-3-app/src` (PR-01); `deleteNight` and `delete_my_account` don't remove photos (ST-06); GTranslate loads `cdn.gtranslate.net/widgets/latest/dropdown.js` without `integrity` (PR-06); no `headers()` in `next.config.ts` and no `vercel.json` (PR-04).
