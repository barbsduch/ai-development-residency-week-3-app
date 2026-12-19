# ADR 0009: Which bots may read the site (robots.txt)

Date: 19 Dec 2026 · Status: **proposed**: Barbara to confirm point 2 (training bots)

## Context
- `robots.txt` is a public file that tells well-behaved bots what they may read. Bad bots ignore it, so it is not a security tool (see ADR 0011 for blocking).
- AI companies now run separate bots for separate jobs (docs/week-9/research.md):

| Job | OpenAI | Anthropic | Others |
|---|---|---|---|
| AI search index (shows the site in AI answers) | OAI-SearchBot | Claude-SearchBot | PerplexityBot |
| Fetch a page because a person asked | ChatGPT-User | Claude-User | Perplexity-User |
| Collect pages to train future models | GPTBot | ClaudeBot | Google-Extended, Applebot-Extended, CCBot |

## Decisions
1. **All search engines and AI search bots are allowed** on public pages. This is the point of Week 9.
2. **Training bots are also allowed** (proposed default). Dance Tonight wants to be known. The listings are public and meant to be shared. Barbara can switch them off with one line in `src/lib/site.ts`.
3. **Private pages are off limits to every bot**: `/account`, `/my-nights`, `/home`, `/welcome`, `/auth`, `/check-email`, `/forgot-password`, `/reset-password`, `/api/`. They also send an `X-Robots-Tag: noindex, nofollow` header, because `robots.txt` alone doesn't stop a page from appearing in Google if another site links to it.
4. Each AI bot is **named** in `robots.txt`, so a CI check can prove none of them is blocked by mistake.
5. `robots.txt` points to `sitemap.xml`.

## Consequences
- AI tools can find, read and quote the public pages.
- Personal pages stay out of search results and AI answers.
- Vercel adds `noindex` to preview deployments by itself, so test copies don't show in Google.
