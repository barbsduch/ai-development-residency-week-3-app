import { SupabaseAuthBackend } from "./supabase";
import type { AuthBackend } from "./types";

let backend: AuthBackend | null = null;

/**
 * The one sign-in backend: real Supabase (keys in .env.local, and in Vercel for the live site).
 * Local test mode was removed on 14 Dec 2026 (Barbara): accounts are real from now on.
 */
export function getAuthBackend(): AuthBackend {
  if (!backend) backend = new SupabaseAuthBackend();
  return backend;
}

export * from "./types";
