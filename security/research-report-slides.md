# Database security · speaker notes

[Open the slides](research-report-slides.pdf) · [Research and references](research-report-database-layer.md)

## 1. Database security

People can browse public events while keeping their own attendance plans private.

Barbara Duchnowska   /   Week 6 research

**Speaker notes**

A dancer can share a venue with friends without sharing their own plans. Separate the public event from the private decision to attend.

## 2. Where do the rules apply?

The browser sends a request over HTTPS. Supabase verifies the session and passes the user’s identity to PostgreSQL.

PostgreSQL checks table permissions and row policies before returning data.

**Speaker notes**

The browser calls the data API. PostgreSQL evaluates the role and the permissions for the requested records. The Vercel feed is a separate public route.

## 3. Who can read a plan?

A visitor can browse published nights. A dancer can manage their own plans. An organiser can edit events they own.

Keep privileged service keys on the server. They can bypass row security.

**Speaker notes**

A public client key identifies the application. A signed session identifies the user. Privileged server credentials must stay outside the browser.

## 4. A private plan needs two checks

When someone saves an event, the database checks that the plan belongs to them. When they return, it limits the list to their own rows.

Test both actions with two accounts. A successful save alone tells us little about privacy.

**Speaker notes**

Distinguish permission to insert a record from permission to see it later. The local plan script checks that a different account cannot see the first account’s plan.

## 5. A flyer can reveal its location

An uploaded photo may carry GPS coordinates. Publishing the original can expose where someone took it.

Check the file contents, remove location metadata and publish only the processed image.

**Speaker notes**

The flyer example illustrates a risk. This review did not measure the metadata on hosted images.

## 6. All 17 account checks passed

The local database rejected incomplete organiser profiles. When one test account was deleted, the other account kept all three expected records.

The tests used synthetic users in PostgreSQL. Hosted sign-in still needs separate evidence.

**Speaker notes**

The deletion assertion checked three related records for each of two synthetic accounts. The SQL test deliberately rolls back its work.

## 7. What can a crowd count reveal?

The demo hides the crowd breakdown when fewer than three people attend. That display rule covers only one part of the system.

Check what the database returns and whether the published totals protect individual choices.

**Speaker notes**

The product team needs a rule for small groups that covers both totals and breakdowns. The demo helper alone cannot establish database behaviour.

## 8. Permissions can change over time

A new view, a broader grant or a dashboard edit can change who sees a record even when the screen looks identical.

Review permissions with each migration and compare the deployed settings with the reviewed version.

**Speaker notes**

Treat migrations as the reviewed history of permissions. Keep an inventory of any intentional dashboard changes and verify them separately.

## 9. How to protect each request

Bind user input as query parameters. Give each role only the permissions it needs. Keep credentials and personal details out of logs.

OWASP guidance covers database access, injection prevention and safe uploads.

**Speaker notes**

The research report links the OWASP guidance and PostgreSQL references. One confirmed configuration gap was disabled GitHub dependency alerts.

## 10. What still needs proof?

Record the hosted settings, verify file handling in an isolated environment and test recovery from a backup.

Keep each check open until its evidence shows what passed, where and for whom.

**Speaker notes**

The dependency finding remains open. The local evidence is useful for regression testing, but the hosted controls require their own review.
