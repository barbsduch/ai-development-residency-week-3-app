import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { createClient } from "@supabase/supabase-js";

// Load the app's TS modules with Next's aliases and type-only imports removed.
registerHooks({
  resolve(name, context, next) {
    if (name.startsWith("@/")) return { shortCircuit: true, url: new URL("../src/" + name.slice(2) + ".ts", import.meta.url).href };
    if (name === "./types" && context.parentURL.endsWith("/auth/supabase.ts")) return next("./types.ts", context);
    return next(name, context);
  },
  load(url, context, next) {
    if (!url.endsWith(".ts")) return next(url, context);
    const source = ts.transpileModule(readFileSync(new URL(url), "utf8"), {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    }).outputText;
    return { format: "module", source, shortCircuit: true };
  },
});

process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000/";
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://test.invalid";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "fixture";
const { SupabaseAuthBackend } = await import("@/lib/auth/supabase");
const { PRIVACY_VERSION } = await import("@/lib/auth/types");
const { landingPathFor } = await import("@/lib/helpers");
globalThis.window = { location: { hash: "" } };

// Real auth SDK with an in-memory session and simulated Auth and PostgREST responses.
// No requests leave the process. No test mode or special accounts in the app.
function fixture({ immediate = false, failRoute = null, failMethod = null } = {}) {
  const requests = [];
  const tables = { dancer_preferences: {}, organiser_profiles: {} };
  const user = { id: "test-id", email: "test@example.invalid", identities: [{}] };
  const backend = new SupabaseAuthBackend();
  backend.client = createClient("https://test.invalid", "fixture", {
    auth: { flowType: "pkce", autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { fetch: async (input, init) => {
      const url = new URL(input);
      const route = url.pathname.split("/").at(-1);
      const body = init.body ? JSON.parse(init.body) : {};
      requests.push({ route, body, url });
      const fail = code => Response.json({ code, msg: code }, {
        status: 400, headers: { "X-Supabase-Api-Version": "2024-01-01" },
      });
      if (route === failRoute && (!failMethod || init.method === failMethod)) {
        return fail(route === "user" && body.password ? "same_password" : "fixture_error");
      }
      if (route === "signup") {
        tables.profiles = { id: user.id, account_type: body.data.account_type, onboarding_status: "not_started", onboarding_step: 0 };
        if (!immediate) return Response.json(user);
      }
      if (route === "token" || route === "signup") {
        if (body.auth_code === "expired") return fail("flow_state_expired");
        return Response.json({ user, access_token: "test", refresh_token: "test", expires_in: 3600, token_type: "bearer" });
      }
      if (route === "user") return Response.json(user);
      if (route === "resend" || route === "recover") {
        if (body.email === "blocked@example.invalid") return fail("email_address_not_authorized");
        return Response.json({});
      }
      if (route === "logout") return new Response(null, { status: 204 });
      if (Object.hasOwn(tables, route)) {
        if (init.method === "PATCH") Object.assign(tables[route], body);
        return Response.json(tables[route]);
      }
      throw new Error("Unexpected endpoint " + route);
    } },
  });
  return { backend, requests, email: user.email };
}

for (const role of ["dancer", "organiser"]) {
  test(role + " signup, resend, confirmation, onboarding, login and recovery requests", async () => {
    const { backend, requests, email } = fixture();
    const result = await backend.signUp({ email, password: "fixture-only", accountType: role, confirmed18Plus: true, privacyVersion: PRIVACY_VERSION });
    assert.deepEqual(result, { userId: "test-id", signedIn: false });
    const signup = requests.at(-1);
    assert.equal(signup.body.data.confirmed_18_plus, true);
    assert.equal(signup.body.data.privacy_version, PRIVACY_VERSION);
    assert.equal(signup.url.searchParams.get("redirect_to"), "http://localhost:3000/auth/confirm");
    await backend.resendConfirmation(email);
    assert.equal(requests.at(-1).url.searchParams.get("redirect_to"), signup.url.searchParams.get("redirect_to"));
    assert.equal(await backend.handleEmailLink(new URLSearchParams("code=signup")), "signup");
    assert.ok(requests.at(-1).body.code_verifier);
    assert.equal(landingPathFor(await backend.getAccount()), "/welcome/" + role);
    const steps = role === "dancer" ? [{ styles: ["salsa"] }, { level: "beginner" }, { city: "edinburgh" }]
      : [{ public_name: "Fixture" }, { roles: ["host"] }, { city: "edinburgh" }, { public_link: null }];
    for (const [i, patch] of steps.entries()) {
      if (role === "dancer") await backend.saveDancerPreferences(patch);
      else await backend.saveOrganiserProfile(patch);
      await backend.setOnboarding(i === steps.length - 1 ? "done" : "in_progress", i + 1);
    }
    await backend.signOut();
    assert.equal(await backend.getAccount(), null);
    assert.equal(await backend.signIn(email, "fixture-only"), "test-id");
    const account = await backend.getAccount();
    assert.equal(landingPathFor(account), "/");
    assert.deepEqual(account[role], Object.assign({}, ...steps));
    await backend.requestPasswordReset(email);
    assert.equal(requests.at(-1).url.searchParams.get("redirect_to"), "http://localhost:3000/auth/confirm?next=/reset-password");
    assert.equal(await backend.handleEmailLink(new URLSearchParams("code=reset&next=/reset-password")), "recovery");
    await backend.updatePassword("replacement-fixture");
    assert.equal(requests.at(-1).body.password, "replacement-fixture");
    await backend.signOut();
  });
}

test("an existing session cannot turn an expired recovery link into a valid one", async () => {
  const { backend, email } = fixture();
  await backend.signUp({ email, password: "fixture-only", accountType: "dancer", confirmed18Plus: true, privacyVersion: PRIVACY_VERSION });
  await backend.signIn(email, "fixture-only");
  await backend.requestPasswordReset(email);
  await assert.rejects(backend.handleEmailLink(new URLSearchParams("code=expired&next=/reset-password")), { code: "link_expired" });
  await assert.rejects(backend.handleEmailLink(new URLSearchParams("code=other")), { code: "wrong_browser" });
  await assert.rejects(backend.resendConfirmation("blocked@example.invalid"), { code: "email_delivery" });
});

test("signups with confirmation off continue immediately, logout clears the active ID", async () => {
  const { backend, email } = fixture({ immediate: true });
  const ids = [];
  const off = backend.onChange(userId => ids.push(userId));
  const signup = await backend.signUp({ email, password: "fixture-only", accountType: "dancer", confirmed18Plus: true, privacyVersion: PRIVACY_VERSION });
  assert.deepEqual(signup, { userId: "test-id", signedIn: true });
  assert.equal(ids.at(-1), signup.userId);
  assert.equal(await backend.signOut(), "confirmed");
  assert.equal(ids.at(-1), null);
  off();
});

test("a failed revocation is distinguished from successful sign-out on this device", async () => {
  const { backend, email } = fixture({ immediate: true, failRoute: "logout" });
  await backend.signUp({ email, password: "fixture-only", accountType: "dancer", confirmed18Plus: true, privacyVersion: PRIVACY_VERSION });
  assert.equal(await backend.signOut(), "local_only");
  assert.equal(await backend.getAccount(), null);
});

test("profile read failures never silently replace saved fields with empty defaults", async () => {
  for (const [accountType, failRoute] of [["dancer", "dancer_preferences"], ["organiser", "organiser_profiles"], ["dancer", "user"]]) {
    const { backend, email } = fixture({ immediate: true, failRoute });
    await backend.signUp({ email, password: "fixture-only", accountType, confirmed18Plus: true, privacyVersion: PRIVACY_VERSION });
    await assert.rejects(backend.getAccount(), { code: "network" });
  }
});

test("reusing a password gives a specific field error", async () => {
  const { backend, email } = fixture({ immediate: true, failRoute: "user", failMethod: "PUT" });
  await backend.signUp({ email, password: "fixture-only", accountType: "organiser", confirmed18Plus: true, privacyVersion: PRIVACY_VERSION });
  await assert.rejects(backend.updatePassword("fixture-only"), { code: "same_password" });
});

test("a logout failure with the session still present never reports success", async () => {
  const { backend, email } = fixture({ immediate: true });
  await backend.signUp({ email, password: "fixture-only", accountType: "dancer", confirmed18Plus: true, privacyVersion: PRIVACY_VERSION });
  backend.client.auth.signOut = async () => ({ error: { code: "fixture_error" } });
  await assert.rejects(backend.signOut(), { code: "network" });
  assert.equal((await backend.getAccount()).profile.id, "test-id");
});
