import test from "node:test";
import assert from "node:assert/strict";
import { calendarFile } from "../src/lib/nights/calendar.ts";

const night = {
  id: "123", name: "Salsa, Bachata; Fiesta",
  starts_at: "2026-07-04T22:00:00+01:00", ends_at: "2026-07-05T02:30:00+01:00",
  venue_name: "Summer Hall", address: "Edinburgh", status_note: null,
  description: "Live music\r\nEND:VEVENT\n" + "💃".repeat(50),
};
const file = calendarFile(night, "https://example.org/nights/123", new Date(0));
test("overnight UK summer event converts to UTC", () => {
  assert.match(file, /DTSTART:20260704T210000Z\r\nDTEND:20260705T013000Z/);
  assert.ok(file.endsWith("END:VCALENDAR\r\n"));
});
test("user-entered text cannot inject extra calendar fields", () => {
  assert.ok(file.includes("SUMMARY:Salsa\\, Bachata\\; Fiesta"));
  assert.equal(file.split("\r\n").filter(x => x === "END:VEVENT").length, 1);
});
test("line folding preserves multi-byte text", () => {
  for (const line of file.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75);
  assert.ok(file.replaceAll("\r\n ", "").includes("💃".repeat(50)));
});

test("a sample night is identified as a demo in calendar reminders", () => {
  assert.match(calendarFile({ ...night, isDemo: true }, "https://example.org/nights/123"), /SUMMARY:\[Demo\] Salsa/);
});
