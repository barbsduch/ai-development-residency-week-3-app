import { registerHooks } from "node:module";
import test from "node:test";
import assert from "node:assert/strict";

registerHooks({
  resolve(name, context, next) {
    if (name.startsWith("@/")) return { shortCircuit: true, url: new URL("../src/" + name.slice(2) + ".ts", import.meta.url).href };
    return next(name, context);
  },
});
const { EMPTY, fromNight, parseNight } = await import("@/lib/nights/nightForm");

const draft = {
  ...EMPTY,
  date: "2027-07-01", name: "Salsa social", venue_name: "The Hall", address: "1 West St",
  city: "edinburgh", latitude: 55.9, longitude: -3.2, styles: ["salsa"], price: "6,50",
};
const parse = (changes, now = "2027-01-01T00:00Z") => parseNight({ ...draft, ...changes }, null, false, new Date(now));

test("overnight events use UK time in summer and winter, even outside the UK", () => {
  const summer = parse({}).input;
  assert.equal(summer.starts_at, "2027-07-01T20:00:00.000Z");
  assert.equal(summer.ends_at, "2027-07-02T00:00:00.000Z");
  const winter = parse({ date: "2027-12-31" }).input;
  assert.equal(winter.starts_at, "2027-12-31T21:00:00.000Z");
  assert.equal(winter.ends_at, "2028-01-01T01:00:00.000Z");
  assert.equal(fromNight(winter).date, "2027-12-31");
  assert.equal(fromNight(summer).start, "21:00");
  assert.equal(fromNight(summer).end, "01:00");
});

test("form rejects missing spring hour and keeps autumn time when editing", () => {
  assert.ok(parse({ date: "2027-03-27", end: "01:30" }).errors.end);
  assert.ok(parse({ date: "2027-03-28", start: "01:15", end: "03:00" }).errors.start);
  assert.equal(parse({ date: "2027-03-27", end: "02:30" }).input.ends_at, "2027-03-28T01:30:00.000Z");
  const earlier = parse({ date: "2027-10-30", end: "01:30" }).input;
  assert.equal(earlier.ends_at, "2027-10-31T00:30:00.000Z");
  const later = { ...earlier, ends_at: "2027-10-31T01:30:00.000Z" };
  assert.equal(parseNight(fromNight(later), later, false, new Date("2027-01-01")).input.ends_at, later.ends_at);
});

test("same-time, impossible and finished events fail while ongoing nights remain editable", () => {
  assert.ok(parse({ end: draft.start }).errors.end);
  assert.ok(parse({ date: "2027-02-29" }).errors.date);
  assert.ok(parse({ start: "09:00", end: "10:00" }, "2027-07-01T09:00Z").errors.end);
  assert.ok(parse({}, "2027-07-01T23:59Z").input);
  assert.equal(parse({}, "2027-07-02T00:00Z").input, undefined);
});

test("form rejects bad prices, unplaced pins and malformed post links", () => {
  for (const price of ["", "-6", "0", "1.234", "6p", "1e3", "21474836.48"]) assert.ok(parse({ price }).errors.price, price);
  assert.equal(parse({}).input.price_pence, 650);
  assert.equal(parse({ price: "£6.05" }).input.price_pence, 605);
  assert.equal(parse({ price: "", free: true }).input.price_pence, 0);
  assert.ok(parse({ latitude: null, longitude: null }).errors.pin);
  assert.ok(parse({ longitude: NaN }).errors.pin);
  for (const source_url of ["https://user:pass@example.com", "ftp://example.com", "https://example.com:abc", "https://a.b/" + "x".repeat(300)]) {
    assert.ok(parse({ source_url }).errors.source_url);
  }
  assert.equal(parse({ source_url: " https://example.com/social " }).input.source_url, "https://example.com/social");
});

test("editing or deleting a stale night checks the version read from the database", async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://fixture.invalid";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test";
  const { updateNight, deleteNight, StaleNightError } = await import("@/lib/nights/organiser");
  const version = "2027-01-02T10:15:00.123456+00:00";
  globalThis.fetch = async (input) => {
    const url = new URL(input);
    assert.equal(url.searchParams.get("updated_at"), "eq." + version);
    return Response.json({ code: "PGRST116", message: "No matching row" }, { status: 406 });
  };
  await assert.rejects(updateNight("stale", { published: true }, version), StaleNightError);
  await assert.rejects(deleteNight("stale", version), StaleNightError);
});
