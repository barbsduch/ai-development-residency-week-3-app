"use client";

import { useLanguage } from "@/components/Language";

import { useCallback, useEffect, useRef, useState } from "react";
import NextLink from "next/link";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Link from "@mui/material/Link";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import ArrowBack from "@mui/icons-material/ArrowBack";
import CheckCircle from "@mui/icons-material/CheckCircle";
import DirectionsOutlined from "@mui/icons-material/DirectionsOutlined";
import Favorite from "@mui/icons-material/Favorite";
import ConfirmationNumberOutlined from "@mui/icons-material/ConfirmationNumberOutlined";
import FavoriteBorder from "@mui/icons-material/FavoriteBorder";
import { directionsUrl, levelLabel, priceLabel, stylesLabel, whenLabel } from "@/lib/nights/format";
import { takePlanRequest } from "@/lib/helpers";
import { useAuth } from "@/lib/auth/AuthContext";
import { useToast } from "@/components/Toast";
import { useNightActions } from "@/lib/nights/NightActions";
import { getSupabase } from "@/lib/supabase/client";
import { getNight } from "@/lib/nights/repository";
import type { Night } from "@/lib/nights/types";
import { GoodToKnow } from "@/components/feed/GoodToKnow";
import { GoingFaces } from "@/components/feed/GoingFaces";
import { CrowdMix } from "@/components/feed/CrowdMix";
import { PlanNight } from "@/components/feed/PlanNight";
import { NightImage } from "@/components/feed/NightImage";
import { NightsMapLazy } from "@/components/feed/NightsMapLazy";
import { StatusBadge } from "@/components/feed/StatusBadge";
import { color, radius } from "@/theme/tokens";

type Load = { state: "loading" } | { state: "error" } | { state: "missing" } | { state: "ready"; night: Night };

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", sm: "140px 1fr" },
        gap: { xs: 0.25, sm: 2 },
        py: 1.5,
        // A line between rows. Borders, not <hr>: a <dl> may only hold dt/dd groups (WCAG 1.3.1).
        "& + &": { borderTop: 1, borderColor: "divider" },
      }}
    >
      <Typography component="dt" sx={{ fontWeight: 600 }}>
        {label}
      </Typography>
      <Typography component="dd" sx={{ m: 0, color: color.text.secondary }}>
        {children}
      </Typography>
    </Box>
  );
}

function BackLink() {
  const { t } = useLanguage();
  return (
    <Button variant="text" component={NextLink} href="/" startIcon={<ArrowBack />} sx={{ ml: -1.5, mb: 2 }}>
      {t("All nights")}
    </Button>
  );
}

