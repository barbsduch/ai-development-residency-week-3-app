// Week 5 CI check: "Is it really on tonight?" scenarios from the Week 2 specs (3.5, 4.3, 4.4).
// Each test name is the Given / When / Then scenario it proves.
import test from "node:test";
import assert from "node:assert/strict";
import { load } from "./load.mjs";

const { statusInfo } = await load("@/lib/nights/format");

// December: UK time is the same as UTC.
const now = new Date("2026-12-17T15:00:00Z");
const tonight = { starts_at: "2026-12-17T21:00:00Z", ends_at: "2026-12-18T01:00:00Z", status: "on", status_note: null, confirmed_at: null };

test("3.5 and 4.3 Given the organiser tapped 'Still on' today, then dancers see 'Confirmed today'", () => {
  assert.equal(statusInfo({ ...tonight, confirmed_at: "2026-12-17T13:00:00Z" }, now).label, "Confirmed today");
});

test("3.5 Given it was not confirmed today, then it says so honestly instead of 'Confirmed today'", () => {
  const info = statusInfo({ ...tonight, confirmed_at: "2026-12-16T13:00:00Z" }, now);
  assert.notEqual(info.label, "Confirmed today");
  assert.equal(info.label, "Not confirmed yet");
});

test("4.4 Given I mark a night 'Cancelled', then dancers see 'Cancelled' and it is not shown as confirmed", () => {
  const info = statusInfo({ ...tonight, status: "cancelled", confirmed_at: "2026-12-17T13:00:00Z" }, now);
  assert.equal(info.label, "Cancelled");
  assert.notEqual(info.tone, "confirmed");
});

test("4.4 Given I change the night, then dancers see 'Changed'", () => {
  assert.equal(statusInfo({ ...tonight, status: "changed", status_note: "New venue" }, now).label, "Changed");
});

test("3.5 Every status is shown in words, never colour alone", () => {
  for (const n of [tonight, { ...tonight, status: "changed" }, { ...tonight, status: "cancelled" }, { ...tonight, confirmed_at: "2026-12-17T13:00:00Z" }]) {
    assert.ok(statusInfo(n, now).label.trim().length > 0);
  }
});
