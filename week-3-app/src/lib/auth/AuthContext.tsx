"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import { isLeavingSession, rememberNight, setLeavingSession, setPendingEmail } from "../helpers";
import { getAuthBackend } from "./index";
import type { Account, AuthBackend } from "./types";

type Status = "loading" | "ready" | "error";

interface AuthState {
  backend: AuthBackend;
  status: Status;
  account: Account | null;
  /** Re-reads the account. Shows the error state after 10 seconds or a failure (FR-10.5). */
  refresh: () => Promise<Account | null>;
}

const AuthContext = createContext<AuthState | null>(null);

const LOAD_TIMEOUT_MS = 10_000;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const backend = useMemo(() => getAuthBackend(), []);
  const pathname = usePathname();
  const [status, setStatus] = useState<Status>("loading");
  const [account, setAccount] = useState<Account | null>(null);
  const requestId = useRef(0);
  const activeId = useRef<string | null>(null);
  const queuedRefresh = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const invalidate = useCallback(() => {
    clearTimeout(queuedRefresh.current);
    return ++requestId.current;
  }, []);

  const refresh = useCallback(async () => {
    const id = invalidate();
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      const result = await Promise.race([
        backend.getAccount(),
        new Promise<never>((_, reject) => {
          timeout = setTimeout(() => reject(new Error("timeout")), LOAD_TIMEOUT_MS);
        }),
      ]);
      if (id !== requestId.current) return null;
      activeId.current = result?.profile.id ?? null;
      setAccount(result);
      setStatus("ready");
      return result;
    } catch {
      if (id === requestId.current) {
        activeId.current = null;
        setAccount(null);
        setStatus("error");
      }
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }, [backend, invalidate]);

  useEffect(() => {
    refresh();
    const off = backend.onChange((userId) => {
      // Invalidate the previous person's profile immediately on a tab-to-tab switch.
      // Leave an in-progress form alone when the same user refreshes a token.
      if (userId && userId === activeId.current) return;
      invalidate();
      activeId.current = userId;
      setAccount(null);
      setPendingEmail("");
      if (!userId) {
        rememberNight(null);
        setStatus("ready");
        return;
      }
      setStatus("loading");
      // Release the Supabase auth lock. An explicit refresh after login cancels this one.
      queuedRefresh.current = setTimeout(refresh, 0);
    });
    // Back button after log out: pages restored from the browser cache re-check the session (FR-6.2).
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        setAccount(null);
        setStatus("loading");
        refresh();
      }
    };
    window.addEventListener("pageshow", onPageShow);
    return () => {
      invalidate();
      off();
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [backend, invalidate, refresh]);

  // Re-enable protected-route redirects once logout reaches the public feed.
  useEffect(() => {
    if (pathname === "/" && status === "ready" && !account) setLeavingSession(false);
  }, [pathname, status, account]);

  const value = useMemo(() => ({ backend, status, account, refresh }), [backend, status, account, refresh]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

/** Shared by profile, header and phone menus. Never report success on failure. */
export function useLogOut() {
  const { backend } = useAuth();
  const router = useRouter();
  const toast = useToast();
  return async () => {
    if (isLeavingSession()) return;
    setLeavingSession(true);
    try {
      const result = await backend.signOut();
      if (result === "local_only") {
        toast("You’re logged out on this device. We couldn’t confirm it with the server.", "warning");
      } else {
        toast("You're logged out.");
      }
      router.replace("/");
    } catch {
      setLeavingSession(false);
      toast("Couldn’t log you out. Check your connection and try again.", "error");
    }
  };
}
