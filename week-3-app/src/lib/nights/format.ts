// Pure helpers: words and numbers shown on cards, and the filter/sort rules.
import { CITIES, DANCE_LEVELS, DANCE_STYLES, labelFor, labelsFor } from "@/lib/options";
import type { Filters, Night, Place, When } from "./types";

export const CITY_CENTRES: Record<"edinburgh" | "glasgow" | "manchester", { latitude: number; longitude: number }> = {
  edinburgh: { latitude: 55.9533, longitude: -3.1883 },
  glasgow: { latitude: 55.8642, longitude: -4.2518 },
  manchester: { latitude: 53.4808, longitude: -2.2426 },
};

/** Nights further than this from "near me" are hidden. */
export const NEAR_RADIUS_MILES = 25;

export const WHEN_OPTIONS: { value: When; label: string }[] = [
  { value: "any", label: "Any day" },
  { value: "tonight", label: "Tonight" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "weekend", label: "This weekend" },
  { value: "week", label: "Next 7 days" },
];

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function daysFromToday(iso: string, now = new Date()) {
  return Math.round((startOfDay(new Date(iso)).getTime() - startOfDay(now).getTime()) / 86_400_000);
}

export function dayLabel(iso: string, now = new Date()): string {
  const diff = daysFromToday(iso, now);
  if (diff === 0) return new Date(iso).getHours() >= 17 ? "Tonight" : "Today";
  if (diff === 1) return "Tomorrow";
  return new Date(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

function clock(iso: string): string {
  const d = new Date(iso);
  const h = d.getHours();
  const m = d.getMinutes();
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12}${suffix}` : `${h12}:${String(m).padStart(2, "0")}${suffix}`;
}

export function timeRange(n: Pick<Night, "starts_at" | "ends_at">): string {
  return `${clock(n.starts_at)} to ${clock(n.ends_at)}`;
}

export function whenLabel(n: Night, now = new Date(), locale = "en"): string {
  if (locale === "es") {
    const days = daysFromToday(n.starts_at, now);
    const day = days === 0 ? "Hoy" : days === 1 ? "Mañana" :
      new Date(n.starts_at).toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" });
    const time = (iso: string) => new Date(iso).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
    return `${day} · ${time(n.starts_at)} – ${time(n.ends_at)}`;
  }
  return `${dayLabel(n.starts_at, now)} · ${timeRange(n)}`;
}

export function priceLabel(n: Pick<Night, "price_pence">): string {
  if (n.price_pence === 0) return "Free";
  const pounds = n.price_pence / 100;
  return Number.isInteger(pounds) ? `£${pounds}` : `£${pounds.toFixed(2)}`;
}

export function stylesLabel(n: Night): string {
  return labelsFor(DANCE_STYLES, n.styles);
}

export function levelLabel(n: Night): string {
  return labelFor(DANCE_LEVELS, n.level) ?? "Not listed";
}

export function cityLabel(city: string): string {
  return CITIES.find((c) => c.value === city)?.label ?? city;
}

/** Straight-line distance in miles (UK readers think in miles). */
export function milesBetween(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const R = 3958.8;
  const rad = (x: number) => (x * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function distanceLabel(miles: number): string {
  if (miles < 0.1) return "Under 0.1 miles away";
  return `${miles < 10 ? miles.toFixed(1) : Math.round(miles)} miles away`;
}

export type StatusInfo = { tone: "confirmed" | "waiting" | "changed" | "cancelled"; label: string };

/** Status is always words (+ an icon), never colour alone. */
export function statusInfo(n: Night, now = new Date()): StatusInfo {
  if (n.status === "cancelled") return { tone: "cancelled", label: "Cancelled" };
  if (n.status === "changed") return { tone: "changed", label: "Changed" };
  if (n.confirmed_at && daysFromToday(n.confirmed_at, now) === 0) return { tone: "confirmed", label: "Confirmed today" };
  return { tone: "waiting", label: "Not confirmed yet" };
}

function matchesWhen(n: Night, when: When, now: Date): boolean {
  if (Date.parse(n.ends_at) <= now.getTime()) return false;
  // A social that started yesterday can still be running after midnight.
  const diff = Math.max(0, daysFromToday(n.starts_at, now));
  switch (when) {
    case "any":
      return true;
    case "tonight":
      return diff === 0;
    case "tomorrow":
      return diff === 1;
    case "week":
      return diff <= 6;
    case "weekend": {
      // Friday to Sunday of this week (today counts if it's already the weekend).
      const today = now.getDay(); // 0 Sun … 6 Sat
      const toFri = today === 0 ? -2 : 5 - today;
      const from = Math.max(0, toFri);
      const toSun = today === 0 ? 0 : 7 - today;
      return diff >= from && diff <= toSun;
    }
  }
}

/** Every word typed must appear somewhere: name, venue, address, area, organiser or dance style. */
export function matchesQuery(n: Night, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const text = [n.name, n.venue_name, n.address, cityLabel(n.city), n.organiser_name, stylesLabel(n), n.description ?? ""]
    .join(" ")
    .toLowerCase();
  return words.every((w) => text.includes(w));
}

export interface NightView {
  night: Night;
  miles: number | null;
}

/** Filter, then sort: soonest first; with "near me", nearest first on the same day. */
export function applyFilters(nights: Night[], place: Place | null, f: Filters, now = new Date()): NightView[] {
  const origin =
    place?.kind === "near" ? { latitude: place.latitude, longitude: place.longitude } : null;
  const typed = f.query.trim().length > 0;
  return nights
    .filter((n) => new Date(n.ends_at) > now)
    // A typed search looks in every city (typing "Glasgow" should work even if Edinburgh is picked).
    .filter((n) => (place?.kind === "city" && !typed ? n.city === place.city : true))
    .map((n) => ({ night: n, miles: origin ? milesBetween(origin, n) : null }))
    .filter((v) => (v.miles === null || typed ? true : v.miles <= NEAR_RADIUS_MILES))
    .filter(({ night: n }) => matchesWhen(n, f.when, now))
    .filter(({ night: n }) => matchesQuery(n, f.query))
    .filter(({ night: n }) => (f.styles.length ? n.styles.some((s) => f.styles.includes(s)) : true))
    .filter(({ night: n }) => (f.level ? n.level === f.level : true))
    .filter(({ night: n }) => (f.freeOnly ? n.price_pence === 0 : true))
    .sort((a, b) => {
      const day = daysFromToday(a.night.starts_at, now) - daysFromToday(b.night.starts_at, now);
      if (day !== 0) return day;
      if (a.miles !== null && b.miles !== null) return a.miles - b.miles;
      return a.night.starts_at.localeCompare(b.night.starts_at);
    });
}

/** Number of filters set inside the "Filters" dialog (not counting "when"). */
export function extraFilterCount(f: Filters): number {
  return f.styles.length + (f.level ? 1 : 0) + (f.freeOnly ? 1 : 0);
}

export function directionsUrl(n: Night): string {
  return `https://www.google.com/maps/search/?api=1&query=${n.latitude}%2C${n.longitude}`;
}
