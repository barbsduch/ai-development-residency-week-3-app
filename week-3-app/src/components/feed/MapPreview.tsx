"use client";

import { useLanguage } from "@/components/Language";

// The card that slides up over the map when a pin is tapped.
// Previous / Next step through the nights, so nobody has to drag or hunt for pins (WCAG 2.2: 2.5.7 Dragging).
import { useEffect } from "react";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";
import Close from "@mui/icons-material/Close";
import { distanceLabel, priceLabel, whenLabel } from "@/lib/nights/format";
import type { NightView } from "@/lib/nights/format";
import { color, radius, shadow } from "@/theme/tokens";
import { NightImage } from "./NightImage";
import { SaveButton } from "./SaveButton";
import { StatusBadge } from "./StatusBadge";

export function MapPreview({
  view,
  index,
  total,
  onPrev,
  onNext,
  onClose,
}: {
  view: NightView;
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const { t, locale } = useLanguage();
  const n = view.night;

  // Esc closes the card.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <Box
      role="region"
      aria-label={t("Selected night")}
      aria-live="polite"
      sx={{
        position: "absolute",
        // Phones/tablets: slides up from the bottom. Desktop: top left, clear of the map buttons.
        left: 12,
        right: 12,
        bottom: { xs: 12, lg: "auto" },
        top: { lg: 64 },
        zIndex: 1000,
        mx: "auto",
        maxWidth: 460,
        maxHeight: "calc(100% - 80px)",
        overflowY: "auto",
        bgcolor: color.surface.canvas,
        borderRadius: `${radius.card}px`,
        boxShadow: shadow.menu,
        border: `1px solid ${color.border.hairline}`,
        p: 1.5,
        pt: 1,
      }}
    >
      {/* Row 1: status on the left, save and close on the right (never on top of each other). */}
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, mb: 1 }}>
        <Box sx={{ minWidth: 0 }}>
          <StatusBadge night={n} />
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, flexShrink: 0, mr: -0.5 }}>
          <SaveButton night={n} />
          <IconButton aria-label={t("Close")} onClick={onClose} sx={{ width: 44, height: 44 }}>
            <Close />
          </IconButton>
        </Box>
      </Box>

      {/* Row 2: picture + the facts */}
      <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
        <Box sx={{ width: 90, flexShrink: 0 }}>
          <NightImage night={n} />
        </Box>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography component="h2" sx={{ fontWeight: 600, fontSize: "1rem", lineHeight: 1.3, overflowWrap: "anywhere" }}>
            <Link component={NextLink} href={`/nights/${n.id}`} underline="hover" sx={{ color: color.text.primary }}>
              {n.name}
            </Link>
          </Typography>
          <Typography variant="body2" sx={{ color: color.text.secondary }}>
            {whenLabel(n, new Date(), locale)}
          </Typography>
          <Typography variant="body2" sx={{ color: color.text.secondary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {n.venue_name}
            {view.miles !== null ? ` · ${distanceLabel(view.miles)}` : ""} · <Box component="span" sx={{ fontWeight: 600, color: color.text.primary }}>{t(priceLabel(n))}</Box>
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 1, mt: 1.5, pt: 1, borderTop: `1px solid ${color.border.hairline}` }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <IconButton aria-label={t("Previous night")} onClick={onPrev} disabled={total < 2} sx={{ width: 44, height: 44 }}>
            <ChevronLeft />
          </IconButton>
          <Typography variant="body2" sx={{ color: color.text.secondary, minWidth: 48, textAlign: "center" }}>
            {index + 1} {t("of")} {total}
          </Typography>
          <IconButton aria-label={t("Next night")} onClick={onNext} disabled={total < 2} sx={{ width: 44, height: 44 }}>
            <ChevronRight />
          </IconButton>
        </Box>
        <Button variant="contained" component={NextLink} href={`/nights/${n.id}`} sx={{ minHeight: 44, px: 1.5, flexGrow: { xs: 1, sm: 0 } }}>
          {t("View night")}
        </Button>
      </Box>
    </Box>
  );
}
