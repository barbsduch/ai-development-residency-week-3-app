# What I couldn’t verify

Dance Tonight · Week 6 · 19 December 2026 staging review

**Updated 19 December: 1 untested · 19 partial · 6 observed (need a decision) · 6 failed · 31 local passes · 1 dashboard pass.** Rows that now pass were removed from the tables below; see the [audit table](pentest-report.md#5-audit-table-the-test-plan) for every row.

The 75 application tests and isolated database checks do not establish production security. The [full audit](pentest-report.md) and [evidence log](local-test-output.md) show what ran. The [dashboard review](local-test-output.md#dashboard-review) recorded eight security warnings for follow-up despite zero advisor errors. Keep passwords, tokens and personal data out of any screenshots or reports.

## Who can resolve the remaining work

The lead column in each table below still names the next source of evidence. On 19 December Claude Code closed 13 rows that had been left for "independent assessment" by testing them on local copies (in-memory database and local Supabase). What's left needs a hosted check, a configuration review or a product decision.

**Separate product decision · DM-08.** Two local events displayed exact totals of one and two without a breakdown. Decide whether visitors should see exact totals below three or a general label. Decide it together with F-04 (DM-04, DM-09).

**Hosting.** [Local staging](staging/README.md) is running with its own database and inbox. Both free Supabase slots were occupied. Hosted checks need a separate non-production backend. No production credentials are needed.

**What Codex can do.** Run the local suites again, review redacted platform settings and policy decisions, verify ordinary staging workflows, reconcile evidence and update the package. I cannot conduct credential attacks or offensive vulnerability discovery against the deployed app.

**How to close a row.** Record the ID, environment, date, expected behaviour, observation and a redacted evidence reference. Mark a pass only when all parts of the requirement are verified. Keep failed results open until a retest confirms the fix. The eight Supabase security warnings require individual review even though DB-16 met its zero-error criterion.

## Confirmed issues awaiting a retest

**PR-04, PR-05 / F-03** — Fixed in pull request #21 (19 Dec): security headers now on every page. Now pass on the local build. The live site was not re-checked here.

**DM-04, DM-09 / F-04** — The crowd breakdown can reveal one known person's role. Decide together with DM-08.

**ST-06 / F-06, PR-06 / F-05** — Photos stay online after deletion; translate widget unpinned. Low.


**ST-07 / F-02** — Both public test photos kept GPS metadata. Strip metadata before publication and rerun the photo checks.

**NW-05 / F-01** — GitHub reported Dependabot alerts disabled. No settings were changed. The open item is confirmation that alerts have been enabled and notifications reach the responsible person.

## Submission items still open

- Barbara must write at least two paragraphs each for “What I did” and “What I learned” in the [submission template](../Week%206%20Coding%20Challenge/SUBMISSION.md).
- The [Notion card](https://app.notion.com/p/43a2851d587281289e0ed280522d532a) predates the last local checks. Use the local report for current totals.
- GitHub publication and the submission email are on hold.

## Database

| ID | What remains unverified | Evidence so far | Suggested lead |
|---|---|---|---|
| DB-13 | Whether privileged functions return only necessary fields | Partial — five functions have expected callers and empty search paths, returned fields not fully assessed | Engineering review |
| DB-18 | Public event fields compared with the approved feed | Observed (19 Dec) — visitors read published rows of the base table; extra columns beyond the feed: created_at, published, updated_at. Low, no personal data | Engineering review |
| DB-19 | Deployed schema and permissions compared with migrations | Partial — nine dashboard entries and 11 local files, schema equivalence unverified | Configuration review |

## Photo storage

| ID | What remains unverified | Evidence so far | Suggested lead |
|---|---|---|---|
| ST-04 | Server-side file content and size validation | Partial (19 Dec) — local Storage refused HTML, SVG and over-5 MB files; HTML bytes labelled image/jpeg were accepted and served as image/jpeg without nosniff. Hosted unverified | Independent assessment |
| ST-06 | Photo cleanup after account or event deletion | Observed (19 Dec, code review) — deleteNight and delete_my_account never remove photos; files stay public at their URL after a night or account is deleted (F-06, Low) | Product owner |

## Data access

| ID | What remains unverified | Evidence so far | Suggested lead |
|---|---|---|---|
| DS-01 | Deployed browser bundle credential review | Partial — 76 local JavaScript files, CI placeholders | Configuration review |
| DS-02 | Coverage beyond the limited history scan | Partial — 516 Git blobs, limited patterns | Engineering review |
| DS-04 | Field minimisation outside the public feed | Partial — Feed projection checked, other queries unverified | Engineering review |
| DS-06 | Error detail outside the feed route | Partial — Generic feed errors only | Staging review |

## Service and authentication

| ID | What remains unverified | Evidence so far | Suggested lead |
|---|---|---|---|
| SV-03 | Login rate limits and consistent error messages | Partial — Simulated 429 and invalid credentials mapped correctly. Hosted limits and message consistency unverified | Independent assessment |
| SV-04 | Hosted recovery expiry, single use and approved destinations | Partial — local Mailpit recovery, callback, password update and fresh sign-in passed. Hosted expiry, single use and enumeration unverified | Staging review |
| SV-05 | Email verification, password policy and redirect settings | Partial — confirmation enabled, leaked-password check off, minimum length unverified | Configuration review |
| SV-06 | Privacy of errors on other screens | Partial — generic feed and recovery errors checked. 19 Dec: local REST errors name the missing column (code 42703); organiser.ts passes error.message on. Other screens unverified | Staging review |
| SV-07 | Hosted sign-out and cookie settings | Partial — local Chrome sign-out and SDK cookie clearing passed. Hosted revocation and cookie flags unverified | Staging review |

## Business rules

| ID | What remains unverified | Evidence so far | Suggested lead |
|---|---|---|---|
| DM-02 | Valid confirmation timestamps | Observed (19 Dec) — an organiser can set "confirmed" a year ahead on their own night. Acceptable range is a product decision | Product owner |
| DM-04 | Privacy across combined attendance statistics | Fail (19 Dec) — when all 3+ people going share one role, the breakdown shows each person's role (F-04, Low) | Independent assessment |
| DM-07 | Adult confirmation through the hosted signup flow | Partial — T2, database trigger only | Staging review |
| DM-09 | Privacy of attendance changes over time | Fail (19 Dec) — counts before and after one known person joins reveal their role and that they came alone (F-04, Low) | Independent assessment |

## Browser

| ID | What remains unverified | Evidence so far | Suggested lead |
|---|---|---|---|
| PR-03 | Approved image origins | Observed (19 Dec) — an organiser can set image_url to any https site (possible tracking pixel). Product decision | Product owner |
| PR-04 | Production security headers | Fail (19 Dec) — no security headers in next.config.ts and none on the local build: CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy (F-03). Hosted not re-checked. **Fixed 19 Dec (PR #21), now Pass on the local build** | Configuration review |
| PR-05 | Framing restrictions | Fail (19 Dec) — no X-Frame-Options or frame-ancestors, so another site can frame the app (F-03). **Fixed 19 Dec (PR #21), now Pass on the local build** | Independent assessment |
| PR-06 | Third-party script integrity and data access | Observed (19 Dec, code review) — GTranslate loads only after the visitor opts in, from cdn.gtranslate.net/latest with no integrity check; once loaded it can read the page and the session cookie (F-05, Low) | Engineering review |
| PR-08 | Privacy of browser storage and URLs | Partial (19 Dec, code review) — browser storage holds language, a counter, a flash message and the pending sign-up email (sessionStorage); the Supabase session is in a cookie scripts can read. Hosted cookie flags unverified | Staging review |

## Network and hosting

| ID | What remains unverified | Evidence so far | Suggested lead |
|---|---|---|---|
| NW-01 | HTTPS redirects and minimum TLS version | Not tested | Configuration review |
| NW-02 | Vercel preview access and environment separation | Partial — Standard Protection and shared environment scopes observed, target values unverified | Configuration review |
| NW-03 | Database network restrictions and connection configuration | Partial — No credential-bearing PostgreSQL URL matched the limited scan, port unverified | Configuration review |
| NW-06 | Cross-origin access rules for the feed and Supabase | Partial (19 Dec) — local /api/nights sends no Access-Control-Allow-Origin, so other sites cannot read it or send cross-site POSTs. Supabase allows any origin by design (protected by key and RLS). Hosted unverified | Configuration review |
| NW-07 | GraphQL availability and public permissions | Partial (19 Dec) — local GraphQL answered but showed a visitor 0 query fields. Hosted setting unverified | Configuration review |
| NW-08 | Public key type and API row limits | Partial — 1,000 rows configured, active key type unverified | Configuration review |
