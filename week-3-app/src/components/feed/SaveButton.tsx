"use client";

import { useLanguage } from "@/components/Language";
import IconButton from "@mui/material/IconButton";
import Favorite from "@mui/icons-material/Favorite";
import FavoriteBorder from "@mui/icons-material/FavoriteBorder";
import { useNightActions } from "@/lib/nights/NightActions";
import type { Night } from "@/lib/nights/types";
import { color } from "@/theme/tokens";

/** Round heart button that sits on a night's photo. 48 px tap target. */
export function SaveButton({ night, overlay = false }: { night: Night; overlay?: boolean }) {
  const { isSaved, toggleSave, pending } = useNightActions();
  const { t } = useLanguage();
  const saved = isSaved(night.id);
  return (
    <IconButton
      aria-label={`${t("Save")} ${night.name}`}
      aria-pressed={saved}
      disabled={pending(night.id) || night.status === "cancelled" || Date.parse(night.ends_at) <= Date.now()}
      onClick={() => toggleSave(night)}
      sx={{
        width: overlay ? 44 : 48,
        height: overlay ? 44 : 48,
        bgcolor: saved ? color.tonal.bg : color.surface.canvas,
        border: `1px solid ${overlay ? "transparent" : color.border.hairline}`,
        boxShadow: overlay ? "0 2px 8px rgba(0,0,0,.28)" : "none",
        color: saved ? color.tonal.text : color.text.primary,
        "&.Mui-disabled": { pointerEvents: "auto", cursor: "not-allowed", bgcolor: color.surface.canvas, opacity: 0.85 },
        "&:hover": { bgcolor: saved ? color.tonal.hover : color.surface.canvas, transform: "scale(1.06)" },
        transition: "transform 150ms, background-color 150ms",
      }}
    >
      {saved ? <Favorite /> : <FavoriteBorder />}
    </IconButton>
  );
}
