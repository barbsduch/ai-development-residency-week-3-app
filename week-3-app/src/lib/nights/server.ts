// Week 9 (SEO and AEO): read public nights on the server, so the first HTML a search engine
// or AI bot receives already holds the night's name, time and place. Most AI bots don't run
// JavaScript, so a page that says "Loading night…" is empty to them (ADR 0008).
// Same public view and anon key as /api/nights. No cookies, no user data.
import { COLUMNS, toNight } from "./repository";
import type { Night } from "./types";

const ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

async function readFeed(params: Record<string, string>): Promise<Record<string, unknown>[] | null> {
  const origin = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const apikey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!origin || !apikey) return null;
  try {
    const url = new URL("/rest/v1/night_feed", origin);
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    const response = await fetch(url, { headers: { apikey }, next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) });
    if (!response.ok) return null;
    const rows = await response.json();
    return Array.isArray(rows) ? rows : null;
  } catch {
    // The page still works: the browser loads the night as before.
    return null;
  }
}

/** One published night, or null if it is missing or the database can't be reached. */
export async function getPublicNight(id: string): Promise<Night | null> {
  if (!ID.test(id)) return null;
  const rows = await readFeed({ select: COLUMNS.replaceAll(" ", ""), id: `eq.${id}`, limit: "1" });
  return rows?.[0] ? toNight(rows[0]) : null;
}

/** Upcoming real (not demo) nights, for the sitemap. */
export async function listRealNights(): Promise<Pick<Night, "id" | "starts_at">[]> {
  const rows = await readFeed({
    select: "id,starts_at,isDemo:is_demo",
    ends_at: `gt.${new Date().toISOString()}`,
    is_demo: "is.false",
    order: "starts_at.asc",
    limit: "1000",
  });
  return (rows ?? []).map((r) => ({ id: String(r.id), starts_at: String(r.starts_at) }));
}
