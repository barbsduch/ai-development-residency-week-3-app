"use client";
import { useLanguage } from "@/components/Language";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import EventBusy from "@mui/icons-material/EventBusyOutlined";
import { color, radius } from "@/theme/tokens";

export const CARD_GRID = { display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } } as const;

/** Grey cards in the same layout as the real ones, so nothing jumps when nights arrive. */
export function FeedSkeleton({ count = 4 }: { count?: number }) {
  const { t } = useLanguage();
  return (
    <Box aria-busy="true" sx={CARD_GRID}>
      <span className="visually-hidden" role="status">
        {t("Loading nights…")}
      </span>
      {Array.from({ length: count }).map((_, i) => (
        <Box key={i} sx={{ p: 1.5, border: `1px solid ${color.border.hairline}`, borderRadius: `${radius.card}px` }}>
          <Skeleton variant="rounded" sx={{ aspectRatio: "16 / 10", height: "auto", borderRadius: `${radius.card}px` }} />
          <Skeleton variant="text" width="45%" sx={{ mt: 1.5 }} />
          <Skeleton variant="text" width="80%" height={28} />
          <Skeleton variant="text" width="60%" />
          <Skeleton variant="text" width="30%" />
        </Box>
      ))}
    </Box>
  );
}

export function FeedError({ onRetry }: { onRetry: () => void }) {
  const { t } = useLanguage();
  return (
    <Alert
      severity="error"
      role="alert"
      action={
        <Button color="inherit" onClick={onRetry} sx={{ minHeight: 40 }}>
          {t("Try again")}
        </Button>
      }
    >
      {t("Couldn’t load nights. Check your connection and try again.")}
    </Alert>
  );
}

/** No nights match. Offers the one or two changes most likely to help. */
export function FeedEmpty({
  title,
  body,
  actions,
}: {
  title: string;
  body: string;
  actions: { label: string; onClick: () => void }[];
}) {
  return (
    <Box
      sx={{
        textAlign: "center",
        py: 6,
        px: 3,
        borderRadius: `${radius.card}px`,
        bgcolor: color.surface.soft,
      }}
    >
      <EventBusy aria-hidden="true" sx={{ fontSize: 40, color: color.text.muted }} />
      <Typography variant="h2" component="h2" sx={{ mt: 1, mb: 1 }}>
        {title}
      </Typography>
      <Typography sx={{ color: color.text.secondary, mb: 3, maxWidth: 420, mx: "auto" }}>{body}</Typography>
      <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center", flexWrap: "wrap" }}>
        {actions.map((a, i) => (
          <Button key={a.label} variant={i === 0 ? "contained" : "outlined"} onClick={a.onClick}>
            {a.label}
          </Button>
        ))}
      </Box>
    </Box>
  );
}
