// POST /api/ask: logged-in only, daily limit, checked input and output (ADR 0006, docs/api-standards.md).
// Kept apart from the route file so tests can run it with a fake `fetch`.
import { runAgent } from "@/lib/ai/agent";
import type { AskFilters, MainCity } from "@/lib/ai/search";
import { MAIN_CITIES } from "@/lib/nights/format";
import type { Night } from "@/lib/nights/types";
import { COLUMNS } from "@/lib/nights/repository";

export const MAX_TEXT = 300;
export const DAILY_LIMIT = 10;
/** Whole ask, all model tries included. Free models can be slow. */
export const TIME_BUDGET_MS = 25_000;

export interface AskDeps {
  supabaseUrl?: string;
  supabaseKey?: string;
  apiKey?: string;
  fetchImpl?: typeof fetch;
  now?: () => Date;
}

export type AskSuccess = { summary: string; nightIds: string[]; filters: AskFilters };

const MESSAGES = {
  bad_input: "Type what you’re looking for, up to 300 characters.",
  not_signed_in: "Log in to use Find my night.",
  daily_limit: `You’ve used today’s ${DAILY_LIMIT} asks. Filters still work.`,
  helper_busy: "The helper is busy right now. Try again in a minute, or use the filters.",
  not_available: "Find my night isn’t available right now. Use the filters.",
  app_limit: "Find my night has used today’s free answers. Filters still work. Try again tomorrow.",
} as const;

type ErrorCode = keyof typeof MESSAGES;

function json(body: unknown, status: number) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function fail(code: ErrorCode, status: number) {
  return json({ error: code, message: MESSAGES[code] }, status);
}

/** Checks the body: one `text` (1–300 characters) and an optional main city. Nothing else. */
export function parseBody(body: unknown): { text: string; city: MainCity | null } | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const { text, city, ...rest } = body as Record<string, unknown>;
  if (Object.keys(rest).length > 0) return null;
  if (typeof text !== "string") return null;
  const clean = text.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
  if (clean.length < 1 || clean.length > MAX_TEXT) return null;
  if (city !== undefined && city !== null && !MAIN_CITIES.includes(city as MainCity)) return null;
  return { text: clean, city: (city as MainCity | null | undefined) ?? null };
}

function toNight(row: Record<string, unknown>): Night {
  return {
    ...(row as unknown as Night),
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    price_pence: Number(row.price_pence),
    styles: Array.isArray(row.styles) ? (row.styles as Night["styles"]) : [],
    details: row.details && typeof row.details === "object" ? (row.details as Night["details"]) : {},
  };
}

export async function handleAsk(request: Request, deps: AskDeps = {}): Promise<Response> {
  const doFetch = deps.fetchImpl ?? fetch;
  const now = deps.now ?? (() => new Date());
  const { supabaseUrl, supabaseKey, apiKey } = deps;

  // 1. Who is asking? No valid Supabase session: stop before anything costs money.
  const auth = request.headers.get("authorization") ?? "";
  const token = /^Bearer ([A-Za-z0-9._-]{20,4096})$/.exec(auth)?.[1];
  if (!token) return fail("not_signed_in", 401);
  if (!supabaseUrl || !supabaseKey || !apiKey) return fail("not_available", 503);

  // 2. Is the request the right shape?
  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > 2000) return fail("bad_input", 400);
    body = JSON.parse(raw);
  } catch {
    return fail("bad_input", 400);
  }
  const input = parseBody(body);
  if (!input) return fail("bad_input", 400);

  const userHeaders = { apikey: supabaseKey, Authorization: `Bearer ${token}` };
  try {
    const user = await doFetch(new URL("/auth/v1/user", supabaseUrl), { headers: userHeaders, cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!user.ok) return fail("not_signed_in", 401);
  } catch {
    return fail("not_available", 503);
  }

  // 3. Daily limit, counted in Supabase before the AI is called (fails closed).
  try {
    const take = await doFetch(new URL("/rest/v1/rpc/ask_take", supabaseUrl), {
      method: "POST", headers: { ...userHeaders, "Content-Type": "application/json" }, body: "{}", cache: "no-store", signal: AbortSignal.timeout(5000),
    });
    if (!take.ok) return fail("not_available", 503);
    const used = Number(await take.json());
    if (!Number.isFinite(used)) return fail("not_available", 503);
    if (used > DAILY_LIMIT) return fail("daily_limit", 429);
  } catch {
    return fail("not_available", 503);
  }

  // 4. Real nights from the public feed (same view and columns as /api/nights).
  let nights: Night[];
  try {
    const url = new URL("/rest/v1/night_feed", supabaseUrl);
    url.searchParams.set("select", COLUMNS.replaceAll(" ", ""));
    url.searchParams.set("ends_at", "gt." + now().toISOString());
    url.searchParams.set("order", "starts_at.asc,id.asc");
    const feed = await doFetch(url, { headers: { apikey: supabaseKey }, cache: "no-store", signal: AbortSignal.timeout(6500) });
    if (!feed.ok) return fail("not_available", 503);
    const rows = await feed.json();
    if (!Array.isArray(rows)) return fail("not_available", 503);
    nights = rows.map(toNight);
  } catch {
    return fail("not_available", 503);
  }

  // 5. The agent. Only the sentence, the date and the city go to OpenRouter.
  const started = now();
  const result = await runAgent({
    text: input.text, city: input.city, nights, now: started, apiKey,
    deadline: Date.now() + TIME_BUDGET_MS, fetchImpl: deps.fetchImpl,
  });
  if (!result.ok) return result.reason === "app_limit" ? fail("app_limit", 503) : fail("helper_busy", 503);
  const answer: AskSuccess = { summary: result.summary, nightIds: result.nightIds, filters: result.filters };
  return json(answer, 200);
}
