# Week 5 Coding Challenge: Build a CI / CD Pipeline (Premium: Dance Tonight)

## Links

- GitHub repository: https://github.com/barbsduch/ai-development-residency-week-3-app
- Hosted Vercel app: https://dance-tonight.vercel.app
- Database diagram: [docs/database-diagram.png](../docs/database-diagram.png)

## Documents

### Notion documents
- Week 2 product specifications: https://app.notion.com/p/4312851d58728163a533c78c25ec42b4
- Week 2 epics, features and use case scenarios (source of the CI checks): https://app.notion.com/p/4332851d58728149922cdb68b6a5df79

### Other documents
- CI/CD pipeline (GitHub Actions workflow): [.github/workflows/ci.yml](../.github/workflows/ci.yml)
- Pipeline runs: https://github.com/barbsduch/ai-development-residency-week-3-app/actions
- Scenario checks from Week 2: [week-3-app/tests/bdd/](../week-3-app/tests/bdd/)
- Page smoke check: [week-3-app/scripts/smoke-pages.mjs](../week-3-app/scripts/smoke-pages.mjs)
- Week 1 Claude skills gate-check (skills repo): https://github.com/barbsduch/ai_dev_residency/blob/main/.github/workflows/validate-skills.yml
- Week 1 skills repo runs: https://github.com/barbsduch/ai_dev_residency/actions
- Broken on purpose, caught by the pipeline (app): https://github.com/barbsduch/ai-development-residency-week-3-app/actions/runs/50200085532
- Broken on purpose, caught by the pipeline (skills): https://github.com/barbsduch/ai_dev_residency/actions/runs/50200102955
- Two manual test case scenarios and results: [docs/week-5/test-cases.md](../docs/week-5/test-cases.md)
- Build log: [docs/week-5/build-log.md](../docs/week-5/build-log.md)
- PRD (product requirements document): [docs/prd/prd-v1-slice1.md](../docs/prd/prd-v1-slice1.md)

## What I did

- I added GitHub Actions [a tool that automatically checks my code]. Every time I upload changes to GitHub, 8 checks run automatically.
- I turned 15 Week 2 scenarios into 15 automated tests, grouped into three checks covering accounts, finding a dance night and checking whether an event is confirmed.
- I added a smoke test [a quick check that important pages open correctly]. It checks the homepage, registration, login and privacy pages. The workflow uses made-up database details, such as https://ci-placeholder.invalid, so these tests can run without accessing the real database.
- I set up automatic checks for my Week 1 Claude skills in both repositories [project folders on GitHub], ai-development-residency-week-3-app and ai_dev_residency.
- GitHub initially blocked my upload because I lacked permission to add automation files. I updated my permissions through Terminal and approved the request in my browser.
- Claude deliberately introduced two mistakes to check whether the tests worked. It changed “Confirmed today” to “Confirmed” in the app and renamed writing-ux-copy to Writing UX Copy in the skills repository. Both mistakes were caught and reversed.
- I tested saving a dance night as a guest in Chrome. After logging in, I confirmed it appeared exactly once under My nights. Claude tested finding a beginner-friendly bachata event in Edinburgh and checking its details. Both tests passed.
- I merged three PRs [Pull Requests, proposed changes reviewed before joining the main code]. These were #16 and #17 in the app repository and #1 in the skills repository.

### Why I did it

I wanted to catch mistakes before they affected dancers.

- CI [Continuous Integration] automatically checks my code whenever I upload changes.
- CD [Continuous Deployment] automatically publishes changes to the live app through Vercel when they join the main branch.

Together, they create a repeatable process for checking and publishing updates.

I also wanted my tests to check whether the app delivers what I promised users in Week 2.

## What I learned

- Passing tests do not guarantee that everything works. All 39 existing unit tests [checks on individual pieces of code] missed the change from “Confirmed today” to “Confirmed”. Only the new scenario test caught it. The word “today” matters because dancers need to know how recently an organiser confirmed an event.
- Automated and manual testing complement each other. My automated checks use made-up database details, so I tested the real login experience separately. Manual testing also helped me judge whether the experience felt comfortable.
- A feature can work and still be difficult to use. After saving an event called Salsa on Vinyl as a guest and logging in, the confirmation message “Saved · Salsa on Vinyl” disappeared too quickly to read comfortably.
- Requirements can change. My PRD [Product Requirements Document, the original plan for the app] described a separate welcome page. The Week 4 app opens directly on the events list. I documented these differences and wrote tests for the current experience.

### What I would do differently next time

- Check my GitHub permissions before uploading automation files to avoid delays.
- Write my two reflection paragraphs in SUBMISSION.md while the work is still fresh in my mind.
- Upload my replying-concisely skill to GitHub so it receives the same automatic checks as my other skills.
- Keep the confirmation message visible for longer after someone saves an event and logs in.
- Document important technical decisions as I make them. I would complete the missing Week 4 ADRs [Architecture Decision Records, short notes explaining important technology choices] and review the existing Supabase record.

## Why these four tools matter to Dance Tonight

| Tool | Why I use it |
|---|---|
| MUI [Material UI] | I use ready-made components such as buttons, filters and forms. I can customise them through one design system, keeping the app consistent and saving design and development time. |
| Next.js | I use it to organise the app into connected pages. It helps me manage what people see when they open the homepage, log in or select an individual dance event. I can reuse shared layouts across these pages. |
| Supabase | I use it to manage accounts, sign people in and store dance events. It gives me a database and account management tools without having to build those systems from scratch. |
| Vercel | I use it to host Dance Tonight online. It connects to GitHub and automatically publishes updates, saving me from manually uploading the app after every change. |
