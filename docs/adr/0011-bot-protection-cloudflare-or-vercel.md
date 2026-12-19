# ADR 0011: Letting good bots in, keeping bad bots out

Date: 19 Dec 2026 · Status: **accepted**: option B, chosen by Barbara on 19 Dec 2026

## Context
- The Week 9 brief asks to set Cloudflare to allow AI bot traffic and to stop malicious bots.
- Cloudflare can only protect a web address you own, by managing its DNS (the internet's address book). `dance-tonight.vercel.app` belongs to Vercel, so it can't be put behind Cloudflare.
- Vercel (our host) has its own firewall. Its docs say its **Bot Protection** and **AI Bots** rule sets are free on all plans, including Hobby.

## Options
| | A. Own domain + Cloudflare | B. Vercel Firewall now, Cloudflare plan on paper |
|---|---|---|
| Cost | A domain, about £8 to £12 a year (exact price checked before buying) | £0 |
| Meets the brief word for word | Yes | Partly: Cloudflare settings are documented, not live |
| Work | Buy domain, move DNS to Cloudflare, connect to Vercel, set rules | Two switches in the Vercel dashboard |

## Decision
**Option B: Vercel Firewall on the current address, £0.** Barbara chose the free plan. The Cloudflare steps stay written down in docs/week-9/cloudflare-and-firewall.md, ready if a domain is bought later.

Settings (the same ideas Cloudflare would use):
1. **Allow verified good bots** (Google, Bing, OAI-SearchBot, Claude-SearchBot, PerplexityBot and the "user fetch" bots). In Cloudflare: AI Crawl Control set to "Allow" and "Block AI bots" off. In Vercel: AI Bots rule set left on "Allow" (or "Log").
2. **Challenge or block bad bots**: Cloudflare "Bot Fight Mode" on, or Vercel "Bot Protection" set to "Challenge".
3. `robots.txt` stays the polite rule list for good bots (ADR 0009). The firewall is what stops bad ones.

## Consequences
- Done 19 Dec 2026, in Barbara's Vercel dashboard (Barbara asked Claude to do it): **Bot Protection = Challenge**, **AI Bots = Allow** (AI Crawlers and AI Assistants both off, so none are blocked). Vercel showed "Firewall changes published".
- Checked: the live site opens normally in a real browser. A plain script (curl) now gets 429 (a challenge), which is the point. Google's Lighthouse shows as a verified bot, so PageSpeed still works.
- 19 Dec, after merge: Search Console's ownership check was challenged too (Google's verifier is not on Vercel's verified-bot list). Fix, with Barbara's OK: custom firewall rule **"Bypass Google traffic"**: requests from Google's own network (AS number 15169) skip Bot Protection. A user-agent condition was left out because Google's checker did not always send "Google" in it. Search Console then verified.
- Watch out: online checkers that are not verified bots (for example WAVE's fetcher) may now be challenged. If WAVE can't load a page, use the WAVE browser extension instead.
- The Week 9 brief names Cloudflare. Only Morgan can say whether Vercel's firewall is accepted instead; the submission says this openly.
- With A, traffic goes visitor → Cloudflare → Vercel. Vercel's own docs warn that a second proxy in front can slow it down or hide visitor details, so Cloudflare's proxy needs care.
- With B, the protection is live on the current address at no cost, and the Cloudflare plan is ready if a domain is bought later.
- Full click steps: docs/week-9/cloudflare-and-firewall.md.
