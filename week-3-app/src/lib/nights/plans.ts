import { getSupabase } from "@/lib/supabase/client";

export type Kind = "saved" | "going";
export type Plan = { night_id: string; kind: Kind };
const kinds: Kind[] = ["saved", "going"];

export async function writePlan(user_id: string, plan: Plan, add: boolean) {
  const table = getSupabase().from("night_plans");
  const row = { user_id, ...plan };
  const { error } = add ? await table.insert(row) : await table.delete().match(row);
  if (error && !(add && error.code === "23505")) throw error;
}

// Import the previous browser-only lists once. Only remove a key after all
// eligible plans have been saved. A retry after a partial import is idempotent.
async function importLegacy(user: string, email: string) {
  for (const kind of kinds) {
    const key = `dt-${kind}-${email}`;
    let ids: unknown;
    try { ids = JSON.parse(localStorage.getItem(key) ?? "null"); } catch { continue; }
    if (!Array.isArray(ids)) continue;
    const valid = [...new Set(ids.filter(id => typeof id === "string" && /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)))];
    for (let i = 0; i < valid.length; i += 50) {
      const { data, error } = await getSupabase().from("night_feed").select("id,status")
        .in("id", valid.slice(i, i + 50)).gt("ends_at", new Date().toISOString());
      if (error) throw error;
      for (const night of data) {
        if (night.status === "cancelled") continue;
        await writePlan(user, { night_id: night.id, kind }, true);
      }
    }
    try { localStorage.removeItem(key); } catch { /* Repeated imports are safe. */ }
  }
}

export async function readPlans(user: string, email: string): Promise<Plan[]> {
  // An unavailable legacy entry must not hide the user's current saved plans.
  // On failure its key remains in storage and the next refresh will retry.
  try { await importLegacy(user, email); } catch { /* Keep the local copy. */ }
  const { data, error } = await getSupabase().from("night_plans")
    .select("night_id,kind,nights!inner(ends_at,published)")
    .eq("user_id", user).eq("nights.published", true).gt("nights.ends_at", new Date().toISOString());
  if (error) throw error;
  return data.map(({ night_id, kind }) => ({ night_id, kind }));
}

/** "Going solo" lives on the going plan. Returns false when there is no plan. */
export async function readSolo(user_id: string, night_id: string): Promise<boolean> {
  const { data, error } = await getSupabase().from("night_plans").select("solo")
    .match({ user_id, night_id, kind: "going" }).maybeSingle();
  if (error) throw error;
  return !!data?.solo;
}

export async function writeSolo(user_id: string, night_id: string, solo: boolean) {
  const { error } = await getSupabase().from("night_plans").update({ solo })
    .match({ user_id, night_id, kind: "going" });
  if (error) throw error;
}

export type Crowd = { leads: number; follows: number; both: number; solo: number };

/** Totals only; null when fewer than 3 people are going (privacy). */
export async function readCrowd(night_id: string): Promise<Crowd | null> {
  const { data, error } = await getSupabase().rpc("night_crowd", { event_id: night_id });
  if (error || !Array.isArray(data) || !data[0]) return null;
  const r = data[0] as { leads: number; follows: number; both_roles: number; solo: number };
  return { leads: r.leads, follows: r.follows, both: r.both_roles, solo: r.solo };
}