/** `initial` is the night read on the server (Week 9), so the first HTML already shows it. */
export function NightDetailsView({ id, initial = null }: { id: string; initial?: Night | null }) {
  const { t, locale } = useLanguage();
  const [load, setLoad] = useState<Load>(initial ? { state: "ready", night: initial } : { state: "loading" });
  const { account } = useAuth();
  const toast = useToast();
  const { isSaved, isGoing, toggleSave, toggleGoing, pending, failed } = useNightActions();

  const [total, setTotal] = useState<number | null>(null);
  const attending = isGoing(id);
  const syncing = pending(id);
  useEffect(() => {
    if (syncing || load.state !== "ready") return;
    let current = true;
    getSupabase().rpc("attendance_total", { event_id: id }).then(({ data }) => {
      if (current) setTotal(typeof data === "number" ? data : null);
    });
    return () => { current = false; };
  }, [id, attending, syncing, load.state]);

  useEffect(() => {
    if (!account || syncing || load.state !== "ready" || load.night.id !== id) return;
    const kind = takePlanRequest(id, account.profile.id);
    if (!kind) return;
    const night = load.night;
    if (night.status === "cancelled" || Date.parse(night.ends_at) <= Date.now()) {
      toast(t("This event is no longer available."), "warning");
    } else if (failed) {
      toast(t("We couldn’t check your plans. Please try again."), "error");
    } else if (kind === "going") {
      if (attending) toast(`${t("You're going")} · ${night.name}`);
      else toggleGoing(night);
    } else if (isSaved(id)) {
      toast(`${t("Already saved")} · ${night.name}`);
    } else {
      toggleSave(night);
    }
  }, [account, attending, failed, id, isSaved, load, syncing, t, toast, toggleGoing, toggleSave]);

  const revision = useRef(0);
  const fetchNight = useCallback(async (background = false) => {
    const current = ++revision.current;
    if (!background) setLoad({ state: "loading" });
    try {
      const night = await getNight(id);
      if (current !== revision.current) return;
      setLoad(night ? { state: "ready", night } : { state: "missing" });
    } catch {
      if (current === revision.current) setLoad({ state: "error" });
    }
  }, [id]);

  // With a server copy, refresh quietly in the background instead of showing "Loading".
  const hasInitial = useRef(Boolean(initial));
  useEffect(() => {
    fetchNight(hasInitial.current);
    const resume = () => { if (!document.hidden) fetchNight(true); };
    document.addEventListener("visibilitychange", resume);
    const counter = revision;
    return () => {
      counter.current++;
      document.removeEventListener("visibilitychange", resume);
    };
  }, [fetchNight]);

  // A tab can stay open past closing time. Retire actions as soon as it ends.
  useEffect(() => {
    if (load.state !== "ready") return;
    const delay = Date.parse(load.night.ends_at) - Date.now();
    if (delay <= 0) return;
    const timer = window.setTimeout(() => setLoad({ ...load }), Math.min(delay + 1, 2_147_483_647));
    return () => window.clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    if (load.state === "ready") document.title = `${load.night.name} · Dance Tonight`;
  }, [load]);

  const wrap = (children: React.ReactNode) => (
    <Container maxWidth={false} sx={{ maxWidth: 1120 + 48, px: { xs: 2, sm: 3 }, py: { xs: 3, sm: 4 } }}>
      <BackLink />
      {children}
    </Container>
  );

  if (load.state === "loading")
    return wrap(
      <Box aria-busy="true">
        <span className="visually-hidden" role="status">
          {t("Loading night…")}
        </span>
        <Skeleton variant="rounded" sx={{ height: { xs: 200, sm: 280, md: 300 }, borderRadius: `${radius.card}px`, mb: 3 }} />
        <Skeleton variant="text" width="60%" height={44} />
        <Skeleton variant="text" width="40%" />
      </Box>,
    );
  if (load.state === "error")
    return wrap(
      <Alert severity="error" role="alert" action={<Button color="inherit" onClick={() => fetchNight()}>{t("Try again")}</Button>}>
        {t("Couldn’t load this night. Check your connection and try again.")}
      </Alert>,
    );
  if (load.state === "missing")
    return wrap(
      <>
        <Typography variant="h1" sx={{ mb: 2 }}>
          {t("We can’t find this night")}
        </Typography>
        <Typography sx={{ color: color.text.secondary }}>{t("It may have been removed by the organiser.")}</Typography>
      </>,
    );

  const n = load.night;
  const saved = isSaved(n.id);
  const going = isGoing(n.id);
  const cancelled = n.status === "cancelled";
  const ended = Date.parse(n.ends_at) <= Date.now();
  const unavailable = cancelled || ended;
  const goingCount = total ?? n.going_count;

  return wrap(
    <Box component="article" aria-labelledby="night-title" sx={{ overflowWrap: "anywhere" }}>
      <Box sx={{ display: "grid", gap: { xs: 2, md: 4 }, gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1fr) minmax(0, 1fr)" }, alignItems: "start" }}>
        <Box sx={{ opacity: cancelled ? 0.65 : 1, position: { md: "sticky" }, top: 96 }}>
          <NightImage night={n} />
        </Box>
        <Box sx={{ minWidth: 0, p: { xs: 2, sm: 4 }, borderRadius: "24px", bgcolor: "background.paper", border: 1, borderColor: "divider" }}>
          {ended && <Alert severity="info" sx={{ mb: 2 }}>{t("This night has ended.")}</Alert>}
          <Box sx={{ mb: 1.5 }}>
            <StatusBadge night={n} />
          </Box>
          <Typography variant="h1" id="night-title" sx={{ fontSize: "clamp(2rem, 3.6vw, 3rem)", mb: 2, overflowWrap: "anywhere" }}>
            {n.name}
          </Typography>
          <Typography sx={{ fontWeight: 600, color: cancelled ? color.feedback.error : color.text.secondary, mb: 0.5 }}>
            {whenLabel(n, new Date(), locale)}
          </Typography>
          <Typography sx={{ color: color.text.secondary }}>{t("By")} {n.organiser_name}</Typography>
          {n.isDemo && (
            <Alert severity="info" role="note" sx={{ mt: 2 }}>
              {t("Demo event. This is a sample listing. Please don’t travel to this venue.")}
            </Alert>
          )}

          {cancelled || (n.status === "changed" && n.status_note) ? (
            <Alert severity={cancelled ? "error" : "warning"} sx={{ mt: 3 }}>
              <strong>{cancelled ? t("This event has been cancelled.") : t("Changed")}</strong>{" "}
              {n.status_note}
              {cancelled && <Box><Button component={NextLink} href="/" color="inherit">{t("Find another night")}</Button></Box>}
            </Alert>
          ) : null}

          {/* Actions: in one row on wider screens. */}
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5, mt: 3 }}>
            <Button
              variant="contained"
              onClick={() => toggleGoing(n)}
              disabled={syncing || unavailable}
              aria-pressed={going}
              startIcon={going && !unavailable ? <CheckCircle /> : undefined}
              sx={{
                flex: { xs: "1 1 100%", sm: "0 0 auto" },
                ...(going && !unavailable ? {
                  bgcolor: color.going.bg, color: color.going.text, boxShadow: "none",
                  "&:hover": { bgcolor: color.going.hover, boxShadow: "none" },
                } : null),
              }}
            >
              {going && !unavailable ? t("You're going") : t("I'm going")}
            </Button>
            <Button
              variant={saved ? "contained" : "outlined"}
              onClick={() => toggleSave(n)}
              disabled={syncing || unavailable}
              aria-pressed={saved}
              startIcon={saved ? <Favorite /> : <FavoriteBorder />}
              sx={{
                flex: { xs: "1 1 0", sm: "0 0 auto" },
                ...(saved ? {
                  bgcolor: color.tonal.bg, color: color.tonal.text, boxShadow: "none",
                  "&:hover": { bgcolor: color.tonal.hover, boxShadow: "none" },
                } : null),
              }}
            >
              {saved ? t("Saved") : t("Save")}
            </Button>
            {n.ticket_url && !unavailable ? (
              <Button
                variant="outlined"
                href={n.ticket_url}
                target="_blank"
                rel="noopener noreferrer"
                startIcon={<ConfirmationNumberOutlined />}
                sx={{ flex: { xs: "1 1 100%", sm: "0 0 auto" } }}
              >
                {t("Get tickets")}
                <span className="visually-hidden"> {t("(opens in a new tab)")}</span>
              </Button>
            ) : null}
          </Box>
          {/* Tertiary actions: smaller, quieter. */}
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 1.5, ml: -1.5 }}>
            <Button
              variant="text"
              size="small"
              disabled={unavailable}
              {...(unavailable ? {} : { href: directionsUrl(n), target: "_blank", rel: "noopener noreferrer" })}
              startIcon={<DirectionsOutlined />}
            >
              {t("Directions")}
              <span className="visually-hidden"> {t("(opens in a new tab)")}</span>
            </Button>
            {!unavailable && <PlanNight night={n} />}
          </Box>
          {!cancelled && !ended ? <GoingFaces nightId={n.id} count={goingCount} demo={!!n.isDemo} /> : null}
          {!cancelled && !ended ? <CrowdMix nightId={n.id} demo={!!n.isDemo} going={goingCount} attending={going && !syncing} /> : null}

          {n.description ? (
            <>
              <Typography variant="h2" sx={{ mt: 4, mb: 1 }}>
                {t("What it’s like")}
              </Typography>
              <Typography sx={{ color: color.text.secondary, whiteSpace: "pre-line" }}>{n.isDemo ? t(n.description.replace(/^Demo event · /, "")) : n.description}</Typography>
            </>
          ) : null}

          <Typography variant="h2" sx={{ mt: 4, mb: 0.5 }}>
            {t("The basics")}
          </Typography>
          <Box component="dl" sx={{ m: 0 }}>
            <Row label={t("Dances")}>{stylesLabel(n)}</Row>
            <Row label={t("Level")}>{t(levelLabel(n))}</Row>
            <Row label={t("Class before")}>{n.class_before ? (n.isDemo ? t(n.class_before) : n.class_before) : t("Not listed")}</Row>
            <Row label={t("Price")}>
              {t(priceLabel(n))}
              {n.price_note ? ` · ${n.price_note}` : ""}
            </Row>
            <Row label={t("Where")}>
              {n.venue_name}, {n.address}
            </Row>
          </Box>
          <GoodToKnow details={n.details} />
          {n.source_url && !unavailable ? (
            <Typography sx={{ mt: 2 }}>
              <Link href={n.source_url} target="_blank" rel="noopener noreferrer">
                {t("See the organiser’s post")}
                <span className="visually-hidden"> {t("(opens in a new tab)")}</span>
              </Link>
            </Typography>
          ) : null}
        {!unavailable && <Box
          component="section"
          aria-label={`${locale === "es" ? "Mapa de" : "Map showing"} ${n.venue_name}`}
          sx={{ height: { xs: 260, md: 360 }, borderRadius: `${radius.card}px`, overflow: "hidden", border: `1px solid ${color.border.hairline}`, mt: 3, position: "relative", zIndex: 0 }}
        >
          <NightsMapLazy nights={[n]} place={null} selectedId={n.id} onSelect={() => {}} interactive={false} />
        </Box>}
        </Box>
      </Box>
    </Box>,
  );
}
