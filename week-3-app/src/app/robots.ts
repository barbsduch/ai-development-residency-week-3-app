import type { MetadataRoute } from "next";
import { AI_BOTS, PRIVATE_PATHS, siteUrl } from "@/lib/site";

// Week 9: robots.txt. Every good bot (search engines and AI bots) may read the public pages.
// Private pages are off limits. Bad bots ignore this file, so they are blocked by the
// firewall instead (ADR 0009 and 0011).
export default function robots(): MetadataRoute.Robots {
  const disallow = [...PRIVATE_PATHS];
  const aiBots = [...AI_BOTS.search, ...AI_BOTS.userFetch, ...AI_BOTS.training];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      // Named on purpose: a bot that finds its own group ignores the "*" group.
      { userAgent: aiBots, allow: ["/", "/llms.txt"], disallow },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
