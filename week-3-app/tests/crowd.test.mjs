import { registerHooks } from "node:module";
import test from "node:test";
import assert from "node:assert/strict";

registerHooks({
  resolve(name, context, next) {
    if (name.startsWith("@/")) return { shortCircuit: true, url: new URL("../src/" + name.slice(2) + ".ts", import.meta.url).href };
    return next(name, context);
  },
});
const { demoCrowd, balanceOf } = await import("@/lib/nights/crowd");

test("demo crowd adds up, is stable and hidden under 3", () => {
  assert.equal(demoCrowd("x", 2), null);
  for (let i = 0; i < 2000; i++) {
    const going = 3 + (i % 90);
    const c = demoCrowd("night-" + i, going);
    assert.equal(c.leads + c.follows + c.both, going);
    assert.ok(c.leads >= 0 && c.follows >= 0 && c.solo >= 0 && c.solo <= going);
  }
  assert.deepEqual(demoCrowd("same", 40), demoCrowd("same", 40));
});

test("balance labels", () => {
  assert.equal(balanceOf({ leads: 1, follows: 1, both: 0, solo: 0 }), null);
  assert.equal(balanceOf({ leads: 10, follows: 11, both: 1, solo: 0 }), "balanced");
  assert.equal(balanceOf({ leads: 4, follows: 20, both: 1, solo: 0 }), "more_follows");
  assert.equal(balanceOf({ leads: 20, follows: 4, both: 1, solo: 0 }), "more_leads");
});

test("a clear gap is not called balanced", () => {
  assert.equal(balanceOf({ leads: 33, follows: 49, both: 6, solo: 0 }), "more_follows");
  assert.equal(balanceOf({ leads: 30, follows: 34, both: 2, solo: 0 }), "balanced");
});
