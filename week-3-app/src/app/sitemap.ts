import type { MetadataRoute } from "next";
import { listRealNights } from "@/lib/nights/server";
import { PUBLIC_PAGES, siteUrl } from "@/lib/site";

// Week 9: the list of public pages for search engines. Real upcoming nights are added;
// demo nights are left out because they are made up (ADR 0010).
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const pages = PUBLIC_PAGES.map((p) => ({
    url: `${base}${p.path === "/" ? "/" : p.path}`,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));
  const nights = (await listRealNights()).map((n) => ({
    url: `${base}/nights/${n.id}`,
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));
  return [...pages, ...nights];
}
