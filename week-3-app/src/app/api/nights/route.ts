import { COLUMNS } from "@/lib/nights/repository";

// Only the shared discovery feed is cacheable. Never forward cookies, request
// headers or user filters to Supabase, and never cache an upstream failure.
export async function GET() {
  try {
    const origin = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const apikey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!origin || !apikey) throw new Error("Missing public feed configuration");
    const url = new URL("/rest/v1/night_feed", origin);
    url.searchParams.set("select", COLUMNS.replaceAll(" ", ""));
    url.searchParams.set("ends_at", "gt." + new Date().toISOString());
    url.searchParams.set("order", "starts_at.asc,id.asc");
    const response = await fetch(url, {
      headers: { apikey }, cache: "no-store", signal: AbortSignal.timeout(6500),
    });
    if (!response.ok) throw new Error("Feed unavailable");
    const rows = await response.json();
    if (!Array.isArray(rows)) throw new Error("Invalid feed");
    return Response.json(rows, { headers: {
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Vercel-CDN-Cache-Control": "public, s-maxage=15, stale-while-revalidate=15",
    } });
  } catch {
    return Response.json({ error: "Feed unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
