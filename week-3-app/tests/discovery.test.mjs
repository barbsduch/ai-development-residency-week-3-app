import { registerHooks } from "node:module";
import test from "node:test";
import assert from "node:assert/strict";

registerHooks({
  resolve(name, context, next) {
    if (name.startsWith("@/")) return { shortCircuit: true, url: new URL("../src/" + name.slice(2) + ".ts", import.meta.url).href };
    return next(name, context);
  },
});

// A visitor planning a trip to the UK should see the same times as a local.
process.env.TZ = "America/Los_Angeles";
const { applyFilters, matchesQuery, venueDate, venueTime, whenLabel, statusInfo } = await import("@/lib/nights/format");
const { EMPTY_FILTERS } = await import("@/lib/nights/types");
const social = {
  id: "social", name: "Rueda en el parque", venue_name: "St. John’s Hall",
  address: "Edinburgh", city: "edinburgh", organiser_name: "José",
  latitude: 55.95, longitude: -3.19, price_pence: 0,
  styles: ["salsa", "cha_cha"], level: "advanced", status: "on",
  starts_at: "2026-06-19T19:30:00Z", ends_at: "2026-06-20T01:00:00Z",
};
const friday = new Date("2026-06-19T11:00:00Z");
const ids = (nights, filters, now = friday, place = null) =>
  applyFilters(nights, place, { ...EMPTY_FILTERS, ...filters }, now).map(v => v.night.id);

test("UK times in both languages follow the venue through summer and winter", () => {
  assert.equal(whenLabel(social, friday), "Tonight · 8:30pm to 2am");
  assert.equal(whenLabel(social, friday, "es"), "Hoy · 20:30 – 02:00");
  assert.equal(venueDate("2026-06-19T23:00:00Z"), "2026-06-20");
  assert.equal(venueTime("2026-06-19T23:00:00Z"), "00:00");
  assert.equal(venueTime("2026-12-19T23:00:00Z"), "23:00");
  assert.equal(venueTime("2026-03-29T01:00:00Z"), "02:00");
  assert.equal(venueTime("2026-10-25T01:00:00Z"), "01:00");
});

test("tomorrow, weekend and next seven days roll over at UK midnight", () => {
  const calendar = Array.from({ length: 9 }, (_, i) => ({
    ...social, id: String(i), starts_at: `2026-06-${19 + i}T19:00:00Z`, ends_at: `2026-06-${19 + i}T22:00:00Z`,
  }));
  assert.deepEqual(ids(calendar, { when: "weekend" }), ["0", "1", "2"]);
  assert.deepEqual(ids(calendar, { when: "week" }), ["0", "1", "2", "3", "4", "5", "6"]);
  const sunday = new Date("2026-06-20T23:00:00Z");
  assert.deepEqual(ids(calendar, { when: "weekend" }, sunday), ["2"]);
  assert.deepEqual(ids(calendar, { when: "tonight" }, sunday), ["2"]);
  assert.deepEqual(ids(calendar, { when: "tomorrow" }, sunday), ["3"]);
  assert.deepEqual(ids(calendar, { when: "weekend" }, new Date("2026-06-21T23:00:00Z")), ["7", "8"]);
});

test("last night's party remains discoverable until the instant it ends", () => {
  const afterMidnight = new Date("2026-06-19T23:10:00Z");
  assert.deepEqual(ids([social], { when: "tonight" }, afterMidnight), [social.id]);
  assert.deepEqual(ids([social], {}, new Date(social.ends_at)), []);
  assert.equal(statusInfo({ ...social, confirmed_at: "2026-06-19T22:50:00Z" }, afterMidnight).tone, "waiting");
  assert.equal(statusInfo({ ...social, confirmed_at: "2026-06-19T23:05:00Z" }, afterMidnight).tone, "confirmed");
});

test("accent, apostrophe and hyphen variants work across multiple fields", () => {
  assert.equal(matchesQuery(social, "Jose John's cha cha"), true);
  assert.equal(matchesQuery({ ...social, styles: ["reggaeton"] }, "reggaetón"), true);
  assert.equal(matchesQuery(social, "salsa glasgow"), false);
  assert.deepEqual(ids([social], { query: "Edinburgh" }, friday, { kind: "city", city: "glasgow" }), [social.id]);
});

test("free entry and level narrow the union of selected styles", () => {
  const nights = [social, { ...social, id: "paid", price_pence: 500 }, { ...social, id: "new", level: "beginner" }];
  assert.deepEqual(ids(nights, { freeOnly: true, level: "advanced", styles: ["salsa", "bachata"] }), [social.id]);
  assert.deepEqual(ids(nights, { level: "beginner", styles: ["bachata"] }), []);
});

test("distance breaks same-day ties, then start times compare as instants", () => {
  const earlier = { ...social, id: "earlier", starts_at: "2026-06-19T20:00:00+01:00" };
  const farther = { ...social, id: "farther", latitude: 55.99, starts_at: "2026-06-19T18:00:00Z" };
  const remote = { ...social, id: "remote", latitude: 53.48 };
  const place = { kind: "near", latitude: 55.95, longitude: -3.19 };
  assert.deepEqual(ids([social, earlier, farther, remote], {}, friday, place), ["earlier", social.id, "farther"]);
  assert.deepEqual(ids([social, earlier, farther], {}), ["farther", "earlier", social.id]);
});
