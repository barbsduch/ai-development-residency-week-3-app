"use client";

// Week 8 "Find my night": tap a quick pick or type one sentence, get up to 3 real nights.
// Logged-in only (ADR 0006). Visitors see it and are asked to log in or join.
import { useCallback, useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import AutoAwesome from "@mui/icons-material/AutoAwesome";
import CheckCircleOutline from "@mui/icons-material/CheckCircleOutlined";
import ErrorOutline from "@mui/icons-material/ErrorOutlineOutlined";
import EventAvailable from "@mui/icons-material/EventAvailable";
import Send from "@mui/icons-material/Send";
import { useLanguage } from "@/components/Language";
import { JoinDialog } from "@/components/feed/JoinDialog";
import { NightCard } from "@/components/feed/NightCard";
import { CARD_GRID } from "@/components/feed/FeedStates";
import { getSupabase } from "@/lib/supabase/client";
import { calendarFile } from "@/lib/nights/calendar";
import { reasonsFor, type AskFilters, type MainCity } from "@/lib/ai/search";
import type { Night } from "@/lib/nights/types";
import { color, radius } from "@/theme/tokens";

const PENDING = "dance-tonight:ask-pending";
const MAX = 300;

const QUICK_PICKS = [
  { label: "Tonight", text: "Something on tonight" },
  { label: "Beginner friendly", text: "A beginner-friendly night this week" },
  { label: "Under £10", text: "A night this week under £10" },
  { label: "Bachata", text: "A bachata night this week" },
];

type State =
  | { kind: "idle" }
  | { kind: "loading"; text: string }
  | { kind: "error"; message: string }
  | { kind: "done"; text: string; summary: string; nights: Night[]; filters: AskFilters };

function addToCalendar(night: Night) {
  const url = new URL(`/nights/${night.id}`, window.location.origin).href;
  const file = new Blob([calendarFile(night, url)], { type: "text/calendar;charset=utf-8" });
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(file);
  anchor.download = `dance-tonight-${night.id}.ics`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(anchor.href), 30000);
}

