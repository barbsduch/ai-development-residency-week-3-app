import type { Metadata } from "next";
import { cache } from "react";
import { NightDetailsView } from "@/views/NightDetails";
import { getPublicNight } from "@/lib/nights/server";
import { cityLabel, priceLabel, stylesLabel, timeRange } from "@/lib/nights/format";
import { jsonLd, nightEventSchema } from "@/lib/seo/structuredData";
import { siteUrl } from "@/lib/site";

// Week 9: the night is read on the server, so its title, description and event data are in
// the first HTML that Google and AI bots receive (ADR 0008 and 0010).
const loadNight = cache(getPublicNight);
const DAY = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", day: "numeric", month: "short" });

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const night = await loadNight(id);
  if (!night) return { title: "Night", robots: { index: false } };
  const when = `${DAY.format(new Date(night.starts_at))}, ${timeRange(night)}`;
  const description = `${night.isDemo ? "Demo listing. " : ""}${stylesLabel(night) || "Dance"} night at ${night.venue_name}, ${cityLabel(night.city)}. ${when}. ${priceLabel(night)}.`;
  return {
    title: night.isDemo ? `${night.name} (demo)` : night.name,
    description,
    alternates: { canonical: `/nights/${night.id}` },
    openGraph: { type: "website", title: night.name, description, url: `/nights/${night.id}` },
    // Demo nights are made up: keep them out of search results (ADR 0010).
    robots: night.isDemo ? { index: false, follow: true } : undefined,
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const night = await loadNight(id);
  const event = night && nightEventSchema(night, siteUrl());
  return (
    <>
      {event && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(event) }} />}
      <NightDetailsView key={id} id={id} initial={night} />
    </>
  );
}
