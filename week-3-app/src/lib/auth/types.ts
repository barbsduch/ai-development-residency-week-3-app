// The one interface every screen talks to. supabase.ts implements it (real Supabase Auth + database).
// Field names match docs/data (schema-slice1.md) so swapping is a drop-in.

export type AccountType = "dancer" | "organiser";
export type OnboardingStatus = "not_started" | "in_progress" | "done" | "skipped";
export type City = "edinburgh" | "glasgow" | "manchester" | "liverpool" | "london" | "other";
export type DanceStyle =
  | "salsa"
  | "bachata"
  | "kizomba"
  | "merengue"
  | "cha_cha"
  | "reggaeton"
  | "afro_cuban_rumba"
  | "other";
export type DanceLevel = "new_to_it" | "beginner" | "improver" | "intermediate" | "advanced";
export type OrganiserRole = "host" | "teacher" | "dj" | "promoter";

export const PRIVACY_VERSION = "2026-12-v2";

export interface Profile {
  id: string;
  account_type: AccountType;
  onboarding_status: OnboardingStatus;
  /** Last step finished: 0–3 (dancer) or 0–4 (organiser). */
  onboarding_step: number;
}

export type DanceRole = "lead" | "follow" | "both";

export interface DancerPreferences {
  styles: DanceStyle[];
  level: DanceLevel | null;
  city: City | null;
  /** Optional. Only ever shown to others as a total (leader/follower balance). */
  dance_role?: DanceRole | null;
}

export interface OrganiserProfile {
  public_name: string | null;
  roles: OrganiserRole[];
  city: City | null;
  public_link: string | null;
}

export interface Account {
  email: string;
  profile: Profile;
  dancer?: DancerPreferences;
  organiser?: OrganiserProfile;
}

/** Errors the screens know how to explain. Anything else shows the generic network message. */
export type AuthErrorCode =
  | "email_taken"
  /** Supabase won't send to this address (made-up, or outside the team on the free email sender). */
  | "email_invalid"
  | "email_delivery"
  | "invalid_credentials"
  | "email_not_confirmed"
  | "too_many_requests"
  | "wrong_browser"
  | "link_expired"
  | "same_password"
  | "weak_password"
  | "network"
  | "not_signed_in";

export class AuthError extends Error {
  constructor(public code: AuthErrorCode, message?: string) {
    super(message ?? code);
    this.name = "AuthError";
  }
}

export interface SignUpInput {
  email: string;
  password: string;
  accountType: AccountType;
  confirmed18Plus: true;
  privacyVersion: string;
}

export interface AuthBackend {
  readonly kind: "supabase";

  /** Returns the signed-in account, or null when signed out. */
  getAccount(): Promise<Account | null>;
  /** Called whenever sign-in state changes. Returns an unsubscribe function. */
  onChange(listener: (userId: string | null) => void): () => void;

  signUp(input: SignUpInput): Promise<{ userId: string; signedIn: boolean }>;
  resendConfirmation(email: string): Promise<void>;
  /** Handles the link in the confirm or reset email. Throws link_expired. */
  handleEmailLink(params: URLSearchParams): Promise<"signup" | "recovery">;

  /** Returns the authenticated user ID. The caller refreshes the account once. */
  signIn(email: string, password: string): Promise<string>;
  /** Ends the session on this device only (FR-6). */
  signOut(): Promise<"confirmed" | "local_only">;

  requestPasswordReset(email: string): Promise<void>;
  /** Needs the session from a valid reset link. */
  updatePassword(newPassword: string): Promise<void>;

  saveDancerPreferences(patch: Partial<DancerPreferences>): Promise<void>;
  saveOrganiserProfile(patch: Partial<OrganiserProfile>): Promise<void>;
  setOnboarding(status: OnboardingStatus, step: number): Promise<void>;

  deleteAccount(): Promise<void>;
}

export function emailFailure(error: unknown): string {
  if (error instanceof AuthError) {
    if (error.code === "too_many_requests") return "Too many requests. Wait a few minutes before trying again.";
    if (error.code === "email_delivery" || error.code === "email_invalid") return "We can’t deliver a link to this address right now. Check the email address or try again later.";
  }
  return "Couldn’t send the link. Check your connection and try again.";
}
