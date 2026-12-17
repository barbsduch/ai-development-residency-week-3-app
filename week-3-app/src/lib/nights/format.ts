// Pure helpers: words and numbers shown on cards, and the filter/sort rules.
import { CITIES, DANCE_LEVELS, DANCE_STYLES, labelFor, labelsFor } from "@/lib/options";
import type { Filters, Night, Place, When } from "./types";
import type { City } from "@/lib/auth/types";

export const CITY_CENTRES: Record<Exclude<City, "other">, { latitude: number; longitude: number }> = {
  edinburgh: { latitude: 55.9533, longitude: -3.1883 },
  glasgow: { latitude: 55.8642, longitude: -4.2518 },
  manchester: { latitude: 53.4808, longitude: -2.2426 },
  liverpool: { latitude: 53.4084, longitude: -2.9916 },
  london: { latitude: 51.5074, longitude: -0.1278 },
};

/** The cities with listings, north to south. One list for chips, chooser and saved choice. */
export const MAIN_CITIES = Object.keys(CITY_CENTRES) as Exclude<City, "other">[];

export function isMainCity(value: unknown): value is Exclude<City, "other"> {
  return typeof value === "string" && (MAIN_CITIES as string[]).includes(value);
}

/** Nights further than this from "near me" are hidden. */
export const NEAR_RADIUS_MILES = 25;

export const WHEN_OPTIONS: { value: When; label: string }[] = [
  { value: "any", label: "Any day" },
  { value: "tonight", label: "Tonight" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "weekend", label: "This weekend" },
  { value: "week", label: "Next 7 days" },
];

// All venues are in Britain. Use the venue's calendar even if a visitor is
// travelling, and count dates rather than 24-hour periods across clock changes.
const timeZone = "Europe/London";
const calendar = new Intl.DateTimeFormat("sv-SE", { timeZone });
const time = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const dateOptions = { timeZone, weekday: "short", day: "numeric", month: "short" } as const;
const shortDates = { en: new Intl.DateTimeFormat("en-GB", dateOptions), es: new Intl.DateTimeFormat("es-ES", dateOptions) };

/** YYYY-MM-DD for a UK venue. */
export function venueDate(iso: string | Date): string {
  return calendar.format(new Date(iso));
}

/** HH:mm for a UK venue. */
export function venueTime(iso: string): string {
  return time.format(new Date(iso));
}

function venueDay(iso: string | Date) {
  return Date.parse(venueDate(iso)) / 86_400_000;
}

function daysFromToday(iso: string, now = new Date()) {
  return venueDay(iso) - venueDay(now);
}

export function dayLabel(iso: string, now = new Date()): string {
  const diff = daysFromToday(iso, now);
  if (diff === 0) return venueTime(iso) >= "17:00" ? "Tonight" : "Today";
  if (diff === 1) return "Tomorrow";
  return shortDates.en.format(new Date(iso));
}

function clock(iso: string): string {
  const [h, m] = venueTime(iso).split(":").map(Number);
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
      shortDates.es.format(new Date(n.starts_at));
    return `${day} · ${venueTime(n.starts_at)} – ${venueTime(n.ends_at)}`;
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

export type StatusInfo = { tone: "confirmed" | "waiting" | "upcoming" | "changed" | "cancelled" | "ended"; label: string };

/**
 * Status is always words (+ an icon), never colour alone.
 * Organisers confirm on the day, so a future night isn't "unconfirmed": it's
 * "Confirmed on the day". Only today's nights can still be "Not confirmed yet".
 */
export function statusInfo(n: Night, now = new Date()): StatusInfo {
  if (n.status === "cancelled") return { tone: "cancelled", label: "Cancelled" };
  if (Date.parse(n.ends_at) <= now.getTime()) return { tone: "ended", label: "Ended" };
  if (n.status === "changed") return { tone: "changed", label: "Changed" };
  if (n.confirmed_at && daysFromToday(n.confirmed_at, now) === 0) return { tone: "confirmed", label: "Confirmed today" };
  if (daysFromToday(n.starts_at, now) > 0) return { tone: "upcoming", label: "Confirmed on the day" };
  return { tone: "waiting", label: "Not confirmed yet" };
}

function matchesWhen(when: When, day: number, today: number): boolean {
  // A social that started yesterday can still be running after midnight.
  const diff = Math.max(0, day - today);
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
      const weekday = new Date(today * 86_400_000).getUTCDay();
      const toSun = (7 - weekday) % 7;
      return diff >= toSun - 2 && diff <= toSun;
    }
  }
}

function searchText(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/['’]/g, "").replace(/[\p{Pd}_]/gu, " ");
}

/** Every word typed must appear somewhere: name, venue, address, area, organiser or dance style. */
export function matchesQuery(n: Night, query: string): boolean {
  const words = searchText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const text = searchText([n.name, n.venue_name, n.address, cityLabel(n.city), n.organiser_name, stylesLabel(n), n.description ?? ""].join(" "));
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
  const typed = searchText(f.query).trim().length > 0;
  const today = venueDay(now);
  return nights
    .filter((n) => Date.parse(n.ends_at) > now.getTime() && Number.isFinite(Date.parse(n.starts_at)))
    // A typed search looks in every city (typing "Glasgow" should work even if Edinburgh is picked).
    .filter((n) => (place?.kind === "city" && !typed ? n.city === place.city : true))
    .filter((n) => !f.styles.length || n.styles.some((s) => f.styles.includes(s)))
    .filter((n) => !f.level || n.level === f.level)
    .filter((n) => !f.freeOnly || n.price_pence === 0)
    .filter((n) => !typed || matchesQuery(n, f.query))
    .map((n) => ({ night: n, miles: origin ? milesBetween(origin, n) : null, day: venueDay(n.starts_at) }))
    .filter(({ miles }) => miles === null || typed || miles <= NEAR_RADIUS_MILES)
    .filter(({ day }) => matchesWhen(f.when, day, today))
    .sort((a, b) => {
      if (a.day !== b.day) return a.day - b.day;
      if (a.miles !== null && b.miles !== null && a.miles !== b.miles) return a.miles - b.miles;
      return Date.parse(a.night.starts_at) - Date.parse(b.night.starts_at);
    })
    .map(({ night, miles }) => ({ night, miles }));
}

/** Number of filters set inside the "Filters" dialog (not counting "when"). */
export function extraFilterCount(f: Filters): number {
  return f.styles.length + (f.level ? 1 : 0) + (f.freeOnly ? 1 : 0);
}

export function directionsUrl(n: Night): string {
  return `https://www.google.com/maps/search/?api=1&query=${n.latitude}%2C${n.longitude}`;
}