export function FindMyNight({ nights, signedIn, city }: { nights: Night[] | null; signedIn: boolean; city: MainCity | null }) {
  const { t } = useLanguage();
  const [text, setText] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const [joinOpen, setJoinOpen] = useState(false);
  const busy = state.kind === "loading";
  const resumed = useRef(false);

  const ask = useCallback(async (question: string) => {
    const clean = question.trim();
    if (!clean) {
      setState({ kind: "error", message: t("Type what you’re looking for, or tap a quick pick.") });
      return;
    }
    if (!signedIn) {
      try { sessionStorage.setItem(PENDING, JSON.stringify({ text: clean.slice(0, MAX), expires: Date.now() + 3600000 })); } catch { /* storage off */ }
      setJoinOpen(true);
      return;
    }
    setState({ kind: "loading", text: clean });
    try {
      const { data } = await getSupabase().auth.getSession();
      const token = data.session?.access_token;
      if (!token) {
        setState({ kind: "error", message: t("Log in to use Find my night.") });
        return;
      }
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ text: clean.slice(0, MAX), city }),
        signal: AbortSignal.timeout(35000),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setState({ kind: "error", message: t(typeof body?.message === "string" ? body.message : "The helper is busy right now. Try again in a minute, or use the filters.") });
        return;
      }
      const byId = new Map((nights ?? []).map((n) => [n.id, n]));
      const found = (Array.isArray(body?.nightIds) ? body.nightIds : []).map((id: string) => byId.get(id)).filter(Boolean) as Night[];
      setState({ kind: "done", text: clean, summary: typeof body?.summary === "string" ? body.summary : "", nights: found, filters: body.filters });
    } catch {
      setState({ kind: "error", message: t("The helper is busy right now. Try again in a minute, or use the filters.") });
    }
  }, [signedIn, city, nights, t]);

  // Back from logging in: run the question the visitor asked before, once.
  useEffect(() => {
    if (!signedIn || !nights || resumed.current) return;
    resumed.current = true;
    try {
      const saved = JSON.parse(sessionStorage.getItem(PENDING) ?? "null");
      sessionStorage.removeItem(PENDING);
      if (saved && typeof saved.text === "string" && saved.expires > Date.now()) {
        setText(saved.text);
        ask(saved.text);
      }
    } catch { /* nothing saved */ }
  }, [signedIn, nights, ask]);

  return (
    <Box component="section" aria-labelledby="find-my-night-title" sx={{ mb: 3, p: { xs: 2, sm: 3 }, borderRadius: `${radius.card}px`, border: `1px solid ${color.border.hairline}`, bgcolor: color.surface.soft }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
        <AutoAwesome aria-hidden="true" sx={{ color: "#6b3fd6" }} />
        <Typography id="find-my-night-title" component="h2" variant="h3" sx={{ fontSize: "1.25rem" }}>{t("Find my night")}</Typography>
      </Box>
      <Typography sx={{ color: color.text.secondary, mb: 2 }}>
        {t(signedIn ? "Tap one, or say what you want. We’ll show up to 3 real nights." : "Tap one, or say what you want. Free for members.")}
      </Typography>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 2 }}>
        {QUICK_PICKS.map((pick) => (
          <Button key={pick.label} variant="outlined" disabled={busy} onClick={() => { setText(pick.text); ask(pick.text); }} sx={{ minHeight: 44, borderRadius: "999px", px: 2 }}>
            {t(pick.label)}
          </Button>
        ))}
      </Box>

      <Box component="form" onSubmit={(e) => { e.preventDefault(); ask(text); }} sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
        <TextField
          fullWidth
          size="small"
          label={t("What kind of night?")}
          placeholder={t("e.g. bachata tonight, beginner friendly, under £10")}
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX))}
          slotProps={{ htmlInput: { maxLength: MAX } }}
          disabled={busy}
        />
        <Button type="submit" variant="contained" disabled={busy} startIcon={busy ? <CircularProgress size={16} aria-hidden="true" /> : <Send />} sx={{ minHeight: 40, flexShrink: 0 }}>
          {t("Ask")}
        </Button>
      </Box>

      <Box role="status" aria-live="polite" sx={{ mt: 2 }}>
        {state.kind === "loading" && <Typography sx={{ color: color.text.secondary }}>{t("Finding nights…")}</Typography>}
        {state.kind === "error" && <Typography sx={{ color: color.text.primary, display: "flex", gap: 1, alignItems: "center" }}><ErrorOutline fontSize="small" aria-hidden="true" />{state.message}</Typography>}
        {state.kind === "done" && (
          <Typography sx={{ fontWeight: 600 }}>
            {state.nights.length === 0
              ? t("No nights match yet. Try fewer details, or use the filters below.")
              : state.summary || `${state.nights.length} ${state.nights.length === 1 ? t("night matches") : t("nights match")}`}
          </Typography>
        )}
      </Box>

      {state.kind === "done" && state.nights.length > 0 && (
        <Box component="ul" aria-label={t("Nights for you")} sx={{ ...CARD_GRID, listStyle: "none", p: 0, m: 0, mt: 2 }}>
          {state.nights.map((night) => (
            <li key={night.id}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1, height: "100%" }}>
                <NightCard night={night} miles={null} headingLevel="h3" />
                <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 0.5 }}>
                  {reasonsFor(night, state.filters).map((r) => (
                    <Typography component="li" key={r.text} variant="body2" sx={{ display: "flex", gap: 0.75, alignItems: "center", color: color.text.secondary }}>
                      {r.ok ? <CheckCircleOutline fontSize="small" sx={{ color: "#2e7d32" }} aria-hidden="true" /> : <ErrorOutline fontSize="small" sx={{ color: "#b26a00" }} aria-hidden="true" />}
                      <span>{r.ok ? "" : `${t("Check:")} `}{t(r.text)}</span>
                    </Typography>
                  ))}
                </Box>
                <Button size="small" onClick={() => addToCalendar(night)} startIcon={<EventAvailable />} sx={{ alignSelf: "flex-start" }}>{t("Add to calendar")}</Button>
              </Box>
            </li>
          ))}
        </Box>
      )}

      <JoinDialog open={joinOpen} reason="ask" night={null} onClose={() => setJoinOpen(false)} />
    </Box>
  );
}
