import { useLanguage } from "@/components/Language";
import Box from "@mui/material/Box";
import CheckCircle from "@mui/icons-material/CheckCircle";
import Schedule from "@mui/icons-material/Schedule";
import EventAvailable from "@mui/icons-material/EventAvailableOutlined";
import ErrorOutline from "@mui/icons-material/ErrorOutlineOutlined";
import Cancel from "@mui/icons-material/Cancel";
import History from "@mui/icons-material/History";
import { statusInfo, type StatusInfo } from "@/lib/nights/format";
import type { Night } from "@/lib/nights/types";
import { color, radius } from "@/theme/tokens";

const TONE: Record<StatusInfo["tone"], { icon: typeof CheckCircle; fg: string; bg: string }> = {
  confirmed: { icon: CheckCircle, fg: color.going.text, bg: color.going.bg },
  upcoming: { icon: EventAvailable, fg: color.text.secondary, bg: color.surface.canvas },
  waiting: { icon: Schedule, fg: color.text.secondary, bg: color.surface.canvas },
  changed: { icon: ErrorOutline, fg: color.text.primary, bg: color.surface.canvas },
  cancelled: { icon: Cancel, fg: color.feedback.error, bg: color.surface.canvas },
  ended: { icon: History, fg: color.text.secondary, bg: color.surface.canvas },
};

/** "Confirmed today", "Confirmed on the day", "Not confirmed yet", "Changed", "Cancelled", "Ended": always words plus an icon. */
export function StatusBadge({ night, size = "medium" }: { night: Night; size?: "small" | "medium" }) {
  const { t } = useLanguage();
  const s = statusInfo(night);
  const { icon: Icon, fg, bg } = TONE[s.tone];
  const small = size === "small";
  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.5,
        px: small ? 1 : 1.25,
        py: small ? 0.375 : 0.5,
        borderRadius: `${radius.full}px`,
        bgcolor: bg,
        border: `1px solid ${s.tone === "confirmed" ? "transparent" : color.border.hairline}`,
        color: fg,
        fontSize: small ? "0.75rem" : "0.875rem",
        fontWeight: 650,
        lineHeight: 1.3,
        whiteSpace: "nowrap",
      }}
    >
      <Icon aria-hidden="true" sx={{ fontSize: small ? 15 : 18 }} />
      {t(s.label)}
    </Box>
  );
}
