import test from "node:test";
import assert from "node:assert/strict";
import { safeNext, rememberNight, takeNight } from "../src/lib/helpers.ts";

const path = "/nights/00112233-4455-6677-8899-aabbccddeeff";

test("login accepts local routes and rejects external or malformed redirects", () => {
  assert.equal(safeNext(path), path);
  assert.equal(safeNext("/?city=edinburgh"), "/?city=edinburgh");
  for (const value of [null, "https://example.com", "//example.com", "/\\example.com", "/\n/host", "/..//example.com"]) {
    assert.equal(safeNext(value), null);
  }
});

test("signup returns once to a public event and ignores stale or invalid entries", () => {
  const store = new Map();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: key => store.get(key), setItem: (key, value) => store.set(key, value), removeItem: key => store.delete(key),
  } });
  rememberNight(path);
  assert.equal(takeNight(), path);
  assert.equal(takeNight(), null);
  rememberNight("/account");
  assert.equal(takeNight(), null);
  store.set("dt-return-night", JSON.stringify({ path, expires: 1 }));
  assert.equal(takeNight(), null);
  store.set("dt-return-night", "invalid");
  assert.equal(takeNight(), null);
});
