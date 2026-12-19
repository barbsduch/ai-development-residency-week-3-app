// Week 9: unit tests for the SEO / AEO building blocks (ADR 0008 to 0010).
import { registerHooks } from "node:module";
import test from "node:test";
import assert from "node:assert/strict";

registerHooks({
  resolve(name, context, next) {
    if (name.startsWith("@/")) return { shortCircuit: true, url: new URL("../src/" + name.slice(2) + ".ts", import.meta.url).href };
    return next(name, context);
  },
});
const { nightEventSchema, websiteSchema, organizationSchema, jsonLd } = await import("@/lib/seo/structuredData");
const { siteUrl, AI_BOTS, PRIVATE_PATHS } = await import("@/lib/site");
const { rootAllowed } = await import("../scripts/robots-rules.mjs");

const base = "https://dance-tonight.vercel.app";
const night = {
  id: "11111111-2222-3333-4444-555555555555", isDemo: false, organiser_name: "Salsa Club", name: "Friday Salsa",
  starts_at: "2027-01-08T20:00:00+00:00", ends_at: "2027-01-09T01:00:00+00:00", venue_name: "The Hall",
  address: "1 High St, Edinburgh", city: "edinburgh", latitude: 55.95, longitude: -3.19, price_pence: 800,
  price_note: null, styles: ["salsa", "bachata"], level: "beginner", class_before: null, description: null,
  image_url: null, status: "on", status_note: null, confirmed_at: null, source_url: null, ticket_url: null,
  details: {}, going_count: 0,
};

test("a real night becomes a schema.org dance event with place, time and price", () => {
  const event = nightEventSchema(night, base);
  assert.equal(event["@type"], "DanceEvent");
  assert.equal(event.startDate, night.starts_at);
  assert.equal(event.location.name, "The Hall");
  assert.equal(event.offers.price, "8.00");
  assert.equal(event.offers.priceCurrency, "GBP");
  assert.equal(event.eventStatus, "https://schema.org/EventScheduled");
  assert.match(event.description, /Salsa, Bachata night \(Beginner\) at The Hall/);
});

test("a cancelled night says so to search engines", () => {
  const event = nightEventSchema({ ...night, status: "cancelled" }, base);
  assert.equal(event.eventStatus, "https://schema.org/EventCancelled");
});

test("demo nights get no event data, so made-up events are never shown as real", () => {
  assert.equal(nightEventSchema({ ...night, isDemo: true }, base), null);
});

test("site-wide structured data names the website and who runs it", () => {
  assert.equal(websiteSchema(base)["@type"], "WebSite");
  assert.equal(organizationSchema(base)["@type"], "Organization");
  assert.equal(websiteSchema(base).publisher["@id"], organizationSchema(base)["@id"]);
});

test("structured data can't close its script tag early", () => {
  const text = jsonLd({ name: "</script><script>alert(1)</script>" });
  assert.ok(!text.includes("</script>"));
  assert.equal(JSON.parse(text).name, "</script><script>alert(1)</script>");
});

test("production never uses a localhost address", () => {
  const before = { url: process.env.NEXT_PUBLIC_SITE_URL, env: process.env.NODE_ENV };
  process.env.NODE_ENV = "production";
  process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000";
  assert.equal(siteUrl(), base);
  process.env.NEXT_PUBLIC_SITE_URL = "https://dancetonight.example/";
  assert.equal(siteUrl(), "https://dancetonight.example");
  process.env.NODE_ENV = before.env;
  if (before.url === undefined) delete process.env.NEXT_PUBLIC_SITE_URL; else process.env.NEXT_PUBLIC_SITE_URL = before.url;
});

test("good AI bots are listed and private pages are kept out", () => {
  assert.ok(AI_BOTS.search.includes("OAI-SearchBot") && AI_BOTS.search.includes("Claude-SearchBot"));
  assert.ok(PRIVATE_PATHS.includes("/account") && PRIVATE_PATHS.includes("/my-nights"));
});

test("the robots.txt reader spots a blocked bot", () => {
  const robots = "User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /\n";
  assert.equal(rootAllowed(robots, "Googlebot"), true);
  assert.equal(rootAllowed(robots, "GPTBot"), false);
  assert.equal(rootAllowed("User-agent: *\nDisallow: /account\n", "ClaudeBot"), true);
});
