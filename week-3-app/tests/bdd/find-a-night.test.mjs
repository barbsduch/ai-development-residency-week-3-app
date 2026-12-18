// Week 5 CI check: "Find a night" scenarios from the Week 2 specs (Epic 3: 3.1 to 3.4).
// Each test name is the Given / When / Then scenario it proves.
import test from "node:test";
import assert from "node:assert/strict";
import { load } from "./load.mjs";

const { applyFilters, levelLabel, priceLabel } = await load("@/lib/nights/format");
const { EMPTY_FILTERS } = await load("@/lib/nights/types");

// December: UK time is the same as UTC, so the times below read as they are.
const night = (id, starts_at, ends_at, extra = {}) => ({
  id, name: id, starts_at, ends_at, venue_name: "Hall", address: "Edinburgh", city: "edinburgh",
  organiser_name: "Host", latitude: 55.95, longitude: -3.19, price_pence: 800,
  styles: ["salsa"], level: "beginner", status: "on", ...extra,
});
const thursday8pm = new Date("2026-12-17T20:00:00Z");
const ids = (nights, filters, now = thursday8pm) =>
  applyFilters(nights, null, { ...EMPTY_FILTERS, ...filters }, now).map((v) => v.night.id);

test("3.1 Given it's Thursday evening, when I open 'Tonight', then I see tonight's nights and finished nights are hidden", () => {
  const finished = night("finished", "2026-12-17T12:00:00Z", "2026-12-17T15:00:00Z");
  const tonight = night("tonight", "2026-12-17T21:00:00Z", "2026-12-18T01:00:00Z");
  const saturday = night("saturday", "2026-12-19T21:00:00Z", "2026-12-20T01:00:00Z");
  assert.deepEqual(ids([saturday, finished, tonight], { when: "tonight" }), ["tonight"]);
  assert.deepEqual(ids([saturday, finished, tonight], { when: "any" }), ["tonight", "saturday"]);
});

test("3.1 Given a night runs 22:00 to 02:00, then at 1 am it is still listed", () => {
  const late = night("late", "2026-12-17T22:00:00Z", "2026-12-18T02:00:00Z");
  assert.deepEqual(ids([late], { when: "tonight" }, new Date("2026-12-18T01:00:00Z")), ["late"]);
});

test("3.2 Given I pick 'bachata' and 'beginner', then only bachata nights for beginners stay in the list", () => {
  const nights = [
    night("bachata-beginner", "2026-12-17T21:00:00Z", "2026-12-18T00:00:00Z", { styles: ["bachata"], level: "beginner" }),
    night("bachata-advanced", "2026-12-17T21:00:00Z", "2026-12-18T00:00:00Z", { styles: ["bachata"], level: "advanced" }),
    night("salsa-beginner", "2026-12-17T21:00:00Z", "2026-12-18T00:00:00Z", { styles: ["salsa"], level: "beginner" }),
  ];
  assert.deepEqual(ids(nights, { styles: ["bachata"], level: "beginner" }), ["bachata-beginner"]);
});

test("3.3 and 3.4 Given the organiser didn't give the level, then it reads 'Not listed', never a blank or a guess", () => {
  assert.equal(levelLabel(night("no-level", "2026-12-17T21:00:00Z", "2026-12-18T00:00:00Z", { level: null })), "Not listed");
});

test("3.3 Given I open a night, then I see the price in words: 'Free' or pounds", () => {
  assert.equal(priceLabel({ price_pence: 0 }), "Free");
  assert.equal(priceLabel({ price_pence: 800 }), "£8");
  assert.equal(priceLabel({ price_pence: 850 }), "£8.50");
});
