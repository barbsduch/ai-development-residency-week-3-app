// The one place screens get nights from: the Supabase `night_feed` view
// (published nights + the organiser's public name). Anyone can read it, no account needed.
import { getSupabase } from "@/lib/supabase/client";
import type { Night } from "./types";

export class NightsLoadError extends Error {}

export const COLUMNS =
  "id, isDemo:is_demo, organiser_name, name, starts_at, ends_at, venue_name, address, city, latitude, longitude, price_pence, price_note, styles, level, class_before, description, image_url, status, status_note, confirmed_at, source_url, going_count, ticket_url, details";

// Discovery can share a short-lived copy of the public view. Private plans and
// individual detail pages always use fresh data from the signed-in client.
export async function listPublicNights(): Promise<Night[]> {
  try {
    const response = await fetch("/api/nights", { credentials: "omit", signal: AbortSignal.timeout(8000) });
    if (response.ok) {
      const rows = await response.json();
      if (Array.isArray(rows)) return rows.map(toNight);
    }
  } catch {
    // Fall back to the public view if the edge is unreachable.
  }
  return listNights();
}

/** Numbers can arrive as text from Postgres `numeric`, so make sure they are numbers. */
export function toNight(row: Record<string, unknown>): Night {
  return {
    ...(row as unknown as Night),
    organiser_name: (row.organiser_name as string | null) ?? "Organiser",
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    details: row.details && typeof row.details === "object" ? (row.details as Night["details"]) : {},
  };
}

export async function listNights(): Promise<Night[]> {
  const { data, error } = await getSupabase()
    .from("night_feed")
    .select(COLUMNS)
    .gte("ends_at", new Date().toISOString())
    .order("starts_at", { ascending: true });
  if (error) throw new NightsLoadError(error.message);
  return (data ?? []).map(toNight);
}

export async function getNight(id: string): Promise<Night | null> {
  // Old links (or typos) that aren't an id can't match: answer "not found" without asking.
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return null;
  const { data, error } = await getSupabase().from("night_feed").select(COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new NightsLoadError(error.message);
  return data ? toNight(data) : null;
}
