import { test } from "node:test";
import assert from "node:assert/strict";
import { initialsFor } from "../src/lib/auth/initials.ts";

test("profile initials", () => {
  assert.equal(initialsFor({ email: "dancer.glasgow@demo.example.com" }), "DG");
  assert.equal(initialsFor({ email: "barbara@x.com" }), "B");
  assert.equal(initialsFor({ email: "a@x.com", organiser: { public_name: "Glasgow Salsa Collective", roles: [], city: null, public_link: null } }), "GC");
  assert.equal(initialsFor({ email: "a@x.com", organiser: { public_name: "  ", roles: [], city: null, public_link: null } }), "A");
  assert.equal(initialsFor({ email: "élodie_ruiz@x.com" }), "ÉR");
  assert.equal(initialsFor({ email: "___@x.com" }), "?");
});
