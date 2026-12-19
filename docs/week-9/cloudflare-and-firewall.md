# Week 9: letting good bots in and keeping bad bots out

Decision record: ADR 0011. **Barbara chose B (free) on 19 Dec 2026.** Option A stays here for later.

## Option B: Vercel Firewall (free, works on the current address)
1. **vercel.com** → project **dance-tonight** → **Firewall** (left menu).
2. Open **Bot Management** (it may be under **Rules** or **Configure**).
3. **Bot Protection** → set to **Challenge**. This asks suspected bad bots to prove they are a browser. Verified good bots, like Googlebot, pass through.
4. **AI Bots** → leave both switches off (**Allow**), or set **Log**. **Don't choose "Deny"**: that would block the AI bots Week 9 wants to let in.
5. **Save / Publish** the changes.
6. Over the next days, **Firewall → Traffic** shows what was challenged.

## Option A: own domain + Cloudflare (costs a domain)
1. Choose and buy a domain (for example at Cloudflare Registrar, which sells at cost). Claude checks the price with you first.
2. **Cloudflare** → **Add a site** → your domain → **Free** plan.
3. Point the domain at Vercel: in Vercel, **Settings → Domains → Add** your domain, then copy the DNS records Vercel shows into Cloudflare **DNS → Records**.
4. Vercel prefers that Cloudflare does **not** sit in the middle as a proxy (the grey cloud, "DNS only"). Cloudflare's bot settings only work on proxied traffic (the orange cloud). If you use the orange cloud: **SSL/TLS → Full (strict)**.
5. **Security → Bots** → **Bot Fight Mode: On** (blocks simple bad bots).
6. **AI Crawl Control** (or **Security → Bots → Block AI bots**) → **Allow** / **Off**, so AI search bots are let in.
7. In Vercel, set `NEXT_PUBLIC_SITE_URL` to `https://your-domain` and redeploy, so the sitemap and canonical addresses use the new domain. Then update the links in `public/llms.txt`.
8. Add the new domain to Google Search Console (this time as a **Domain** property).

Menu names in Cloudflare and Vercel change often. If a step doesn't match what you see, tell Claude what is on screen.
