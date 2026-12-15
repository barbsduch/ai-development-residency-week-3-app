// The one place screens get nights from: the Supabase `night_feed` view
// (published nights + the organiser's public name). Anyone can read it, no account needed.
import { getSupabase } from "@/lib/supabase/client";
import type { Night } from "./types";

export class NightsLoadError extends Error {}

const COLUMNS =
  "id, organiser_name, name, starts_at, ends_at, venue_name, address, city, latitude, longitude, price_pence, price_note, styles, level, class_before, description, image_url, status, status_note, confirmed_at, source_url, going_count";

/** Numbers can arrive as text from Postgres `numeric`, so make sure they are numbers. */
function toNight(row: Record<string, unknown>): Night {
  return {
    ...(row as unknown as Night),
    organiser_name: (row.organiser_name as string | null) ?? "Organiser",
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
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
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await getSupabase().from("night_feed").select(COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new NightsLoadError(error.message);
  return data ? toNight(data) : null;
}
