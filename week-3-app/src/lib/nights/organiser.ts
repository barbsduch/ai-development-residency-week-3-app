// Organiser actions on their own nights. The database (row level security) only lets an
// organiser read their drafts and change or delete rows where organiser_id is their own id.
import { getSupabase } from "@/lib/supabase/client";
import type { City, DanceLevel, DanceStyle } from "@/lib/auth/types";
import type { NightStatus } from "./types";

export class OrganiserError extends Error {}

export interface OwnNight {
  id: string;
  name: string;
  starts_at: string;
  ends_at: string;
  venue_name: string;
  address: string;
  city: City;
  latitude: number;
  longitude: number;
  price_pence: number;
  price_note: string | null;
  styles: DanceStyle[];
  level: DanceLevel | null;
  class_before: string | null;
  description: string | null;
  image_url: string | null;
  source_url: string | null;
  status: NightStatus;
  status_note: string | null;
  confirmed_at: string | null;
  going_count: number;
  published: boolean;
}

/** What the night form saves. */
export type NightInput = Omit<OwnNight, "id" | "status" | "status_note" | "confirmed_at" | "going_count" | "published">;

const COLUMNS =
  "id, name, starts_at, ends_at, venue_name, address, city, latitude, longitude, price_pence, price_note, styles, level, class_before, description, image_url, source_url, status, status_note, confirmed_at, going_count, published";

function toOwn(row: Record<string, unknown>): OwnNight {
  return { ...(row as unknown as OwnNight), latitude: Number(row.latitude), longitude: Number(row.longitude) };
}

async function myId(): Promise<string> {
  const { data } = await getSupabase().auth.getUser();
  if (!data.user) throw new OrganiserError("Not logged in.");
  return data.user.id;
}

function fail(error: { message: string } | null): never {
  throw new OrganiserError(error?.message ?? "Something went wrong.");
}

export async function listMyNights(): Promise<OwnNight[]> {
  const id = await myId();
  const { data, error } = await getSupabase().from("nights").select(COLUMNS).eq("organiser_id", id).order("starts_at");
  if (error) fail(error);
  return (data ?? []).map(toOwn);
}

export async function getMyNight(nightId: string): Promise<OwnNight | null> {
  const id = await myId();
  const { data, error } = await getSupabase().from("nights").select(COLUMNS).eq("id", nightId).eq("organiser_id", id).maybeSingle();
  if (error) fail(error);
  return data ? toOwn(data) : null;
}

export async function createNight(input: NightInput, publish: boolean): Promise<string> {
  const organiser_id = await myId();
  const { data, error } = await getSupabase()
    .from("nights")
    .insert({ ...input, organiser_id, published: publish })
    .select("id")
    .single();
  if (error) fail(error);
  return data.id as string;
}

export async function updateNight(nightId: string, patch: Partial<NightInput> & Partial<Pick<OwnNight, "published" | "status" | "status_note" | "confirmed_at">>) {
  const { error } = await getSupabase().from("nights").update(patch).eq("id", nightId).select("id").single();
  if (error) fail(error);
}

export async function deleteNight(nightId: string) {
  const { error } = await getSupabase().from("nights").delete().eq("id", nightId).select("id").single();
  if (error) fail(error);
}

/** The daily one tap: "Yes, it's on tonight". Clears any earlier change note. */
export async function confirmTonight(nightId: string) {
  await updateNight(nightId, { status: "on", status_note: null, confirmed_at: new Date().toISOString() });
}

export async function setNightStatus(nightId: string, status: NightStatus, note: string | null) {
  await updateNight(nightId, { status, status_note: note });
}

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Uploads a photo into the organiser's own folder and returns its public web address. */
export async function uploadNightImage(file: File): Promise<string> {
  if (!TYPES.includes(file.type)) throw new OrganiserError("Use a JPG, PNG or WebP photo.");
  if (file.size > MAX_BYTES) throw new OrganiserError("That photo is too big. Use one under 5 MB.");
  const id = await myId();
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `${id}/${crypto.randomUUID()}.${ext}`;
  const sb = getSupabase();
  const { error } = await sb.storage.from("night-images").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new OrganiserError("Couldn't upload the photo. Try again.");
  return sb.storage.from("night-images").getPublicUrl(path).data.publicUrl;
}

/**
 * Finds a venue address on the map (OpenStreetMap's free address search).
 * Sends only the venue address the organiser typed. Returns null if nothing matched.
 */
export async function findAddress(query: string): Promise<{ latitude: number; longitude: number } | null> {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=gb&q=${encodeURIComponent(query)}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) return null;
  const list = (await res.json()) as { lat: string; lon: string }[];
  if (!list.length) return null;
  return { latitude: Number(list[0].lat), longitude: Number(list[0].lon) };
}
