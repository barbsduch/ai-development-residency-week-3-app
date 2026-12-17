// Leader/follower balance and "going solo" totals. Pure helpers (tested).
import type { Crowd } from "./plans";

/** Made-up but stable totals for demo nights, so no real person is described. */
export function demoCrowd(seed: string, going: number): Crowd | null {
  if (going < 3) return null;
  let h = Array.from(seed).reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 11);
  const next = () => (h = (h * 1103515245 + 12345) >>> 0) / 2 ** 32;
  const both = Math.round(going * (0.05 + next() * 0.1));
  const leads = Math.round((going - both) * (0.38 + next() * 0.2));
  const follows = going - both - leads;
  const solo = Math.round(going * (0.15 + next() * 0.2));
  return { leads, follows, both, solo };
}

export type Balance = "balanced" | "more_follows" | "more_leads";

/** Balanced when "both" dancers can cover the gap, give or take 10% of everyone. */
export function balanceOf(c: Crowd): Balance | null {
  const told = c.leads + c.follows + c.both;
  if (told < 3) return null;
  const gap = c.follows - c.leads;
  if (Math.abs(gap) - c.both <= Math.max(1, told * 0.1)) return "balanced";
  return gap > 0 ? "more_follows" : "more_leads";
}
