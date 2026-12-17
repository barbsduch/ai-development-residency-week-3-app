"use client";

import { useLanguage } from "@/components/Language";

import { forwardRef } from "react";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import PlaceOutlined from "@mui/icons-material/PlaceOutlined";
import CheckCircle from "@mui/icons-material/CheckCircle";
import { useNightActions } from "@/lib/nights/NightActions";
import { distanceLabel, levelLabel, priceLabel, stylesLabel, whenLabel } from "@/lib/nights/format";
import type { Night } from "@/lib/nights/types";
import { color, radius } from "@/theme/tokens";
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
        border: `1px solid ${selected ? color.text.primary : color.border.hairline}`,
        boxShadow: selected ? `0 0 0 1px ${color.text.primary}` : "none",
        bgcolor: color.surface.canvas,
        transition: "border-color 150ms, box-shadow 180ms",
        "&:hover": { borderColor: color.action.primaryBg, boxShadow: "0 12px 28px #32146e18" },
        "&:focus-within": { borderColor: color.text.primary },
      }}
    >
      <Box sx={{ position: "relative", opacity: cancelled ? 0.6 : 1 }}>
        <NightImage night={night} />
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 0.5, px: 1 }}>
        <StatusBadge night={night} />
        {night.description?.startsWith("Demo event · ") && (
          <Typography sx={{ ml: "auto", fontSize: ".75rem", color: "text.secondary", fontWeight: 600 }}>Demo</Typography>
        )}
        <Box sx={{ position: "relative", zIndex: 2 }}>
          <SaveButton night={night} />
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, px: 1, pb: 1.5, minWidth: 0, flex: 1 }}>
        {going ? (
          <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, alignSelf: "flex-start", px: 1, py: 0.25, borderRadius: `${radius.full}px`, bgcolor: color.surface.soft, color: color.feedback.success, fontSize: "0.8125rem", fontWeight: 600 }}>
            <CheckCircle aria-hidden="true" sx={{ fontSize: 16 }} />
            {t("You’re going")}
          </Box>
        ) : null}
        <Typography variant="body2" sx={{ fontWeight: 600, color: cancelled ? color.feedback.error : color.text.secondary }}>
          {cancelled ? `${locale === "es" ? "Cancelado" : "Cancelled"} · ${whenLabel(night, new Date(), locale).toLowerCase()}` : whenLabel(night, new Date(), locale)}
        </Typography>
        <Typography variant="h3" component={headingLevel} id={`night-${night.id}-name`} sx={{ fontSize: "1.3rem", fontWeight: 750, letterSpacing: "-0.035em", overflowWrap: "anywhere" }}>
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
        <Typography variant="body2" sx={{ color: color.text.secondary, display: "flex", gap: 0.5, alignItems: "flex-start" }}>
          <PlaceOutlined aria-hidden="true" sx={{ fontSize: 18, mt: "1px", flexShrink: 0 }} />
          <span>
            {night.venue_name} · {night.city.charAt(0).toUpperCase() + night.city.slice(1)}
            {miles !== null ? ` · ${distanceLabel(miles)}` : ""}
          </span>
        </Typography>
        <Typography variant="body2" sx={{ color: color.text.secondary }}>
          {stylesLabel(night)} {t("· Level:")} {t(levelLabel(night))}
        </Typography>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 1, mt: "auto", pt: 0.5, flexWrap: "wrap" }}>
          <Typography sx={{ fontWeight: 600 }}>{t(priceLabel(night))}</Typography>
          <Typography variant="body2" sx={{ color: color.text.muted }}>
            {t("By")} {night.organiser_name}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
});
