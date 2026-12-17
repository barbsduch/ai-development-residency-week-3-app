"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { useToast } from "@/components/Toast";
import { useLanguage } from "@/components/Language";
import { JoinDialog, type JoinReason } from "@/components/feed/JoinDialog";
import { readPlans, writePlan, type Kind, type Plan } from "./plans";
import type { Night } from "./types";

interface NightActionsValue {
  isSaved: (id: string) => boolean;
  isGoing: (id: string) => boolean;
  toggleSave: (night: Night) => void;
  toggleGoing: (night: Night) => void;
  count: number;
  loading: boolean;
  failed: boolean;
  retry: () => void;
  pending: (id: string) => boolean;
}

const Ctx = createContext<NightActionsValue | null>(null);

export function NightActionsProvider({ children }: { children: React.ReactNode }) {
  const { account, status, refresh: refreshAccount } = useAuth();
  const toast = useToast();
  const { locale, t } = useLanguage();
  const es = locale === "es";
  const user = account?.profile.id;
  const email = account?.email;
  const [state, setState] = useState<{ owner?: string; rows: Plan[]; failed?: boolean }>({ rows: [] });
  const [busy, setBusy] = useState<string[]>([]);
  const locks = useRef(new Set<string>());
  const revision = useRef(0);
  const [join, setJoin] = useState<{ reason: JoinReason; night: Night } | null>(null);

  const refresh = useCallback(async () => {
    const version = ++revision.current;
    if (!user || !email) {
      setState({ rows: [] });
      return;
    }
    try {
      const rows = await readPlans(user, email);
      if (version === revision.current) setState({ owner: user, rows });
    } catch {
      if (version === revision.current) setState(prev => ({ owner: user, rows: prev.owner === user ? prev.rows : [], failed: true }));
    }
  }, [user, email]);

  useEffect(() => {
    refresh();
    const focus = () => { if (!locks.current.size) refresh(); };
    window.addEventListener("focus", focus);
    return () => { window.removeEventListener("focus", focus); };
  }, [refresh]);

  const rows = state.owner === user ? state.rows : [];
  const loading = status === "loading" || state.owner !== user;
  const has = (id: string, kind: Kind) => rows.some(row => row.night_id === id && row.kind === kind);

  async function toggle(kind: Kind, night: Night) {
    if (loading || locks.current.has(night.id)) return;
    const add = !has(night.id, kind);
    if (add && (night.status === "cancelled" || Date.parse(night.ends_at) <= Date.now())) {
      toast(t("This event is no longer available."), "warning");
      return;
    }
    if (status === "error") {
      await refreshAccount();
      toast(t("Check your plans and try again."), "warning");
      return;
    }
    if (!user) {
      setJoin({ reason: kind === "saved" ? "save" : "going", night });
      return;
    }
    if (state.failed) {
      await refresh();
      toast(es ? "Comprueba tus planes y vuelve a intentarlo." : "Check your plans and try again.", "warning");
      return;
    }
    const plan = { kind, night_id: night.id };
    revision.current++;
    locks.current.add(night.id);
    setBusy([...locks.current]);
    try {
      await writePlan(user, plan, add);
      setState(prev => prev.owner !== user ? prev : {
        owner: user,
        rows: add ? [...prev.rows, plan] : prev.rows.filter(row => row.kind !== kind || row.night_id !== night.id),
      });
      const label = kind === "saved"
        ? (add ? (es ? "Guardado" : "Saved") : (es ? "Quitado de guardados" : "Removed from saved"))
        : (add ? (es ? "Asistirás" : "You’re going") : (es ? "Ya no asistirás" : "No longer going"));
      toast(`${label} · ${night.name}`, "success", add ? { label: "My nights", href: `/my-nights/plans?tab=${kind}` } : undefined);
    } catch {
      toast(es ? "No se pudo actualizar el plan. Vuelve a intentarlo." : "Couldn’t update your plans. Please try again.", "error");
    } finally {
      locks.current.delete(night.id);
      setBusy([...locks.current]);
    }
  }

  return (
    <Ctx.Provider value={{
      isSaved: id => has(id, "saved"), isGoing: id => has(id, "going"),
      toggleSave: night => toggle("saved", night), toggleGoing: night => toggle("going", night),
      count: new Set(rows.map(row => row.night_id)).size,
      loading, failed: state.owner === user && !!state.failed, retry: refresh,
      pending: id => loading || busy.includes(id),
    }}>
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
