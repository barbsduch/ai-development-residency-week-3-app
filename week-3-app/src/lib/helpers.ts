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


// A Save is a one-time action, never a default for the next person to log in.
// Keep it in this tab until the login or signup explicitly names the same event.
const RETURN_NIGHT = "dt-return-night";
const SAVE_ON_RETURN = "dt-save-on-return";
const nightPath = /^\/nights\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

type ReturnNight = { path: string; save: boolean; going?: boolean; name?: string; expires: number; owner?: string };

function readNight(store: Storage, key: string): ReturnNight | null {
  const raw = store.getItem(key);
  if (!raw) return null;
  const night: ReturnNight = JSON.parse(raw);
  if (typeof night?.path !== "string" || !nightPath.test(night.path) || !(night.expires > Date.now())) return null;
  return night;
}

export function nightQuery(path: string | null) {
  return path && nightPath.test(path) ? `?next=${encodeURIComponent(path)}` : "";
}

export function rememberNight(path: string | null, save = false, name?: string, going = false) {
  try {
    sessionStorage.removeItem(SAVE_ON_RETURN);
    if (path && nightPath.test(path)) {
      sessionStorage.setItem(RETURN_NIGHT, JSON.stringify({ path, save, going, name, expires: Date.now() + 3600000 }));
    } else {
      sessionStorage.removeItem(RETURN_NIGHT);
    }
  } catch { /* Storage may be disabled. */ }
}

export function pendingSaveName(expected: string | null): string | null {
  try {
    const night = readNight(sessionStorage, RETURN_NIGHT);
    return night && !night.owner && night.path === expected && night.save === true && typeof night.name === "string"
      ? night.name : null;
  } catch {
    return null;
  }
}

export function bindNightToAccount(expected: string | null, owner: string, awaitingEmail = false) {
  try {
    const night = readNight(sessionStorage, RETURN_NIGHT);
    rememberNight(null);
    if (!owner || !night || night.owner || night.path !== expected) return;
    // Only a successful signup may cross tabs, since email opens a new one.
    // Omit the display name and link this request to the signup's user ID.
    const store = awaitingEmail ? localStorage : sessionStorage;
    store.setItem(RETURN_NIGHT, JSON.stringify({ path: night.path, save: night.save, going: night.going, expires: night.expires, owner }));
  } catch { /* Storage may be disabled. */ }
}

export function claimSignupNight(owner: string) {
  try {
    const night = readNight(localStorage, RETURN_NIGHT);
    if (!owner || night?.owner !== owner) return;
    localStorage.removeItem(RETURN_NIGHT);
    sessionStorage.setItem(RETURN_NIGHT, JSON.stringify(night));
  } catch { /* Storage may be disabled. */ }
}

export function takeNight(owner: string): string | null {
  try {
    const night = readNight(sessionStorage, RETURN_NIGHT);
    rememberNight(null);
    if (!owner || night?.owner !== owner) return null;
    if (night.save === true || night.going === true) sessionStorage.setItem(SAVE_ON_RETURN, JSON.stringify(night));
    return night.path;
  } catch {
    return null;
  }
}

export function takePlanRequest(id: string, owner: string): "saved" | "going" | null {
  try {
    const night = readNight(sessionStorage, SAVE_ON_RETURN);
    sessionStorage.removeItem(SAVE_ON_RETURN);
    if (!owner || night?.owner !== owner || night.path !== `/nights/${id}`) return null;
    return night.save === true ? "saved" : night.going === true ? "going" : null;
  } catch {
    return null;
  }
}
