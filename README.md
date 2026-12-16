# Dance Tonight

A web app for finding Afro-Latin dance nights (salsa, bachata, kizomba and more) near you, tonight or this week.
Two account types: **Dancer** (find and save events) and **Organiser** (publish events).

Built for the Tech Fleet AI Development Residency (Fall/Winter 2026), Week 3 coding challenge, Premium track.

## Status
Week 3: nights feed with search and map, night details, join (Dancer or Organiser), email confirmation, log in, onboarding, My nights, profile. Real Supabase database. Source of truth: `docs/prd/prd-v1-slice1.md`. Look and feel: `DESIGN.md`.

## Stack
| Part | Tool |
|---|---|
| Framework | Next.js + TypeScript |
| Components | MUI (Material UI) |
| Hosting | Vercel |
| Database and login | Supabase |
| DNS and security | Cloudflare |
| AI models | OpenRouter |
| Coding agent | Claude Code |

## Folders
- `week-3-app/`: the app code (the week's `SUBMISSION.md` is at the repo root)
- `docs/prd/`: the PRD, the source of truth
- `docs/adr/`: architecture decision records
- `supabase/`: database setup (migrations), demo data and security rule tests

## How to run
1. Install Node.js 20 or newer.
2. `cd week-3-app` then `npm install` then `npm run dev`.
3. Open http://localhost:3000.

**Keys needed.** The app uses the real Supabase project for accounts and nights. Copy `.env.example` to `week-3-app/.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (never commit this file). Restart `npm run dev`. See `docs/adr/0003-real-supabase.md`.

## How we work
Every change goes on a branch, then a pull request, then a merge into `main`. Each piece of work has a ticket on the Kanban board in Notion (06 · Execution), kept in the right status.
