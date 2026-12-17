"use client";

import { useLanguage } from "@/components/Language";

import { useEffect, useRef, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Close from "@mui/icons-material/Close";
import MyLocation from "@mui/icons-material/MyLocation";
import ExpandMore from "@mui/icons-material/ExpandMore";
import { cityLabel } from "@/lib/nights/format";
import type { Place } from "@/lib/nights/types";
import { color, radius } from "@/theme/tokens";
import { pillOn } from "./FeedFilters";

const CITY_CHOICES = ["edinburgh", "glasgow", "manchester"] as const;

type Locating = "idle" | "finding" | "denied" | "failed";

/** Ignore a delayed GPS response if a city was picked or the chooser closed. */
export function useLocationChoice(value: Place | null, onChoose: (p: Place) => void) {
  const [locating, setLocating] = useState<Locating>("idle");
  const request = useRef(0);

  useEffect(() => {
    setLocating("idle");
    const counter = request;
    return () => { counter.current++; };
  }, [value]);

  function cancel() {
    request.current++;
    setLocating("idle");
  }

  function locate() {
    if (!navigator.geolocation) return setLocating("failed");
    const id = ++request.current;
    setLocating("finding");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (request.current !== id) return;
        setLocating("idle");
        onChoose({ kind: "near", latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      },
      (err) => {
        if (request.current === id) setLocating(err.code === err.PERMISSION_DENIED ? "denied" : "failed");
      },
      { timeout: 10_000, maximumAge: 300_000 },
    );
  }
  return { locating, locate, cancel };
}

export function LocationError({ denied, onClose }: { denied: boolean; onClose?: () => void }) {
  const { locale } = useLanguage();
  const message = denied
    ? locale === "es" ? "La ubicación está desactivada. Elige una ciudad o permite el acceso en tu navegador." : "Location is turned off. Pick a city or allow location in your browser settings."
    : locale === "es" ? "No hemos podido encontrar tu ubicación. Elige una ciudad." : "Couldn't find where you are. Pick a city instead.";
  return <Alert severity="info" onClose={onClose}>{message}</Alert>;
}

/** "Use my location" + the three cities. Used on first visit and in the change dialog. */
export function PlaceChooser({ value, onChoose }: { value: Place | null; onChoose: (p: Place | null) => void }) {
  const { t, locale } = useLanguage();
  const { locating, locate, cancel } = useLocationChoice(value, onChoose);

  return (
    <Box>
      <Button
        variant="outlined"
        fullWidth
        onClick={locate}
        disabled={locating === "finding"}
        aria-pressed={value?.kind === "near"}
        startIcon={locating === "finding" ? <CircularProgress size={18} aria-hidden="true" /> : <MyLocation />}
        sx={value?.kind === "near" ? { borderColor: color.text.primary, borderWidth: 2 } : undefined}
      >
        {locating === "finding" ? t("Finding you…") : locale === "es" ? "Usar mi ubicación" : "Use my location"}
      </Button>
      <Typography variant="body2" sx={{ color: color.text.muted, mt: 1 }}>
        {t("Only used on this device to sort nights by distance. We never save it.")}
      </Typography>
      {locating === "denied" || locating === "failed" ? (
        <Box sx={{ mt: 2 }}><LocationError denied={locating === "denied"} /></Box>
      ) : null}

      <Typography component="h3" sx={{ fontWeight: 600, mt: 3, mb: 1.5 }} id="city-choice">
        {t("Or pick a city")}
      </Typography>
      <Box role="group" aria-labelledby="city-choice" sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
        {[null, ...CITY_CHOICES].map((c) => {
          const on = c ? value?.kind === "city" && value.city === c : !value;
          return (
            <Button
              key={c ?? "all"}
              variant="outlined"
              aria-pressed={on}
              onClick={() => { cancel(); onChoose(c ? { kind: "city", city: c } : null); }}
              sx={{ borderRadius: `${radius.full}px`, px: 2.5, ...(on ? pillOn : null) }}
            >
              {c ? cityLabel(c) : t("All cities")}
            </Button>
          );
        })}
      </Box>
    </Box>
  );
}

export function placeLabel(place: Place | null): string {
  if (!place) return "All cities";
  return place.kind === "near" ? "Near you" : cityLabel(place.city);
}

/** The "Edinburgh ▾" button at the top of the feed, with its dialog. */
export function PlaceButton({ value, onChoose }: { value: Place | null; onChoose: (p: Place | null) => void }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="outlined"
        onClick={() => setOpen(true)}
        endIcon={<ExpandMore />}
        aria-label={`Location: ${placeLabel(value)}. Change`}
        sx={{ borderRadius: `${radius.full}px`, px: 2, minHeight: 44, minWidth: 0 }}
      >
        {placeLabel(value)}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs" aria-labelledby="place-title">
        <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", pr: 1, pt: 1 }}>
          <DialogTitle id="place-title" component="h2" variant="h2" sx={{ pt: 2 }}>
            {t("Where are you dancing?")}
          </DialogTitle>
          <IconButton aria-label={t("Close")} onClick={() => setOpen(false)} sx={{ width: 48, height: 48 }}>
            <Close />
          </IconButton>
        </Box>
        <DialogContent sx={{ pt: 0, pb: 3 }}>
          <PlaceChooser
            value={value}
            onChoose={(p) => {
              onChoose(p);
              setOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
