import type { Account } from "./types";

/**
 * Up to 2 letters for the profile circle: the organiser's public name if set,
 * otherwise the start of the email ("dancer.glasgow@…" → "DG").
 */
export function initialsFor(account: Pick<Account, "email" | "organiser">): string {
  const name = account.organiser?.public_name?.trim();
  const source = name || account.email.split("@")[0] || "";
  const words = source.split(/[\s._-]+/).filter((w) => /\p{L}|\d/u.test(w));
  const letters = (words.length > 1 ? [words[0], words[words.length - 1]] : words.slice(0, 1))
    .map((w) => Array.from(w.replace(/[^\p{L}\d]/gu, ""))[0] ?? "")
    .join("");
  return letters.toLocaleUpperCase() || "?";
}
