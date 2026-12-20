// The only thing the AI may do: choose these search filters (ADR 0005).
// Our own code checks them and runs the search over real nights, so no night can be made up.
// Pure functions: used by the server route and by the screen (for the "why it fits" lines).
import { applyFilters, MAIN_CITIES } from "@/lib/nights/format";
import { EMPTY_FILTERS, type Night, type When } from "@/lib/nights/types";
import { DANCE_LEVELS, DANCE_STYLES } from "@/lib/options";
import type { City, DanceLevel, DanceStyle } from "@/lib/auth/types";

export type MainCity = Exclude<City, "other">;

export interface AskFilters {
  when: When;
  styles: DanceStyle[];
  beginner_friendly: boolean;
  level: DanceLevel | null;
  city: MainCity | null;
  max_price_pounds: number | null;
  ends_by_hour: number | null;
  words: string;
}

const WHEN: When[] = ["any", "tonight", "tomorrow", "weekend", "week"];
const STYLES = DANCE_STYLES.map((s) => s.value);
const LEVELS = DANCE_LEVELS.map((l) => l.value);
const BEGINNER_LEVELS: DanceLevel[] = ["new_to_it", "beginner"];

/** JSON schema the model sees for the `search_nights` tool. */
export const SEARCH_TOOL = {
  type: "function",
  function: {
    name: "search_nights",
    description: "Search the real Afro-Latin dance nights listed in Dance Tonight. Returns matching night IDs and short facts. Leave a field empty when the dancer did not ask for it.",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        when: { type: "string", enum: WHEN, description: "Which day. 'week' means the next 7 days." },
        styles: { type: "array", items: { type: "string", enum: STYLES }, maxItems: 3, description: "Dance styles wanted. A night matches if it has any of them." },
        beginner_friendly: { type: "boolean", description: "True if the dancer is new, a beginner, or wants an easy night." },
        level: { type: ["string", "null"], enum: [...LEVELS, null], description: "Exact level, only if the dancer names one that is not beginner." },
        city: { type: ["string", "null"], enum: [...MAIN_CITIES, null] },
        max_price_pounds: { type: ["number", "null"], minimum: 0, maximum: 100, description: "Highest price in pounds. 0 means free only. \"Cheap\" means 10." },
        ends_by_hour: { type: ["integer", "null"], minimum: 18, maximum: 27, description: "Latest finish, 24-hour clock. Past midnight counts on: 1am = 25." },
        words: { type: "string", maxLength: 40, description: "Only a venue, organiser or area name the dancer typed. Never styles, days or levels." },
      },
    },
  },
} as const;

export const EMPTY_ASK: AskFilters = {
  when: "any", styles: [], beginner_friendly: false, level: null, city: null,
  max_price_pounds: null, ends_by_hour: null, words: "",
};

/**
 * Checks what the model sent. Unknown fields are ignored, wrong values make the
 * whole call invalid (returns null), so the model gets told and can try again.
 */
