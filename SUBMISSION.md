# Week 3 submission: Dance Tonight

## Links

- GitHub: https://github.com/barbsduch/ai-development-residency-week-3-app
- Live app (Vercel): https://dance-tonight.vercel.app

## Documents

- PRD (product requirements): [docs/prd/prd-v1-slice1.md](docs/prd/prd-v1-slice1.md)
- ADRs (technical decisions):
  - [0001 Auth layer with local mock](docs/adr/0001-auth-layer-with-local-mock.md)
  - [0002 Feed dummy data and map](docs/adr/0002-feed-dummy-data-and-map.md)
  - [0003 Real Supabase](docs/adr/0003-real-supabase.md)
- Database diagram: [docs/database-diagram.png](docs/database-diagram.png)
- Supabase schema (from the Schema Visualizer): [docs/supabase-schema.svg](docs/supabase-schema.svg)
- Database setup, demo data and security tests (SQL): [supabase/](supabase/)
- Week 2 Notion page: https://app.notion.com/p/4312851d58728163a533c78c25ec42b4

## What I did

The problem I was trying to solve with Dance Tonight is that all the information for Latin dance in my local area is scattered. I wanted to create one space, safe and inclusive for everyone, to find the right information, up to date, covering as many details as possible for the local market, and everything in one place.

I built "Is it really on tonight?" confirmed nights, a nights list with filters and a map, Save and "I'm going", organiser posting and alerts, Swipe the week, a dance quiz, leader/follower balance, going solo and more languages. "Is it really on tonight" matters so dancers know exactly what's going on where, whether it's for their level, city and type of dance, and that it's confirmed and not outdated. Leader/follower balance and going solo could encourage those who want to come solo, or who need a leader or a follower. Swipe and the quiz add interaction and playfulness and could increase engagement. It's a quick interaction, so dancers don't have to read a boring long list of events.

I used Claude Code, the AI that wrote the code as per my instructions, and I also used Codex. GitHub is where the code is stored, plus the pull requests. Supabase holds the database and logins, Vercel puts the app online, and Material UI is a ready-made kit of patterns and screen parts. Everything was built from my Week 2 PRD (product requirements document). The demo data is not real: it was made by AI and uploaded to Supabase. I did not build payments, a mobile app, chat between dancers, or real Edinburgh data. Payments take a lot of consideration, starting with which payment gateway to use, like Stripe. Chat needs sockets so it works in real time, and real data needs a script to collect it. It's not that it's not doable, but it's beyond the MVP, not covered by the course, and there wasn't enough time.

## What I learned

I learned that Google Maps needs an API key, which gives you access to the maps. It's expensive: you pay credits every time you zoom in. Even companies like Uber use OpenStreetMap instead, which is what my app uses. I learned that AI always leaves bugs, and you have to find them, trace them and fix them. Testing in the browser caught bugs. I learned that a branch keeps the original code separate: you work on a copy and merge only once it's healthy, so you don't contaminate the original. GitHub keeps a version history, so nothing is lost and you can roll back to any version. Vercel is connected to GitHub, so when I merge, the live link updates on its own.

Next time I would plan smaller steps, decide the key features earlier, test on a phone sooner, write notes as I go and use one AI tool at a time. Smaller steps means not asking for "build payments", which is ambiguous, but "build payments with Stripe", and saying whether it's subscription-based or a one-time payment. For a phone app in the future, I would convert the web app to React Native with Expo.

It was challenging, because I felt I had to discover everything on my own. As a designer I usually won't make pull requests. Developers make them to the main branch, the source of truth, so untested code gets reviewed before it's merged. Requirements usually come from the program manager in a BRD (business requirements document): the designer uses it to create the experience, and the developer uses it to understand the front end and back end. I think testing is easier with AI and could be done by designers, alongside developers' end-to-end tests and software testers. This will help me talk with developers more easily, write handoffs they can use with clear requirements, and check builds myself as a designer.
