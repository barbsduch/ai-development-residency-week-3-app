# Week 6 Coding Challenge: Security Test a Code Base (Premium: Dance Tonight)

## Links

- GitHub repository: https://github.com/barbsduch/ai-development-residency-week-3-app
- Hosted Vercel app: https://dance-tonight.vercel.app

## Documents

### In the repository (`/security`)
- Security Research Report, Database layer: [security/research-report-database-layer.md](../security/research-report-database-layer.md) · [five-page PDF](../security/research-report-database-layer.pdf)
- Research report slide deck: [10-slide PDF](../security/research-report-slides.pdf) · [speaker notes](../security/research-report-slides.md)
- PenTest Report: [security/pentest-report.md](../security/pentest-report.md)
- [Results by level](../security/local-test-summary.md) · [Test evidence](../security/local-test-output.md)
- Build log: [docs/week-6/build-log.md](../docs/week-6/build-log.md)
- [Local staging and replay instructions](../security/staging/README.md)

### Notion documents
- Fix requirements specs (from the PenTest): https://app.notion.com/p/43b2851d5872815ca781f4def95fe9db
- Week 6 Kanban card: https://app.notion.com/p/43a2851d587281289e0ed280522d532a

## What I did

### What I did and why
The aim of this week’s challenge was to understand how secure Dance Tonight is, what could go wrong and how to protect the people using it.

* I chose the database layer for my research because this is where personal information is stored and access permissions are controlled.
* The research covered RLS (Row Level Security), database permissions and common security risks. The findings were presented in a research report and slides.
* With the help of AI, 64 security checks were planned across five application layers and the network.
* I requested that testing be carried out in an isolated local environment to avoid affecting production or real users.
* Two fictional dancers and two organisers were used to test different account permissions.
* I reviewed the progress, questioned incomplete results and followed up on outstanding tests. Requirements for addressing the identified issues were documented in Notion.

### What the testing revealed
The database permissions worked as expected in the scenarios tested. However, six security issues were identified.

* GitHub dependency alerts were disabled.
* Uploaded photographs retained GPS location data.
* Missing security headers increased the risk of clickjacking.
* Attendance breakdowns could reveal an individual’s dance role.
* The translation widget was not restricted to a specific software version.
* Photographs remained accessible after an event or account was deleted.

Out of 64 checks, 32 passed, 6 failed, 6 required product decisions, 19 were partially verified and 1 remained untested.

## What I learned

One of the biggest challenges for me was keeping up with the technical side of the work. A lot of the testing was automated using AI, and at times I found it difficult to understand exactly what had been done, how it had been tested and what was still outstanding.

The experience highlighted how important it is to ask questions, check the evidence and understand the results before accepting that a task is complete. It also showed how easily privacy issues can arise through everyday features, such as uploading a photograph or displaying who is attending an event.

### What I would do differently next time

* Consider security and privacy when designing each feature.
* Set up a separate testing environment earlier in the project.
* Break technical tasks into smaller steps so I can understand and review each stage before moving on.
* Automate repeatable security checks through the CI/CD pipeline.
* Keep one shared record of test results, decisions and outstanding tasks to make teamwork and handovers easier.
* Allow enough time to implement fixes and retest them.
