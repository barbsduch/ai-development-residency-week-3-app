# Week 9: your steps for Google Search Console, Google Analytics and Microsoft Clarity

You do these in **your own Chrome**, signed in to **your own Google and Microsoft accounts**. The code is ready: it only needs 3 codes added in Vercel. The codes are public (anyone can see them in the page), but they live in Vercel settings, not in the code.

⏱️ About 30 to 45 minutes in total.

## 1. Google Analytics (GA4): about 10 minutes
1. Go to **analytics.google.com** → **Start measuring**.
2. Account name: `Dance Tonight`. Untick the data-sharing boxes you don't want → **Next**.
3. Property name: `Dance Tonight`. Time zone: **United Kingdom**. Currency: **British Pound** → **Next**, answer the business questions → **Create**, accept the terms.
4. Choose platform **Web**. Website URL: `dance-tonight.vercel.app`. Stream name: `Dance Tonight web` → **Create stream**.
5. Copy the **Measurement ID** (it starts with `G-`). Keep it for step 4 below.
6. Optional, recommended: **Admin → Data collection and modification → Data retention** → keep the shortest setting.

## 2. Microsoft Clarity: about 5 minutes
1. Go to **clarity.microsoft.com** → sign in → **+ New project**.
2. Name: `Dance Tonight`. Website URL: `https://dance-tonight.vercel.app` → **Add new project**.
3. When it asks how to install, choose **Install manually** and copy only the **project ID** (the short code at the end of `clarity.ms/tag/…`, also under **Settings → Overview**).
4. **Settings → Masking:** keep **Balanced** or **Strict** (it hides what people type).
5. **Settings → Setup → Cookies:** we already ask for consent before Clarity loads, so no extra Clarity banner is needed.

## 3. Google Search Console: about 10 minutes
1. Go to **search.google.com/search-console** → **Add property**.
2. Choose **URL prefix** (not "Domain": you don't own `vercel.app`). Type `https://dance-tonight.vercel.app/` → **Continue**.
3. Choose **HTML tag**. It shows `<meta name="google-site-verification" content="…" />`. Copy **only the part inside content="…"**.
4. **Don't press Verify yet.** Do step 4 below first, then come back and press **Verify**.
5. After it's verified: **Sitemaps** (left menu) → type `sitemap.xml` → **Submit**.
6. Optional: **URL inspection** → paste `https://dance-tonight.vercel.app/` → **Request indexing**.

## 4. Add the 3 codes in Vercel: about 5 minutes
1. **vercel.com** → project **dance-tonight** → **Settings → Environment Variables**.
2. Add each one, ticking **Production** and **Preview**:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_GA_ID` | your `G-…` Measurement ID |
| `NEXT_PUBLIC_CLARITY_ID` | your Clarity project ID |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | the Search Console code from step 3 |

3. **Deployments** → the latest Production deployment → **⋯ → Redeploy**. (`NEXT_PUBLIC_` codes are added when the app is built, so a redeploy is needed.)
4. Open the live site: the cookie banner appears. Press **Accept analytics**.
5. Back in Search Console, press **Verify**. In Google Analytics, **Reports → Realtime** should show you within a minute. Clarity shows data after about 2 hours.

Tell Claude when it's done, and it will check that the tags are live.
