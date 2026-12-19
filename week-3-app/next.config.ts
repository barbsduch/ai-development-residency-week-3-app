import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/securityHeaders";
import { PRIVATE_PATHS } from "./src/lib/site";

const nextConfig: NextConfig = {
  // Week 9: put page titles and descriptions in the <head> for every visitor. Next.js
  // otherwise streams them into the <body> for browsers it doesn't know as bots, and
  // AI bots, Lighthouse and share previews may then miss them (ADR 0008).
  htmlLimitedBots: /.*/,
  // Week 6 fix F-03: security headers on every page and API route.
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NODE_ENV !== "production") },
      // Week 9: personal pages and flow steps stay out of Google and AI answers (ADR 0009).
      // "/account/:path*" also matches "/account" itself.
      ...PRIVATE_PATHS.map((path) => ({
        source: `${path.replace(/\/$/, "")}/:path*`,
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      })),
    ];
  },
};

export default nextConfig;
