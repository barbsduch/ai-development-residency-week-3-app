// Smoke check (Week 5 CI): start the built app and open the public pages a
// signed-out visitor sees first. Each page must load (HTTP 200) and show the
// words the Week 2 scenarios promise. Run after `npm run build`.
import { spawn } from "node:child_process";

const PORT = process.env.SMOKE_PORT ?? "3123";
const BASE = `http://localhost:${PORT}`;

// Page → words that must be on it, with the Week 2 scenario each one comes from.
const PAGES = [
  { path: "/", scenario: "3.1 Tonight and this weekend", mustShow: ["Find your next dance", "Tonight", "This weekend"] },
  { path: "/signup", scenario: "1.1 Choose an account type (FR-2)", mustShow: ["Join as a dancer", "Join as an organiser"] },
  { path: "/privacy", scenario: "1.5 Privacy notice (FR-13)", mustShow: ["Privacy notice", "Supabase"] },
  { path: "/login", scenario: "1.3 Log in and reset password (FR-5, FR-7)", mustShow: ["Log in", "Forgot password?"] },
];

const server = spawn("npx", ["next", "start", "-p", PORT], { stdio: ["ignore", "pipe", "pipe"] });
server.stderr.on("data", (d) => process.stderr.write(d));

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      await fetch(BASE);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  throw new Error("The app did not start within 30 seconds.");
}

// Week 6 fix F-03 / Week 8 gate G8: every page sends the security headers, and no
// other site may frame the app (clickjacking, PenTest PR-04 and PR-05).
const HEADERS = {
  "x-frame-options": /^DENY$/,
  "content-security-policy": /frame-ancestors 'none'/,
  "content-security-policy-report-only": /default-src 'self'/,
  "x-content-type-options": /^nosniff$/,
  "referrer-policy": /^strict-origin-when-cross-origin$/,
  "permissions-policy": /camera=\(\).*microphone=\(\)/,
  "strict-transport-security": /max-age=\d+/,
};

let failed = 0;
try {
  await waitForServer();
  for (const page of PAGES) {
    const res = await fetch(BASE + page.path);
    const html = (await res.text()).replace(/&#x27;|&#39;|’/g, "'");
    const missing = page.mustShow.filter((words) => !html.includes(words));
    for (const [name, rule] of Object.entries(HEADERS)) {
      if (!rule.test(res.headers.get(name) ?? "")) missing.push(`header ${name}`);
    }
    if (res.status !== 200 || missing.length) {
      failed++;
      console.log(`FAIL ${page.path} (${page.scenario}): status ${res.status}${missing.length ? `, missing ${JSON.stringify(missing)}` : ""}`);
    } else {
      console.log(`ok   ${page.path} (${page.scenario})`);
    }
  }
} finally {
  server.kill();
}
process.exit(failed ? 1 : 0);
