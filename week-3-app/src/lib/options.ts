import type { City, DanceLevel, DanceRole, DanceStyle, OrganiserRole } from "./auth/types";

// Values match the database lists (schema-slice1.md). Labels are the on-screen words.

export const DANCE_STYLES: { value: DanceStyle; label: string }[] = [
  { value: "salsa", label: "Salsa" },
  { value: "bachata", label: "Bachata" },
  { value: "kizomba", label: "Kizomba" },
  { value: "merengue", label: "Merengue" },
  { value: "cha_cha", label: "Cha-cha" },
  { value: "reggaeton", label: "Reggaeton" },
  { value: "afro_cuban_rumba", label: "Afro-Cuban rumba" },
  { value: "other", label: "Other" },
];

export const DANCE_LEVELS: { value: DanceLevel; label: string }[] = [
  { value: "new_to_it", label: "New to it" },
  { value: "beginner", label: "Beginner" },
  { value: "improver", label: "Improver" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

export const DANCE_ROLES: { value: DanceRole; label: string }[] = [
  { value: "lead", label: "Mostly lead" },
  { value: "follow", label: "Mostly follow" },
  { value: "both", label: "Both" },
];

export const CITIES: { value: City; label: string }[] = [
  { value: "edinburgh", label: "Edinburgh" },
  { value: "glasgow", label: "Glasgow" },
  { value: "manchester", label: "Manchester" },
  { value: "liverpool", label: "Liverpool" },
  { value: "london", label: "London" },
  { value: "other", label: "Other" },
];

export const ORGANISER_ROLES: { value: OrganiserRole; label: string }[] = [
  { value: "host", label: "Host" },
  { value: "teacher", label: "Teacher" },
  { value: "dj", label: "DJ" },
  { value: "promoter", label: "Promoter" },
];

export function labelsFor<T extends string>(list: { value: T; label: string }[], values: T[]): string {
  return list
    .filter((o) => values.includes(o.value))
    .map((o) => o.label)
    .join(", ");
}

export function labelFor<T extends string>(list: { value: T; label: string }[], value: T | null): string | null {
  return list.find((o) => o.value === value)?.label ?? null;
}
