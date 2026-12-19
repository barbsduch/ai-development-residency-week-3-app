// PR-07: after log-in the app only follows a "next" address on its own site.
// Common open-redirect tricks from the OWASP Unvalidated Redirects cheat sheet.
import test from "node:test";
import assert from "node:assert/strict";
import { safeNext } from "../week-3-app/src/lib/helpers.ts";

test("PR-07 log-in never redirects to another site", () => {
  const attacks = [
    "https://evil.example", "http:evil.example", "//evil.example", "///evil.example", "/\\evil.example",
    "\\\\evil.example", "/%2F%2Fevil.example", " /nights", "/nights\n", "/\t/evil.example", "javascript:alert(1)",
    "data:text/html,x", "/..//evil.example", "evil.example", "",
  ];
  for (const value of attacks) {
    const out = safeNext(value);
    if (out !== null) assert.equal(new URL(out, "https://dance-tonight.vercel.app").origin, "https://dance-tonight.vercel.app", value);
  }
  assert.equal(safeNext("/my-nights"), "/my-nights");
});
