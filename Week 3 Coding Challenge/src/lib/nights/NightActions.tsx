"use client";

// Save and "I'm going". Visitors without an account get the join popup instead.
// Today the lists live in this browser (dummy data mode). Later: Supabase tables.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { useToast } from "@/components/Toast";
import { JoinDialog, type JoinReason } from "@/components/feed/JoinDialog";
import type { Night } from "./types";

type Kind = "saved" | "going";

interface NightActionsValue {
  isSaved: (id: string) => boolean;
  isGoing: (id: string) => boolean;
  toggleSave: (night: Night) => void;
  toggleGoing: (night: Night) => void;
  /** Nights saved or going (each counted once): shown on "My nights" in the nav. */
  count: number;
}

const Ctx = createContext<NightActionsValue | null>(null);

const key = (kind: Kind, email: string) => `dt-${kind}-${email}`;
function read(kind: Kind, email: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(key(kind, email)) ?? "[]");
  } catch {
    return [];
  }
}

export function NightActionsProvider({ children }: { children: React.ReactNode }) {
  const { account } = useAuth();
  const toast = useToast();
  const email = account?.email ?? null;
  const [saved, setSaved] = useState<string[]>([]);
  const [going, setGoing] = useState<string[]>([]);
  const [join, setJoin] = useState<{ reason: JoinReason; night: Night } | null>(null);

  useEffect(() => {
    setSaved(email ? read("saved", email) : []);
    setGoing(email ? read("going", email) : []);
  }, [email]);

  const toggle = useCallback(
    (kind: Kind, night: Night) => {
      if (!email) {
        setJoin({ reason: kind === "saved" ? "save" : "going", night });
        return;
      }
      const list = read(kind, email);
      const on = !list.includes(night.id);
      const next = on ? [...list, night.id] : list.filter((x) => x !== night.id);
      localStorage.setItem(key(kind, email), JSON.stringify(next));
      (kind === "saved" ? setSaved : setGoing)(next);
      if (kind === "saved") toast(on ? `Saved ${night.name}.` : `Removed ${night.name} from saved.`);
      else toast(on ? `You're going to ${night.name}.` : `You're no longer going to ${night.name}.`);
    },
    [email, toast],
  );

  const value = useMemo<NightActionsValue>(
    () => ({
      isSaved: (id) => saved.includes(id),
      isGoing: (id) => going.includes(id),
      toggleSave: (n) => toggle("saved", n),
      toggleGoing: (n) => toggle("going", n),
      count: new Set([...saved, ...going]).size,
    }),
    [saved, going, toggle],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <JoinDialog open={!!join} reason={join?.reason ?? "save"} night={join?.night ?? null} onClose={() => setJoin(null)} />
    </Ctx.Provider>
  );
}

export function useNightActions() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useNightActions needs NightActionsProvider");
  return v;
}
