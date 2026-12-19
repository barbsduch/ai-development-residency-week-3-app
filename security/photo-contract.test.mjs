// Client contract only. No request reaches a storage provider.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

registerHooks({
  resolve(name, context, next) {
    if (!name.startsWith("@/")) return next(name, context);
    const url = new URL("../week-3-app/src/" + name.slice(2) + ".ts", import.meta.url);
    return { shortCircuit: true, url: url.href };
  },
});
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://fixture.invalid";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "public-fixture";
const { getSupabase } = await import("@/lib/supabase/client");
const { uploadNightImage } = await import("@/lib/nights/organiser");
const limit = 5 * 1024 * 1024;

function storageFixture(t) {
  const sb = getSupabase();
  const auth = t.mock.method(sb.auth, "getUser", async () => ({
    data: { user: { id: "fixture-organiser" } },
  }));
  const upload = t.mock.fn(async () => ({ error: null }));
  const storage = t.mock.method(sb.storage, "from", bucket => {
    assert.equal(bucket, "night-images");
    return { upload, getPublicUrl: path => ({ data: { publicUrl: "https://fixture.invalid/" + path } }) };
  });
  return { auth, storage, upload };
}

test("Unsupported declared file types stop before sign-in or storage", async t => {
  const { auth, storage } = storageFixture(t);
  const file = new File(["sample"], "notes.txt", { type: "text/plain" });
  await assert.rejects(uploadNightImage(file), /JPG, PNG or WebP/);
  assert.equal(auth.mock.callCount(), 0);
  assert.equal(storage.mock.callCount(), 0);
});

test("A photo one byte over 5 MiB stops before storage", async t => {
  const { storage } = storageFixture(t);
  const file = new File([new Uint8Array(limit + 1)], "large.png", { type: "image/png" });
  await assert.rejects(uploadNightImage(file), /too big/);
  assert.equal(storage.mock.callCount(), 0);
});

for (const [type, ext] of [["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"]]) {
  test(type + " uses generated names in the organiser folder without overwriting", async t => {
    const { upload } = storageFixture(t);
    // Synthetic bytes exercise client metadata handling only.
    const file = new File([new Uint8Array(limit)], "summer flyer." + ext, { type });
    const first = await uploadNightImage(file);
    const second = await uploadNightImage(file);
    assert.notEqual(first, second);
    assert.equal(upload.mock.callCount(), 2);
    for (const [index, call] of upload.mock.calls.entries()) {
      const [path, body, options] = call.arguments;
      assert.match(path, /^fixture-organiser\/[0-9a-f-]{36}\.(jpg|png|webp)$/);
      assert.equal(path.split(".").at(-1), ext);
      assert.equal([first, second][index], "https://fixture.invalid/" + path);
      assert.equal(body, file);
      assert.deepEqual(options, { contentType: type, upsert: false });
    }
  });
}
