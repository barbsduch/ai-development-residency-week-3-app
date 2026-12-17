# Week 7 plan: AI post helper for organisers

Brief: Week 7 Coding Challenge, "Integrate Apps Together" (OpenRouter option: "make your application agentic somehow").
Same repo as Week 3, as the brief requires.

## The feature in one line
An organiser pastes the text of their Instagram, Facebook or WhatsApp post. AI fills in the "Post a night" form. The organiser checks it and saves.

**Why:** 3 of 13 hosts said promoting is the hardest part, and the PRD lists "paste a link to a post you've already made" as the posting idea. It saves organisers retyping what they already wrote.

## How it works
1. **Organiser:** on "Post a night", taps **"Fill from my post"** and pastes the text.
2. **Our server** (a Next.js route, never the browser) sends the text to OpenRouter (the AI service).
3. **The AI** answers in a fixed shape: name, date, start, end, venue, address, city, price, styles, level, plus the "Good to know" details.
4. **Our server** checks every field (real date, known city, known dance styles, price is a number). It drops anything that fails.
5. **The form** fills in, with a note: "Filled by AI. Check every field before you publish."
6. **Nothing saves** until the organiser presses Save, as now.

## Safety and cost
| Risk | Guard |
|---|---|
| The key leaks | It's stored only on the server, in Vercel's settings. Never in code or in the browser |
| Strangers use our credits | Signed-in organisers only. 10 uses an hour each |
| Spending runs away | Monthly spending limit set in the OpenRouter account |
| A post contains instructions to the AI ("prompt injection") | The AI can only return form fields, it can't act. A person reviews everything |
| Wrong date or price | Server checks plus a person reviews. Errors are flagged, not hidden |
| AI is down | Clear message: "Couldn't read your post. Fill the form yourself." |
| Privacy | Pasted text isn't stored. The privacy notice gets one line about it |

## Quality check (evals)
20 made-up sample posts, each with the right answers written down. A test runs them and scores each field. **Target: 90% of fields right**, with dates and prices checked first.

## Every deliverable in the brief
| Brief asks for | Where |
|---|---|
| Vision, scope and technical requirements | Notion page (from the Week 2 template) |
| Kanban tickets in the right status | Notion board |
| Integration built and live | Repo plus Vercel |
| ADRs (decision records) | `docs/adr/0004-ai-post-helper.md`, `0005-api-standards.md` |
| API architecture standards | `docs/api-standards.md` |
| CI/CD gate checks | GitHub Action: type check, lint, tests, evals and build on every pull request |
| PenTest report | `docs/pentest-week-7.md` (key, rate limit, injection, access tests) |
| Summary of Changes | `docs/week-7-summary-of-changes.md` |
| What I did / What I learned | **Barbara writes these. No AI.** |

## Time
About 1 to 1.5 days in total:
- Building: half a day
- Tests, evals and CI: about 3 hours
- Docs, ADRs and pentest report: about 3 hours

## Barbara's steps (you do these, because keys are yours to enter)
1. Make an account at **openrouter.ai**.
2. Add **$5** of credit.
3. Set a **monthly limit** (for example $5).
4. Create an **API key**. Don't paste it into chat.
5. Add it in **Vercel → dance-tonight → Settings → Environment Variables**, named `OPENROUTER_API_KEY`.
6. Put the same name and key in `week-3-app/.env.local` on your computer.
7. Tell me "key added". I'll check it works without ever seeing it.
