# Week 8 Coding Challenge: Integrate Apps Together (Premium: Dance Tonight)

## Links

- GitHub repository: https://github.com/barbsduch/ai-development-residency-week-3-app
- Hosted Vercel app: https://dance-tonight.vercel.app ("Find my night" is on the home page, for logged-in users)

## Documents

### In the repository
- Summary of Changes: [docs/week-8/summary-of-changes.md](../docs/week-8/summary-of-changes.md)
- Architecture Decision Records: [ADR 0004 OpenRouter, free models, key on the server](../docs/adr/0004-openrouter-free-models-server-only.md) · [ADR 0005 agent design](../docs/adr/0005-find-my-night-agent-design.md) · [ADR 0006 logged-in only, daily limit](../docs/adr/0006-logged-in-only-daily-limit.md) · [ADR 0007 security headers](../docs/adr/0007-security-headers.md)
- API architecture standards: [docs/api-standards.md](../docs/api-standards.md)
- CI/CD gate checks: [docs/week-8/ci-gate-plan.md](../docs/week-8/ci-gate-plan.md) · [workflow](../.github/workflows/ci.yml)
- PenTest Report (Week 8 addendum at the end): [security/pentest-report.md](../security/pentest-report.md) · [test plan](../docs/week-8/pentest-plan.md)
- AI evals: [docs/week-8/evals.md](../docs/week-8/evals.md)
- Build log: [docs/week-8/build-log.md](../docs/week-8/build-log.md)

### Pull requests
- Find my night: https://github.com/barbsduch/ai-development-residency-week-3-app/pull/20
- Week 6 fix F-03, security headers: https://github.com/barbsduch/ai-development-residency-week-3-app/pull/21
- "Cheap" means under £10: https://github.com/barbsduch/ai-development-residency-week-3-app/pull/28

### Notion documents
- Week 8 PRD (vision and scope, technical requirements): https://app.notion.com/p/43b2851d587281e097bed38c1404ac45
- Week 8 Kanban card: https://app.notion.com/p/43b2851d5872817aab4be746c6da585e

## What I did

- I went back to my user research to identify where AI could make a meaningful difference. One recurring question among dancers was “Is it for me?” People needed help deciding which event suited them.
- I designed Find my night, an AI-powered search assistant that allows dancers to describe what they're looking for in everyday language, e.g. “Cheap salsa in Manchester, I'm a beginner.” The app recommends up to three relevant events and explains why they match.
- I guided the integration with OpenRouter (a service providing access to different AI models). The AI interprets the request, while Dance Tonight searches its own database. This reduces the risk of recommending events that don't exist.
- I introduced quick-selection buttons, a daily limit of ten questions per user and a login journey that remembers the user's question. If the AI is unavailable, dancers can still use the existing filters.
- We tested ten AI scenarios and fourteen security scenarios. After correcting one misunderstanding around pricing, all scenarios passed. We also addressed an outstanding security issue from Week 6 by adding seven security headers (instructions that help browsers protect users).

## What I learned

- Everyday language needs product decisions. The AI understood Manchester, salsa and beginner, but ignored "cheap". We set a £10 maximum. But what's cheap for one dancer is expensive for another.
- Free AI has limits. A missing `:free` suffix in my Week 7 project cost me $0.07. Both projects shared 50 free requests a day. We used them up during testing and had to wait until midnight.
- Technical limits shape the user experience. Telling someone who wants to dance tonight to come back tomorrow doesn't help. I need a backup journey for when a service fails.
- Working with an AI coding agent means understanding what I approve, questioning its suggestions and asking for proof that they work.

## What I would do differently or better next time

- Define ambiguous expressions such as cheap, near me and late earlier. I'd also make the interpreted filters visible and editable so users can correct misunderstandings themselves.
- Investigate pricing, usage limits and response times before committing to an external service. Some requests exceeded 25 seconds, which is a considerable wait on a mobile phone.
- Test the AI assistant alongside traditional filters with real dancers. I'd compare how quickly they find a suitable event, how confident they feel about their choice and whether they understand the recommendations.
- Pay closer attention to consistency between interface wording and technical behaviour. For example, our Under £10 button includes events costing exactly £10. Changing it to £10 or less would make the promise clearer.
