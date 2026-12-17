"use client";

import { useLanguage } from "@/components/Language";

import { forwardRef } from "react";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import PlaceOutlined from "@mui/icons-material/PlaceOutlined";
import CheckCircle from "@mui/icons-material/CheckCircle";
import MusicNoteOutlined from "@mui/icons-material/MusicNoteOutlined";
import { useNightActions } from "@/lib/nights/NightActions";
import { distanceLabel, levelLabel, priceLabel, stylesLabel, whenLabel } from "@/lib/nights/format";
import type { Night } from "@/lib/nights/types";
import { color, radius, shadow } from "@/theme/tokens";
import { NightImage } from "./NightImage";
import { SaveButton } from "./SaveButton";
import { StatusBadge } from "./StatusBadge";

/**
 * One night in the feed. The whole card opens the night (one link, stretched over
 * the card); the save button sits above that link so both stay reachable.
 */
export const NightCard = forwardRef<
  HTMLElement,
  { night: Night; miles: number | null; selected?: boolean; onFocusCard?: () => void; onLeaveCard?: () => void; headingLevel?: "h2" | "h3" }
>(function NightCard({ night, miles, selected = false, onFocusCard, onLeaveCard, headingLevel = "h2" }, ref) {
  const { t, locale } = useLanguage();
  const cancelled = night.status === "cancelled";
  const { isGoing } = useNightActions();
  const going = !cancelled && isGoing(night.id);
  const demo = night.isDemo;
  const meta = { color: color.text.secondary, display: "flex", gap: 0.75, alignItems: "flex-start", lineHeight: 1.35 } as const;
  return (
    <Box
      component="article"
      ref={ref}
      aria-labelledby={`night-${night.id}-name`}
      onMouseEnter={onFocusCard}
      onFocusCapture={onFocusCard}
      onMouseLeave={onLeaveCard}
      sx={{
        position: "relative",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
        p: 1,
        borderRadius: `${radius.card}px`,
        border: `1px solid ${selected ? color.action.primaryBg : color.border.hairline}`,
        boxShadow: selected ? `0 0 0 1px ${color.action.primaryBg}, ${shadow.card}` : "none",
        bgcolor: color.surface.canvas,
        transition: "border-color 150ms, box-shadow 180ms, transform 180ms",
        "&:hover": { borderColor: color.action.primaryBg, boxShadow: shadow.card, transform: "translateY(-2px)" },
        "&:focus-within": { borderColor: color.text.primary },
      }}
    >
      {/* Picture with the heart on top (top-right, clear of the flyer's own text). */}
      <Box sx={{ position: "relative" }}>
        <Box sx={{ opacity: cancelled ? 0.55 : 1 }}>
          <NightImage night={night} />
        </Box>
        <Box sx={{ position: "absolute", top: 8, right: 8, zIndex: 2 }}>
          <SaveButton night={night} overlay />
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75, px: 1, pb: 1, minWidth: 0, flex: 1 }}>
        {/* 1. When: the anchor line. */}
        <Typography sx={{ fontSize: "0.8125rem", fontWeight: 750, letterSpacing: "0.04em", textTransform: "uppercase", color: cancelled ? color.feedback.error : color.action.primaryBg }}>
          {cancelled ? `${locale === "es" ? "Cancelado" : "Cancelled"} · ${whenLabel(night, new Date(), locale)}` : whenLabel(night, new Date(), locale)}
        </Typography>
        {/* 2. Name: biggest, at most 2 lines. */}
        <Typography variant="h3" component={headingLevel} id={`night-${night.id}-name`} sx={{ fontSize: "1.2rem", fontWeight: 750, lineHeight: 1.2, letterSpacing: "-0.025em", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "anywhere" }}>
          <Link
            component={NextLink}
            prefetch={false}
            href={`/nights/${night.id}`}
            underline="hover"
            sx={{
              color: color.text.primary,
              "&::after": { content: '""', position: "absolute", inset: 0, borderRadius: `${radius.card}px`, zIndex: 1 },
              "&:focus-visible": { outline: "none" },
              "&:focus-visible::after": { outline: `2px solid ${color.focus}`, outlineOffset: 2 },
            }}
          >
            {night.name}
          </Link>
        </Typography>
        {night.status === "changed" && night.status_note ? (
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {night.status_note}
          </Typography>
        ) : null}
        {/* 3. Where and what: quieter. */}
        <Typography variant="body2" sx={meta}>
          <PlaceOutlined aria-hidden="true" sx={{ fontSize: 17, mt: "1px", flexShrink: 0 }} />
          <span>
            {night.venue_name} · {night.city.charAt(0).toUpperCase() + night.city.slice(1)}
            {miles !== null ? ` · ${distanceLabel(miles)}` : ""}
          </span>
        </Typography>
        <Typography variant="body2" sx={meta}>
          <MusicNoteOutlined aria-hidden="true" sx={{ fontSize: 17, mt: "1px", flexShrink: 0 }} />
          <span>{stylesLabel(night)} · {t(levelLabel(night))}</span>
        </Typography>
        {/* 4. Status and price: what you decide on. */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1, mt: "auto", pt: 1.25, flexWrap: "wrap" }}>
          {going ? (
            <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, px: 1, py: 0.375, borderRadius: `${radius.full}px`, bgcolor: color.going.bg, color: color.going.text, fontSize: "0.75rem", fontWeight: 650 }}>
              <CheckCircle aria-hidden="true" sx={{ fontSize: 15 }} />
              {t("You’re going")}
            </Box>
          ) : (
            <StatusBadge night={night} size="small" />
          )}
          <Typography sx={{ fontWeight: 750, fontSize: "1rem" }}>{t(priceLabel(night))}</Typography>
        </Box>
        <Typography sx={{ fontSize: "0.75rem", color: color.text.muted }}>
          {t("By")} {night.organiser_name}{demo ? " · Demo" : ""}
        </Typography>
      </Box>
    </Box>
  );
});
