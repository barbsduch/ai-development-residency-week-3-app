import { useLanguage } from "@/components/Language";
import Box from "@mui/material/Box";
import CheckCircle from "@mui/icons-material/CheckCircle";
import Schedule from "@mui/icons-material/Schedule";
import ErrorOutline from "@mui/icons-material/ErrorOutlineOutlined";
import Cancel from "@mui/icons-material/Cancel";
import { statusInfo } from "@/lib/nights/format";
import type { Night } from "@/lib/nights/types";
import { color, radius } from "@/theme/tokens";

const TONE = {
  confirmed: { icon: CheckCircle, fg: color.feedback.success },
  waiting: { icon: Schedule, fg: color.text.muted },
  changed: { icon: ErrorOutline, fg: color.text.primary },
  cancelled: { icon: Cancel, fg: color.feedback.error },
} as const;

/** "Confirmed today", "Not confirmed yet", "Changed", "Cancelled": always words plus an icon. */
export function StatusBadge({ night }: { night: Night }) {
  const { t } = useLanguage();
  const s = statusInfo(night);
  const { icon: Icon, fg } = TONE[s.tone];
  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.5,
        px: 1.25,
        py: 0.5,
        borderRadius: `${radius.full}px`,
        bgcolor: color.surface.canvas,
        border: `1px solid ${color.border.hairline}`,
        color: s.tone === "waiting" ? color.text.secondary : fg,
        fontSize: "0.875rem",
        fontWeight: 600,
        lineHeight: 1.3,
        whiteSpace: "nowrap",
      }}
    >
      <Icon aria-hidden="true" sx={{ fontSize: 18, color: fg }} />
      {t(s.label)}
    </Box>
  );
}
