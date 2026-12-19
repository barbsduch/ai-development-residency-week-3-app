// Week 9 CI gate: SEO and AEO. Starts the built app and checks what Google and AI bots
// receive, so a future change can't quietly hide the site from search (ADR 0008 to 0011).
// Part 1 reads the code; part 2 reads the running app. Run after `npm run build`.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { startApp } from "./serve.mjs";
import { rootAllowed } from "./robots-rules.mjs";

const problems = [];
const fail = (where, what) => problems.push(`${where}: ${what}`);

// ---- Part 1: every page in the code has a title (new pages included) ----
function pages(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return pages(path);
    return name === "page.tsx" ? [path] : [];
  });
}
for (const file of pages("src/app")) {
  const code = readFileSync(file, "utf8");
  const redirectOnly = /redirect\(/.test(code) && !/return\s*</.test(code);
  if (!redirectOnly && !/export (const metadata|async function generateMetadata|function generateMetadata)/.test(code)) {
    fail(file, "no page title. Add `export const metadata = { title: \"…\" }`.");
  }
}

// ---- Part 2: what bots receive ----
const PUBLIC = ["/", "/swipe", "/quiz", "/organisers", "/privacy", "/signup", "/login"];
const PRIVATE = ["/account", "/my-nights", "/my-nights/new", "/home", "/welcome/dancer", "/reset-password", "/api/nights"];
const GOOD_BOTS = ["Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "GPTBot", "Claude-SearchBot", "Claude-User", "ClaudeBot", "PerplexityBot"];

const attr = (html, re) => html.match(re)?.[1]?.trim();
const decode = (s) => s?.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');

const app = await startApp(process.env.SEO_PORT ?? "3125");
try {
  // A plain visitor, not a known bot: the worst case for streamed tags.
  const get = (path) => fetch(app.base + path, { redirect: "manual", headers: { "user-agent": "dance-tonight-seo-check" } });
  const titles = new Map();

  for (const path of PUBLIC) {
    const res = await get(path);
    const html = await res.text();
    if (res.status !== 200) { fail(path, `status ${res.status}`); continue; }
    // Bots read the <head>: the tags must be there, not streamed in later.
    const head = html.slice(0, html.indexOf("</head>"));
    const title = decode(attr(head, /<title>([^<]*)<\/title>/));
    const description = decode(attr(head, /<meta name="description" content="([^"]*)"/));
    const canonical = attr(head, /<link rel="canonical" href="([^"]*)"/);
    if (!title || title.length < 10 || title.length > 70) fail(path, `title should be 10 to 70 characters (now "${title ?? ""}")`);
    else if (titles.has(title)) fail(path, `same title as ${titles.get(title)}`);
    else titles.set(title, path);
    if (!description || description.length < 50 || description.length > 200) fail(path, `meta description should be 50 to 200 characters (now ${description?.length ?? 0})`);
    if (!canonical?.startsWith("https://")) fail(path, "missing full canonical address");
    else if (new URL(canonical).pathname !== path) fail(path, `canonical points to ${canonical}`);
    if (!/<html[^>]* lang="[a-z]{2}/.test(html)) fail(path, "missing <html lang>");
    if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) fail(path, "should have exactly one <h1> in the first HTML");
    if (/<meta name="robots" content="[^"]*noindex/.test(html) || /noindex/.test(res.headers.get("x-robots-tag") ?? "")) fail(path, "public page is hidden from search (noindex)");
    if (!/property="og:title"/.test(head) || !/property="og:image"/.test(head)) fail(path, "missing share preview (Open Graph title and image)");
    // Structured data must be valid JSON and say who we are.
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    const types = [];
    for (const block of blocks) {
      try {
        const data = JSON.parse(block);
        for (const item of [].concat(data)) types.push(item["@type"]);
      } catch {
        fail(path, "structured data (JSON-LD) is not valid JSON");
      }
    }
    for (const type of ["WebSite", "Organization"]) if (!types.includes(type)) fail(path, `structured data is missing ${type}`);
  }

  for (const path of PRIVATE) {
    const res = await get(path);
    if (!/noindex/.test(res.headers.get("x-robots-tag") ?? "")) fail(path, "private page must send X-Robots-Tag: noindex");
  }

  const robots = await (await get("/robots.txt")).text();
  for (const bot of GOOD_BOTS) if (!rootAllowed(robots, bot)) fail("/robots.txt", `${bot} is blocked from the home page`);
  for (const path of PRIVATE.filter((p) => !p.includes("/new"))) {
    if (!robots.includes(`Disallow: ${path.split("/").slice(0, 2).join("/")}`)) fail("/robots.txt", `does not keep bots out of ${path}`);
  }
  if (!/^Sitemap: https:\/\/\S+\/sitemap\.xml$/m.test(robots)) fail("/robots.txt", "missing Sitemap line");

  const sitemapRes = await get("/sitemap.xml");
  const sitemap = await sitemapRes.text();
  if (sitemapRes.status !== 200 || !sitemap.includes("<urlset")) fail("/sitemap.xml", "missing or not a sitemap");
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  for (const path of PUBLIC) if (!listed.includes(path)) fail("/sitemap.xml", `does not list ${path}`);
  for (const path of listed) if (PRIVATE.some((p) => path.startsWith(p))) fail("/sitemap.xml", `lists private page ${path}`);
  if (/localhost/.test(sitemap + robots)) fail("/sitemap.xml", "contains a localhost address");

  const llms = await get("/llms.txt");
  if (llms.status !== 200 || !(await llms.text()).startsWith("# Dance Tonight")) fail("/llms.txt", "missing summary for AI bots");
} finally {
  app.stop();
}

if (problems.length) {
  console.log("SEO / AEO problems:\n" + problems.map((p) => `  - ${p}`).join("\n"));
  process.exit(1);
}
console.log("ok   SEO and AEO rules: titles, descriptions, canonical, one h1, structured data, robots.txt, sitemap, llms.txt, private pages hidden");
process.exit(0);
