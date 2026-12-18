# Dance Tonight · Week 6 test results

18 December 2026 · feat/week6-security · Application baseline 8395b14, additional tests after d7501cb

**9 local passes · 1 failed · 20 partial · 34 untested** across the [64 planned checks](pentest-report.md#5-audit-table-the-test-plan). These counts refer to audit requirements. A single requirement may need several automated tests and a hosted configuration review.

## Results by level

The levels below give the review order. The checks ran in more than one batch.

| Level | Local pass | Failed | Partial | Untested |
|---|---|---|---|---|
| 1. Dependencies and workflow | NW-04 | NW-05 | — | — |
| 2. Database and storage | DB-01, DB-07, DB-08, DB-14, DB-15 | — | DB-02, DB-10, DB-12, DB-13, DB-17, ST-03, ST-04, ST-05 | DB-03, DB-04, DB-05, DB-06, DB-09, DB-11, DB-16, DB-18, DB-19, ST-01, ST-02, ST-06, ST-07 |
| 3. Data access and business rules | DM-03, DM-05, DM-06 | — | DS-01, DS-02, DS-04, DS-06, DM-07 | DS-03, DS-05, DM-01, DM-02, DM-04, DM-08, DM-09 |
| 4. Service and browser | — | — | SV-01, SV-04, SV-06, SV-07, PR-02, PR-07 | SV-02, SV-03, SV-05, PR-01, PR-03, PR-04, PR-05, PR-06, PR-08 |
| 5. Hosting and network | — | — | NW-03 | NW-01, NW-02, NW-06, NW-07, NW-08 |

## What ran

- **GitHub.** NW-05 failed because Dependabot alerts were disabled. Secret scanning and push protection were enabled. See F-01 in the report.
- **Data source.** Limited checks covered 516 Git blobs and 76 local JavaScript files. The local build had placeholder configuration. The deployed bundle remains unverified.

- **Dependencies and quality.** The earlier npm audit returned zero advisories. TypeScript, ESLint and the production build passed. Node emitted module-format and localStorage warnings.
- **Database.** All 11 migrations applied in memory. All 17 account assertions passed. Both plan scripts passed, including the check that cancelled events cannot be saved or joined. The five public tables enabled row security. The feed view uses the caller’s permissions.
- **Application.** All 39 unit tests, 15 behaviour tests, six [feed tests](feed-contract.test.mjs) and five [photo tests](photo-contract.test.mjs) passed. The demo crowd display test does not establish database privacy. Authentication tests used fixtures.
- **Public pages.** Home, signup, privacy and login returned HTTP 200 with the expected text on loopback. The build used CI placeholder settings.

## What the additional feed checks cover

The handler requested events whose end time was still ahead, including ongoing events. A fixture confirmed that only the public API key header was forwarded and four failure scenarios returned a generic, uncached 503 response. The fixture does not exercise Supabase publication rules, the deployed route or other screens.

## Attendance, event details and photos

The [attendance checks](local-db/attendance.mjs) verified that the local database hides role and solo details below three attendees and returns the expected breakdown at three. A repeated attendance record did not increase the total. This result covers the breakdown only. It does not establish privacy across multiple observations or settle the product decision about exact totals.

The [event checks](local-db/event-validation.mjs) accepted a free event at the text limits and rejected invalid duration, negative price and overlong names and descriptions. These checks exercise constraints independently of account permissions.

The photo helper accepted the three supported declared image types at 5 MiB and rejected an oversized fixture and a text file. It used a different generated name for each upload. Hosted storage, file contents, GPS metadata and cleanup remain unverified.

## Database permissions

The [permissions regression](local-db/permissions.mjs) reads the in-memory PostgreSQL catalog. Both client roles lack direct write grants for all four system fields. Visitors have no direct read grants on the four private tables. The runner also checked the expected callers and fixed search paths of five privileged functions. This does not verify every value those functions return.

The local photo bucket configuration allows JPEG, PNG and WebP up to 5 MiB. The migration defines an authenticated listing policy. The fixture does not implement hosted Storage enforcement, so the corresponding checks remain partial.

## Limits

The database used PGlite 0.6.3 with simplified Auth and Storage objects and synthetic records. It did not run Supabase Auth, the Storage service or the REST gateway. No live credentials were used. Hosted settings require separate evidence. No production security verdict follows from this run.

[Command output and database evidence](local-test-output.md)
