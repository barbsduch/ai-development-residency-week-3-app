import type { City } from "@/lib/auth/types";
import { venueDate, venueTime } from "@/lib/nights/format";
import type { NightInput, OwnNight } from "./organiser";

export interface Draft {
  image_url: string | null;
  source_url: string;
  ticket_url: string;
  name: string;
  date: string;
  start: string;
  end: string;
  venue_name: string;
  address: string;
  city: City | "";
  latitude: number | null;
  longitude: number | null;
  styles: NightInput["styles"];
  level: NightInput["level"];
  class_before: string;
  description: string;
  free: boolean;
  price: string;
  price_note: string;
  /** "Good to know": every one optional. */
  music: string;
  partner: "" | "yes" | "no";
  lgbtq: boolean;
  switching: boolean;
  dress: string;
  payment: string;
  accessibility: string;
  parking: string;
}

export const EMPTY: Draft = {
  image_url: null,
  source_url: "",
  ticket_url: "",
  name: "",
  date: "",
  start: "21:00",
  end: "01:00",
  venue_name: "",
  address: "",
  city: "",
  latitude: null,
  longitude: null,
  styles: [],
  level: null,
  class_before: "",
  description: "",
  free: false,
  price: "",
  price_note: "",
  music: "",
  partner: "",
  lgbtq: false,
  switching: false,
  dress: "",
  payment: "",
  accessibility: "",
  parking: "",
};

export function fromNight(n: OwnNight): Draft {
  return {
    image_url: n.image_url,
    source_url: n.source_url ?? "",
    ticket_url: n.ticket_url ?? "",
    music: n.details?.music ?? "",
    partner: n.details?.partner_needed === undefined ? "" : n.details.partner_needed ? "yes" : "no",
    lgbtq: !!n.details?.lgbtq_friendly,
    switching: !!n.details?.switch_friendly,
    dress: n.details?.dress ?? "",
    payment: n.details?.payment ?? "",
    accessibility: n.details?.accessibility ?? "",
    parking: n.details?.parking ?? "",
    name: n.name,
    date: venueDate(n.starts_at),
    start: venueTime(n.starts_at),
    end: venueTime(n.ends_at),
    venue_name: n.venue_name,
    address: n.address,
    city: n.city,
    latitude: n.latitude,
    longitude: n.longitude,
    styles: n.styles,
    level: n.level,
    class_before: n.class_before ?? "",
    description: n.description ?? "",
    free: n.price_pence === 0,
    price: n.price_pence ? (n.price_pence / 100).toFixed(2).replace(/\.00$/, "") : "",
    price_note: n.price_note ?? "",
  };
}

export type Errors = Partial<Record<"name" | "date" | "start" | "end" | "venue_name" | "address" | "city" | "pin" | "styles" | "price" | "source_url" | "ticket_url", string>>;

// UK wall time can match BST, GMT or neither (when clocks go forward).
// Keep an existing choice in the repeated autumn hour, otherwise use the first occurrence.
function instant(date: string, time: string, original?: string) {
  if (original && venueDate(original) === date && venueTime(original) === time) return original;
  const utc = Date.parse(`${date}T${time}:00Z`);
  if (!Number.isFinite(utc)) return;
  return [utc - 3_600_000, utc]
    .map((ms) => new Date(ms).toISOString())
    .find((iso) => venueDate(iso) === date && venueTime(iso) === time);
}

