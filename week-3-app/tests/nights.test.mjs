import { registerHooks } from "node:module";
import test from "node:test";
import assert from "node:assert/strict";

// Exercise the actual Supabase query builder against an isolated HTTP fixture.
registerHooks({
  resolve(name, context, next) {
    if (name.startsWith("@/")) return { shortCircuit: true, url: new URL("../src/" + name.slice(2) + ".ts", import.meta.url).href };
    return next(name, context);
  },
});
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://fixture.invalid";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test";
const { getSupabase } = await import("@/lib/supabase/client");
const { createNight, updateNight, confirmTonight, setNightStatus, deleteNight } = await import("@/lib/nights/organiser");
const { readPlans, writePlan } = await import("@/lib/nights/plans");
const { applyFilters } = await import("@/lib/nights/format");

const event = { name: "Social", starts_at: "2026-12-18T20:00:00", ends_at: "2026-12-19T02:00:00" };
test("tonight includes ongoing socials after midnight until closing time", () => {
  const filter = { query: "", styles: [], when: "tonight" };
  const visible = time => applyFilters([event], null, filter, new Date(time)).length;
  assert.equal(visible("2026-12-19T00:15:00"), 1);
  assert.equal(visible(event.ends_at), 0);
});

const requests = [];
globalThis.fetch = async (input, init) => {
  const url = new URL(input);
  assert.equal(url.hostname, "fixture.invalid");
  const body = init.body ? JSON.parse(init.body) : null;
  requests.push({ method: init.method, url, body });
  if (url.searchParams.get("id") === "eq.missing") {
    return Response.json({ code: "PGRST116", message: "No matching row" }, { status: 406 });
  }
  if (url.pathname.endsWith("/nights")) return Response.json({ id: "night" });
  if (init.method === "GET") return Response.json([{ night_id: "night", kind: "saved", nights: { published: true } }]);
  return new Response(null, { status: 204 });
};
getSupabase().auth.getUser = async () => ({ data: { user: { id: "host" } } });

test("organiser creates a draft, publishes, cancels, reconfirms and deletes", async () => {
  const id = await createNight(event, false);
  assert.deepEqual(requests.at(-1).body, { ...event, published: false, organiser_id: "host" });
  await updateNight(id, { published: true });
  assert.equal(requests.at(-1).body.published, true);
  await setNightStatus(id, "cancelled", "Closed");
  assert.deepEqual(requests.at(-1).body, { status: "cancelled", status_note: "Closed", confirmed_at: null });
  await confirmTonight(id);
  assert.equal(requests.at(-1).body.status, "on");
  assert.equal(requests.at(-1).body.status_note, null);
  await deleteNight(id);
  assert.equal(requests.at(-1).method, "DELETE");
  assert.equal(requests.at(-1).url.searchParams.get("id"), "eq.night");
  await assert.rejects(deleteNight("missing"), /No matching row/);
  await assert.rejects(updateNight("missing", { published: true }), /No matching row/);
});

test("plans keep saving and attending independent and scoped to the account", async () => {
  const plan = { night_id: "night", kind: "going" };
  await writePlan("dancer", plan, true);
  assert.deepEqual(requests.at(-1).body, { user_id: "dancer", ...plan });
  await writePlan("dancer", plan, false);
  const removed = requests.at(-1);
  assert.equal(removed.method, "DELETE");
  assert.equal(removed.url.searchParams.get("kind"), "eq.going");
  assert.equal(removed.url.searchParams.get("user_id"), "eq.dancer");
  assert.deepEqual(await readPlans("dancer", "example@example.invalid"), [{ night_id: "night", kind: "saved" }]);
  const query = requests.at(-1).url.searchParams;
  assert.equal(query.get("user_id"), "eq.dancer");
  assert.equal(query.get("nights.published"), "eq.true");
  assert.match(query.get("nights.ends_at"), /^gt\./);
});

test("map groups keep every matching date and separate nearby venues when zoomed", async () => {
  const { groupMarkers } = await import("@/lib/nights/markers");
  const nights = [{ id: "one", x: 10 }, { id: "two", x: 10 }, { id: "three", x: 30 }];
  const groups = zoom => groupMarkers(nights, n => ({ x: n.x * zoom, y: 0 }));
  assert.deepEqual(groups(1), [nights]);
  assert.deepEqual(groups(5), [nights.slice(0, 2), nights.slice(2)]);
});
