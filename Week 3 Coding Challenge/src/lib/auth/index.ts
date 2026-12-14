import { MockAuthBackend } from "./mock";
import { SupabaseAuthBackend } from "./supabase";
import type { AuthBackend } from "./types";

let backend: AuthBackend | null = null;

/**
 * Picks the backend once per page load.
 * Real Supabase only when NEXT_PUBLIC_USE_SUPABASE=true AND the keys are in .env.local.
 * Otherwise → local dummy-data mode (data lives in this browser only).
 * Barbara's decision (14 Dec 2026): build with dummy data first, switch to the real database later.
 */
export function getAuthBackend(): AuthBackend {
  if (backend) return backend;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const useSupabase = process.env.NEXT_PUBLIC_USE_SUPABASE === "true";
  backend = useSupabase && url && key ? new SupabaseAuthBackend(url, key) : new MockAuthBackend();
  return backend;
}

export * from "./types";
