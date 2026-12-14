// The one place screens get nights from. Today: dummy data. Later: Supabase `nights` table.
// To switch, replace the two functions below with Supabase queries; screens stay the same.
import { getMockFailNext, setMockFailNext } from "@/lib/auth/mock";
import { buildMockNights } from "./mockNights";
import type { Night } from "./types";

export class NightsLoadError extends Error {}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Shared with the "Make the next save or load fail" switch in the footer. */
function maybeFail() {
  if (getMockFailNext()) {
    setMockFailNext(false);
    throw new NightsLoadError("Couldn't load nights.");
  }
}

export async function listNights(): Promise<Night[]> {
  await wait(500); // feels like a real network call, so the loading state is visible
  maybeFail();
  return buildMockNights();
}

export async function getNight(id: string): Promise<Night | null> {
  await wait(300);
  maybeFail();
  return buildMockNights().find((n) => n.id === id) ?? null;
}
