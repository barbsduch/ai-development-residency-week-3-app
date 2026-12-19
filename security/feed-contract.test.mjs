// Run with Node 24 from the repository root: node --test security/feed-contract.test.mjs
// This suite never connects to a database or a network service.
import { registerHooks } from "node:module";
import { test } from "node:test";
import assert from "node:assert/strict";

registerHooks({
  resolve(name, context, next) {
    if (!name.startsWith("@/")) return next(name, context);
    const url = new URL("../week-3-app/src/" + name.slice(2) + ".ts", import.meta.url);
    return { shortCircuit: true, url: url.href };
  },
});
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://fixture.invalid";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "public-fixture";
const route = await import("@/app/api/nights/route");

test("The feed exports a reader and no mutation handler", () => {
  assert.equal(typeof route.GET, "function");
  for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
    assert.equal(route[method], undefined);
  }
});

test("Discovery requests only public feed fields and omits personal request context", async t => {
  const sample = [{ id: "example", name: "Dance practice" }];
  const stub = t.mock.method(globalThis, "fetch", async () => Response.json(sample));
  const before = Date.now();
  const response = await route.GET(new Request("https://app.invalid/api/nights?city=example", {
    headers: { cookie: "preferences=example", "accept-language": "es" },
  }));
  assert.equal(stub.mock.callCount(), 1);
  const [url, init] = stub.mock.calls[0].arguments;
  assert.equal(url.origin + url.pathname, "https://fixture.invalid/rest/v1/night_feed");
  assert.deepEqual([...url.searchParams.keys()].sort(), ["ends_at", "order", "select"]);
  const cutoff = url.searchParams.get("ends_at");
  assert.match(cutoff, /^gt\./);
  const time = Date.parse(cutoff.slice(3));
  assert.ok(time >= before && time <= Date.now());
  const fields = url.searchParams.get("select").split(",");
  assert.ok(fields.includes("name") && fields.includes("starts_at"));
  for (const field of ["*", "user_id", "organiser_id", "email", "raw_user_meta_data"]) {
    assert.ok(!fields.some(f => f.split(":").at(-1) === field));
  }
  assert.deepEqual(Object.fromEntries(new Headers(init.headers)), { apikey: "public-fixture" });
  assert.equal(init.cache, "no-store");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), sample);
});

for (const [reason, fixture] of [
  ["unavailable upstream", () => Response.json({ message: "fixture details" }, { status: 503 })],
  ["unexpected response shape", () => Response.json({ message: "fixture details" })],
  ["unreadable response", () => new Response("unreadable")],
  ["network failure", () => { throw new Error("fixture details"); }],
]) {
  test("Feed errors are generic and uncached for " + reason, async t => {
    t.mock.method(globalThis, "fetch", fixture);
    const response = await route.GET();
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { error: "Feed unavailable" });
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.headers.has("vercel-cdn-cache-control"), false);
  });
}
