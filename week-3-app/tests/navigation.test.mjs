import test from "node:test";
import assert from "node:assert/strict";
import {
  safeNext, rememberNight, takeNight, bindNightToAccount, claimSignupNight, pendingSaveName, takeSaveRequest, nightQuery,
} from "../src/lib/helpers.ts";

const path = "/nights/00112233-4455-6677-8899-aabbccddeeff";
const id = path.slice("/nights/".length);

function fakeStorage() {
  const stores = {};
  for (const key of ["localStorage", "sessionStorage"]) {
    const store = new Map();
    stores[key] = store;
    Object.defineProperty(globalThis, key, { configurable: true, value: {
      getItem: k => store.get(k) ?? null, setItem: (k, value) => store.set(k, value), removeItem: k => store.delete(k),
    } });
  }
  return stores;
}

test("login accepts local routes and rejects external or malformed redirects", () => {
  assert.equal(safeNext(path), path);
  assert.equal(safeNext("/?city=edinburgh"), "/?city=edinburgh");
  for (const value of [null, "https://example.com", "//example.com", "/\\example.com", "/\n/host", "/..//example.com"]) {
    assert.equal(safeNext(value), null);
  }
  assert.equal(nightQuery(path), "?next=" + encodeURIComponent(path));
  assert.equal(nightQuery("/account"), "");
});

test("a remembered event only returns for the account that logged in, once", () => {
  const stores = fakeStorage();
  rememberNight(path);
  assert.equal(takeNight("user-a"), null, "an unbound event is never handed to someone");
  rememberNight(path);
  bindNightToAccount(path, "user-a");
  assert.equal(takeNight("user-b"), null, "another account cannot take it");
  rememberNight(path);
  bindNightToAccount(path, "user-a");
  assert.equal(takeNight("user-a"), path);
  assert.equal(takeNight("user-a"), null);
  rememberNight("/account");
  bindNightToAccount("/account", "user-a");
  assert.equal(takeNight("user-a"), null);
  stores.sessionStorage.set("dt-return-night", JSON.stringify({ path, owner: "user-a", expires: 1 }));
  assert.equal(takeNight("user-a"), null, "stale entries are ignored");
  stores.sessionStorage.set("dt-return-night", "invalid");
  assert.equal(takeNight("user-a"), null);
});

test("signup waiting for email keeps the event across tabs for the same user only", () => {
  fakeStorage();
  rememberNight(path);
  bindNightToAccount(path, "user-a", true);
  claimSignupNight("user-b");
  assert.equal(takeNight("user-b"), null);
  claimSignupNight("user-a");
  assert.equal(takeNight("user-a"), path);
});

test("a guest save follows the right event through login exactly once", () => {
  fakeStorage();
  rememberNight(path, true, "Rueda");
  assert.equal(pendingSaveName(path), "Rueda");
  assert.equal(pendingSaveName("/nights/other"), null);
  bindNightToAccount(path, "user-a");
  assert.equal(takeNight("user-a"), path);
  assert.equal(takeSaveRequest(id, "user-b"), false);
  rememberNight(path, true);
  bindNightToAccount(path, "user-a");
  takeNight("user-a");
  assert.equal(takeSaveRequest(id, "user-a"), true);
  assert.equal(takeSaveRequest(id, "user-a"), false);
  rememberNight(path, true);
  bindNightToAccount("/account", "user-a");
  assert.equal(takeNight("user-a"), null, "a different destination drops the save");
  assert.equal(takeSaveRequest(id, "user-a"), false);
  rememberNight(path, false);
  bindNightToAccount(path, "user-a");
  assert.equal(takeNight("user-a"), path);
  assert.equal(takeSaveRequest(id, "user-a"), false);
});
