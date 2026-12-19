// Week 9 (AEO): structured data (schema.org JSON-LD). Hidden labels in the page that tell
// Google and AI bots "this is a website", "this is who runs it", "this is a dance event".
// Pure functions, unit tested in tests/seo.test.mjs. Decision: docs/adr/0010.
import type { Night } from "@/lib/nights/types";
import { DANCE_LEVELS, DANCE_STYLES, labelFor, labelsFor } from "@/lib/options";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

type Json = Record<string, unknown>;

export function websiteSchema(base: string): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${base}/#website`,
    name: SITE_NAME,
    url: `${base}/`,
    description: SITE_DESCRIPTION,
    inLanguage: ["en-GB", "es"],
    publisher: { "@id": `${base}/#organization` },
  };
}

export function organizationSchema(base: string): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${base}/#organization`,
    name: SITE_NAME,
    url: `${base}/`,
    // Google wants a raster logo of at least 112 px: the 180 px app icon.
    logo: `${base}/apple-icon`,
    description: SITE_DESCRIPTION,
    areaServed: { "@type": "Country", name: "United Kingdom" },
  };
}

const STATUS: Record<Night["status"], string> = {
  on: "https://schema.org/EventScheduled",
  changed: "https://schema.org/EventRescheduled",
  cancelled: "https://schema.org/EventCancelled",
};

/**
 * One dance night as a schema.org Event. Demo listings are made up, so they get no Event
 * data: marking fake events as real would mislead search engines and AI answers (ADR 0010).
 */
export function nightEventSchema(night: Night, base: string): Json | null {
  if (night.isDemo) return null;
  const url = `${base}/nights/${night.id}`;
  const styles = labelsFor(DANCE_STYLES, night.styles);
  const level = labelFor(DANCE_LEVELS, night.level);
  return {
    "@context": "https://schema.org",
    "@type": "DanceEvent",
    "@id": url,
    name: night.name,
    url,
    startDate: night.starts_at,
    endDate: night.ends_at,
    eventStatus: STATUS[night.status] ?? STATUS.on,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    description: night.description || `${styles} night${level ? ` (${level})` : ""} at ${night.venue_name}.`,
    ...(night.image_url ? { image: [night.image_url] } : {}),
    location: {
      "@type": "Place",
      name: night.venue_name,
      address: night.address,
      geo: { "@type": "GeoCoordinates", latitude: night.latitude, longitude: night.longitude },
    },
    organizer: { "@type": "Organization", name: night.organiser_name },
    offers: {
      "@type": "Offer",
      price: (night.price_pence / 100).toFixed(2),
      priceCurrency: "GBP",
      availability: night.status === "cancelled" ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
      url: night.ticket_url || url,
    },
    ...(styles ? { keywords: styles } : {}),
  };
}

/** Safe text for a <script type="application/ld+json"> tag: "<" can't close the tag early. */
export function jsonLd(data: Json | Json[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
