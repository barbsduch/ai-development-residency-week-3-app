"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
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
  const [status, setStatus] = useState<Status>("loading");
  const [account, setAccount] = useState<Account | null>(null);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    const id = ++requestId.current;
    try {
      const result = await Promise.race([
        backend.getAccount(),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), LOAD_TIMEOUT_MS)),
      ]);
      if (id === requestId.current) {
        setAccount(result);
        setStatus("ready");
      }
      return result;
    } catch {
      if (id === requestId.current) setStatus("error");
      return null;
    }
  }, [backend]);

  useEffect(() => {
    refresh();
    const off = backend.onChange(() => {
      refresh();
    });
    // Back button after log out: pages restored from the browser cache re-check the session (FR-6.2).
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) refresh();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => {
      off();
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [backend, refresh]);

  const value = useMemo(() => ({ backend, status, account, refresh }), [backend, status, account, refresh]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
