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

test("a guest save follows the right event through login exactly once", async () => {
  const { pendingSaveName, takeSaveRequest } = await import("../src/lib/helpers.ts");
  for (const key of ["localStorage", "sessionStorage"]) {
    const store = new Map();
    Object.defineProperty(globalThis, key, { configurable: true, value: {
      getItem: k => store.get(k), setItem: (k, value) => store.set(k, value), removeItem: k => store.delete(k),
    } });
  }
  const id = path.slice("/nights/".length);
  rememberNight(path, true, "Rueda");
  assert.equal(pendingSaveName(path), "Rueda");
  assert.equal(takeNight(path), path);
  assert.equal(takeSaveRequest(id), true);
  assert.equal(takeSaveRequest(id), false);
  rememberNight(path, true);
  assert.equal(takeNight("/account"), null);
  assert.equal(takeSaveRequest(id), false);
  rememberNight(path, false);
  assert.equal(takeNight(), path);
  assert.equal(takeSaveRequest(id), false);
});
