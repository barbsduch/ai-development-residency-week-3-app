# Week 9 research: SEO and AEO for Dance Tonight

Researched with Claude on 19 Dec 2026. Sources are listed at the end. This research is the basis for ADRs 0008 to 0013.

## Words
- **SEO (Search Engine Optimization):** helping Google and Bing find, understand and rank the site.
- **AEO (Ask Engine Optimization):** helping AI chatbots (ChatGPT, Claude, Perplexity, Google AI answers) find the site, understand it and quote it in their answers.
- **Crawler / bot:** a program that reads web pages automatically.
- **Structured data:** hidden labels in a page, in the schema.org vocabulary, that say what the page is about.

## What we found

| # | Finding | What it means for Dance Tonight | Done in |
|---|---|---|---|
| 1 | AI bots from OpenAI, Anthropic and Perplexity read the HTML the server sends. They **do not run JavaScript**. Sources disagree a little on Perplexity. | Night pages said "Loading night…" to bots. Read nights on the server. | ADR 0008 |
| 2 | Next.js 15 streams titles and descriptions into the body for visitors it doesn't know. Lighthouse then said "no meta description". | Always put them in the `<head>`. | ADR 0008 |
| 3 | AI companies split their bots by job: search index, fetch-for-a-user, and training. Each has its own name in `robots.txt`. OpenAI says to allow **OAI-SearchBot** to appear in ChatGPT search. Anthropic has **Claude-SearchBot**, **Claude-User** and **ClaudeBot**. | Name each one, allow them, and keep private pages out. | ADR 0009 |
| 4 | OpenAI says `robots.txt` may not apply to ChatGPT-User, because a person asked for the page. Anthropic says its bots, Claude-User included, follow `robots.txt`. | `robots.txt` is polite rules, not security. Private pages also need `noindex` and a login. | ADR 0009 |
| 5 | Google recommends JSON-LD structured data. Events can be described with `Event` (we use its sub-type `DanceEvent`). Misleading structured data breaks Google's rules. | Add WebSite, Organization and DanceEvent. Never mark demo (made-up) events as real. | ADR 0010 |
| 6 | A sitemap lists the pages you want found. Canonical tags pick one official address per page. Each page needs its own title and description. | Add `sitemap.xml`, canonical tags and unique descriptions. | ADR 0008 |
| 7 | `llms.txt` is a proposed plain-text summary of a site for AI tools. It is new and not an official standard. Support from AI companies is not confirmed. | Cheap to add, so we added a short one. We don't rely on it. | ADR 0008 |
| 8 | AEO advice from several sources: answer the question in the first sentence, use plain facts, keep content readable without JavaScript. | One answer-first sentence about Dance Tonight is used in the description, structured data and `llms.txt`. | ADR 0008 |
| 9 | Cloudflare needs a domain you own. Vercel's firewall has free Bot Protection and AI Bots rule sets on all plans. | Two honest options for the brief's Cloudflare step. | ADR 0011 |
| 10 | UK GDPR and PECR: analytics cookies need consent first. "Reject" must be as easy as "Accept". | Cookie banner. Nothing loads until "Accept". | ADR 0012 |
| 11 | Lighthouse and axe-core can run in CI. WAVE is a browser tool with no free CI version. | axe-core and Lighthouse in CI, WAVE by hand. | ADR 0013 |

## Sources
- OpenAI, *Overview of OpenAI crawlers*: https://developers.openai.com/api/docs/bots
- Anthropic, *Does Anthropic crawl data from the web?*: https://support.claude.com/en/articles/8896518
- Search Engine Land, *Anthropic's Claude bots*: https://searchengineland.com/anthropic-claude-bots-470171
- Vercel, *The rise of the AI crawler*: https://vercel.com/blog/the-rise-of-the-ai-crawler
- Search Engine Journal, *AI crawler user agents list*: https://www.searchenginejournal.com/ai-crawler-user-agents-list/558130/
- Vercel, *Bot Protection* and *Managed rulesets*: https://vercel.com/docs/bot-protection, https://vercel.com/docs/vercel-waf/managed-rulesets
- Vercel changelog, *Block AI crawlers and assistants independently*: https://vercel.com/changelog/block-ai-crawlers-and-assistants-independently-with-managed-rules
- Google Search Central, structured data and event docs: https://developers.google.com/search/docs/appearance/structured-data/event
- schema.org `DanceEvent`: https://schema.org/DanceEvent
- llms.txt proposal: https://llmstxt.org
- ICO (UK regulator), cookies guidance: https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/cookies-and-similar-technologies/
- Next.js docs, `htmlLimitedBots`: https://nextjs.org/docs/app/api-reference/config/next-config-js/htmlLimitedBots
