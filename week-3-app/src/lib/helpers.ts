import type { Account } from "./auth/types";

// ---------- Validation (FR-3, FR-9) ----------

export function emailError(value: string): string | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? null : "Enter an email like name@example.com.";
}

export function passwordError(value: string): string | null {
  return value.length >= 8 ? null : "Use at least 8 characters.";
}

// Same rule as the database check on organiser_profiles.public_link.
const LINK_PATTERN = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i;
export function linkError(value: string): string | null {
  const v = value.trim();
  if (!v) return null;
  return v.length <= 300 && LINK_PATTERN.test(v) ? null : "Enter a link like instagram.com/yourname.";
}

export function linkHref(value: string): string {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

export function linkLabel(value: string): string {
  return value.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

// ---------- Where a signed-in person should land (FR-5.1, FR-11.3) ----------

export function onboardingPath(account: Account): string | null {
  const { account_type, onboarding_status } = account.profile;
  if (onboarding_status === "done" || onboarding_status === "skipped") return null;
  return account_type === "dancer" ? "/welcome/dancer" : "/welcome/organiser";
}

export function landingPathFor(account: Account): string {
  return onboardingPath(account) ?? "/";
}

/** Only allow same-site paths after log in. */
export function safeNext(next: string | null): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return null;
  if (next.trim() !== next || /[\r\n\t]/.test(next)) return null;
  try {
    const url = new URL(next, "https://local.invalid");
    return url.origin === "https://local.invalid" && !url.pathname.startsWith("//") ? next : null;
  } catch {
    return null;
  }
}

// ---------- One-time messages shown after a page change (toasts) ----------

const FLASH_KEY = "dt-flash";

export function setFlash(message: string) {
  try {
    window.sessionStorage.setItem(FLASH_KEY, message);
  } catch {
    /* ignore */
  }
}

export function takeFlash(): string | null {
  try {
    const m = window.sessionStorage.getItem(FLASH_KEY);
    if (m) window.sessionStorage.removeItem(FLASH_KEY);
    return m;
  } catch {
    return null;
  }
}

// The email used at sign-up, kept for "Check your email". Not put in the URL (PRD 9: no user data in URLs).
const PENDING_EMAIL_KEY = "dt-pending-email";
export function setPendingEmail(email: string) {
  try {
    window.sessionStorage.setItem(PENDING_EMAIL_KEY, email);
  } catch {
    /* ignore */
  }
}
export function getPendingEmail(): string {
  try {
    return window.sessionStorage.getItem(PENDING_EMAIL_KEY) ?? "";
  } catch {
    return "";
  }
}

// ---------- Analytics (PRD 10). No personal data, ever. ----------

type EventName =
  | "signup_started"
  | "signup_completed"
  | "email_confirmed"
  | "onboarding_step_completed"
  | "onboarding_skipped"
  | "onboarding_completed"
  | "login_succeeded"
  | "login_failed"
  | "password_reset_requested"
  | "account_deleted";

export function track(event: EventName, props?: Record<string, string | number>) {
  // Vercel Analytics is wired in at deploy time (D13). Locally we only log.
  if (process.env.NODE_ENV !== "production") console.debug("[analytics]", event, props ?? {});
}

// ---------- Leaving a session (log out, delete account) ----------
// While we sign out and move to the landing page, signed-in pages must not bounce to /login.
let leavingSession = false;
export function setLeavingSession(on: boolean) {
  leavingSession = on;
}
export function isLeavingSession() {
  return leavingSession;
}

// Email confirmation can open another tab. Keep only a public event path,
// never a credential or a pending attendance action. A Save request is
// handed to the destination tab once, only after login or onboarding.
const RETURN_NIGHT = "dt-return-night";
const nightPath = /^\/nights\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const SAVE_ON_RETURN = "dt-save-on-return";

export function rememberNight(path: string | null, save = false, name?: string) {
  try {
    if (path && nightPath.test(path)) {
      localStorage.setItem(RETURN_NIGHT, JSON.stringify({ path, save, name, expires: Date.now() + 3600000 }));
    } else {
      localStorage.removeItem(RETURN_NIGHT);
    }
  } catch { /* Storage may be disabled. */ }
}

export function pendingSaveName(expected: string | null): string | null {
  try {
    const { path, save, name, expires } = JSON.parse(localStorage.getItem(RETURN_NIGHT) ?? "{}");
    if (expected && expected !== path) return null;
    return save === true && expires > Date.now() && typeof name === "string" && nightPath.test(path) ? name : null;
  } catch {
    return null;
  }
}

export function takeNight(expected?: string | null): string | null {
  try {
    const raw = localStorage.getItem(RETURN_NIGHT);
    localStorage.removeItem(RETURN_NIGHT);
    if (!raw) return null;
    const { path, expires, save } = JSON.parse(raw);
    if (typeof path !== "string" || !nightPath.test(path) || !(expires > Date.now())) return null;
    if (expected && path !== expected) return null;
    if (save === true) sessionStorage.setItem(SAVE_ON_RETURN, JSON.stringify({ path, expires }));
    return path;
  } catch {
    return null;
  }
}

export function takeSaveRequest(id: string): boolean {
  try {
    const raw = sessionStorage.getItem(SAVE_ON_RETURN);
    if (!raw) return false;
    sessionStorage.removeItem(SAVE_ON_RETURN);
    const { path, expires } = JSON.parse(raw);
    return path === `/nights/${id}` && expires > Date.now();
  } catch {
    return false;
  }
}
