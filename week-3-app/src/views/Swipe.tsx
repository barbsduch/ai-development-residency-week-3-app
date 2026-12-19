"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Close from "@mui/icons-material/Close";
import Favorite from "@mui/icons-material/Favorite";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import Replay from "@mui/icons-material/Replay";
import { useLanguage } from "@/components/Language";
import { ContentPage, PageTitle } from "@/components/ui";
import { NightImage } from "@/components/feed/NightImage";
import { useAuth } from "@/lib/auth/AuthContext";
import { applyFilters, cityLabel, priceLabel, stylesLabel, whenLabel } from "@/lib/nights/format";
import { useNightActions } from "@/lib/nights/NightActions";
import { listNights, listPublicNights } from "@/lib/nights/repository";
import { useSearch } from "@/lib/nights/SearchContext";
import { EMPTY_FILTERS, type Night } from "@/lib/nights/types";
import { color, shadow } from "@/theme/tokens";

const THRESHOLD = 110; // px of drag that counts as a swipe

/**
 * "Swipe the week": one night at a time. Right (or ♥ / → key) saves, left (or ✕ / ← key) skips.
 * Buttons do the same as gestures, so it works with a mouse, keyboard and screen reader.
 */
export function SwipeView() {
  const { t, locale } = useLanguage();
  const signedIn = !!useAuth().account;
  const { place } = useSearch();
  const { isSaved, toggleSave } = useNightActions();
  const [nights, setNights] = useState<Night[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState(0);
  const [dx, setDx] = useState(0);
  const [leaving, setLeaving] = useState<0 | 1 | -1>(0);
  const [saved, setSaved] = useState(0);
  const [announce, setAnnounce] = useState("");
  const start = useRef<number | null>(null);

  useEffect(() => {
    let live = true;
    (signedIn ? listNights() : listPublicNights())
      .then((n) => { if (live) setNights(n); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [signedIn]);

  const deck = useMemo(() => nights
    ? applyFilters(nights, place, { ...EMPTY_FILTERS, when: "week" }).map((v) => v.night).filter((n) => n.status !== "cancelled")
    : [], [nights, place]);
  const night = deck[index];

  function decide(dir: 1 | -1) {
    if (!night || leaving) return;
    if (dir === 1 && !isSaved(night.id)) { toggleSave(night); setSaved((s) => s + 1); }
    setAnnounce(dir === 1 ? `${t("Saved")}: ${night.name}` : `${t("Skipped")}: ${night.name}`);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setLeaving(dir);
    setTimeout(() => { setIndex((i) => i + 1); setDx(0); setLeaving(0); }, reduce ? 0 : 220);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, [role=dialog]")) return;
      if (e.key === "ArrowRight") decide(1);
      if (e.key === "ArrowLeft") decide(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const offset = leaving ? leaving * 600 : dx;
  const where = place?.kind === "city" ? cityLabel(place.city) : t("All cities");

  return (
    <ContentPage width={480}>
      <PageTitle>{t("Swipe the week")}</PageTitle>
      <Typography sx={{ color: color.text.secondary, mt: -2, mb: 3 }}>
        {where} · {t("Next 7 days")} · {t("Swipe right to save, left to skip.")}
      </Typography>
      <Box role="status" aria-live="polite" className="visually-hidden">{announce}</Box>

      {failed ? <Typography>{t("We couldn’t load nights. Please try again.")}</Typography> : !nights ? (
        <Box sx={{ display: "grid", placeItems: "center", py: 8 }}><CircularProgress aria-label={t("Loading")} /></Box>
      ) : !night ? (
        <Box sx={{ textAlign: "center", py: 6 }}>
          <Typography variant="h2" sx={{ mb: 1 }}>{deck.length ? t("That’s the week!") : t("No nights this week here")}</Typography>
          <Typography sx={{ color: color.text.secondary, mb: 3 }}>
            {deck.length ? `${t("You saved")} ${saved} / ${deck.length}` : t("Try another city.")}
          </Typography>
          <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center", flexWrap: "wrap" }}>
            {signedIn ? <Button variant="contained" component={NextLink} href="/my-nights/plans?tab=saved">{t("See saved nights")}</Button> : null}
            <Button variant="outlined" startIcon={<Replay />} onClick={() => { setIndex(0); setSaved(0); }}>{t("Start again")}</Button>
            <Button component={NextLink} href="/">{t("Back to the list")}</Button>
          </Box>
        </Box>
      ) : (
        <>
          <Box sx={{ position: "relative", touchAction: "pan-y", userSelect: "none" }}>
            {/* The next card peeks out behind, like a deck. */}
            {deck[index + 1] ? (
              <Box aria-hidden="true" sx={{ position: "absolute", inset: 0, transform: "scale(.95) translateY(14px)", borderRadius: "24px", bgcolor: "background.paper", border: 1, borderColor: "divider" }} />
            ) : null}
            <Box
              component="article"
              aria-label={night.name}
              onPointerDown={(e) => { start.current = e.clientX; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }}
              onPointerMove={(e) => { if (start.current !== null) setDx(e.clientX - start.current); }}
              onPointerUp={() => {
                if (start.current === null) return;
                start.current = null;
                if (Math.abs(dx) > THRESHOLD) decide(dx > 0 ? 1 : -1); else setDx(0);
              }}
              onPointerCancel={() => { start.current = null; setDx(0); }}
              sx={{
                position: "relative", borderRadius: "24px", overflow: "hidden", bgcolor: "background.paper",
                border: 1, borderColor: "divider", boxShadow: shadow.card, cursor: "grab",
                transform: `translateX(${offset}px) rotate(${offset / 20}deg)`,
                transition: start.current !== null ? "none" : "transform .22s ease",
                "@media (prefers-reduced-motion: reduce)": { transition: "none" },
              }}
            >
              <Box sx={{ pointerEvents: "none" }}><NightImage night={night} rounded={false} ratio="16 / 9" /></Box>
              {/* Stamps that fade in while dragging. Hidden (not just see-through) when still, so
                  checkers like WAVE don't read invisible text as low contrast (Week 9). */}
              <Box aria-hidden="true" sx={{ position: "absolute", top: 24, left: 20, px: 1.5, py: .5, border: "3px solid", borderRadius: 2, fontWeight: 800, fontSize: "1.4rem", transform: "rotate(-12deg)", color: color.going.text, bgcolor: color.going.bg, opacity: Math.max(0, Math.min(1, offset / THRESHOLD)), visibility: offset > 0 ? "visible" : "hidden" }}>{t("SAVE")}</Box>
              <Box aria-hidden="true" sx={{ position: "absolute", top: 24, right: 20, px: 1.5, py: .5, border: "3px solid", borderRadius: 2, fontWeight: 800, fontSize: "1.4rem", transform: "rotate(12deg)", color: "#fff", bgcolor: "#5c5470", opacity: Math.max(0, Math.min(1, -offset / THRESHOLD)), visibility: offset < 0 ? "visible" : "hidden" }}>{t("SKIP")}</Box>
              <Box sx={{ p: 2.5 }}>
                <Typography sx={{ color: "primary.main", fontWeight: 700, fontSize: ".8rem", textTransform: "uppercase", letterSpacing: ".06em" }}>{whenLabel(night, new Date(), locale)}</Typography>
                <Typography variant="h2" sx={{ fontSize: "1.5rem", my: .5 }}>{night.name}</Typography>
                <Typography sx={{ color: color.text.secondary }}>{night.venue_name} · {cityLabel(night.city)}</Typography>
                <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1 }}>
                  <Typography sx={{ color: color.text.secondary }}>{stylesLabel(night)}</Typography>
                  <Typography sx={{ fontWeight: 700 }}>{priceLabel(night)}</Typography>
                </Box>
              </Box>
            </Box>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 3, mt: 3 }}>
            <IconButton aria-label={`${t("Skip")} ${night.name}`} onClick={() => decide(-1)} sx={{ width: 64, height: 64, border: 2, borderColor: "divider" }}><Close fontSize="large" /></IconButton>
            <IconButton aria-label={`${t("Details")}: ${night.name}`} component={NextLink} href={`/nights/${night.id}`} sx={{ width: 48, height: 48, border: 2, borderColor: "divider" }}><InfoOutlined /></IconButton>
            <IconButton aria-label={`${t("Save")} ${night.name}`} onClick={() => decide(1)} sx={{ width: 64, height: 64, bgcolor: color.going.bg, color: color.going.text, "&:hover": { bgcolor: color.going.hover } }}><Favorite fontSize="large" /></IconButton>
          </Box>
          <Typography variant="body2" sx={{ textAlign: "center", color: color.text.secondary, mt: 2 }}>
            {index + 1} / {deck.length} · {t("Arrow keys work too")}
          </Typography>
        </>
      )}
    </ContentPage>
  );
}
