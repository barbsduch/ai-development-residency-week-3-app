# Dance Tonight: rules for coding sessions

## Source of truth
- The PRD in `docs/prd/` decides what we build. If code and PRD disagree, the PRD wins. If the PRD is unclear, ask Barbara; don't guess.
- Build only what the current ticket asks. No extra features.

## Stack (required by the course)
Next.js + TypeScript · MUI (Material UI) for all UI components · Vercel hosting · Supabase database and auth · Cloudflare · OpenRouter for AI · GitHub.
Web app only (not a mobile app), but it must work at phone width. WCAG 2.2 AA accessibility.

## Folders
- App code lives in `week-3-app/`. Later weeks (5, 6, 7) keep using this repository; new week work goes in its own `week-N-app/` folder (no spaces: Vercel cannot deploy from a folder name with spaces).
- Technical decisions: one ADR per decision in `docs/adr/`.

## Pull request flow
1. Never commit straight to `main`. Make a branch: `feat/<ticket-short-name>` or `fix/...`.
2. Commit small, clear steps. Push the branch.
3. Open a pull request with `gh pr create`; link the Notion Kanban ticket in the description.
4. Move the ticket in Notion (06 · Execution) to the right status: Development → Testing → Done.
5. Merge only after checks pass and Barbara is happy.

## Secrets
- Never commit `.env*` files or real keys. Only `.env.example` with empty placeholder names.
- Barbara creates accounts and enters keys herself.

## Writing for Barbara
Plain, short language. Spell out abbreviations. Ask before decisions.
`SUBMISSION.md` "What I did" and "What I learned" are written by Barbara, never by AI.
