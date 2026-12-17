// Real backend: Supabase Auth + the slice 1 tables (docs/data/schema-slice1.md).
// Needs NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local (and in Vercel).
// Row level security in the database is what keeps each person's data private;
// this file only asks for the signed-in person's own rows.

import { getSupabase } from "@/lib/supabase/client";
import type { AuthError as SbAuthError, SupabaseClient } from "@supabase/supabase-js";
import {
  Account,
  AuthBackend,
  AuthError,
  DancerPreferences,
  OnboardingStatus,
  OrganiserProfile,
  SignUpInput,
} from "./types";

function siteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  return configured ? new URL(configured).origin : window.location.origin;
}

function mapError(error: SbAuthError | { message?: string; code?: string; status?: number } | null): AuthError {
  if (!error) return new AuthError("network");
  const code = "code" in error ? error.code : undefined;
  const status = "status" in error ? error.status : undefined;
  if (code === "email_not_confirmed") return new AuthError("email_not_confirmed");
  if (code === "invalid_credentials") return new AuthError("invalid_credentials");
  if (code === "same_password") return new AuthError("same_password");
  if (code === "weak_password") return new AuthError("weak_password");
  if (code === "user_already_exists" || code === "email_exists") return new AuthError("email_taken");
  if (code === "email_address_not_authorized" || /email address not authorized/i.test(error.message ?? "")) return new AuthError("email_delivery");
  if (code === "email_address_invalid") return new AuthError("email_invalid");
  if (code === "pkce_code_verifier_not_found" || code === "bad_code_verifier") return new AuthError("wrong_browser");
  if (code === "otp_expired" || code === "flow_state_expired" || code === "flow_state_not_found") {
    return new AuthError("link_expired");
  }
  if (status === 429 || code === "over_request_rate_limit" || code === "over_email_send_rate_limit") {
    return new AuthError("too_many_requests");
  }
  return new AuthError("network", error.message);
}

export class SupabaseAuthBackend implements AuthBackend {
  readonly kind = "supabase" as const;
  private client: SupabaseClient;

  constructor() {
    this.client = getSupabase();
  }

  onChange(listener: (userId: string | null) => void) {
    const { data } = this.client.auth.onAuthStateChange((event, session) => {
      if (event !== "INITIAL_SESSION") listener(session?.user.id ?? null);
    });
    return () => data.subscription.unsubscribe();
  }

  async getAccount(): Promise<Account | null> {
    const { data: userData, error: userError } = await this.client.auth.getUser();
    if (userError && userError.name !== "AuthSessionMissingError") throw mapError(userError);
    const user = userData.user;
    if (!user) return null;
    const { data: profile, error } = await this.client
      .from("profiles")
      .select("id, account_type, onboarding_status, onboarding_step")
      .eq("id", user.id)
      .single();
    if (error || !profile) throw mapError(error);
    const account: Account = { email: user.email ?? "", profile };
    if (profile.account_type === "dancer") {
      const { data, error } = await this.client
        .from("dancer_preferences")
        .select("styles, level, city, dance_role")
        .eq("user_id", user.id)
        .single();
      if (error || !data) throw mapError(error);
      account.dancer = data;
    } else {
      const { data, error } = await this.client
        .from("organiser_profiles")
        .select("public_name, roles, city, public_link")
        .eq("user_id", user.id)
        .single();
      if (error || !data) throw mapError(error);
      account.organiser = data;
    }
    return account;
  }

  async signUp(input: SignUpInput) {
    const { data, error } = await this.client.auth.signUp({
      email: input.email.trim(),
      password: input.password,
      options: {
        emailRedirectTo: `${siteUrl()}/auth/confirm`,
        // The database trigger refuses the sign-up without these 3 facts.
        data: {
          account_type: input.accountType,
          confirmed_18_plus: input.confirmed18Plus,
          privacy_version: input.privacyVersion,
        },
      },
    });
    if (error) throw mapError(error);
    // Supabase hides existing emails by answering with a user that has no identities (D10).
    if (data.user && data.user.identities && data.user.identities.length === 0) throw new AuthError("email_taken");
    if (!data.user) throw new AuthError("network");
    return { userId: data.user.id, signedIn: !!data.session };
  }

  async resendConfirmation(email: string) {
    const { error } = await this.client.auth.resend({
      type: "signup",
      email: email.trim(),
      options: { emailRedirectTo: `${siteUrl()}/auth/confirm` },
    });
    if (error) throw mapError(error);
  }

  async handleEmailLink(params: URLSearchParams) {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const errorCode = params.get("error_code") || hash.get("error_code");
    if (errorCode) throw mapError({ code: errorCode });
    const type = params.get("type");
    const tokenHash = params.get("token_hash");
    const code = params.get("code");
    if (tokenHash) {
      const otpType = type === "recovery" ? "recovery" : "signup";
      const { data, error } = await this.client.auth.verifyOtp({ token_hash: tokenHash, type: otpType });
      if (error) throw mapError(error);
      if (!data.session) throw new AuthError("link_expired");
      return otpType;
    }
    if (code) {
      // A pre-existing session can belong to another person on this device.
      // Only the response to this particular exchange proves the link worked.
      const { data, error } = await this.client.auth.exchangeCodeForSession(code);
      if (error) throw mapError(error);
      if (!data.session) throw new AuthError("link_expired");
      return params.get("next") === "/reset-password" ? "recovery" : "signup";
    }
    throw new AuthError("link_expired");
  }

  async signIn(email: string, password: string) {
    const { data, error } = await this.client.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw mapError(error);
    return data.user.id;
  }

  async signOut() {
    // "local" = this device only. Supabase's default would log out every device (FR-6).
    const { error } = await this.client.auth.signOut({ scope: "local" });
    if (!error) return "confirmed" as const;
    // This SDK clears the local session before attempting server revocation.
    const current = await this.client.auth.getSession();
    if (current.error || current.data.session) throw mapError(error);
    return "local_only" as const;
  }

  async requestPasswordReset(email: string) {
    const { error } = await this.client.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${siteUrl()}/auth/confirm?next=/reset-password`,
    });
    if (error) throw mapError(error);
  }

  async updatePassword(newPassword: string) {
    const { error } = await this.client.auth.updateUser({ password: newPassword });
    if (error) throw mapError(error);
  }

  private async userId() {
    const { data } = await this.client.auth.getUser();
    if (!data.user) throw new AuthError("not_signed_in");
    return data.user.id;
  }

  async saveDancerPreferences(patch: Partial<DancerPreferences>) {
    const id = await this.userId();
    const { error } = await this.client.from("dancer_preferences").update(patch).eq("user_id", id).select("user_id").single();
    if (error) throw mapError(error);
  }

  async saveOrganiserProfile(patch: Partial<OrganiserProfile>) {
    const id = await this.userId();
    const { error } = await this.client.from("organiser_profiles").update(patch).eq("user_id", id).select("user_id").single();
    if (error) throw mapError(error);
  }

  async setOnboarding(status: OnboardingStatus, step: number) {
    const id = await this.userId();
    const { error } = await this.client
      .from("profiles")
      .update({ onboarding_status: status, onboarding_step: step })
      .eq("id", id)
      .select("id")
      .single();
    if (error) throw mapError(error);
  }

  async deleteAccount() {
    const { error } = await this.client.rpc("delete_my_account");
    if (error) throw mapError(error);
    await this.client.auth.signOut({ scope: "local" });
  }
}
