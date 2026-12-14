// DUMMY DATA. Made-up nights, organisers and venues for the demo.
// Delete this file (and point repository.ts at Supabase) when the real database is ready.
// Dates are worked out from today, so the feed always has nights "tonight" and "this week".
import type { Night } from "./types";

type Seed = Omit<Night, "starts_at" | "ends_at" | "confirmed_at"> & {
  /** Days from today (0 = tonight). */
  day: number;
  start: string; // "21:00"
  end: string; // "01:00" (next day if earlier than start)
  /** Hours ago the organiser confirmed. null = not confirmed. */
  confirmedHoursAgo: number | null;
};

const SEEDS: Seed[] = [
  {
    id: "n01", organiser_name: "Casa Clave", name: "Salsa Social at The Lantern Rooms",
    day: 0, start: "21:00", end: "01:00", venue_name: "The Lantern Rooms", address: "12 Cowgate, Edinburgh",
    city: "edinburgh", latitude: 55.9489, longitude: -3.1876, price_pence: 600, price_note: "£4 before 9:30pm",
    styles: ["salsa", "cha_cha"], level: "improver", class_before: "Beginner class 8pm",
    description: "Friendly weekly social with a short beginner class first. Mostly Cuban and LA salsa, some cha-cha.",
    image_url: null, status: "on", status_note: null, confirmedHoursAgo: 3, source_url: null, going_count: 23,
  },
  {
    id: "n02", organiser_name: "Bachata Leith", name: "Bachata by the Shore",
    day: 0, start: "20:00", end: "23:30", venue_name: "Harbour Hall", address: "4 Shore Place, Leith, Edinburgh",
    city: "edinburgh", latitude: 55.9756, longitude: -3.1699, price_pence: 500, price_note: null,
    styles: ["bachata"], level: "beginner", class_before: "Footwork class 7:30pm",
    description: "Relaxed bachata night by the water. New dancers are welcome, no partner needed.",
    image_url: null, status: "changed", status_note: "Starts later tonight: 8:30pm", confirmedHoursAgo: 1, source_url: null, going_count: 14,
  },
  {
    id: "n03", organiser_name: "Kizomba Kollective", name: "Kizomba Night",
    day: 1, start: "21:30", end: "01:30", venue_name: "The Old Print Works", address: "88 Fountainbridge, Edinburgh",
    city: "edinburgh", latitude: 55.9425, longitude: -3.2105, price_pence: 800, price_note: null,
    styles: ["kizomba"], level: "intermediate", class_before: null,
    description: "Kizomba and urban kiz, dim lights, good floor.",
    image_url: null, status: "on", status_note: null, confirmedHoursAgo: null, source_url: null, going_count: 9,
  },
  {
    id: "n04", organiser_name: "Ritmo Edinburgh", name: "Free Rueda in the Park",
    day: 3, start: "14:00", end: "16:00", venue_name: "The Meadows bandstand", address: "Melville Drive, Edinburgh",
    city: "edinburgh", latitude: 55.9408, longitude: -3.1925, price_pence: 0, price_note: null,
    styles: ["salsa"], level: "new_to_it", class_before: null,
    description: "Casino rueda outdoors, all welcome. Bring water.",
    image_url: null, status: "on", status_note: null, confirmedHoursAgo: null, source_url: null, going_count: 31,
  },
  {
    id: "n05", organiser_name: "Casa Clave", name: "Latin Mix Party",
    day: 4, start: "22:00", end: "02:00", venue_name: "Cellar Nine", address: "9 Rose Street, Edinburgh",
    city: "edinburgh", latitude: 55.9527, longitude: -3.1982, price_pence: 1000, price_note: "£7 before 10:30pm",
    styles: ["salsa", "bachata", "reggaeton", "merengue"], level: null, class_before: null,
    description: null,
    image_url: null, status: "cancelled", status_note: "Venue closed for repairs", confirmedHoursAgo: 5, source_url: null, going_count: 0,
  },
  {
    id: "n06", organiser_name: "Glasgow Salsa Collective", name: "Merchant City Salsa Social",
    day: 0, start: "20:30", end: "00:30", venue_name: "The Merchant Rooms", address: "41 Candleriggs, Glasgow",
    city: "glasgow", latitude: 55.8590, longitude: -4.2440, price_pence: 700, price_note: null,
    styles: ["salsa"], level: "improver", class_before: "Improvers class 7:30pm",
    description: "Glasgow's big salsa social. Two rooms: salsa and a small bachata room.",
    image_url: null, status: "on", status_note: null, confirmedHoursAgo: 2, source_url: null, going_count: 40,
  },
  {
    id: "n07", organiser_name: "Sabor Glasgow", name: "Bachata & Kizomba West End",
    day: 1, start: "20:00", end: "23:59", venue_name: "West End Studio", address: "210 Byres Road, Glasgow",
    city: "glasgow", latitude: 55.8745, longitude: -4.2930, price_pence: 600, price_note: null,
    styles: ["bachata", "kizomba"], level: "beginner", class_before: "Beginner class 7pm",
    description: "Half bachata, half kizomba. Good first night out.",
    image_url: null, status: "on", status_note: null, confirmedHoursAgo: null, source_url: null, going_count: 18,
  },
  {
    id: "n08", organiser_name: "Rumba Raíz", name: "Afro-Cuban Rumba Workshop & Social",
    day: 5, start: "18:00", end: "22:00", venue_name: "Southside Community Hall", address: "15 Victoria Road, Glasgow",
    city: "glasgow", latitude: 55.8418, longitude: -4.2580, price_pence: 1200, price_note: "Social only £5",
    styles: ["afro_cuban_rumba", "salsa"], level: "intermediate", class_before: "Rumba workshop 6pm",
    description: "Live percussion. Workshop first, then social dancing.",
    image_url: null, status: "on", status_note: null, confirmedHoursAgo: null, source_url: null, going_count: 12,
  },
  {
    id: "n09", organiser_name: "Manchester Latin Nights", name: "Salsa on the Quays",
    day: 0, start: "21:00", end: "01:00", venue_name: "Dockside Ballroom", address: "3 Quay Street, Manchester",
    city: "manchester", latitude: 53.4795, longitude: -2.2530, price_pence: 800, price_note: null,
    styles: ["salsa", "bachata"], level: "improver", class_before: "Beginner class 8pm",
    description: "Big floor, two DJs. Salsa downstairs, bachata upstairs.",
    image_url: null, status: "on", status_note: null, confirmedHoursAgo: 4, source_url: null, going_count: 55,
  },
  {
    id: "n10", organiser_name: "Kizz MCR", name: "Kizomba Lounge",
    day: 2, start: "20:30", end: "00:00", venue_name: "Ancoats Loft", address: "27 Blossom Street, Manchester",
    city: "manchester", latitude: 53.4840, longitude: -2.2290, price_pence: 700, price_note: null,
    styles: ["kizomba"], level: "beginner", class_before: "Intro class 7:30pm",
    description: "Small, friendly kizomba night. Lots of beginners.",
    image_url: null, status: "on", status_note: null, confirmedHoursAgo: null, source_url: null, going_count: 16,
  },
  {
    id: "n11", organiser_name: "Manchester Latin Nights", name: "Reggaeton & Merengue Party",
    day: 4, start: "22:00", end: "03:00", venue_name: "Northern Quarter Club", address: "60 Oldham Street, Manchester",
    city: "manchester", latitude: 53.4838, longitude: -2.2350, price_pence: 1000, price_note: null,
    styles: ["reggaeton", "merengue"], level: null, class_before: null,
    description: "Party night, no classes. Come dance.",
    image_url: null, status: "on", status_note: null, confirmedHoursAgo: null, source_url: null, going_count: 72,
  },
  {
    id: "n12", organiser_name: "Cha Cha Club", name: "Cha-cha & Salsa Brunch",
    day: 6, start: "12:00", end: "15:00", venue_name: "The Green Room Café", address: "8 Wilmslow Road, Manchester",
    city: "manchester", latitude: 53.4560, longitude: -2.2265, price_pence: 0, price_note: "Free entry, buy a drink",
    styles: ["cha_cha", "salsa"], level: "new_to_it", class_before: null,
    description: "Daytime social with food. Very relaxed.",
    image_url: null, status: "on", status_note: null, confirmedHoursAgo: null, source_url: null, going_count: 20,
  },
];

function at(day: number, hhmm: string, base: Date): Date {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date(base);
  d.setDate(d.getDate() + day);
  d.setHours(h, m, 0, 0);
  return d;
}

export function buildMockNights(now = new Date()): Night[] {
  return SEEDS.map(({ day, start, end, confirmedHoursAgo, ...rest }) => {
    const s = at(day, start, now);
    let e = at(day, end, now);
    if (e <= s) e = at(day + 1, end, now);
    return {
      ...rest,
      starts_at: s.toISOString(),
      ends_at: e.toISOString(),
      confirmed_at: confirmedHoursAgo === null ? null : new Date(now.getTime() - confirmedHoursAgo * 3600_000).toISOString(),
    };
  });
}
