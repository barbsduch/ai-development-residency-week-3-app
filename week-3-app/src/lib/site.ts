// Week 9 (SEO and AEO): facts about the site that search engines and AI bots read.
// One place, so the sitemap, robots.txt, page tags and structured data always agree.
// Decisions: docs/adr/0008 to 0011.

/** The public web address. Set NEXT_PUBLIC_SITE_URL in Vercel when a custom domain is added. */
export const PRODUCTION_URL = "https://dance-tonight.vercel.app";

export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  const local = !configured || /localhost|127\.0\.0\.1/.test(configured);
  // A local address must never end up in a production sitemap or canonical link.
  if (local && process.env.NODE_ENV === "production") return PRODUCTION_URL;
  return new URL(configured ?? "http://localhost:3000").origin;
}

export const SITE_NAME = "Dance Tonight";

/** Answer-first summary: the sentence we want search engines and AI answers to repeat. */
export const SITE_DESCRIPTION =
  "Dance Tonight shows Afro-Latin dance nights in the UK (salsa, bachata, kizomba and more) that the organiser has confirmed are really on, and whether each night suits your style, level and city.";

/** Public pages anyone can read. These go in the sitemap. */
export const PUBLIC_PAGES = [
  { path: "/", changeFrequency: "daily", priority: 1 },
  { path: "/swipe", changeFrequency: "daily", priority: 0.6 },
  { path: "/quiz", changeFrequency: "monthly", priority: 0.5 },
  { path: "/organisers", changeFrequency: "monthly", priority: 0.7 },
  { path: "/signup", changeFrequency: "yearly", priority: 0.4 },
  { path: "/login", changeFrequency: "yearly", priority: 0.3 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
] as const;

/**
 * Pages that belong to one person, or are steps inside a flow. Search engines and AI bots
 * should not list them (robots.txt "Disallow" plus a "noindex" tag on the page).
 */
export const PRIVATE_PATHS = [
  "/account", "/my-nights", "/home", "/welcome", "/auth", "/check-email",
  "/forgot-password", "/reset-password", "/api/",
] as const;

/**
 * Good AI bots, by job (ADR 0009). We allow all of them, so Dance Tonight can be found and
 * quoted in AI answers. Each one is named so a future change is one line, and so a CI
 * check can prove none of them is blocked by mistake.
 */
export const AI_BOTS = {
  search: ["OAI-SearchBot", "Claude-SearchBot", "PerplexityBot"],
  userFetch: ["ChatGPT-User", "Claude-User", "Perplexity-User"],
  training: ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot"],
} as const;
