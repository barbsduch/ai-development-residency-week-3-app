// Week 9 CI gate: accessibility (WCAG 2.2 AA). Opens the built app in a real browser and runs
// axe-core, the same rule engine behind many checkers, on every public page: light and dark
// theme, phone and desktop width. Any violation fails the check (ADR 0013).
// Run after `npm run build`. Locally: A11Y_CHANNEL=chrome uses your installed Chrome.
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { startApp } from "./serve.mjs";

const PAGES = [
  "/", "/swipe", "/quiz", "/organisers", "/privacy", "/signup", "/signup/dancer",
  "/signup/organiser", "/login", "/forgot-password",
  "/nights/00000000-0000-0000-0000-000000000000", // "can't find this night"
  "/this-page-does-not-exist", // 404 page
];
const VIEWS = [
  { name: "phone", viewport: { width: 375, height: 812 } },
  { name: "desktop", viewport: { width: 1280, height: 900 } },
];
const THEMES = ["light", "dark"];
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const app = await startApp(process.env.A11Y_PORT ?? "3124");
const browser = await chromium.launch(process.env.A11Y_CHANNEL ? { channel: process.env.A11Y_CHANNEL } : {});
let failed = 0;
try {
  for (const view of VIEWS) {
    for (const theme of THEMES) {
      const context = await browser.newContext({ viewport: view.viewport, colorScheme: theme, reducedMotion: "reduce" });
      const page = await context.newPage();
      for (const path of PAGES) {
        await page.goto(app.base + path, { waitUntil: "networkidle", timeout: 30000 }).catch(() => {});
        await page.waitForTimeout(300);
        const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        const label = `${path} (${view.name}, ${theme})`;
        if (violations.length) {
          failed++;
          console.log(`FAIL ${label}`);
          for (const v of violations) {
            console.log(`  - ${v.id} [${v.impact}]: ${v.help}`);
            for (const node of v.nodes.slice(0, 3)) console.log(`      ${node.target.join(" ")}`);
          }
        } else {
          console.log(`ok   ${label}`);
        }
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
  app.stop();
}
if (failed) console.log(`\n${failed} page view(s) break WCAG 2.2 AA rules. Fix them before merging.`);
process.exit(failed ? 1 : 0);
