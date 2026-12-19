// Offline adapter contracts. The provider is replaced before any application call.
import assert from "node:assert/strict";
import test from "node:test";
import { createRequire, registerHooks } from "node:module";
import { readFileSync } from "node:fs";

const ts = createRequire(new URL("../week-3-app/package.json", import.meta.url))("typescript");
registerHooks({
  resolve(name, context, next) {
    if (name === "./types" && context.parentURL.endsWith("/auth/supabase.ts"))
      return next("./types.ts", context);
    if (!name.startsWith("@/")) return next(name, context);
    return {shortCircuit:true, url:new URL("../week-3-app/src/" + name.slice(2) + ".ts", import.meta.url).href};
  },
  load(url, context, next) {
    if (!url.endsWith(".ts")) return next(url, context);
    const { outputText } = ts.transpileModule(readFileSync(new URL(url), "utf8"), {
      compilerOptions:{ module:ts.ModuleKind.ESNext, target:ts.ScriptTarget.ES2022 },
    });
    return {format:"module", source:outputText, shortCircuit:true};
  },
});
const { SupabaseAuthBackend } = await import("@/lib/auth/supabase");
const { emailFailure } = await import("@/lib/auth/types");
const withAuth = auth => Object.assign(Object.create(SupabaseAuthBackend.prototype), {client:{auth}});
const address = "dancer@example.invalid";
globalThis.window = {location:{origin:"https://fixture.invalid",hash:""}};

test("A simulated provider limit becomes a wait message without exposing provider details", async () => {
  const app = withAuth({signInWithPassword: async () => ({error:{status:429, message:"private fixture"}})});
  await assert.rejects(app.signIn(address,"fixture"), e =>
    e.code === "too_many_requests" && /Wait a few minutes/.test(emailFailure(e)) && !e.message.includes("private fixture"));
});

test("A rejected sign-in maps to the generic invalid credentials code", async () => {
  const app = withAuth({signInWithPassword: async () => ({error:{code:"invalid_credentials",message:"private fixture"}})});
  await assert.rejects(app.signIn(address,"fixture"), {code:"invalid_credentials", message:"invalid_credentials"});
});

for (const [mode, origin] of [["configured","https://site.invalid"], ["browser","https://fixture.invalid"]]) {
  test("Recovery uses the " + mode + " origin and a fixed confirmation path", async () => {
    if (mode === "configured") process.env.NEXT_PUBLIC_SITE_URL = origin + "/landing";
    else delete process.env.NEXT_PUBLIC_SITE_URL;
    let requests = 0;
    const app = withAuth({resetPasswordForEmail: async (email,options) => {
      requests++;
      assert.equal(email,address);
      assert.equal(options.redirectTo, origin + "/auth/confirm?next=/reset-password");
      return {error:null};
    }});
    await app.requestPasswordReset(address);
    assert.equal(requests,1);
  });
}

test("An email link without a new provider session cannot proceed to reset", async () => {
  const app = withAuth({verifyOtp:async () => ({data:{session:null}, error:null})});
  await assert.rejects(app.handleEmailLink(new URLSearchParams({type:"recovery",token_hash:"fixture"})), {code:"link_expired"});
});

test("A recovery delivery failure shows generic copy", async () => {
  const app = withAuth({resetPasswordForEmail:async () => ({error:{message:"private fixture"}})});
  await assert.rejects(app.requestPasswordReset(address), e =>
    e.code === "network" && !emailFailure(e).includes("private fixture") && emailFailure(e).includes("try again"));
});

test("Successful sign-out asks the provider to end only the current device session", async () => {
  let calls = 0;
  const app = withAuth({signOut:async options => {
    calls++;
    assert.deepEqual(options,{scope:"local"});
    return {error:null};
  }});
  assert.equal(await app.signOut(),"confirmed");
  assert.equal(calls,1);
});
