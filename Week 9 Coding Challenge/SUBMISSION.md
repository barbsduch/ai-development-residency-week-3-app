# Week 9 Coding Challenge: Implement an SEO / AEO Strategy (Premium: Dance Tonight)

## Links

- GitHub repository: https://github.com/barbsduch/ai-development-residency-week-3-app
- Hosted Vercel app: https://dance-tonight.vercel.app

## Documents

### In the repository
- Summary of Changes: [summary-of-changes.md](summary-of-changes.md)
- New ADRs: [0008 content for bots](../docs/adr/0008-server-rendered-content-for-search-and-ai.md) · [0009 robots and AI bots](../docs/adr/0009-robots-and-ai-bot-policy.md) · [0010 structured data](../docs/adr/0010-structured-data-schema-org.md) · [0011 bot protection](../docs/adr/0011-bot-protection-cloudflare-or-vercel.md) · [0012 analytics with consent](../docs/adr/0012-analytics-with-consent.md) · [0013 CI checks](../docs/adr/0013-ci-gates-seo-aeo-accessibility.md)
- WAVE and PageSpeed, before and after: [docs/week-9/wave-and-scores.md](../docs/week-9/wave-and-scores.md)
- Research notes: [docs/week-9/research.md](../docs/week-9/research.md)
- Build log: [docs/week-9/build-log.md](../docs/week-9/build-log.md)
- Google Search Console, Analytics and Clarity setup: [docs/week-9/setup-google-and-clarity.md](../docs/week-9/setup-google-and-clarity.md)
- Bot protection (Cloudflare / Vercel Firewall): [docs/week-9/cloudflare-and-firewall.md](../docs/week-9/cloudflare-and-firewall.md)

### Notion documents
- Week 9 Kanban card: https://app.notion.com/p/43b2851d587281bc93d2e01b39cf3d84

## What I did

- I worked on SEO (Search Engine Optimisation) and AEO (Answer Engine Optimisation) to help people discover Dance Tonight through Google and AI-powered tools like ChatGPT when asking questions such as "Where can I dance salsa tonight near me?"
- I implemented server-side rendering (sending a page with its content already loaded), structured data (labels explaining event dates, locations and prices to machines) and a sitemap (a directory of pages for search engines).
- I set up Google Search Console to monitor search visibility, Google Analytics to understand where visitors come from and what they do, and Microsoft Clarity to identify usability issues through heatmaps and session recordings. Tracking only starts with user consent.
- I configured Vercel's firewall to protect the website against unwanted automated traffic, excluded 206 fictional events from search results and improved accessibility across eight pages.

## What I learned

- Despite scoring 100/100 for SEO in Google PageSpeed Insights, AI crawlers (automated programs that read websites) could only see "Loading night…" on individual event pages. This taught me to question what automated scores actually measure.
- SEO and analytics work together. Search Console helps me understand how people find the website, while Analytics and Clarity help me understand what happens afterwards, including where users might struggle or abandon their journey.
- Security and discoverability can conflict. Our firewall also blocked Google's verification and accessibility testing tools, requiring further adjustments.
- All 15 automated checks passed, yet we still discovered two accessibility issues because the testing environment lacked a populated event page. After fixing them, all eight pages achieved 10/10 in WAVE (an accessibility testing tool).

## What I would do differently

- Consider SEO, AEO and analytics when designing the application from the beginning.
- Define measurable user actions earlier, such as viewing an event, saving it or clicking "I'm going", to understand which searches and traffic sources lead to meaningful engagement.
- Introduce realistic test data and check how security changes affect other services before deployment.
