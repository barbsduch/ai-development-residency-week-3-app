"use client";

import { useLanguage } from "@/components/Language";
import IconButton from "@mui/material/IconButton";
import Favorite from "@mui/icons-material/Favorite";
import FavoriteBorder from "@mui/icons-material/FavoriteBorder";
import { useNightActions } from "@/lib/nights/NightActions";
import type { Night } from "@/lib/nights/types";
import { color } from "@/theme/tokens";

/** Round heart button that sits on a night's photo. 48 px tap target. */
export function SaveButton({ night }: { night: Night }) {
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
        width: 48,
        height: 48,
        bgcolor: color.surface.canvas,
        border: `1px solid ${color.border.hairline}`,
        color: saved ? color.action.primaryBg : color.text.primary,
        "&.Mui-disabled": { pointerEvents: "auto", cursor: "not-allowed" },
        "&:hover": { bgcolor: color.surface.strong },
      }}
    >
      {saved ? <Favorite /> : <FavoriteBorder />}
    </IconButton>
  );
}