export function parseSearchArgs(raw: unknown): AskFilters | null {
  let value = raw;
  if (typeof value === "string") {
    try { value = JSON.parse(value); } catch { return null; }
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const v = value as Record<string, unknown>;
  const out: AskFilters = { ...EMPTY_ASK, styles: [] };

  if (v.when !== undefined && v.when !== null) {
    if (!WHEN.includes(v.when as When)) return null;
    out.when = v.when as When;
  }
  if (v.styles !== undefined && v.styles !== null) {
    if (!Array.isArray(v.styles) || v.styles.length > 3) return null;
    for (const s of v.styles) {
      if (!STYLES.includes(s as DanceStyle)) return null;
      if (!out.styles.includes(s as DanceStyle)) out.styles.push(s as DanceStyle);
    }
  }
  if (v.beginner_friendly !== undefined && v.beginner_friendly !== null) {
    if (typeof v.beginner_friendly !== "boolean") return null;
    out.beginner_friendly = v.beginner_friendly;
  }
  if (v.level !== undefined && v.level !== null) {
    if (!LEVELS.includes(v.level as DanceLevel)) return null;
    out.level = v.level as DanceLevel;
  }
  if (v.city !== undefined && v.city !== null) {
    if (!MAIN_CITIES.includes(v.city as MainCity)) return null;
    out.city = v.city as MainCity;
  }
  if (v.max_price_pounds !== undefined && v.max_price_pounds !== null) {
    const n = v.max_price_pounds;
    if (typeof n !== "number" || !Number.isFinite(n) || n < 0 || n > 100) return null;
    out.max_price_pounds = n;
  }
  if (v.ends_by_hour !== undefined && v.ends_by_hour !== null) {
    const n = v.ends_by_hour;
    if (typeof n !== "number" || !Number.isInteger(n) || n < 18 || n > 27) return null;
    out.ends_by_hour = n;
  }
  if (v.words !== undefined && v.words !== null) {
    if (typeof v.words !== "string" || v.words.length > 40) return null;
    out.words = v.words.replace(/[^\p{L}\p{N}\s'’-]/gu, " ").replace(/\s+/g, " ").trim();
  }
  return out;
}

const londonParts = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

function localMinutes(iso: string) {
  const p = Object.fromEntries(londonParts.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}

/** Finish time as hours after the start day's midnight, in UK time (1am next day = 25). */
export function endHour(n: Pick<Night, "starts_at" | "ends_at">): number {
  const start = localMinutes(n.starts_at);
  const end = localMinutes(n.ends_at);
  const extra = end.day > start.day ? 24 * 60 : 0;
  return (end.minutes + extra) / 60;
}

export function isBeginnerFriendly(n: Night) {
  return (n.level !== null && BEGINNER_LEVELS.includes(n.level)) || !!n.class_before;
}

/** Runs a checked search over real nights. Cancelled nights are never suggested. */
export function searchNights(nights: Night[], f: AskFilters, now = new Date()): Night[] {
  const place = f.city ? { kind: "city" as const, city: f.city } : null;
  const base = applyFilters(nights, place, {
    ...EMPTY_FILTERS,
    query: f.words,
    when: f.when,
    styles: f.styles,
    level: f.level,
    freeOnly: f.max_price_pounds === 0,
  }, now).map((v) => v.night);
  return base.filter((n) =>
    n.status !== "cancelled" &&
    (!f.words || !f.city || n.city === f.city) &&
    (f.max_price_pounds === null || n.price_pence <= Math.round(f.max_price_pounds * 100)) &&
    (f.ends_by_hour === null || endHour(n) <= f.ends_by_hour) &&
    (!f.beginner_friendly || isBeginnerFriendly(n)),
  );
}

export interface Reason { ok: boolean; text: string }

/** "Why it fits" lines, built from the night's own data, never written by the AI. */
export function reasonsFor(n: Night, f: AskFilters): Reason[] {
  const out: Reason[] = [];
  if (f.beginner_friendly) {
    if (n.class_before) out.push({ ok: true, text: "Class before the social" });
    else if (n.level && BEGINNER_LEVELS.includes(n.level)) out.push({ ok: true, text: "Beginner level" });
  }
  if (f.max_price_pounds !== null) {
    out.push({ ok: true, text: n.price_pence === 0 ? "Free" : `£${(n.price_pence / 100).toFixed(n.price_pence % 100 ? 2 : 0)}` });
  }
  if (f.ends_by_hour !== null) out.push({ ok: true, text: "Finishes in time" });
  else if (endHour(n) > 24) out.push({ ok: false, text: "Ends after midnight" });
  if (f.styles.length && n.styles.some((s) => !f.styles.includes(s))) {
    out.push({ ok: false, text: "Mixed styles, not only what you asked for" });
  }
  if (n.status === "changed") out.push({ ok: false, text: "The organiser changed something" });
  if (!n.confirmed_at) out.push({ ok: false, text: "Not confirmed recently" });
  return out.slice(0, 3);
}
