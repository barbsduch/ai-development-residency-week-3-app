"use client";

import { useLanguage } from "@/components/Language";

import { useState } from "react";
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

/** "Use my location" + the three cities. Used on first visit and in the change dialog. */
export function PlaceChooser({ value, onChoose }: { value: Place | null; onChoose: (p: Place) => void }) {
  const { t } = useLanguage();
  const [locating, setLocating] = useState<Locating>("idle");

  function useMyLocation() {
    if (!("geolocation" in navigator)) return setLocating("failed");
    setLocating("finding");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating("idle");
        onChoose({ kind: "near", latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      },
      (err) => setLocating(err.code === err.PERMISSION_DENIED ? "denied" : "failed"),
      { timeout: 10_000, maximumAge: 300_000 },
    );
  }

  return (
    <Box>
      <Button
        variant="outlined"
        fullWidth
        onClick={useMyLocation}
        disabled={locating === "finding"}
        aria-pressed={value?.kind === "near"}
        startIcon={locating === "finding" ? <CircularProgress size={18} aria-hidden="true" /> : <MyLocation />}
        sx={value?.kind === "near" ? { borderColor: color.text.primary, borderWidth: 2 } : undefined}
      >
        {locating === "finding" ? "Finding where you are…" : "Use my location"}
      </Button>
      <Typography variant="body2" sx={{ color: color.text.muted, mt: 1 }}>
        {t("Only used on this device to sort nights by distance. We never save it.")}
      </Typography>
      {locating === "denied" || locating === "failed" ? (
        <Alert severity="info" role="alert" sx={{ mt: 2 }}>
          {locating === "denied"
            ? "Location is turned off for this site. Pick a city instead, or allow location in your browser settings."
            : "Couldn't find where you are. Pick a city instead."}
        </Alert>
      ) : null}

      <Typography component="h3" sx={{ fontWeight: 600, mt: 3, mb: 1.5 }} id="city-choice">
        {t("Or pick a city")}
      </Typography>
      <Box role="group" aria-labelledby="city-choice" sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
        {CITY_CHOICES.map((c) => {
          const on = value?.kind === "city" && value.city === c;
          return (
            <Button
              key={c}
              variant="outlined"
              aria-pressed={on}
              onClick={() => onChoose({ kind: "city", city: c })}
              sx={{ borderRadius: `${radius.full}px`, px: 2.5, ...(on ? pillOn : null) }}
            >
              {cityLabel(c)}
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
          {value ? (
            <Button
              variant="text"
              onClick={() => {
                onChoose(null);
                setOpen(false);
              }}
              sx={{ mt: 2, ml: -1.5 }}
            >
              {t("Show all cities")}
            </Button>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
