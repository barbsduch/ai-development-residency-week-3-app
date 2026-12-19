# ADR 0008: Search engines and AI bots get real content in the first HTML

Date: 19 Dec 2026 · Status: **accepted** (Week 9 plan, approved by Barbara on 19 Dec 2026)

## Context
- SEO (Search Engine Optimization) is about being found on Google and Bing. AEO (Ask Engine Optimization) is about being found and quoted by AI chatbots (ChatGPT, Claude, Perplexity, Google AI answers).
- Research (docs/week-9/research.md): the AI bots from OpenAI, Anthropic and Perplexity read the HTML the server sends and **do not run JavaScript**. Google does run it, but later and not always.
- Before Week 9, a night page (`/nights/[id]`) loaded its data in the browser. A bot received only "Loading night…" and the title "Night".
- Next.js 15 also "streams" page titles and descriptions into the `<body>` for visitors it doesn't recognise as bots. Lighthouse (an automatic quality checker from Google) then said the pages had no description.

## Decisions
1. **Night pages are read on the server** (`src/lib/nights/server.ts`, same public view and public key as `/api/nights`). The page is sent with the night's name, time, place, price and description already in it. The browser then refreshes it quietly as before.
2. **Every public page has its own title, description and canonical address** (the one official web address for a page, so copies don't compete).
3. **Titles and descriptions always go in the `<head>`** (`htmlLimitedBots: /.*/` in `next.config.ts`).
4. **One place for site facts** (`src/lib/site.ts`): site address, short description, public pages and private pages.
5. **Answer-first summary** in `SITE_DESCRIPTION` and `public/llms.txt`: one plain sentence that says what Dance Tonight is, so an AI answer can quote it.

## Consequences
- AI bots and Google now see each night's details without running code.
- If the database can't be reached, the page still works: it falls back to loading in the browser.
- A wrong `NEXT_PUBLIC_SITE_URL` (for example `localhost`) can never reach a production sitemap: the code falls back to `https://dance-tonight.vercel.app`.
- When a custom domain is added, set `NEXT_PUBLIC_SITE_URL` in Vercel and update the links in `public/llms.txt`.
