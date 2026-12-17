import { registerHooks } from "node:module";
import test from "node:test";
import assert from "node:assert/strict";

registerHooks({
  resolve(name, context, next) {
    if (name.startsWith("@/")) return { shortCircuit: true, url: new URL("../src/" + name.slice(2) + ".ts", import.meta.url).href };
    return next(name, context);
  },
});
const { EMPTY, detailsFrom } = await import("@/lib/nights/nightForm");

test("Good to know keeps only what the organiser filled in", () => {
  assert.deepEqual(detailsFrom(EMPTY), {});
  const d = { ...EMPTY, music: "  Half salsa, half bachata ", partner: "no", lgbtq: true, parking: "   " };
  assert.deepEqual(detailsFrom(d), { music: "Half salsa, half bachata", partner_needed: false, lgbtq_friendly: true });
  assert.equal(detailsFrom({ ...EMPTY, partner: "yes" }).partner_needed, true);
  assert.equal(detailsFrom({ ...EMPTY, dress: "x".repeat(300) }).dress.length, 120);
});
