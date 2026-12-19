// Week 8 CI gates G1, G2, G9, G10 (docs/week-8/ci-gate-plan.md, docs/api-standards.md).
// Reads tracked files only. Fails the build when an API rule is broken.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const root = execFileSync("git", ["rev-parse", "--show-toplevel"]).toString().trim();
const files = execFileSync("git", ["ls-files"], { cwd: root }).toString().split("\n").filter(Boolean);
const text = (f) => { try { return readFileSync(`${root}/${f}`, "utf8"); } catch { return ""; } };
const code = files.filter((f) => /^week-3-app\/src\/.*\.(ts|tsx|js|mjs)$/.test(f));
const problems = [];

// G1 · The key stays on the server: only the API route and the AI library may read it.
const keyAllowed = /^week-3-app\/src\/(app\/api\/|lib\/ai\/)/;
for (const f of code) {
  const t = text(f);
  if (/NEXT_PUBLIC_OPENROUTER/.test(t)) problems.push(`G1 ${f}: OpenRouter key must never be NEXT_PUBLIC_`);
  if (/OPENROUTER_API_KEY/.test(t) && !keyAllowed.test(f)) problems.push(`G1 ${f}: OPENROUTER_API_KEY used outside src/app/api or src/lib/ai`);
  if (/OPENROUTER_API_KEY/.test(t) && /^\s*["']use client["']/.test(t)) problems.push(`G1 ${f}: key read in a browser component`);
}

// G2 · One door to OpenRouter.
for (const f of code) {
  if (f === "week-3-app/src/lib/ai/openrouter.ts") continue;
  if (/openrouter\.ai/i.test(text(f))) problems.push(`G2 ${f}: only src/lib/ai/openrouter.ts may call openrouter.ai`);
}

// G9 · No secrets in the repo (OpenRouter keys start with sk-or-).
for (const f of files) {
  if (/\.(png|jpe?g|webp|pdf|ico|woff2?)$/i.test(f)) continue;
  if (/sk-or-(v1-)?[A-Za-z0-9]{20,}/.test(text(f))) problems.push(`G9 ${f}: looks like an OpenRouter key`);
}

// G10 · CI never has a real key.
for (const f of files.filter((f) => f.startsWith(".github/workflows/"))) {
  if (/OPENROUTER_API_KEY/.test(text(f))) problems.push(`G10 ${f}: CI must not get an OpenRouter key`);
}

if (problems.length) {
  console.error("API rules broken:\n- " + problems.join("\n- "));
  process.exit(1);
}
console.log(`API rules OK (${code.length} source files, ${files.length} tracked files checked).`);
