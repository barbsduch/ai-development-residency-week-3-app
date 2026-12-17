// One night = one evening. Field names match the `nights` table agreed with the
// database session (14 Dec 2026), so the real database can replace the dummy data
// without changing any screen.
import type { City, DanceLevel, DanceStyle } from "@/lib/auth/types";

export type NightStatus = "on" | "changed" | "cancelled";

export interface Night {
  id: string;
  /** Set by the database for fictional listings used in the course demo. */
  isDemo?: boolean;
  organiser_name: string;
  name: string;
  /** ISO date-time. */
  starts_at: string;
  ends_at: string;
  venue_name: string;
  address: string;
  city: City;
  latitude: number;
  longitude: number;
  /** 0 = free. */
  price_pence: number;
  price_note: string | null;
  styles: DanceStyle[];
  /** null = "Not listed". */
  level: DanceLevel | null;
  class_before: string | null;
  description: string | null;
  /** Optional organiser upload. Demo posters are resolved separately. */
  image_url: string | null;
  status: NightStatus;
  /** What changed, when status is "changed". */
  status_note: string | null;
  /** When the organiser last said "Yes, it's on". */
  confirmed_at: string | null;
  source_url: string | null;
  /** Organiser's own ticket page, if any. */
  ticket_url: string | null;
  /** "Good to know" details from the dancer survey. Every key is optional. */
  details: NightDetails;
  going_count: number;
}

/** Where the visitor is looking. Exact location is kept in memory only, never saved. */
export type Place =
  | { kind: "city"; city: Exclude<City, "other"> }
  | { kind: "near"; latitude: number; longitude: number };

export type When = "any" | "tonight" | "tomorrow" | "weekend" | "week";

export interface Filters {
  /** Typed search: night, venue, organiser or area. */
  query: string;
  when: When;
  styles: DanceStyle[];
  level: DanceLevel | null;
  freeOnly: boolean;
}

export const EMPTY_FILTERS: Filters = { query: "", when: "any", styles: [], level: null, freeOnly: false };

export interface NightDetails {
  music?: string;
  partner_needed?: boolean;
  dress?: string;
  payment?: string;
  accessibility?: string;
  parking?: string;
  lgbtq_friendly?: boolean;
  switch_friendly?: boolean;
}