function validLink(value: string) {
  if (!/^https?:\/\/[^/\s]/i.test(value) || /[\s\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password && url.hostname.split(".").length > 1 && url.hostname.split(".").every(Boolean);
  } catch {
    return false;
  }
}

export function parseNight(d: Draft, existing: OwnNight | null, es = false, now = new Date()): { errors: Errors; input?: NightInput } {
  const errors: Errors = {};
  const link = d.source_url.trim();
  if (link.length > 300) errors.source_url = es ? "Usa un enlace de 300 caracteres o menos." : "Use a link of 300 characters or fewer.";
  else if (link && !validLink(link)) errors.source_url = "Enter a full link starting with https://";
  const tickets = d.ticket_url.trim();
  if (tickets.length > 300) errors.ticket_url = es ? "Usa un enlace de 300 caracteres o menos." : "Use a link of 300 characters or fewer.";
  else if (tickets && !validLink(tickets)) errors.ticket_url = "Enter a full link starting with https://";
  if (!d.name.trim()) errors.name = "Enter the name of the night.";

  const midnight = Date.parse(`${d.date}T00:00:00Z`);
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(d.date) && Number.isFinite(midnight) && new Date(midnight).toISOString().slice(0, 10) === d.date;
  if (!validDate) errors.date = "Choose the date.";
  if (!d.start) errors.start = "Enter the start time.";
  if (!d.end) errors.end = "Enter the end time.";
  const endDate = validDate && d.end < d.start ? new Date(midnight + 86_400_000).toISOString().slice(0, 10) : d.date;
  const start = validDate && d.start && instant(d.date, d.start, existing?.starts_at);
  const end = validDate && d.end && instant(endDate, d.end, existing?.ends_at);
  if (validDate) {
    const skipped = es ? "Esa hora no existe por el cambio horario. Elige otra." : "The clocks skip this time. Choose a different time.";
    if (d.start && !start) errors.start = skipped;
    if (d.end && !end) errors.end = skipped;
    if (start && end && Date.parse(end) <= Date.parse(start)) {
      errors.end = es ? "Elige una hora de fin distinta de la de inicio." : "Choose a different end time from the start time.";
    } else if (end && Date.parse(end) <= now.getTime()) {
      if (d.date < venueDate(now.toISOString())) errors.date = "Choose today or a later date.";
      else errors.end = es ? "El evento ya ha terminado. Cambia la fecha o la hora de fin." : "This night has already ended. Change the date or end time.";
    }
  }
  if (!d.venue_name.trim()) errors.venue_name = "Enter the venue name.";
  if (!d.address.trim()) errors.address = "Enter the address.";
  if (!d.city) errors.city = "Choose the city.";
  if (d.latitude === null || !Number.isFinite(d.latitude) || Math.abs(d.latitude) > 90 ||
      d.longitude === null || !Number.isFinite(d.longitude) || Math.abs(d.longitude) > 180) {
    errors.pin = "Find the address on the map, so dancers can see where it is.";
  }
  if (d.styles.length === 0) errors.styles = "Pick at least one dance.";
  const price = d.price.trim().replace(/^£\s*/, "").replace(",", ".");
  const pence = d.free ? 0 : Math.round(Number(price) * 100);
  if (!d.free && (!/^\d+(?:\.\d{1,2})?$/.test(price) || pence <= 0 || pence > 2_147_483_647)) {
    errors.price = "Enter the price in pounds, for example 6 or 6.50. Or tick “Free entry”.";
  }
  if (Object.keys(errors).length || !start || !end || !d.city || d.latitude === null || d.longitude === null) return { errors };
  return { errors, input: {
    name: d.name.trim(),
    starts_at: start,
    ends_at: end,
    venue_name: d.venue_name.trim(),
    address: d.address.trim(),
    city: d.city,
    latitude: Number(d.latitude.toFixed(6)),
    longitude: Number(d.longitude.toFixed(6)),
    price_pence: pence,
    price_note: d.price_note.trim() || null,
    styles: d.styles,
    level: d.level,
    class_before: d.class_before.trim() || null,
    description: d.description.trim() || null,
    image_url: d.image_url,
    source_url: link || null,
    ticket_url: tickets || null,
    details: detailsFrom(d),
  } };
}

/** Keep only what the organiser filled in, each trimmed to a sensible length. */
export function detailsFrom(d: Draft): NightInput["details"] {
  const text = (v: string) => v.trim().slice(0, 120) || undefined;
  const out: NightInput["details"] = {
    music: text(d.music),
    dress: text(d.dress),
    payment: text(d.payment),
    accessibility: text(d.accessibility),
    parking: text(d.parking),
    partner_needed: d.partner === "" ? undefined : d.partner === "yes",
    lgbtq_friendly: d.lgbtq || undefined,
    switch_friendly: d.switching || undefined,
  };
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v !== undefined)) as NightInput["details"];
}
