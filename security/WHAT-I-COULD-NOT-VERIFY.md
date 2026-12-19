# What I couldn’t verify

Dance Tonight · Week 6 · 19 December 2026 staging review

**19 untested · 23 partially verified · 18 local passes · 1 product decision · 1 dashboard pass · 2 confirmed failures**

The 74 application tests and isolated database checks do not establish production security. The [full audit](pentest-report.md) and [evidence log](local-test-output.md) show what ran. The [dashboard review](local-test-output.md#dashboard-review) recorded eight security warnings for follow-up despite zero advisor errors. Keep passwords, tokens and personal data out of any screenshots or reports.

## Who can resolve the remaining work

Each of the 42 incomplete checks has one suggested lead below. The lead identifies the next source of evidence. Several checks may still need more than one kind of review.

| Lead | Checks | Evidence needed |
|---|---:|---|
| Product owner | 3 | Define acceptable confirmation dates, trusted image sources and when photos should be deleted. A written rule gives the functional tests a clear expected result. |
| Staging review | 8 | Use an isolated app and database, synthetic records and a test mailbox. Record ordinary user journeys, error handling, photo metadata and sign-out results without collecting personal data. |
| Configuration review | 10 | Reconcile the deployment and database configuration with versioned, redacted evidence. Confirm which environment each record represents. Record the policy and its effective scope separately. |
| Engineering review | 5 | Compare documented data needs with reviewed return fields, dependency permissions and approved third-party access. Attach a redacted coverage report for repository secret scanning. |
| Independent assessment | 16 | Obtain an independent, authorised assessment for the remaining adversarial questions. Record a result and remediation decision per ID. No live attack testing is included in this package. |

**Separate product decision · DM-08.** Two local events displayed exact totals of one and two without a breakdown. Decide whether visitors should see exact totals below three or a general label. This decision is outside the 42 incomplete checks.

**Hosting.** [Local staging](staging/README.md) is running with its own database and inbox. Both free Supabase slots were occupied. Hosted checks need a separate non-production backend. No production credentials are needed.

**What Codex can do.** Run the local suites again, review redacted platform settings and policy decisions, verify ordinary staging workflows, reconcile evidence and update the package. I cannot conduct credential attacks or offensive vulnerability discovery against the deployed app.

**How to close a row.** Record the ID, environment, date, expected behaviour, observation and a redacted evidence reference. Mark a pass only when all parts of the requirement are verified. Keep failed results open until a retest confirms the fix. The eight Supabase security warnings require individual review even though DB-16 met its zero-error criterion.

## Confirmed issues awaiting a retest

**ST-07 / F-02** — Both public test photos kept GPS metadata. Strip metadata before publication and rerun the photo checks.

**NW-05 / F-01** — GitHub reported Dependabot alerts disabled. No settings were changed. The open item is confirmation that alerts have been enabled and notifications reach the responsible person.

## Submission items still open

- Barbara must write at least two paragraphs each for “What I did” and “What I learned” in the [submission template](../Week%206%20Coding%20Challenge/SUBMISSION.md).
- The [Notion card](https://app.notion.com/p/43a2851d587281289e0ed280522d532a) predates the last local checks. Use the local report for current totals.
- GitHub publication and the submission email are on hold. The email is a draft and its branch links are unpublished.

## Database

| ID | What remains unverified | Evidence so far | Suggested lead |
|---|---|---|---|
| DB-06 | Ownership of newly created events | Not tested | Independent assessment |
| DB-11 | Ownership of newly created plans | Not tested | Independent assessment |
| DB-12 | Plan restrictions for past and unpublished events | Partial — cancelled_plans_test, cancelled only | Staging review |
| DB-13 | Whether privileged functions return only necessary fields | Partial — five functions have expected callers and empty search paths, returned fields not fully assessed | Engineering review |
| DB-18 | Public event fields compared with the approved feed | Not tested | Engineering review |
| DB-19 | Deployed schema and permissions compared with migrations | Partial — nine dashboard entries and 11 local files, schema equivalence unverified | Configuration review |

## Photo storage

| ID | What remains unverified | Evidence so far | Suggested lead |
|---|---|---|---|
| ST-01 | Upload permissions by account type | Not tested | Independent assessment |
| ST-02 | Separation of organisers’ photo folders | Partial — both organisers managed their own distinct folders. Cross-account enforcement unverified | Independent assessment |
| ST-04 | Server-side file content and size validation | Partial — client checks and bucket configuration match, file bytes and hosted enforcement unverified | Independent assessment |
| ST-05 | Hosted enforcement of storage paths | Partial — client-generated names and organiser folder verified, hosted enforcement unverified | Independent assessment |
| ST-06 | Photo cleanup after account or event deletion | Not tested | Product owner |

## Data access

| ID | What remains unverified | Evidence so far | Suggested lead |
|---|---|---|---|
| DS-01 | Deployed browser bundle credential review | Partial — 76 local JavaScript files, CI placeholders | Configuration review |
| DS-02 | Coverage beyond the limited history scan | Partial — 516 Git blobs, limited patterns | Engineering review |
| DS-03 | Data API response boundaries | Not tested | Independent assessment |
| DS-04 | Field minimisation outside the public feed | Partial — Feed projection checked, other queries unverified | Engineering review |
| DS-05 | Parameter handling across data queries | Not tested | Independent assessment |
| DS-06 | Error detail outside the feed route | Partial — Generic feed errors only | Staging review |

## Service and authentication

| ID | What remains unverified | Evidence so far | Suggested lead |
|---|---|---|---|
| SV-02 | Consistent permissions for database functions | Not tested | Independent assessment |
| SV-03 | Login rate limits and consistent error messages | Partial — Simulated 429 and invalid credentials mapped correctly. Hosted limits and message consistency unverified | Independent assessment |
| SV-04 | Hosted recovery expiry, single use and approved destinations | Partial — local Mailpit recovery, callback, password update and fresh sign-in passed. Hosted expiry, single use and enumeration unverified | Staging review |
| SV-05 | Email verification, password policy and redirect settings | Partial — confirmation enabled, leaked-password check off, minimum length unverified | Configuration review |
| SV-06 | Privacy of errors on other screens | Partial — Generic feed and recovery delivery errors checked. Other screens unverified | Staging review |
| SV-07 | Hosted sign-out and cookie settings | Partial — local Chrome sign-out and SDK cookie clearing passed. Hosted revocation and cookie flags unverified | Staging review |

## Business rules

| ID | What remains unverified | Evidence so far | Suggested lead |
|---|---|---|---|
| DM-01 | Organiser-only event publication | Not tested | Independent assessment |
| DM-02 | Valid confirmation timestamps | Partial — normal confirmation recorded current time. Acceptable date range undecided | Product owner |
| DM-04 | Privacy across combined attendance statistics | Not tested | Independent assessment |
| DM-07 | Adult confirmation through the hosted signup flow | Partial — T2, database trigger only | Staging review |
| DM-09 | Privacy of attendance changes over time | Not tested | Independent assessment |

## Browser

| ID | What remains unverified | Evidence so far | Suggested lead |
|---|---|---|---|
| PR-01 | Safe rendering of user-provided content | Partial — English and Spanish flyer names escaped in static markup. Other fields and interactive pages unverified | Independent assessment |
| PR-02 | Link validation across all public URL fields | Partial — Malformed organiser links only | Independent assessment |
| PR-03 | Approved image origins | Not tested | Product owner |
| PR-04 | Production security headers | Not tested | Configuration review |
| PR-05 | Framing restrictions | Not tested | Independent assessment |
| PR-06 | Third-party script integrity and data access | Not tested | Engineering review |
| PR-07 | Deployed login redirects | Partial — Local redirect tests only | Staging review |
| PR-08 | Privacy of browser storage and URLs | Not tested | Staging review |

## Network and hosting

| ID | What remains unverified | Evidence so far | Suggested lead |
|---|---|---|---|
| NW-01 | HTTPS redirects and minimum TLS version | Not tested | Configuration review |
| NW-02 | Vercel preview access and environment separation | Partial — Standard Protection and shared environment scopes observed, target values unverified | Configuration review |
| NW-03 | Database network restrictions and connection configuration | Partial — No credential-bearing PostgreSQL URL matched the limited scan, port unverified | Configuration review |
| NW-06 | Cross-origin access rules for the feed and Supabase | Not tested | Configuration review |
| NW-07 | GraphQL availability and public permissions | Not tested | Configuration review |
| NW-08 | Public key type and API row limits | Partial — 1,000 rows configured, active key type unverified | Configuration review |
