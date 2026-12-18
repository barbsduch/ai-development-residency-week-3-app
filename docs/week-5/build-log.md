# Week 5 build log: CI/CD pipeline

Plain notes on what was built, why, and where it lives. Written by Claude while building. Barbara's own words go in `Week 5 Coding Challenge/SUBMISSION.md`.

## New words

| Word | What it means |
|---|---|
| **CI** (continuous integration) | Every push is checked by robots straight away, so mistakes are caught before they reach the live app |
| **CD** (continuous delivery / deployment) | Merged code goes live on its own. Vercel already does this for `main` |
| **Pipeline** | The list of checks that run, one after another or side by side |
| **GitHub Actions** | GitHub's free robot that runs the pipeline |
| **Workflow** | The instruction file for GitHub Actions (`.yml` file in `.github/workflows/`) |
| **Job / check** | One task in the workflow. Each shows as a ✅ or ❌ on GitHub |
| **Push** | Sending commits from this Mac to GitHub |
| **BDD scenario** (behaviour-driven development) | A "Given … when … then …" sentence that says how the app should behave |
| **Smoke check** | A quick "does it even start?" test: open key pages and look for key words |
| **Gate-check** | A check that must pass. If it fails, the push is marked failed |
| **Revert** | A new commit that undoes an earlier one, without deleting history |

## What was built (18 Dec 2026)

### 1. App pipeline: `.github/workflows/ci.yml`
Runs on **every push** to any branch. 8 checks:

| Check | What it proves | New in Week 5? |
|---|---|---|
| Type check | The code's types fit together (TypeScript) | New as an automatic check (it was run by hand before) |
| Lint | The code follows the style and safety rules (ESLint) | New as an automatic check |
| Unit tests | The 39 existing tests still pass | New as an automatic check |
| **Scenarios: accounts and log in (Epic 1)** | 5 Week 2 scenarios: email and password messages, organiser link message, where you land after log in, log in never sends you to another site | ✅ New |
| **Scenarios: find a night (Epic 3)** | 5 Week 2 scenarios: Tonight hides finished nights, a 22:00–02:00 night still shows at 1 am, bachata + beginner filter, missing level reads "Not listed", price in words | ✅ New |
| **Scenarios: is it really on tonight? (3.5, 4.3, 4.4)** | 5 Week 2 scenarios: "Confirmed today", honest when not confirmed, "Cancelled" is never shown as confirmed, "Changed", status always in words | ✅ New |
| **Build and open key pages** | The app builds, starts, and 4 public pages load with the right words (home, sign up, privacy, log in) | ✅ New |
| **Week 1 Claude skills** | Downloads the public skills repo and runs `scripts/validate-skills.sh` | ✅ New |

**How it works:** GitHub starts a fresh Linux computer for each check, installs the app (`npm ci`), and runs one command. If the command fails, the check is ❌.

**No secrets:** the workflow uses fake Supabase values (`ci-placeholder`). No check talks to the real database. Nothing was added to GitHub secrets.

### 2. Scenario tests: `week-3-app/tests/bdd/`
- `accounts.test.mjs`, `find-a-night.test.mjs`, `confirmed-status.test.mjs`
- Each test's name is the Given / when / then sentence from the Week 2 [Epics and Features](https://app.notion.com/p/4332851d58728149922cdb68b6a5df79) page, with its feature number.
- `load.mjs` lets the tests use the app's own code.

### 3. Smoke check: `week-3-app/scripts/smoke-pages.mjs`
Starts the built app and opens `/`, `/signup`, `/privacy`, `/login`. Each must answer 200 (OK) and show its key words.

### 4. New commands in `week-3-app/package.json`
`npm run typecheck`, `npm test`, `npm run test:accounts`, `npm run test:find-a-night`, `npm run test:confirmed-status`, `npm run smoke`.

### 5. Skills repo pipeline: `ai_dev_residency/.github/workflows/validate-skills.yml`
Barbara chose **both repos**. This one runs on every push to the skills repo, so a push that breaks a skill fails there too.

## Proof it works

| What | Result | Link |
|---|---|---|
| First push, app | ✅ all 8 checks passed | [run 50199720453](https://github.com/barbsduch/ai-development-residency-week-3-app/actions/runs/50199720453) |
| First push, skills repo | ✅ passed | [run 50199726535](https://github.com/barbsduch/ai_dev_residency/actions/runs/50199726535) |
| **Broken on purpose, app:** changed the label "Confirmed today" to "Confirmed" | ❌ "Scenarios: is it really on tonight?" failed. The other 7 passed | [run 50200085532](https://github.com/barbsduch/ai-development-residency-week-3-app/actions/runs/50200085532) |
| **Broken on purpose, skills:** renamed skill `writing-ux-copy` to "Writing UX Copy" | ❌ "Week 1 Claude skills" failed: name must match folder, lowercase-hyphens | [run 50200102955](https://github.com/barbsduch/ai_dev_residency/actions/runs/50200102955) |
| Both breaks reverted | ✅ see the runs on each branch after the "Revert …" commits | Actions tab of each repo |

💡 The app break was caught **only** by the new scenario check. The 39 old unit tests did not notice it. That's why tests should come from the requirements.

## Changed since the PRD

The app shipped in Week 4 is the current version. The checks test what the app does now.

| Where | PRD / Week 2 said | App does now |
|---|---|---|
| 3.2 Filters | Picking a level also keeps "open level" nights | The app has no "open level". Nights with no level are hidden when a level is picked |
| 3.5 Status | "Not confirmed recently" | "Not confirmed yet" (same idea, other words) |
| 2.1 Landing | Signed-out visitors see the headline "Know it's on. Know it's for you." | `/` now opens the nights list. The headline is in the code (`Landing.tsx`) but `/` doesn't show it |

## Manual tests
See [test-cases.md](test-cases.md).
